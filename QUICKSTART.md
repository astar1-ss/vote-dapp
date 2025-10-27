# ⚡ Quick Start - 5 Minutes to Running App

Get the voting system running in **5 simple steps**.

---

## Step 1: Start Blockchain (30 seconds)

Open **Terminal 1**:

```bash
cd contracts
npm run node
```

✅ **Success**: You'll see accounts and "Started HTTP and WebSocket JSON-RPC server"

**Keep this terminal open!**

---

## Step 2: Deploy Contract (30 seconds)

Open **Terminal 2** (new terminal):

```bash
cd contracts
npm run deploy
```

✅ **Success**: You'll see:
```
✅ VoteRegistry deployed to: 0x5FbDB2315678afecb367f032d93F642f64180aa3
```

**📝 Copy the contract address!**

---

## Step 3: Configure Frontend (30 seconds)

Open `web/.env` and paste the contract address:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key_here

VITE_CONTRACT_ADDRESS=0x5FbDB2315678afecb367f032d93F642f64180aa3  ← PASTE HERE
```

Save the file.

---

## Step 4: Start Frontend (1 minute)

In **Terminal 2** (or new terminal):

```bash
cd web
npm run dev
```

✅ **Success**: Open **http://localhost:5173**

---

## Step 5: Connect MetaMask (2 minutes)

### 5a. Add Hardhat Network

1. Open MetaMask
2. Click network dropdown
3. Click **"Add Network"** → **"Add a network manually"**
4. Enter:
   - **Network Name**: `Hardhat Local`
   - **RPC URL**: `http://127.0.0.1:8545`
   - **Chain ID**: `31337`
   - **Currency**: `ETH`
5. Click **Save**

### 5b. Import Admin Account

1. Click account icon → **"Add account or hardware wallet"** → **"Import account"**
2. Paste private key:
   ```
   0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
   ```
3. Click **Import**

⚠️ **This is a test account only - NEVER use in production!**

### 5c. Connect to App

1. In the app (http://localhost:5173), click **"Connect MetaMask"**
2. Approve connection
3. ✅ **Success**: Your wallet address appears in the sidebar

---

## ✅ You're Done!

### Now Try:

**Create an Election**:
1. Go to **Settings** page
2. Enter title: "Test Election 2025"
3. Click **Create Election**

**Add Candidates**:
1. Go to **Candidates** page
2. Add "Alice", "Bob", "Charlie"
3. Confirm each in MetaMask

**Register Voters**:
1. Go to **Voter Registry**
2. Add address: `0x70997970C51812dc3A010C7d01b50e0d17dc79C8`
3. Click **"Verify Face"** to simulate face auth

**Check Dashboard**:
- View all stats updating in real-time

---

## 🐛 Troubleshooting

### "Cannot find module"
```bash
cd contracts
npm install

cd ../web
npm install
```

### MetaMask not connecting
1. Make sure you're on "Hardhat Local" network
2. Try refreshing the page
3. Check MetaMask is unlocked

### Contract error
1. Make sure Terminal 1 (blockchain) is still running
2. Copy the EXACT contract address from deploy output
3. Restart frontend: Ctrl+C then `npm run dev`

---

## 📚 Next Steps

- **Full Docs**: See [DEPLOYMENT.md](./DEPLOYMENT.md)
- **Testing Guide**: See [TESTING.md](./TESTING.md)
- **Main README**: See [README.md](./README.md)

---

**🎉 Happy Voting!**
