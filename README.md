
# 🗳️ Blockchain Voting DApp

A decentralized voting application built with **Solidity**, **React**, **TypeScript**, and **Supabase** featuring blockchain-based vote recording and face verification.

---

## ✨ Features

### 🔐 Blockchain Security
- **Immutable vote records** stored on Ethereum blockchain
- **Smart contract** enforces voting rules (one vote per person)
- **Transparent** - anyone can verify vote counts
- **Decentralized** - no single point of control

### 👤 Face Verification
- **Mock face authentication** before voting (demo mode)
- Integration-ready for FACEIO, CompreFace, or face_recognition
- Prevents duplicate voting attempts

### 🎯 Admin Features
- Create and manage multiple elections
- Add/remove candidates
- Register voters on blockchain
- Set election start/end times
- Real-time dashboard with statistics

### 💾 Dual Storage
- **On-chain**: Vote records, candidate list, voter registry
- **Off-chain**: User details, face tokens, audit logs (Supabase)

---

## 🛠️ Tech Stack

### Smart Contract
- **Solidity** 0.8.24
- **Hardhat** (development framework)
- **TypeChain** (TypeScript bindings)
- **ethers.js** v6 (blockchain interaction)

### Frontend
- **React** 18 + **Vite**
- **TypeScript** (type safety)
- **TailwindCSS** (styling)
- **Zustand** (state management)
- **React Router** (navigation)

### Backend/Database
- **Supabase** (Postgres + Auth + Storage)
- Row Level Security (RLS) policies
- Real-time subscriptions

### Tools
- **MetaMask** (wallet)
- **Ganache/Hardhat Network** (local blockchain)

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MetaMask browser extension
- Terminal/Command Prompt

### 1. Install Dependencies

```bash
# Install contract dependencies
cd contracts
npm install

# Install frontend dependencies
cd ../web
npm install
```

### 2. Start Local Blockchain

```bash
cd contracts
npx hardhat node
```

Keep this terminal running!

### 3. Deploy Smart Contract

In a new terminal:

```bash
cd contracts
npx hardhat run scripts/deploy.ts --network localhost
```

Copy the contract address from output.

### 4. Configure Environment

Edit `web/.env`:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key_here
VITE_CONTRACT_ADDRESS=0x5FbDB2315678afecb367f032d93F642f64180aa3
```

### 5. Start Frontend

```bash
cd web
npm run dev
```

Open **http://localhost:5173**

### 6. Configure MetaMask

1. Add Hardhat Network:
   - RPC URL: `http://127.0.0.1:8545`
   - Chain ID: `31337`

2. Import admin account (private key):
   ```
   0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
   ```

---

## 📖 Documentation

- **[Deployment Guide](./DEPLOYMENT.md)** - Complete setup instructions
- **[Testing Guide](./TESTING.md)** - Test scenarios and QA checklist

---

## 🏗️ Project Structure

```
voting/
├── contracts/                  # Smart contracts
│   ├── src/
│   │   └── VoteRegistry.sol   # Main voting contract
│   ├── scripts/
│   │   └── deploy.ts          # Deployment script
│   ├── artifacts/             # Compiled contracts
│   └── typechain-types/       # TypeScript types
│
├── web/                       # React frontend
│   ├── src/
│   │   ├── views/            # Page components
│   │   │   ├── DashboardPage.tsx
│   │   │   ├── VoterRegistryPage.tsx
│   │   │   ├── CandidatesPage.tsx
│   │   │   └── SettingsPage.tsx
│   │   ├── components/       # UI components
│   │   │   ├── layout/       # Sidebar, layout
│   │   │   ├── shared/       # Reusable components
│   │   │   └── ui/           # Base UI components
│   │   ├── store/            # Zustand stores
│   │   │   ├── walletStore.ts    # MetaMask connection
│   │   │   └── contractStore.ts  # Smart contract state
│   │   ├── hooks/            # Custom React hooks
│   │   │   └── useSupabase.ts    # Database queries
│   │   └── lib/              # Utilities
│   └── .env                  # Environment config
│
└── supabase_schema.sql       # Database schema
```

---

## 🎯 Usage Flow

### Admin Flow

1. **Connect Wallet** (MetaMask)
2. **Create Election** (Settings page)
3. **Add Candidates** (Candidates page)
4. **Register Voters** (Voter Registry page)
5. **Set Election Window** (Optional - Settings page)

### Voter Flow (Future Implementation)

1. **Connect Wallet**
2. **Verify Face** (Mock authentication)
3. **View Candidates**
4. **Cast Vote** (One-time only)
5. **View Receipt** (Transaction hash)

---

## 🔐 Smart Contract Functions

### Admin Only
```solidity
function addCandidate(string name) → uint256 candidateId
function registerVoter(address voter)
function setElectionWindow(uint256 start, uint256 end)
```

### Public
```solidity
function vote(uint256 candidateId)
function getCandidate(uint256 id) → Candidate
function candidateCount() → uint256
```

### Events
```solidity
event CandidateAdded(uint256 indexed id, string name)
event VoterRegistered(address indexed voter)
event VoteCast(address indexed voter, uint256 indexed candidateId)
```

---

## 📊 Database Schema

### Tables

**voters**
- `id` (UUID)
- `wallet_address` (TEXT, unique)
- `email` (TEXT, optional)
- `face_token` (TEXT, mock)
- `face_verified` (BOOLEAN)

**candidates**
- `id` (UUID)
- `election_id` (UUID, FK)
- `name` (TEXT)
- `candidate_number` (INTEGER)
- `description` (TEXT)

