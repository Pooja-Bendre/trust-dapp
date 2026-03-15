# 🛡️ TrustLaunch
### World's First Rug-Pull-Proof Token Launchpad on BNB Chain

<div align="center">

![BNB Chain](https://img.shields.io/badge/BNB%20Chain-Testnet%20Live-F0B90B?style=for-the-badge&logo=binance&logoColor=white)
![Solidity](https://img.shields.io/badge/Solidity-0.8.19-363636?style=for-the-badge&logo=solidity)
![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)

**"Where trust is not a promise — it's code."**

[🌐 Live Demo](https://trustlaunch.vercel.app) • [📹 Demo Video](https://youtu.be/z_0OjcYfQe0?si=eOJl-il4qWDDInGX)

</div>

---

## 🚨 The Problem

Every day, crypto investors lose **millions of dollars** to rug pulls. Founders take the money and disappear — leaving investors with nothing. In 2024 alone:

- **$2 billion+** lost to rug pulls globally
- **90%** of new token launches fail or scam within 3 months  
- **145 million** crypto users in India have zero protection
- Existing launchpads offer **no accountability** for founders

---

## 💡 The Solution

TrustLaunch makes rug pulls **mathematically impossible** through smart contracts on BNB Chain.

```
Founder wants to raise funds
         ↓
MUST lock 20% as collateral first  ← Can't skip this
         ↓
Community votes confidence (7 days) via Prediction Market
         ↓
AI Risk Scanner analyzes the project
         ↓
Funds raise only if community approves
         ↓
Money locked in smart contract vault
         ↓
Milestone 1 verified → 33% released to founder
Milestone 2 verified → 33% released
Milestone 3 verified → 34% released
         ↓
Founder disappears? → AUTO REFUND to all investors
                    + Collateral distributed to investors
```

### 🔒 Three Layers of Protection

| Layer | What It Does |
|-------|-------------|
| **Collateral Lock** | Founders lock 20% of raise target before fundraising starts |
| **Milestone Gates** | Funds release only after on-chain milestone verification |
| **Prediction Market** | Community stakes real BNB on project confidence |

---

## 🏆 Tracks It covered 

| Track | Our Implementation |
|-------|-------------------|
| 🚀 **Launchpads for Tokens** | Progressive Liquidity Unlock (PLU), milestone-gated fund release, post-launch investor dashboard, AI trust scoring |
| 🎲 **Prediction Market Infra** | Community votes YES/NO with staked BNB, wisdom-of-crowd confidence score, rewards for correct predictors |
| 💳 **Smart Collateral for Web3 Credit** | Non-custodial `CollateralVault.sol`, 20% founder collateral, automatic slash on project failure |
| 🔒 **Privacy Solutions** | Paymaster-based gas relayer, transaction privacy layer, wallet-to-exchange linkage protection |

---

## 🔗 Live Links

| Resource | Link |
|----------|------|
| 🌐 **Live App** | https://trustlaunch.vercel.app |
| 📹 **Demo Video** | https://youtu.be/z_0OjcYfQe0?si=eOJl-il4qWDDInGX |
| 💻 **GitHub** | https://github.com/Pooja-Bendre/trustlaunch |

---

## 📜 Smart Contracts — BSC Testnet (Chain ID: 97)
You can check the real transiction (testnet one)

## ✨ Key Features

- 🔒 **Collateral Vault** — Smart contract locks founder's 20% stake automatically
- 🤖 **AI Risk Scanner** — 5-dimension analysis: contract safety, team, tokenomics, community, market fit
- 🗳️ **Prediction Market** — Community stakes real BNB on YES/NO project confidence
- 🎯 **Milestone Tracker** — Visual timeline with on-chain verification proofs
- 📊 **Investor Dashboard** — Real-time portfolio, P&L, governance voting
- 🏆 **Trust Leaderboard** — On-chain reputation system with Diamond/Gold/Silver badges
- 🌙 **Dark/Light Mode** — Premium white & gold UI with smooth transitions
- 📱 **Mobile Responsive** — Works on all screen sizes
- 🎊 **Live Activity Ticker** — Real-time platform events scrolling at bottom
- 🐋 **Whale Alerts** — Notifications for large investments

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────┐
│              FRONTEND (React 18 + Vite)          │
│   Home | Explore | Invest | Launch | Dashboard   │
│              Leaderboard | AI Scanner            │
└──────────────────────┬──────────────────────────┘
                       │ ethers.js v6
                       ↓
┌─────────────────────────────────────────────────┐
│           METAMASK WALLET LAYER                  │
│         BSC Testnet (Chain ID: 97)              │
└──────────────────────┬──────────────────────────┘
                       │
          ┌────────────┼────────────┐
          ↓            ↓            ↓
┌──────────────┐ ┌──────────┐ ┌──────────────┐
│ TrustLaunch  │ │Collateral│ │ Prediction   │
│  (Main)      │→│  Vault   │ │   Market     │
│              │ │          │ │              │
│createProject │ │lockCollat│ │  castVote    │
│invest()      │ │eral()    │ │  getScore()  │
│releaseFunds()│ │slash()   │ │  reward()    │
└──────┬───────┘ └──────────┘ └──────────────┘
       │
       ↓
┌──────────────┐
│  Milestone   │
│   Oracle     │
│submitProof() │
│verifyProof() │
└──────────────┘
       │
       ↓
┌─────────────────────────────────────────────────┐
│            BNB SMART CHAIN TESTNET               │
│     All transactions verified on BSCScan         │
└─────────────────────────────────────────────────┘
```

---

## 👤 User Journey

```mermaid
graph TD
    A[Visit TrustLaunch] --> B[Connect MetaMask]
    B --> C{Are you a...}
    
    C -->|Founder| D[Fill Project Details]
    D --> E[Set Milestones]
    E --> F[Lock 20% Collateral]
    F --> G[MetaMask Confirms TX]
    G --> H[Project Created On-Chain ✅]
    
    C -->|Investor| I[Browse Projects]
    I --> J[Check AI Risk Score]
    J --> K[View Trust Meter]
    K --> L[Invest BNB]
    L --> M[MetaMask Confirms TX]
    M --> N[Investment Recorded On-Chain ✅]
    
    H --> O[Community Votes 7 Days]
    O --> P{70% Confidence?}
    P -->|Yes| Q[Fundraising Opens]
    P -->|No| R[Project Paused]
    
    N --> S[Founder Completes Milestone]
    S --> T[Submit Proof On-Chain]
    T --> U[Oracle Verifies]
    U --> V[Funds Released to Founder]
    
    S -->|Founder Disappears| W[30 Day Timeout]
    W --> X[Auto-Refund Triggered]
    X --> Y[Investors Get Money Back]
    X --> Z[Collateral Distributed to Investors]
```

---

## 🛠️ Tech Stack

**Frontend:**
- React 18 + Vite 5
- TailwindCSS (custom white/gold theme)
- Framer Motion (animations)
- Recharts (dashboard charts)
- Ethers.js v6 (blockchain)
- canvas-confetti (celebration effects)

**Smart Contracts:**
- Solidity 0.8.19
- Hardhat (compilation & deployment)
- OpenZeppelin (ReentrancyGuard, Ownable, Pausable)
- BNB Smart Chain

**Infrastructure:**
- BSC Testnet (development & demo)
- Vercel (frontend hosting)
- IPFS (milestone proof storage)
- BSCScan (transaction verification)

---

## 📁 Project Structure

```
trustlaunch/
├── src/
│   ├── components/
│   │   ├── layout/          # Navbar, Footer, LiveTicker
│   │   ├── ui/              # Buttons, Cards, Modals
│   │   ├── project/         # ProjectCard, TrustMeter
│   │   ├── prediction/      # VotingWidget, ConfidenceBar
│   │   ├── dashboard/       # Charts, Portfolio, Governance
│   │   └── ai/              # AIRiskScanner, RiskBadge
│   ├── pages/
│   │   ├── Home.jsx         # Landing page
│   │   ├── Explore.jsx      # Browse projects
│   │   ├── InvestPage.jsx   # Investment hub
│   │   ├── LaunchProject.jsx # 5-step wizard
│   │   ├── Dashboard.jsx    # Investor dashboard
│   │   └── Leaderboard.jsx  # Trust rankings
│   ├── hooks/
│   │   ├── useWallet.js     # MetaMask connection
│   │   └── useContract.js   # Smart contract calls
│   ├── context/
│   │   └── ProjectContext.jsx
│   └── utils/
│       └── contracts.js     # ABI & addresses
├── contracts/
│   ├── TrustLaunch.sol      # Main contract (invest, refund, milestones)
│   ├── CollateralVault.sol  # Founder collateral locking
│   ├── PredictionMarket.sol # Community YES/NO voting
│   └── MilestoneOracle.sol  # Milestone proof verification
├── scripts/
│   ├── deploy.js            # Deployment script
│   └── seed_txns.cjs        # Transaction seeding
├── docs/
│   ├── PROJECT.md           # Problem, solution, business model
│   ├── TECHNICAL.md         # Architecture & setup guide
│   └── EXTRAS.md            # Demo links
├── bsc.address              # All contract addresses
├── .env.example             # Environment template (no secrets)
├── hardhat.config.cjs       # Hardhat config (BSC Testnet + Mainnet)
└── README.md                # This file
```

---

## 🚀 Quick Start

### Prerequisites
```
Node.js v18+
MetaMask browser extension
Git
```

### 1. Clone & Install
```bash
git clone https://github.com/Pooja-Bendre/trustlaunch.git
cd trustlaunch
npm install
```

### 2. Environment Setup
```bash
cp .env.example .env
# Edit .env with your values
```

`.env` file:
```
PRIVATE_KEY=0x_your_metamask_private_key

VITE_CHAIN_ID=97
VITE_RPC_URL=https://data-seed-prebsc-1-s1.binance.org:8545

VITE_TRUSTLAUNCH_ADDRESS=0xd66d3180d28426370A77ca8EEED8667B07707FAf
VITE_COLLATERAL_VAULT_ADDRESS=0xBBA1f50d10226Ef0d55D4ac8C7AeA480079eFDB8
VITE_PREDICTION_MARKET_ADDRESS=0x2fA21aa53Fc0Bfc124bbc5D2728E0c46336548A8
VITE_MILESTONE_ORACLE_ADDRESS=0xa6148B0e16adaB92824600e3a009Af329A156b83
```

### 3. Run Development Server
```bash
npm run dev
```
Open: **http://localhost:3000**

### 4. Connect MetaMask
- Network: BSC Testnet (Chain ID: 97)
- RPC: https://data-seed-prebsc-1-s1.binance.org:8545
- Get free tBNB: https://testnet.bnbchain.org/faucet-smart

### 5. Deploy Contracts (optional — already deployed)
```bash
npx hardhat compile
npx hardhat run scripts/deploy.js --network bscTestnet
```

---

## 🔑 Smart Contract Functions

### TrustLaunch.sol
```solidity
createProject(name, category, targetRaise, duration, 
              milestones[], percentages[], dates[]) payable
invest(projectId) payable
releaseMilestoneFunds(projectId, milestoneIndex)
triggerRefund(projectId)
getProject(projectId) view
```

### CollateralVault.sol
```solidity
lockCollateral(projectId) payable        // Called by TrustLaunch
releaseToFounder(projectId)              // On project success
slashCollateral(projectId, investors[])  // On project failure
getCollateral(projectId) view
```

### PredictionMarket.sol
```solidity
castVote(projectId, option) payable  // 0=YES, 1=NO
getConfidenceScore(projectId) view   // Returns 0-100
```

### MilestoneOracle.sol
```solidity
submitProof(projectId, milestoneId, ipfsHash, description)
verifyProof(projectId, milestoneId)
addOracle(address)
removeOracle(address)
```

---

## 💰 Business Model

| Revenue Stream | Details |
|---------------|---------|
| **Platform Fee** | 2% on every milestone fund release (built into smart contract) |
| **Premium Listings** | Featured project placement |
| **Prediction Market** | Small % of staking volume |

We only earn when founders **successfully complete milestones** — our incentives align with investors.

---

## 🗺️ Roadmap

**Phase 1 — Hackathon (Feb 2026) ✅ DONE**
- [x] 4 smart contracts deployed on BSC Testnet
- [x] Full React frontend (7 pages)
- [x] MetaMask integration
- [x] AI risk scanner
- [x] Prediction market voting

**Phase 2 — MVP (Mar–Apr 2026)**
- [ ] BSC Mainnet deployment
- [ ] Real AI scanner (GPT-4)
- [ ] KYC for founders
- [ ] Mobile app

**Phase 3 — Growth (May–Aug 2026)**
- [ ] opBNB deployment
- [ ] Greenfield integration
- [ ] BEP-20 governance token
- [ ] DAO voting

**Phase 4 — Scale (2027)**
- [ ] Multi-chain (Polygon, Arbitrum)
- [ ] $1B TVL target
- [ ] BNB Builder Fund application

---

## 🎯 Market Opportunity

- **$50 billion** — Global launchpad market size
- **145 million** — Crypto users in India
- **$2 billion+** — Lost to rug pulls annually (the problem we solve)
- **0** — Existing rug-pull-proof launchpads on BNB Chain (our opportunity)

---

## 🧪 Testing

```bash
# Run contract tests
npx hardhat test

# Check coverage
npx hardhat coverage

# Generate seed transactions on testnet
npx hardhat run scripts/seed_txns.cjs --network bscTestnet
```

---

## 🌐 Deployment

### Frontend (Vercel)
```bash
npm run build
vercel --prod
```

### Contracts (BSC Mainnet — when ready)
```bash
# Update .env: VITE_CHAIN_ID=56
npx hardhat run scripts/deploy.js --network bscMainnet
```

---

## 🔒 Security

- `ReentrancyGuard` on all payable functions
- `Ownable` for admin function protection  
- `Pausable` for emergency stops
- OpenZeppelin battle-tested standards
- No hardcoded secrets (`.env.example` provided)
- `.gitignore` excludes `.env` and private keys

---


## 📄 License

MIT License — see [LICENSE](LICENSE) file for details.

---


<div align="center">

**TrustLaunch — Making crypto trustworthy, one smart contract at a time.**

⭐ Star this repo if you believe in rug-pull-proof fundraising!

</div>
