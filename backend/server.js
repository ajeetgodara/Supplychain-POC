const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const FabricCAServices = require('fabric-ca-client');
const fs = require('fs');
const path = require('path');
const { Gateway, Wallets } = require('fabric-network');
const {v4: uuidv4} = require('uuid');

const app = express();

// Allow the Vite frontend (or value from CORS_ORIGIN) to talk to this API
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    credentials: false,
  })
);

app.use(bodyParser.json());

const CCP_PATH = process.env.CCP_PATH || path.resolve(__dirname, 'connection-org1.json');
const WALLET_PATH = process.env.WALLET_PATH || path.resolve(__dirname, 'wallet');
const IDENTITY_LABEL = process.env.IDENTITY_LABEL || 'admin';
const CHANNEL_NAME = process.env.CHANNEL_NAME || 'bkumar';
const CHAINCODE_NAME = process.env.CHAINCODE_NAME || 'supplychain';

// Helper: connect to contract
async function getContract() {
  const ccpJSON = fs.readFileSync(CCP_PATH, 'utf8');
  const ccp = JSON.parse(ccpJSON);
  const wallet = await Wallets.newFileSystemWallet(WALLET_PATH);

  const identity = await wallet.get(IDENTITY_LABEL);
  if (!identity) throw new Error(`Identity ${IDENTITY_LABEL} not found in wallet`);

  const gateway = new Gateway();
  await gateway.connect(ccp, {
    wallet,
    identity: IDENTITY_LABEL,
    discovery: { enabled: true, asLocalhost: true },
  });

  const network = await gateway.getNetwork(CHANNEL_NAME);
  const contract = network.getContract(CHAINCODE_NAME);
  return { contract, gateway };
}

// ---------- Enroll Admin ----------
app.post('/enrollAdmin', async (req, res) => {
  try {
    const ccpJSON = fs.readFileSync(CCP_PATH, 'utf8');
    const ccp = JSON.parse(ccpJSON);
    const caName = Object.keys(ccp.certificateAuthorities)[0];
    const caInfo = ccp.certificateAuthorities[caName];
    const ca = new FabricCAServices(caInfo.url, { verify: false }, caInfo.caName);

    const orgName = Object.keys(ccp.organizations)[0];
    const orgMsp = ccp.organizations[orgName].mspid;
    const wallet = await Wallets.newFileSystemWallet(WALLET_PATH);

    if (await wallet.get('admin')) {
      return res.status(200).send('Admin already enrolled');
    }

    const enrollment = await ca.enroll({ enrollmentID: 'admin', enrollmentSecret: 'adminpw' });
    const identity = {
      credentials: { certificate: enrollment.certificate, privateKey: enrollment.key.toBytes() },
      mspId: orgMsp,
      type: 'X.509',
    };
    await wallet.put('admin', identity);
    res.send('Admin enrolled');
  } catch (err) {
    console.error('enrollAdmin error:', err);
    res.status(500).json({ error: err.message });
  }
});

// ---------- Register Role ----------
app.post('/registerRole/:role', async (req, res) => {
  try {
    const role = req.params.role;
    if (!role) return res.status(400).send('role required in path');

    const ccp = JSON.parse(fs.readFileSync(CCP_PATH, 'utf8'));
    const caName = Object.keys(ccp.certificateAuthorities)[0];
    const caInfo = ccp.certificateAuthorities[caName];
    const ca = new FabricCAServices(caInfo.url, { verify: false }, caInfo.caName);
    const wallet = await Wallets.newFileSystemWallet(WALLET_PATH);

    if (await wallet.get(role)) return res.status(200).send(`Role '${role}' already exists`);

    const adminIdentity = await wallet.get('admin');
    if (!adminIdentity) return res.status(400).send('Run /enrollAdmin first');

    const provider = wallet.getProviderRegistry().getProvider(adminIdentity.type);
    const adminUser = await provider.getUserContext(adminIdentity, 'admin');

    const secret = await ca.register(
      {
        affiliation: 'org1.department1',
        enrollmentID: role,
        role: 'client',
        attrs: [{ name: 'role', value: role, ecert: true }],
      },
      adminUser
    );

    const enrollment = await ca.enroll({
      enrollmentID: role,
      enrollmentSecret: secret,
      attr_reqs: [{ name: 'role', optional: false }],
    });

    const orgName = Object.keys(ccp.organizations)[0];
    const orgMsp = ccp.organizations[orgName].mspid;

    const identity = {
      credentials: { certificate: enrollment.certificate, privateKey: enrollment.key.toBytes() },
      mspId: orgMsp,
      type: 'X.509',
    };

    await wallet.put(role, identity);
    res.send(`✅ Role '${role}' registered and enrolled`);
  } catch (err) {
    console.error('❌ registerRole error:', err);
    res.status(500).json({ error: err.message });
  }
});