**elections**
- `id` (UUID)
- `title` (TEXT)
- `description` (TEXT)
- `contract_address` (TEXT)

**votes** (Audit trail)
- `id` (UUID)
- `election_id` (UUID, FK)
- `voter_id` (UUID, FK)
- `candidate_number` (INTEGER)
- `tx_hash` (TEXT)

---

## 🧪 Testing

```bash
# Run frontend in dev mode
cd web
npm run dev

# Build for production
npm run build

# Lint code
npm run lint
```

### Test Accounts (Hardhat)
```
Admin:  0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
Voter1: 0x70997970C51812dc3A010C7d01b50e0d17dc79C8
Voter2: 0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC
```

---

## 🚧 Current Limitations (Demo Mode)

### Mock Features
- **Face Verification**: Simulated 2-second delay with random token
  - **Production**: Integrate FACEIO, CompreFace, or AWS Rekognition

### Missing Features
- **Voter Interface**: Only admin UI exists
  - **Todo**: Build voter voting page
- **Live Results**: No real-time vote count display
  - **Todo**: Add chart/graph visualization
- **Mobile App**: Web-only currently
  - **Todo**: React Native mobile app

---

## 🌐 Deployment

### Testnet (Sepolia)
```bash
# Get test ETH from faucet
# Configure hardhat.config.ts with Sepolia RPC

npx hardhat run scripts/deploy.ts --network sepolia
```

### Frontend (Netlify)
```bash
cd web
npm run build
netlify deploy --prod --dir=dist
```

### Production Considerations
- ⚠️ **Never use default Hardhat private keys**
- ⚠️ **Audit smart contract** before mainnet
- ⚠️ **Use Polygon/Arbitrum** for lower gas fees
- ⚠️ **Enable Supabase RLS** properly
- ⚠️ **Integrate real face recognition**

---

## 🔧 Configuration

### Environment Variables

**web/.env**
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key
VITE_CONTRACT_ADDRESS=0x...
```

**contracts/hardhat.config.ts**
```typescript
networks: {
  hardhat: { chainId: 31337 },
  sepolia: { 
    url: "https://sepolia.infura.io/v3/YOUR_KEY",
    accounts: ["YOUR_PRIVATE_KEY"]
  }
}
```

---

## 🐛 Troubleshooting

### "Contract not initialized"
- Check `VITE_CONTRACT_ADDRESS` is set in .env
- Verify Hardhat node is running
- Refresh browser after updating .env

### MetaMask transaction fails
- Check wallet has ETH for gas
- Verify connected to correct network (Chain ID 31337)
- Reset account in MetaMask advanced settings

### Database queries fail
- Check Supabase URL and anon key
- Verify RLS policies allow read/write
- Check browser network tab for errors

---

## 📝 License

MIT License - Free to use for educational/demo purposes.

---

## 👥 Client Requirements Met

✅ **Blockchain voting system** - Ganache/Hardhat + Solidity
✅ **MetaMask integration** - Wallet connection
✅ **Admin features** - Add candidates, verify voters
✅ **Voter registry** - On-chain registration
✅ **Face recognition** - Mock implementation (integration-ready)
✅ **Frontend** - React with modern UI
✅ **Database** - Supabase for off-chain data

---

## 🚀 Next Steps for Production

1. **Integrate Real Face Recognition**
   - Option A: FACEIO SDK (easiest, free tier)
   - Option B: CompreFace (self-hosted, unlimited)
   - Option C: AWS Rekognition (enterprise)

2. **Build Voter Interface**
   - Voting page with candidate selection
   - Face verification before vote
   - Transaction confirmation

3. **Add Results Visualization**
   - Real-time vote count charts
   - Winner announcement
   - Export results as PDF

4. **Security Hardening**
   - Smart contract audit
   - Penetration testing
   - Environment variable encryption

5. **Mobile Support**
   - Responsive design improvements
   - React Native app (optional)

---

## 💡 Architecture Diagram

```
┌─────────────────────────────────────────────────────────┐
│                     USER (Browser)                      │
│                     MetaMask Wallet                     │
└────────────────────┬────────────────────────────────────┘
                     │
                     ↓
┌─────────────────────────────────────────────────────────┐
│              FRONTEND (React + Vite)                    │
│  ┌──────────┬──────────┬──────────┬──────────┐        │
│  │Dashboard │  Voters  │Candidates│ Settings │        │
│  └──────────┴──────────┴──────────┴──────────┘        │
│       ↓               ↓                                 │
│  ┌─────────────┐  ┌─────────────┐                     │
│  │WalletStore  │  │ContractStore│                     │
│  └─────────────┘  └─────────────┘                     │
└─────────┬──────────────────┬───────────────────────────┘
          │                  │
          ↓                  ↓
┌─────────────────┐  ┌──────────────────────┐
│    SUPABASE     │  │  BLOCKCHAIN          │
│   (Database)    │  │  (Hardhat/Ethereum)  │
│                 │  │                      │
│ • voters        │  │  VoteRegistry.sol    │
│ • candidates    │  │  • addCandidate()    │
│ • elections     │  │  • registerVoter()   │
│ • votes         │  │  • vote()            │
│ • face_tokens   │  │  • getCandidate()    │
└─────────────────┘  └──────────────────────┘
```

---

**Built with ❤️ for decentralized democracy**

For issues or questions, check [DEPLOYMENT.md](./DEPLOYMENT.md) and [TESTING.md](./TESTING.md)
=======
# vote-dapp
Blockchain-based voting system using Solidity and Hardhat with facial authentication to ensure secure and transparent voting.
>>>>>>> eba68583a3492d1804ce2b6a68b781c42ba2e7d4
