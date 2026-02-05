const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const FabricCAServices = require('fabric-ca-client');
const fs = require('fs');
const path = require('path');
const { Gateway, Wallets } = require('fabric-network');
const { v4: uuidv4 } = require('uuid');
const PDFDocument = require('pdfkit');

const app = express();

console.log('Starting server.js');
process.on('exit', code => console.log('Process exit', code));
process.on('uncaughtException', err => { console.error('uncaughtException', err); process.exit(1); });
process.on('unhandledRejection', reason => { console.error('unhandledRejection', reason); });

// Allow the Vite frontend to talk to this API
app.use(
  cors({
    origin: true, // Allow any origin
    credentials: true,
  })
);

app.use(bodyParser.json());

const CCP_PATH = process.env.CCP_PATH || path.resolve(__dirname, 'connection-org1.json');
const WALLET_PATH = process.env.WALLET_PATH || path.resolve(__dirname, 'wallet');
const IDENTITY_LABEL = process.env.IDENTITY_LABEL || 'admin';
const CHANNEL_NAME = process.env.CHANNEL_NAME || 'ajeetk';
const CHAINCODE_NAME = process.env.CHAINCODE_NAME || 'supplychain';


function extractFabricError(err) {
  // 1. Convert the entire error object to a string to search recursively
  const errString = JSON.stringify(err, Object.getOwnPropertyNames(err));

  // 2. Search for specific chaincode error patterns in the string

  // NEW: Generic Pattern for ANY chaincode error
  // Captures any text after "message=" that isn't "No valid responses..."
  // Stops at newline, "peer=", or quote.
  // This handles: "message=Insufficient stock...", "message=Order not found...", "message=Access denied...", etc.
  const genericMatch = errString.match(/(?:status=\d+, )?message=(?!No valid responses)(.+?)(?:\\n|\\\\n|peer=|"|$)/);
  if (genericMatch && genericMatch[1]) {
    return genericMatch[1].split('peer=')[0].trim();
  }

  // Pattern: "transaction returned with failure: <message>"
  const failureMatch = errString.match(/transaction returned with failure:\s*([^"]+)/);
  if (failureMatch && failureMatch[1]) {
    return failureMatch[1].replace(/\\"/g, '"').replace(/\\n/g, '\n').trim();
  }

  // Pattern: "chaincode response 500, <message>"
  const responseMatch = errString.match(/chaincode response 500,\s*([^"]+)/);
  if (responseMatch && responseMatch[1]) {
    return responseMatch[1].trim();
  }

  // 3. Fallback to existing logic if regex fails
  let errorMessage = err.message || 'Transaction failed due to blockchain validation error';

  // If it's the generic "No valid responses" error, but we couldn't find the specific reason above,
  // try to provide a better hint based on the context or just clean it up.
  if (errorMessage.includes('no valid responses from any peers')) {
    // Sometimes the useful info is in err.errors[0].message
    if (err.errors && Array.isArray(err.errors) && err.errors.length > 0) {
      if (err.errors[0].message) {
        return err.errors[0].message.replace(/^transaction returned with failure:\s*/i, '');
      }
    }
    return "Consensus failed. This usually means the input data violated business rules (e.g., insufficient stock, invalid state).";
  }

  return errorMessage;
}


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
    res.status(500).json({ error: extractFabricError(err) });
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
    res.status(500).json({ error: extractFabricError(err) });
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
    res.status(400).json({ error: extractFabricError(err) });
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
    res.status(400).json({ error: extractFabricError(err) });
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
    res.json({ status: 'ok', id: productID, message: `Product ${productID} created` });
  } catch (err) {
    if (gw) await gw.disconnect();
    res.status(400).json({ error: extractFabricError(err) });
  }
});

// ---------- UpdateStock ----------
app.post('/updateStock', async (req, res) => {
  const { callerId, productID, quantity } = req.body;
  if (!callerId || !productID || quantity == null)
    return res.status(400).json({ error: 'callerId, productID, quantity required' });

  let gw;
  try {
    const { contract, gateway } = await getContract();
    gw = gateway;
    await contract.submitTransaction(
      'UpdateStock',
      callerId,
      productID,
      String(quantity)
    );
    await gw.disconnect();
    res.json({ status: 'ok', message: `Stock updated for product ${productID}` });
  } catch (err) {
    if (gw) await gw.disconnect();
    res.status(400).json({ error: extractFabricError(err) });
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
    // res.status(400).json({ error: extractFabricError(err) });
    // Return empty list if chaincode errors (e.g. no orders found / new user)
    // instead of throwing 400 to frontend
    console.warn("GetAllOrders failed, returning empty list:", err.message);
    res.json([]);
  }
});

// ---------- CreateOrder ----------
app.post('/createOrder', async (req, res) => {
  const { callerId, productID, seller, quantity } = req.body;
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
    console.error('CreateOrder error:', err.message);
    console.error('Full error object:', JSON.stringify(err, Object.getOwnPropertyNames(err), 2));
    res.status(400).json({ error: extractFabricError(err) });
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
    res.status(400).json({ error: extractFabricError(err) });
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
    res.status(400).json({ error: extractFabricError(err) });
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
    // Return empty list if chaincode errors (e.g. no orders found / new user)
    // instead of throwing 400 to frontend
    console.warn("GetAllOrders failed, returning empty list:", err.message);
    res.json([]);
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
    res.status(400).json({ error: extractFabricError(err) });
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
    // res.status(400).json({ error: extractFabricError(err) });
    console.warn("GetMyStock failed, returning empty list:", err.message);
    res.json([]);
  }
});

// ---------- GetOrderHistory ----------
app.get('/getOrderHistory', async (req, res) => {
  const { orderID } = req.query;
  if (!orderID) return res.status(400).json({ error: 'orderID required' });

  let gw;
  try {
    const { contract, gateway } = await getContract();
    gw = gateway;
    const result = await contract.evaluateTransaction('GetOrderHistory', orderID);
    await gw.disconnect();
    res.json(JSON.parse(result.toString()));
  } catch (err) {
    if (gw) await gw.disconnect();
    res.status(400).json({ error: extractFabricError(err) });
  }
});

// ---------- Download Invoice ----------
app.get('/downloadInvoice', async (req, res) => {
  const { callerId, orderID } = req.query;
  if (!callerId || !orderID)
    return res.status(400).json({ error: 'callerId and orderID required' });

  let gw;
  try {
    const { contract, gateway } = await getContract();
    gw = gateway;

    // Get Order Details
    const orderBuffer = await contract.evaluateTransaction('GetOrder', callerId, orderID);
    const order = JSON.parse(orderBuffer.toString());

    // Get Product Details
    const productBuffer = await contract.evaluateTransaction('GetAllProducts', callerId);
    const products = JSON.parse(productBuffer.toString());
    const product = products.find(p => (p.ID || p.id) === order.ProductID) || { Name: 'Unknown Product' };

    await gw.disconnect();

    const doc = new PDFDocument({
      margin: 50,
      size: 'A4'
    });

    // Set headers for PDF download
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=Invoice-${orderID}.pdf`);

    doc.pipe(res);

    // Define colors (B&W only)
    const black = '#000000';
    const darkGray = '#333333';
    const mediumGray = '#666666';
    const lightGray = '#999999';
    const bgGray = '#F5F5F5';
    const white = '#FFFFFF';

    // Header with black background
    doc.rect(0, 0, 612, 120).fill(black);

    // Company Logo/Name
    doc.fillColor(white)
      .fontSize(32)
      .font('Helvetica-Bold')
      .text('ChainTrace', 50, 40);

    doc.fillColor(lightGray)
      .fontSize(11)
      .font('Helvetica')
      .text('Blockchain-Verified Supply Chain', 50, 75);

    // Invoice Title
    doc.fillColor(white)
      .fontSize(28)
      .font('Helvetica-Bold')
      .text('INVOICE', 400, 45, { align: 'right', width: 150 });

    // Reset position after header
    doc.fillColor(black);
    let yPos = 150;

    // Invoice Info Box
    doc.rect(50, yPos, 250, 80).fillAndStroke(bgGray, mediumGray);
    doc.fillColor(black)
      .fontSize(10)
      .font('Helvetica-Bold')
      .text('Invoice Details', 60, yPos + 15);

    doc.fontSize(9)
      .font('Helvetica')
      .fillColor(mediumGray)
      .text('Order ID:', 60, yPos + 35)
      .fillColor(black)
      .text(orderID, 110, yPos + 35);

    doc.fillColor(mediumGray)
      .text('Date:', 60, yPos + 50)
      .fillColor(black)
      .text(new Date().toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      }), 110, yPos + 50);

    // Status Badge (B&W - all statuses use same gray)
    doc.roundedRect(320, yPos + 15, 230, 35, 5)
      .fillAndStroke(darkGray, darkGray);

    doc.fillColor(white)
      .fontSize(11)
      .font('Helvetica-Bold')
      .text('Status:', 330, yPos + 25);

    doc.fontSize(14)
      .text(order.Status.toUpperCase(), 380, yPos + 23);

    yPos += 110;

    // Participants Section
    doc.fillColor(black)
      .fontSize(14)
      .font('Helvetica-Bold')
      .text('Transaction Participants', 50, yPos);

    yPos += 25;

    // Participant Cards
    const participants = [
      { label: 'Buyer', value: order.Buyer, icon: '👤' },
      { label: 'Seller', value: order.Seller, icon: '🏭' },
      { label: 'Courier', value: order.Courier || 'Not Assigned', icon: '🚚' }
    ];

    participants.forEach((p, idx) => {
      const xPos = 50 + (idx * 170);
      doc.roundedRect(xPos, yPos, 160, 60, 5)
        .fillAndStroke(white, mediumGray);

      doc.fontSize(18)
        .text(p.icon, xPos + 10, yPos + 15);

      doc.fillColor(mediumGray)
        .fontSize(9)
        .font('Helvetica')
        .text(p.label, xPos + 40, yPos + 15);

      doc.fillColor(black)
        .fontSize(11)
        .font('Helvetica-Bold')
        .text(p.value, xPos + 40, yPos + 32, { width: 110 });
    });

    yPos += 90;

    // Order Items Section
    doc.fillColor(black)
      .fontSize(14)
      .font('Helvetica-Bold')
      .text('Order Items', 50, yPos);

    yPos += 25;

    // Table Header
    doc.roundedRect(50, yPos, 500, 30, 5)
      .fill(darkGray);

    doc.fillColor(white)
      .fontSize(10)
      .font('Helvetica-Bold')
      .text('Product', 65, yPos + 10)
      .text('Product ID', 280, yPos + 10)
      .text('Quantity', 470, yPos + 10);

    yPos += 30;

    // Table Row
    doc.rect(50, yPos, 500, 50)
      .fillAndStroke(white, mediumGray);

    doc.fillColor(black)
      .fontSize(11)
      .font('Helvetica')
      .text(product.Name || product.name || 'Unknown Product', 65, yPos + 18, { width: 200 });

    doc.fontSize(9)
      .fillColor(mediumGray)
      .text(order.ProductID, 280, yPos + 18, { width: 170 });

    doc.fontSize(12)
      .fillColor(black)
      .font('Helvetica-Bold')
      .text(order.Quantity.toLocaleString(), 470, yPos + 18);

    yPos += 80;

    // Blockchain Verification Section
    doc.roundedRect(50, yPos, 500, 60, 5)
      .fill(bgGray);

    doc.fontSize(20)
      .fillColor(black)
      .text('✓', 65, yPos + 18);

    doc.fontSize(11)
      .font('Helvetica-Bold')
      .fillColor(black)
      .text('Blockchain Verified Document', 95, yPos + 15);

    doc.fontSize(9)
      .font('Helvetica')
      .fillColor(mediumGray)
      .text('This invoice is cryptographically secured and verified on the ChainTrace blockchain.', 95, yPos + 32, { width: 440 });

    doc.fontSize(8)
      .text('All transaction details are immutable and auditable.', 95, yPos + 45, { width: 440 });

    // Footer
    yPos = 750;
    doc.moveTo(50, yPos).lineTo(550, yPos).stroke(lightGray);

    doc.fontSize(8)
      .fillColor(lightGray)
      .text('ChainTrace Supply Chain Management System', 50, yPos + 10, { align: 'center', width: 500 })
      .text(`Generated on ${new Date().toLocaleString('en-IN')}`, 50, yPos + 22, { align: 'center', width: 500 });

    doc.end();

  } catch (err) {
    if (gw) await gw.disconnect();
    console.error("Invoice generation error:", err);
    res.status(400).json({ error: extractFabricError(err) });
  }
});

// ---------- GetAllCouriers ----------
app.get('/getAllCouriers', async (req, res) => {
  let gw;
  try {
    const { contract, gateway } = await getContract();
    gw = gateway;
    const result = await contract.evaluateTransaction('GetAllCouriers');
    await gw.disconnect();
    res.json(JSON.parse(result.toString()));
  } catch (err) {
    if (gw) await gw.disconnect();
    res.status(400).json({ error: extractFabricError(err) });
  }
});

// ---------- Start Server ----------
const PORT = process.env.PORT || 3009;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`SupplyChain API running on http://192.168.10.13:${PORT}`);
  console.log(`Using chaincode '${CHAINCODE_NAME}' on channel '${CHANNEL_NAME}'`);
});

// Keep the process alive
setInterval(() => { }, 10000);
