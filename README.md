# Votereum - Decentralized Blockchain Voting Platform

<div align="center">
  <img src="https://img.shields.io/badge/Ethereum-3C3C3D?style=for-the-badge&logo=Ethereum&logoColor=white" alt="Ethereum" />
  <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express.js" />
  <img src="https://img.shields.io/badge/Solidity-363636?style=for-the-badge&logo=solidity&logoColor=white" alt="Solidity" />
</div>

## 🗳️ Overview

**Votereum** is a decentralized voting application built on the Ethereum blockchain. It allows users to cast votes securely and transparently, with all voting records permanently stored on the blockchain.

### Features

- 🔗 **MetaMask Integration** - Connect your wallet to vote
- 📊 **Real-time Results** - View live voting statistics from blockchain
- 🔒 **One Vote Per Wallet** - Prevent double voting with smart contract logic
- 🌐 **Sepolia Testnet** - Safe testing environment
- 📱 **Responsive Design** - Works on desktop and mobile
- 🎨 **Modern UI** - Beautiful dark theme with glassmorphism effects

---

## 📁 Project Structure

```
votereum/
├── frontend/                 # React + Vite frontend
│   ├── src/
│   │   ├── components/      # React components
│   │   │   ├── WalletConnect.jsx
│   │   │   ├── BalanceDisplay.jsx
│   │   │   ├── CandidateList.jsx
│   │   │   ├── VoteCard.jsx
│   │   │   ├── TransactionList.jsx
│   │   │   ├── ContractConfig.jsx
│   │   │   └── Toast.jsx
│   │   ├── context/
│   │   │   └── WalletContext.jsx
│   │   ├── App.jsx
│   │   └── index.css
│   └── package.json
├── backend/                  # Express.js API server
│   ├── routes/
│   │   ├── transactions.js  # Main API routes with dummy data
│   ├── server.js
│   └── package.json
├── smart-contracts/          # Solidity contracts
│   ├── Voting.sol
│   └── Voting.json          # Contract ABI
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites

- [Node.js](https://nodejs.org/) v18+
- [MetaMask](https://metamask.io/) browser extension
- Sepolia test ETH (from [faucet](https://sepoliafaucet.com))

### 1. Install Dependencies

```bash
# Frontend
cd votereum/frontend
npm install

# Backend
cd ../backend
npm install
```

### 2. Configure Environment

Copy the example environment file and update values:

```bash
cd votereum/frontend
cp .env.example .env
```

Edit `.env`:
```env
# Backend API URL (leave empty for offline dummy mode)
VITE_API_BASE_URL=http://localhost:5000

# Contract address (update after deployment)
VITE_CONTRACT_ADDRESS=0xYourDeployedContractAddress
```

### 3. Deploy Smart Contract

1. Open [Remix IDE](https://remix.ethereum.org)
2. Create new file and paste `smart-contracts/Voting.sol`
3. Compile with Solidity 0.8.19
4. Deploy to Sepolia testnet via MetaMask
5. Copy the deployed contract address

### 3. Start Backend Server

```bash
cd backend
npm start
```

Server runs on `http://localhost:5000`

### 4. Start Frontend

```bash
cd frontend
npm run dev
```

Frontend runs on `http://localhost:5173`

### 5. Configure Contract Address

1. Open the app in browser
2. Connect MetaMask
3. Click "Set Contract Address" in Contract Settings
4. Paste your deployed contract address

---

## 📡 API Endpoints

### Main Endpoints (returns JSON with dummy data)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| GET | `/api/transactions` | All transactions |
| GET | `/api/transactions/candidates` | Candidate list with vote counts |
| GET | `/api/transactions/votes` | Vote history |
| GET | `/api/transactions/stats` | Voting statistics |

### Example Response
```json
// GET /api/transactions/candidates
{
  "success": true,
  "totalVotes": 46,
  "totalCandidates": 3,
  "data": [
    { "id": 0, "name": "Candidate Alpha", "voteCount": 15 },
    { "id": 1, "name": "Candidate Beta", "voteCount": 23 },
    { "id": 2, "name": "Candidate Gamma", "voteCount": 8 }
  ]
}
```

---

## 📜 Smart Contract

### Voting.sol

The smart contract includes:

- **Candidates** - Pre-defined list of candidates
- **vote(uint256)** - Cast a vote for a candidate
- **getCandidates()** - Get all candidates with vote counts
- **getVotes()** - Get voting history
- **hasVoted(address)** - Check if address has voted

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract Voting {
    struct Candidate {
        uint256 id;
        string name;
        uint256 voteCount;
    }
    
    function vote(uint256 _candidateId) public { ... }
    function getCandidates() public view returns (Candidate[] memory) { ... }
}
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, Tailwind CSS |
| Blockchain | Ethers.js v6, Sepolia testnet |
| Backend | Node.js, Express.js |
| Smart Contract | Solidity 0.8.19 |
| Wallet | MetaMask |

---

## 🧪 Testing

### Test Backend API

```bash
curl http://localhost:5000/api/health
curl http://localhost:5000/api/dummy/candidates
```

### Test Frontend

1. Open `http://localhost:5173`
2. Click "Connect MetaMask"
3. Switch to Sepolia network if prompted
4. Select a candidate and vote

---

## 📝 Checklist

- [x] Frontend React berjalan tanpa error
- [x] Koneksi MetaMask berhasil dan menampilkan alamat
- [x] Saldo wallet ditampilkan dalam ETH
- [x] Responsif (mobile & desktop)
- [x] Backend API dapat diakses (GET /api/transactions)
- [x] Integrasi blockchain membaca data dari kontrak
- [x] Error handling untuk koneksi gagal
- [x] Dokumentasi README.md lengkap
- [x] Repository GitHub terstruktur rapi

---

## 📄 License

MIT License - feel free to use this project for educational purposes.

---

## 🔗 Resources

- [Sepolia Faucet](https://sepoliafaucet.com) - Get test ETH
- [Sepolia Etherscan](https://sepolia.etherscan.io) - Block explorer
- [Remix IDE](https://remix.ethereum.org) - Deploy contracts
- [MetaMask](https://metamask.io) - Ethereum wallet
- [Ethers.js Docs](https://docs.ethers.org) - Ethereum library