// for if get MVCC error during(race conditions) in  RegisterUser(With Counter)
async function submitWithRetry(contract, fnName, args, retries = 5, delay = 200) {
  for (let i = 0; i < retries; i++) {
    try {
      return await contract.submitTransaction(fnName, ...args);
    } catch (err) {
      const msg = err.message || "";

      // MVCC conflict → retry
      if (
        msg.includes("MVCC_READ_CONFLICT") ||
        msg.includes("PHANTOM_READ_CONFLICT") ||
        msg.includes("failed to validate transaction")
      ) {
        console.warn(`⏳ MVCC conflict detected, retrying ${i + 1}/${retries}`);
        await new Promise(resolve => setTimeout(resolve, delay));
        continue;
      }

      throw err; // some other error
    }
  }

  throw new Error("Max retry attempts reached due to MVCC conflicts.");
}


// ---------- RegisterUser ----------
app.post('/registerUser', async (req, res) => {
  const { name, role } = req.body;
  if (!name || !role)
    return res.status(400).json({ error: 'name, and role required' });

  let gw;
  try {
    const { contract, gateway } = await getContract();
    gw = gateway;
    const result = await submitWithRetry(contract, 'RegisterUser', [name, role]);
    const userID = result.toString(); 

    await gw.disconnect();
    
    res.json({
      status: 'ok',
      id: userID,
      message: `User ${userID} registered successfully`
    });
  } catch (err) {
    if (gw) await gw.disconnect();
    res.status(500).json({ error: err.message });
  }
});

// ---------- GetUser ----------
app.get('/getUser', async (req, res) => {
  const { id } = req.query;
  if (!id) return res.status(400).json({ error: 'id required' });

  let gw;
  try {
    const { contract, gateway } = await getContract();
    gw = gateway;
    const result = await contract.evaluateTransaction('GetUser', id);
    await gw.disconnect();
    res.json(JSON.parse(result.toString()));
  } catch (err) {
    if (gw) await gw.disconnect();
    res.status(500).json({ error: err.message });
  }
});

// ---------- CreateProduct ----------
app.post('/createProduct', async (req, res) => {
  const { creatorID, name, description, status, quantity } = req.body;
  if (!creatorID || !name || !status || quantity == null)
    return res.status(400).json({ error: 'creatorID,name,status,quantity required' });

  let gw;
  try {
    const { contract, gateway } = await getContract();
    gw = gateway;
    // Generate a unique product ID
    const productID = "P-" + uuidv4();

    await contract.submitTransaction(
      'CreateProduct',
      creatorID,
      productID,
      name,
      description || '',
      status || '',
      String(quantity)
    );
    await gw.disconnect();
    res.json({ status: 'ok',id: productID, message: `Product ${productID} created` });
  } catch (err) {
    if (gw) await gw.disconnect();
    res.status(500).json({ error: err.message });
  }
});

// ---------- GetAllProducts ----------
app.get('/getAllProducts', async (req, res) => {
  const { requesterId } = req.query;
  if (!requesterId) return res.status(400).json({ error: 'requesterId required' });

  let gw;
  try {
    const { contract, gateway } = await getContract();
    gw = gateway;
    const result = await contract.evaluateTransaction('GetAllProducts', requesterId);
    await gw.disconnect();
    res.json(JSON.parse(result.toString()));
  } catch (err) {
    if (gw) await gw.disconnect();
    res.status(500).json({ error: err.message });
  }
});

