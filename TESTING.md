# 🧪 Testing Guide - Blockchain Voting DApp

Complete testing guide for developers and QA.

---

## 🎯 Test Scenarios

### Scenario 1: Admin Setup Flow

**Objective**: Set up complete election as admin

**Prerequisites**:
- MetaMask connected with admin account
- Contract deployed
- Frontend running

**Steps**:

1. **Create Election**
   - Navigate to Settings
   - Fill in: Title = "Test Election 2025"
   - Click "Create Election"
   - ✅ **Expected**: Toast "Election Created", election appears in list

2. **Set Election Window**
   - Enter start date: Today
   - Enter start time: Current time
   - Enter end date: Tomorrow
   - Enter end time: Same time
   - Click "Set Election Window"
   - ✅ **Expected**: MetaMask popup, transaction confirmation, success toast

3. **Add Candidates**
   - Navigate to Candidates
   - Add candidate: "Alice"
   - Click "Add Candidate"
   - ✅ **Expected**: MetaMask confirmation, candidate appears with #1
   - Repeat for "Bob" (#2) and "Charlie" (#3)
   - ✅ **Expected**: All 3 candidates visible, numbered 1-3

4. **Register Voters**
   - Navigate to Voter Registry
   - Add voter: `0x70997970C51812dc3A010C7d01b50e0d17dc79C8`
   - Click "Register Voter"
   - ✅ **Expected**: MetaMask confirmation, voter appears in list
   - Repeat for 2-3 more addresses

5. **Verify Voter Faces**
   - Click "Verify Face" next to a voter
   - Click "Start Verification"
   - ✅ **Expected**: Loading animation for 2 seconds
   - ✅ **Expected**: Green checkmark, "Identity verified" message
   - ✅ **Expected**: Voter row shows verified status

6. **Check Dashboard**
   - Navigate to Dashboard
   - ✅ **Expected**: Stats show:
     - Total Voters: 3+
     - Candidates: 3
     - On-Chain Candidates: 3
     - Votes Cast: 0
   - ✅ **Expected**: Voter status shows verified/pending counts

---

### Scenario 2: Wallet Connection

**Objective**: Test wallet connectivity

**Steps**:

1. **Connect Wallet**
   - Refresh page (clear MetaMask connection)
   - Click "Connect MetaMask" in sidebar
   - ✅ **Expected**: MetaMask popup requesting connection
   - Approve connection
   - ✅ **Expected**: Wallet address shown in sidebar
   - ✅ **Expected**: Chain ID displayed

2. **Switch Networks**
   - In MetaMask, switch to Ethereum Mainnet
   - ✅ **Expected**: Chain ID updates in UI
   - Switch back to Hardhat Local (31337)
   - ✅ **Expected**: Chain ID shows 31337

3. **Switch Accounts**
   - In MetaMask, switch to different account
   - ✅ **Expected**: Wallet address updates in UI

---

### Scenario 3: Error Handling

**Objective**: Test error states and validations

**Steps**:

1. **Add Candidate Without Name**
   - Navigate to Candidates
   - Leave name field empty
   - Click "Add Candidate"
   - ✅ **Expected**: Error toast "Candidate name is required"

2. **Register Voter Without Wallet**
   - Navigate to Voter Registry
   - Leave wallet address empty
   - Click "Register Voter"
   - ✅ **Expected**: Validation error

3. **Use Without Wallet Connection**
   - Disconnect MetaMask
   - Try to add candidate
   - ✅ **Expected**: Warning "Connect wallet to add candidates on blockchain"
   - ✅ **Expected**: Candidate added to database only

4. **Set Invalid Election Window**
   - Navigate to Settings
   - Set end time before start time
   - Click "Set Election Window"
   - ✅ **Expected**: Error "End time must be after start time"

---

### Scenario 4: Blockchain Integration

**Objective**: Verify blockchain reads/writes

**Steps**:

1. **Add Candidate to Blockchain**
   - Open browser DevTools (F12) → Console
   - Navigate to Candidates
   - Add candidate "Test Candidate"
   - ✅ **Expected**: Console log: "✅ Candidate added: Test Candidate ID: X"
   - ✅ **Expected**: MetaMask transaction

2. **Register Voter on Blockchain**
   - Navigate to Voter Registry
   - Add voter
   - Check Hardhat node terminal
   - ✅ **Expected**: Transaction logged with gas usage

3. **Check On-Chain Data**
   - Open browser console
   - Run:
     ```javascript
     const contract = window.__contract // (You'd need to expose this for testing)
     const count = await contract.candidateCount()
     console.log('Candidate count:', count)
     ```
   - ✅ **Expected**: Count matches UI

---

### Scenario 5: Face Verification Mock

**Objective**: Test mock face authentication

**Steps**:

1. **Verify Face for New Voter**
   - Navigate to Voter Registry
   - Add new voter
   - Click "Verify Face"
   - ✅ **Expected**: Modal opens with camera icon

2. **Start Verification**
   - Click "Start Verification"
   - ✅ **Expected**: Button shows "Verifying Face..." with spinner
   - Wait 2 seconds
   - ✅ **Expected**: Success message appears
   - ✅ **Expected**: Toast notification "Face Verified"

3. **Check Database**
   - Open Supabase dashboard
   - Go to Table Editor → voters
   - ✅ **Expected**: `face_verified` = true
   - ✅ **Expected**: `face_token` contains generated token

4. **Verify Already Verified Voter**
   - Try to verify same voter again
   - ✅ **Expected**: No "Verify Face" button shown

---

### Scenario 6: Real-time Updates

**Objective**: Test data synchronization

**Steps**:

1. **Dashboard Stats Update**
   - Open Dashboard
   - Note current stats
   - Open Voter Registry in new tab
   - Add new voter
   - Return to Dashboard tab
   - Refresh page
   - ✅ **Expected**: Voter count increased

2. **Election List Update**
   - Go to Settings
   - Create new election
   - ✅ **Expected**: Election appears immediately in list below

---

### Scenario 7: UI/UX Testing

**Objective**: Verify user interface quality

**Steps**:

1. **Navigation**
   - Click all sidebar links
   - ✅ **Expected**: Active state highlights correctly
   - ✅ **Expected**: All pages load without errors

2. **Responsive Design**
   - Resize browser to mobile size (375px)
   - ✅ **Expected**: Sidebar hidden on mobile (if implemented)
   - ✅ **Expected**: Forms stack vertically
   - ✅ **Expected**: All content readable

3. **Loading States**
   - Add candidate
   - ✅ **Expected**: Button shows "Adding Candidate..." with spinner
   - ✅ **Expected**: Button disabled during loading

4. **Toast Notifications**
   - Perform any action
   - ✅ **Expected**: Toast appears in top-right
   - ✅ **Expected**: Auto-dismisses after 4 seconds
   - ✅ **Expected**: Can manually dismiss with X button

---

## 🧪 Automated Testing (Future)

### Unit Tests
```bash
# Frontend tests (not yet implemented)
cd web
npm test

# Contract tests (not yet implemented)
cd contracts
npx hardhat test
```

### Recommended Test Coverage:
- Contract functions (addCandidate, registerVoter, vote)
- Supabase hooks
- Wallet connection logic
- Form validation

---

## 🐛 Known Issues

### Issue 1: MetaMask Nonce Error
**Problem**: "nonce too high" error after restarting Hardhat
**Solution**: Reset MetaMask account:
1. Settings → Advanced → Clear activity tab data
2. Refresh page and reconnect

### Issue 2: Contract Not Loading
**Problem**: Dashboard shows "Initializing smart contract..."
**Solution**: 
1. Check `VITE_CONTRACT_ADDRESS` in .env
2. Verify Hardhat node is running
3. Check browser console for errors

### Issue 3: Face Verification Doesn't Save
**Problem**: Verification completes but voter still shows unverified
**Solution**: Check Supabase RLS policies allow updates

---

## ✅ Test Checklist

### Pre-Deployment Checklist

- [ ] All pages load without errors
- [ ] Wallet connection works
- [ ] Can create election
- [ ] Can add candidates (blockchain + database)
- [ ] Can register voters (blockchain + database)
- [ ] Face verification mock works
- [ ] Dashboard stats accurate
- [ ] All forms validate correctly
- [ ] Error states display properly
- [ ] Loading states work
- [ ] Toast notifications appear/dismiss
- [ ] MetaMask transactions confirm
- [ ] Hardhat node logs transactions
- [ ] Supabase data persists
- [ ] Browser console has no errors
- [ ] Mobile view responsive (optional)

---

## 🔍 Debugging Tips

### Browser Console
```javascript
// Check if wallet connected
console.log('Account:', window.ethereum?.selectedAddress)

// Check contract address
console.log('Contract:', import.meta.env.VITE_CONTRACT_ADDRESS)

// Check Supabase client
console.log('Supabase URL:', import.meta.env.VITE_SUPABASE_URL)
```

### Hardhat Node Logs
- Transaction hashes
- Gas usage
- Error messages
- Contract events

### Network Tab (F12)
- Supabase API calls
- Response errors
- Request payloads

---

## 📊 Performance Testing

### Metrics to Check:
- Page load time: < 2 seconds
- Wallet connection: < 1 second
- Contract transaction: 2-5 seconds (local)
- Face verification mock: 2 seconds (intentional)
- Database queries: < 500ms

---

**Testing Complete! 🎉**

If all scenarios pass, your app is ready for demo/staging deployment.
