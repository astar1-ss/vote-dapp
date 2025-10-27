# 🚀 Blockchain Voting DApp - Deployment Guide

Complete guide to deploy and run the voting application locally and in production.

---

## 📋 Prerequisites

- **Node.js** 18+ and npm
- **MetaMask** browser extension
- **Git** (optional)
- **Windows/Mac/Linux** terminal

---

## 🏗️ Project Structure

```
voting/
├── contracts/          # Smart contracts (Hardhat + Solidity)
│   ├── src/           # VoteRegistry.sol
│   ├── scripts/       # Deployment scripts
│   └── hardhat.config.ts
├── web/               # React frontend (Vite + TypeScript)
│   ├── src/
│   │   ├── views/     # Page components
│   │   ├── components/ # UI components
│   │   ├── store/     # Zustand state
│   │   ├── hooks/     # Supabase hooks
│   │   └── lib/       # Utilities
│   └── .env           # Environment variables
└── supabase_schema.sql # Database schema
```

---

## 🔧 Step 1: Database Setup (Supabase)

### Already Done ✅
Your Supabase project is already configured:
- **Project**: voting-dapp
- **Region**: ap-south-1
- **URL**: https://your-project.supabase.co

### Tables Created:
- ✅ `admins` - Admin accounts
- ✅ `voters` - Voter registry with face verification
- ✅ `elections` - Election metadata
- ✅ `candidates` - Candidate information
- ✅ `votes` - Vote audit trail
- ✅ `face_verifications` - Face auth logs

---

## 🔧 Step 2: Smart Contract Deployment

### Install Dependencies

```bash
cd contracts
npm install
```

### Start Local Blockchain (Hardhat Network)

Open a **NEW terminal** and run:

```bash
cd contracts
npx hardhat node
```

**Keep this terminal running!** It will show:
```
Started HTTP and WebSocket JSON-RPC server at http://127.0.0.1:8545/

Accounts
========
Account #0: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266 (10000 ETH)
Account #1: 0x70997970C51812dc3A010C7d01b50e0d17dc79C8 (10000 ETH)
...
```

**Copy Account #0 address** - This will be your admin account.

### Deploy VoteRegistry Contract

In a **NEW terminal**:

```bash
cd contracts
npx hardhat run scripts/deploy.ts --network localhost
```

You'll see:
```
🚀 Deploying VoteRegistry contract...
📝 Deploying with account: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
💰 Account balance: 10000.0 ETH
✅ VoteRegistry deployed to: 0x5FbDB2315678afecb367f032d93F642f64180aa3

📋 Add this to your .env file:
VITE_CONTRACT_ADDRESS=0x5FbDB2315678afecb367f032d93F642f64180aa3
```

**Copy the contract address!**

---

## 🔧 Step 3: Frontend Setup

### Install Dependencies

```bash
cd web
npm install
```

### Configure Environment

Edit `web/.env` and add the contract address:

```env
# Supabase Configuration (already set)
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Smart Contract (paste from deploy output)
VITE_CONTRACT_ADDRESS=0x5FbDB2315678afecb367f032d93F642f64180aa3
```

### Start Development Server

```bash
cd web
npm run dev
```

Open: **http://localhost:5173**

---

## 🦊 Step 4: MetaMask Configuration

### Add Hardhat Network to MetaMask

1. Open MetaMask
2. Click network dropdown → **Add Network** → **Add a network manually**
3. Enter:
   - **Network Name**: Hardhat Local
   - **RPC URL**: http://127.0.0.1:8545
   - **Chain ID**: 31337
   - **Currency Symbol**: ETH
4. Click **Save**

### Import Admin Account

1. Click account icon → **Add account or hardware wallet** → **Import account**
2. Paste this **private key** (Hardhat default admin):
   ```
   0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
   ```
3. Click **Import**

**⚠️ NEVER use this private key in production!**

---

## ✅ Step 5: Test Complete Flow

### 1. Connect Wallet
- Open app at http://localhost:5173
- Click **"Connect MetaMask"** in sidebar
- Approve connection in MetaMask

### 2. Create Election
- Go to **Settings** page
- Fill in:
  - Title: "2025 Test Election"
  - Description: "Demo election"
- Click **Create Election**

### 3. Set Election Window (Optional)
- In Settings, set start/end dates
- Click **Set Election Window**
- Confirm MetaMask transaction

### 4. Add Candidates
- Go to **Candidates** page
- Add candidates (e.g., "Alice", "Bob", "Charlie")
- Each addition triggers MetaMask confirmation
- Wait for blockchain confirmation