// ---------- CreateOrder ----------
app.post('/createOrder', async (req, res) => {
  const { callerId, productID,seller ,quantity} = req.body;
  if (!callerId || !productID || !seller || quantity == null)
    return res.status(400).json({ error: 'callerId,productID,seller,quantity required' });

  let gw;
  try {
    const { contract, gateway } = await getContract();
    gw = gateway;

    // Generate a unique order ID
    const orderID = "O-" + uuidv4();

    await contract.submitTransaction(
      'CreateOrder',
      orderID,
      callerId,
      productID,
      seller,
      String(quantity),

    );
    await gw.disconnect();
    res.json({ status: 'ok', orderId: orderID, message: `Order ${orderID} created` });
  } catch (err) {
    if (gw) await gw.disconnect();
    res.status(500).json({ error: err.message });
  }
});

// ---------- AssignCourier ----------
app.post('/assignCourier', async (req, res) => {
  const { callerId, orderID, courierID } = req.body;
  if (!callerId || !orderID || !courierID)
    return res.status(400).json({ error: 'callerId,orderID,courierID required' });

  let gw;
  try {
    const { contract, gateway } = await getContract();
    gw = gateway;
    await contract.submitTransaction('AssignCourier', callerId, orderID, courierID);
    await gw.disconnect();
    res.json({ status: 'ok', message: `Courier ${courierID} assigned to order ${orderID}` });
  } catch (err) {
    if (gw) await gw.disconnect();
    res.status(500).json({ error: err.message });
  }
});

// ---------- ConfirmDelivery ----------
app.post('/confirmDelivery', async (req, res) => {
  const { callerId, orderID, status } = req.body;
  if (!callerId || !orderID || !status)
    return res.status(400).json({ error: 'callerId,orderID,status required' });

  let gw;
  try {
    const { contract, gateway } = await getContract();
    gw = gateway;
    await contract.submitTransaction('ConfirmDelivery', callerId, orderID, status);
    await gw.disconnect();
    res.json({ status: 'ok', message: `Order ${orderID} marked as ${status}` });
  } catch (err) {
    if (gw) await gw.disconnect();
    res.status(500).json({ error: err.message });
  }
});

// ---------- GetAllOrders ----------
app.get('/getAllOrders', async (req, res) => {
  const { callerId } = req.query;
  if (!callerId) return res.status(400).json({ error: 'callerId required' });

  let gw;
  try {
    const { contract, gateway } = await getContract();
    gw = gateway;
    const result = await contract.evaluateTransaction('GetAllOrders', callerId);
    await gw.disconnect();
    res.json(JSON.parse(result.toString()));
  } catch (err) {
    if (gw) await gw.disconnect();
    res.status(500).json({ error: err.message });
  }
});

// ---------- GetOrder ----------
app.get('/getOrder', async (req, res) => {
  const { callerId, orderID } = req.query;
  if (!callerId || !orderID)
    return res.status(400).json({ error: 'callerId and orderID required' });

  let gw;
  try {
    const { contract, gateway } = await getContract();
    gw = gateway;
    const result = await contract.evaluateTransaction('GetOrder', callerId, orderID);
    await gw.disconnect();
    res.json(JSON.parse(result.toString()));
  } catch (err) {
    if (gw) await gw.disconnect();
    res.status(500).json({ error: err.message });
  }
});

// ---------- GetMyStock ----------
app.get('/getMyStock', async (req, res) => {
  const { callerId } = req.query;
  if (!callerId) return res.status(400).json({ error: 'callerId required' });

  let gw;
  try {
    const { contract, gateway } = await getContract();
    gw = gateway;
    const result = await contract.evaluateTransaction('GetMyStock', callerId);
    await gw.disconnect();
    res.json(JSON.parse(result.toString()));
  } catch (err) {
    if (gw) await gw.disconnect();
    res.status(500).json({ error: err.message });
  }
});

// ---------- Start Server ----------
const PORT = process.env.PORT || 3009;
app.listen(PORT, () => {
  console.log(`SupplyChain API running on port ${PORT}`);
  console.log(`Using chaincode '${CHAINCODE_NAME}' on channel '${CHANNEL_NAME}'`);
});
