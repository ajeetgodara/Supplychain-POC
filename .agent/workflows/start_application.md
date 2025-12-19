---
description: Start the Full Stack Supply Chain Application
---

This workflow starts the Hyperledger Fabric network, deploys the chaincode, sets up the backend, and starts the frontend.

# 1. Start Blockchain Network

Navigate to the test network directory and restart the network.

```bash
cd fabric-samples/test-network
./network.sh down
./network.sh up createChannel -ca
```

# 2. Deploy Chaincode

Deploy the Go chaincode to the network.

```bash
./network.sh deployCC -ccn supplychain -ccp ../../blockchain -ccl go
```

# 3. Setup and Start Backend

Navigate to the backend, clear previous wallets, install dependencies, and start the server.

```bash
cd ../../backend
rm -rf wallet
npm install
# The server needs to be running for the next step.
# You will need to run this in a separate terminal or background it.
# node server.js &
```

# 4. Initialize Admin

Once the server is running, enroll the admin.

```bash
curl -X POST http://localhost:3009/enrollAdmin
```

# 5. Start Frontend

Navigate to the frontend and start the development server.

```bash
cd ../frontend
npm run dev
```