### 5. Register Voters
- Go to **Voter Registry** page
- Add voter wallet addresses:
  ```
  0x70997970C51812dc3A010C7d01b50e0d17dc79C8
  0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC
  ```
- Click **Register Voter**
- Confirm in MetaMask

### 6. Verify Faces (Mock)
- Click **Verify Face** next to a voter
- Click **Start Verification** (simulates 2-second scan)
- Face token generated and stored

### 7. Vote (Switch to Voter Account)
**Coming Soon**: Voter interface to cast votes

---

## 🐛 Troubleshooting

### Problem: "Contract address not configured"
**Solution**: Make sure `VITE_CONTRACT_ADDRESS` is set in `web/.env`

### Problem: MetaMask shows wrong network
**Solution**: Switch to "Hardhat Local" network in MetaMask

### Problem: Transaction fails with "nonce too high"
**Solution**: Reset MetaMask account:
1. Settings → Advanced → Clear activity tab data

### Problem: "Failed to fetch" error
**Solution**: Make sure Hardhat node is running (`npx hardhat node`)

### Problem: Changes not reflecting
**Solution**: 
1. Restart Vite dev server
2. Hard refresh browser (Ctrl+Shift+R)

---

## 🎯 What's Implemented

### ✅ Smart Contract (VoteRegistry.sol)
- Admin-only candidate addition
- Voter registration
- One vote per voter
- Vote counting
- Election window timing

### ✅ Frontend Pages
- **Dashboard** - Stats and overview
- **Voter Registry** - Add voters + mock face verification
- **Candidates** - Add/view candidates
- **Settings** - Create elections, set timing

### ✅ Features
- MetaMask wallet connection
- Blockchain transaction handling
- Supabase database integration
- Mock face verification (2-second simulation)
- Real-time UI updates
- Toast notifications

### ⚠️ Mock Features (Not Production-Ready)
- **Face Verification**: Simulated with random tokens
  - Replace with FACEIO, CompreFace, or face_recognition library
- **No voter interface**: Admin-only UI currently
  - Build separate voter voting interface

---

## 🚀 Production Deployment

### Option 1: Testnet Deployment (Sepolia)

1. Get test ETH from [Sepolia Faucet](https://sepoliafaucet.com)
2. Update `contracts/hardhat.config.ts`:
   ```typescript
   networks: {
     sepolia: {
       url: "https://sepolia.infura.io/v3/YOUR_INFURA_KEY",
       accounts: ["YOUR_PRIVATE_KEY"]
     }
   }
   ```
3. Deploy:
   ```bash
   npx hardhat run scripts/deploy.ts --network sepolia
   ```

### Option 2: Mainnet (NOT RECOMMENDED FOR DEMO)
- Costs real ETH for gas fees
- Use Polygon or Arbitrum for cheaper transactions

### Frontend Hosting (Netlify)

1. Build frontend:
   ```bash
   cd web
   npm run build
   ```

2. Deploy to Netlify:
   ```bash
   npm install -g netlify-cli
   netlify deploy --prod --dir=dist
   ```

3. Set environment variables in Netlify dashboard

---

## 📝 Next Steps

### To Make Production-Ready:
1. **Real Face Recognition**: Integrate FACEIO or CompreFace
2. **Voter Interface**: Create separate page for voters to cast votes
3. **Access Control**: Add role-based permissions
4. **Email Notifications**: Send confirmations to voters
5. **Results Page**: Show live vote counts with charts
6. **Security Audit**: Review smart contract security
7. **Mobile Responsiveness**: Test on phones/tablets

### Recommended Improvements:
- Add wallet connection auto-reconnect
- Add loading skeletons
- Add error boundaries
- Add vote confirmation modals
- Add result visualization (charts)
- Add export/audit features

---

## 🔐 Security Notes

1. **Never commit private keys** to git
2. **Never use Hardhat default accounts** in production
3. **Test thoroughly** on testnet before mainnet
4. **Audit smart contract** before production use
5. **Enable RLS policies** properly in Supabase
6. **Implement real face recognition** for production

---

## 📞 Support

If you encounter issues:
1. Check browser console for errors (F12)
2. Check Hardhat node terminal for blockchain errors
3. Verify MetaMask is connected to correct network
4. Ensure all dependencies are installed

---

**Deployment Complete! 🎉**

Your blockchain voting system is now running locally. Follow the test flow above to verify everything works.
