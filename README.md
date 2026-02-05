# Supply Chain POC

This project implements a Supply Chain management system using Hyperledger Fabric, Node.js, and React.

## Project Structure

- **`blockchain/`**: Go chaincode (smart contract) handling the business logic (products, orders, etc.).
- **`backend/`**: Node.js Express server that interacts with the blockchain network via the Fabric SDK.
- **`frontend/`**: React application (built with Vite) for the user interface.

## Prerequisites

- Node.js
- Go
- Docker & Docker Compose
- Hyperledger Fabric Network

## Setup Instructions

### 1. Blockchain

Ensure your local Fabric network is up and running.
1. Navigate to the `blockchain/` directory.
2. Package, install, and commit the chaincode to your channel.

### 2. Backend

1. Navigate to `backend/`.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Update `connection-org1.json` and ensures your wallet is populated.
4. Start the server:
   ```bash
   node server.js
   ```

### 3. Frontend

1. Navigate to `frontend/`.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
