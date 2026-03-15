# 🔧 TrustLaunch — Technical Documentation
//
## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────┐
│                   USER INTERFACE                     │
│         React 18 + Vite + TailwindCSS               │
│    Home | Explore | Launch | Dashboard | Leaderboard │
└──────────────────────┬──────────────────────────────┘
                       │ Ethers.js v6
                       ↓
┌─────────────────────────────────────────────────────┐
│                  WEB3 LAYER                          │
│              MetaMask Wallet                         │
│         BSC Testnet (Chain ID: 97)                  │
│         BSC Mainnet (Chain ID: 56)                  │
└──────────────────────┬──────────────────────────────┘
                       │
                       ↓
┌─────────────────────────────────────────────────────┐
│              SMART CONTRACT LAYER                    │
│                                                      │
│  ┌─────────────┐    ┌──────────────────┐            │
│  │ TrustLaunch │───▶│ CollateralVault  │            │
│  │  (Main)     │    │ (Locks founder   │            │
│  │             │    │  20% collateral) │            │
│  └──────┬──────┘    └──────────────────┘            │
│         │                                            │
│         ├──────────▶┌──────────────────┐            │
│         │           │ PredictionMarket │            │
│         │           │ (Community votes)│            │
│         │           └──────────────────┘            │
│         │                                            │
│         └──────────▶┌──────────────────┐            │
│                     │ MilestoneOracle  │            │
│                     │ (Verifies proofs)│            │
│                     └──────────────────┘            │
└─────────────────────────────────────────────────────┘
                       │
                       ↓
┌─────────────────────────────────────────────────────┐
│              BNB SMART CHAIN                         │
│         Transactions recorded permanently            │
│         Verified on testnet.bscscan.com             │
└─────────────────────────────────────────────────────┘
```

---

## 📊 User Journey (Mermaid Diagram)

```mermaid
graph TD
    A[User visits TrustLaunch] --> B{Who are you?}
    
    B -->|Founder| C[Connect MetaMask]
    B -->|Investor| D[Connect MetaMask]
    
    C --> E[Fill project details]
    E --> F[Set milestones]
    F --> G[Lock 20% collateral]
    G --> H{MetaMask confirms?}
    H -->|Yes| I[Project created on-chain]
    H -->|No| G
    
    D --> J[Browse projects]
    J --> K[Check Trust Score]
    K --> L[View AI Risk Report]
    L --> M{Trust the project?}
    M -->|Yes| N[Invest BNB]
    N --> O{MetaMask confirms?}
    O -->|Yes| P[Investment recorded on-chain]
    O -->|No| N
    M -->|No| Q[Vote NO in prediction market]
    
    I --> R[Community votes 7 days]
    R --> S{70% confidence?}
    S -->|Yes| T[Fundraising opens]
    S -->|No| U[Project paused]
    
    P --> V[Founder hits milestone]
    V --> W[Submit proof on-chain]
    W --> X[Community verifies]
    X --> Y[Funds released to founder]
    
    Y --> Z{All milestones done?}
    Z -->|Yes| AA[Collateral returned to founder]
    Z -->|No| V
    
    V -->|Founder disappears| AB[30 days timeout]
    AB --> AC[Auto-refund triggered]
    AC --> AD[Investors get money back]
    AC --> AE[Collateral distributed to investors]
```

---

## 🔐 Smart Contract Details

### Contract 1: TrustLaunch.sol (Main)

**Purpose:** Central contract managing projects, investments, milestones

**Key Functions:**
```solidity
// Create project with collateral
createProject(name, target, milestoneNames[], milestonePercents[]) payable

// Invest in a project
invest(projectId) payable

// Release funds after milestone verified
releaseMilestoneFunds(projectId, milestoneIndex)

// Trigger refund if project abandoned
triggerRefund(projectId)

// Read project data
getProject(projectId) view
getInvestment(projectId, investor) view
```

**Security Features:**
- `ReentrancyGuard` — prevents reentrancy attacks
- `Ownable` — admin functions protected
- `Pausable` — emergency stop capability
- Custom errors for gas efficiency

---

### Contract 2: CollateralVault.sol

**Purpose:** Holds founder collateral safely

**Key Functions:**
```solidity
// Lock collateral (called by TrustLaunch)
lockCollateral(projectId) payable

// Return to founder after success
releaseToFounder(projectId)

// Distribute to investors after failure
slashCollateral(projectId, investors[], amounts[])

