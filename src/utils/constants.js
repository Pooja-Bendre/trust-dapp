// Network Configuration
export const NETWORKS = {
  BSC_TESTNET: {
    chainId: '0x61', // 97 in hex
    chainIdNumber: 97,
    chainName: 'BNB Smart Chain Testnet',
    nativeCurrency: {
      name: 'BNB',
      symbol: 'BNB',
      decimals: 18,
    },
    rpcUrls: ['https://data-seed-prebsc-1-s1.binance.org:8545'],
    blockExplorerUrls: ['https://bscscan.com'],
  },
  BSC_MAINNET: {
    chainId: '0x38', // 56 in hex
    chainIdNumber: 56,
    chainName: 'BNB Smart Chain Mainnet',
    nativeCurrency: {
      name: 'BNB',
      symbol: 'BNB',
      decimals: 18,
    },
    rpcUrls: ['https://bsc-dataseed.binance.org/'],
    blockExplorerUrls: ['https://bscscan.com'],
  },
};

// Contract Addresses — BSC Testnet deployment (2026-02-27)
// Env vars override these when set in Vercel / .env
export const CONTRACT_ADDRESSES = {
  TRUSTLAUNCH:      import.meta.env.VITE_TRUSTLAUNCH_ADDRESS      || '0xd66d3180d28426370A77ca8EEED8667B07707FAf',
  COLLATERAL_VAULT: import.meta.env.VITE_COLLATERAL_VAULT_ADDRESS || '0xBBA1f50d10226Ef0d55D4ac8C7AeA480079eFDB8',
  PREDICTION_MARKET:import.meta.env.VITE_PREDICTION_MARKET_ADDRESS|| '0x2fA21aa53Fc0Bfc124bbc5D2728E0c46336548A8',
  MILESTONE_ORACLE: import.meta.env.VITE_MILESTONE_ORACLE_ADDRESS || '0xa6148B0e16adaB92824600e3a009Af329A156b83',
};

// App Constants
export const CONSTANTS = {
  COLLATERAL_PERCENTAGE: 20, // Founders must lock 20% of target
  MIN_INVESTMENT: 0.1, // BNB — must match TrustLaunch.sol MIN_INVESTMENT (0.1 ether)
  MAX_INVESTMENT: 100, // BNB
  VOTE_DURATION_DAYS: 7,
  MILESTONE_DEADLINE_EXTENSION_DAYS: 30,
  WHALE_THRESHOLD: 5, // BNB - trigger whale alert
  BNB_TO_USD: 300, // Mock exchange rate
  BNB_TO_INR: 25000, // Mock exchange rate
};

// Project Categories
export const CATEGORIES = [
  'All',
  'DeFi',
  'Social',
  'GameFi',
  'Education',
  'Infrastructure',
  'Healthcare',
  'RealFi',
  'Environment',
  'AI',
  'Other',
];

// Risk Levels
export const RISK_LEVELS = {
  LOW: {
    label: 'LOW',
    color: 'emerald',
    min: 70,
    max: 100,
  },
  MEDIUM: {
    label: 'MEDIUM',
    color: 'amber',
    min: 40,
    max: 69,
  },
  HIGH: {
    label: 'HIGH',
    color: 'ruby',
    min: 0,
    max: 39,
  },
};

// Milestone Status
export const MILESTONE_STATUS = {
  LOCKED: 'locked',
  ACTIVE: 'active',
  COMPLETED: 'completed',
  DELAYED: 'delayed',
  FAILED: 'failed',
};

// Project Status
export const PROJECT_STATUS = {
  ACTIVE: 'active',
  FUNDED: 'funded',
  COMPLETED: 'completed',
  REFUNDED: 'refunded',
};

// Trust Score Badges
export const TRUST_BADGES = {
  DIAMOND: { label: 'Diamond Crown', emoji: '💎', minScore: 4.8 },
  GOLD: { label: 'Gold Shield', emoji: '🏆', minScore: 4.0 },
  SILVER: { label: 'Silver Shield', emoji: '🥈', minScore: 3.0 },
  BRONZE: { label: 'Bronze Shield', emoji: '🥉', minScore: 0 },
};

// Route Paths
export const ROUTES = {
  HOME: '/',
  EXPLORE: '/explore',
  PROJECT_DETAIL: '/project/:id',
  LAUNCH: '/launch',
  INVESTOR_DASHBOARD: '/dashboard/investor',
  FOUNDER_DASHBOARD: '/dashboard/founder',
  LEADERBOARD: '/leaderboard',
};

// Local Storage Keys
export const STORAGE_KEYS = {
  WALLET_CONNECTED: 'trustlaunch_wallet_connected',
  WALLET_ADDRESS: 'trustlaunch_wallet_address',
  DARK_MODE: 'trustlaunch_dark_mode',
  USER_TYPE: 'trustlaunch_user_type', // 'investor' or 'founder'
};

// Toast Messages
export const TOAST_MESSAGES = {
  WALLET_CONNECTED: 'Wallet connected successfully! 🎉',
  WALLET_DISCONNECTED: 'Wallet disconnected',
  WRONG_NETWORK: 'Please switch to BSC Testnet (Chain ID 97)',
  INVESTMENT_SUCCESS: 'Investment successful! 🚀',
  INVESTMENT_ERROR: 'Investment failed. Please try again.',
  VOTE_SUCCESS: 'Vote cast successfully! 🗳️',
  COLLATERAL_LOCKED: 'Collateral locked! Project submitted. 🎊',
  MILESTONE_SUBMITTED: 'Milestone proof submitted for review ✅',
  TRANSACTION_PENDING: 'Transaction pending...',
};

// Social Links
export const SOCIAL_LINKS = {
  TWITTER: 'https://twitter.com/trustlaunch',
  TELEGRAM: 'https://t.me/trustlaunch',
  DISCORD: 'https://discord.gg/trustlaunch',
  GITHUB: 'https://github.com/trustlaunch',
  MEDIUM: 'https://medium.com/@trustlaunch',
};

// Chart Colors
export const CHART_COLORS = {
  gold: '#D4AF37',
  sapphire: '#3B82F6',
  emerald: '#10B981',
  ruby: '#EF4444',
  amber: '#F59E0B',
  purple: '#A855F7',
  pink: '#EC4899',
};

export default CONSTANTS;