// Check locked amount
getCollateral(projectId) view
```

---

### Contract 3: PredictionMarket.sol

**Purpose:** Community confidence voting

**Key Functions:**
```solidity
// Open vote for project
openVote(projectId, durationDays)

// Cast vote with staked BNB
castVote(projectId, isYes) payable

// Get current confidence score (0-100)
getConfidenceScore(projectId) view
```

---

### Contract 4: MilestoneOracle.sol

**Purpose:** Records and verifies milestone proofs

**Key Functions:**
```solidity
// Founder submits proof
submitProof(projectId, milestoneId, ipfsHash, description)

// Admin verifies proof
verifyProof(projectId, milestoneId)

// Reject with reason
rejectProof(projectId, milestoneId, reason)
```

---

## 🌊 Data Flow

```
1. FOUNDER FLOW:
   Founder → createProject() → CollateralVault.lockCollateral()
                             → PredictionMarket.openVote()
                             → Event: ProjectCreated emitted
                             → BSCScan records transaction

2. INVESTOR FLOW:
   Investor → invest() → funds held in TrustLaunch contract
                       → Event: InvestmentMade emitted
                       → Dashboard updates in real-time

3. MILESTONE FLOW:
   Founder → submitProof() → MilestoneOracle records IPFS hash
   Admin → verifyProof()   → Confirmation on-chain
   Admin → releaseMilestoneFunds() → BNB sent to founder
                                   → 2% fee to platform
                                   → Event: FundsReleased

4. REFUND FLOW (if founder abandons):
   Admin → triggerRefund() → All investor funds returned
                           → CollateralVault.slashCollateral()
                           → Collateral distributed to investors
```

---

## 🚀 Setup & Run Instructions

### Requirements
```
Node.js: v18 or higher
npm: v9 or higher
MetaMask: Chrome extension
Git: Any recent version
```

### Step 1: Clone Repository
```bash
git clone https://github.com/YOURNAME/trustlaunch.git
cd trustlaunch
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Environment Setup
```bash
# Copy template
cp .env.example .env

# Edit .env with your values
notepad .env   # Windows
nano .env      # Mac/Linux
```

Add these values:
```
PRIVATE_KEY=0x...your_metamask_private_key
VITE_CHAIN_ID=97
VITE_RPC_URL=https://data-seed-prebsc-1-s1.binance.org:8545
```

### Step 4: Compile Contracts
```bash
npx hardhat compile
```

Expected output:
```
Compiled 4 Solidity files successfully
```

### Step 5: Deploy to BSC Testnet
```bash
npx hardhat run scripts/deploy.js --network bscTestnet
```

Expected output:
```
✅ CollateralVault: 0x...
✅ PredictionMarket: 0x...
✅ MilestoneOracle: 0x...
✅ TrustLaunch: 0x...
✅ .env updated automatically!
```

### Step 6: Start Frontend
```bash
npm run dev
```

Open: `http://localhost:3000`

### Step 7: Connect MetaMask
```
1. Click "Connect Wallet" in app
2. MetaMask opens → Click Connect
3. Switch to BSC Testnet (Chain ID: 97)
4. Get test BNB: https://testnet.bnbchain.org/faucet-smart
```

---

## 🧪 Running Tests

```bash
# Run all tests
npx hardhat test

# Run specific test
npx hardhat test test/TrustLaunch.test.js

# Check coverage
npx hardhat coverage
```

---

## 🌐 Deployment (Production)

### BSC Mainnet
```bash
# Change .env
VITE_CHAIN_ID=56

# Deploy
npx hardhat run scripts/deploy.js --network bscMainnet
```

### Vercel (Frontend)
```bash
# Build
npm run build

# Deploy
npx vercel --prod
```

---

## 🔍 Verify Transactions

After any transaction, verify on BSCScan:

```
Testnet: https://testnet.bscscan.com
Mainnet: https://bscscan.com

Search by:
- Wallet address
- Contract address  
- Transaction hash
```

---

## 🐛 Troubleshooting

| Problem | Solution |
|---------|----------|
| `Nothing to compile` | Check `hardhat.config.cjs` paths section |
| `Invalid private key` | Make sure key starts with `0x` |
| MetaMask wrong network | Switch to BSC Testnet (Chain ID: 97) |
| Insufficient funds | Get tBNB from faucet |
| Transaction failed | Need minimum 0.1 BNB + gas |
| Port in use | `npx kill-port 3000` then `npm run dev` |
