// Format BNB amounts
export const formatBNB = (amount, decimals = 2) => {
  if (!amount && amount !== 0) return '0.00';
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  return num.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
};

// Format USD amounts
export const formatUSD = (amount, decimals = 2) => {
  if (!amount && amount !== 0) return '$0.00';
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(num);
};

// Format INR amounts
export const formatINR = (amount, decimals = 2) => {
  if (!amount && amount !== 0) return '₹0.00';
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(num);
};

// Format large numbers with K, M, B suffixes
export const formatCompactNumber = (num) => {
  if (!num && num !== 0) return '0';
  const number = typeof num === 'string' ? parseFloat(num) : num;
  
  if (number >= 1e9) {
    return (number / 1e9).toFixed(1) + 'B';
  }
  if (number >= 1e6) {
    return (number / 1e6).toFixed(1) + 'M';
  }
  if (number >= 1e3) {
    return (number / 1e3).toFixed(1) + 'K';
  }
  return number.toFixed(0);
};

// Truncate wallet address
export const truncateAddress = (address, startChars = 6, endChars = 4) => {
  if (!address) return '';
  if (address.length <= startChars + endChars) return address;
  return `${address.slice(0, startChars)}...${address.slice(-endChars)}`;
};

// Format percentage
export const formatPercentage = (value, decimals = 0) => {
  if (!value && value !== 0) return '0%';
  const num = typeof value === 'string' ? parseFloat(value) : value;
  return `${num.toFixed(decimals)}%`;
};

// Format date
export const formatDate = (date) => {
  if (!date) return '';
  const d = typeof date === 'string' ? new Date(date) : date;
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(d);
};

// Format relative time (e.g., "2 hours ago")
export const formatRelativeTime = (date) => {
  if (!date) return '';
  const d = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const diffMs = now - d;
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSecs < 60) return `${diffSecs} sec${diffSecs !== 1 ? 's' : ''} ago`;
  if (diffMins < 60) return `${diffMins} min${diffMins !== 1 ? 's' : ''} ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
  if (diffDays < 30) return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;
  
  return formatDate(d);
};

// Calculate days remaining
export const getDaysRemaining = (endDate) => {
  if (!endDate) return 0;
  const end = typeof endDate === 'string' ? new Date(endDate) : endDate;
  const now = new Date();
  const diffMs = end - now;
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  return Math.max(0, diffDays);
};

// Format countdown timer (DD:HH:MM:SS)
export const formatCountdown = (endDate) => {
  if (!endDate) return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  
  const end = typeof endDate === 'string' ? new Date(endDate) : endDate;
  const now = new Date();
  const diffMs = Math.max(0, end - now);
  
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diffMs % (1000 * 60)) / 1000);
  
  return { days, hours, minutes, seconds };
};

// Get risk level from score
export const getRiskLevel = (score) => {
  if (score >= 70) return 'LOW';
  if (score >= 40) return 'MEDIUM';
  return 'HIGH';
};

// Get risk color from score
export const getRiskColor = (score) => {
  if (score >= 70) return 'emerald';
  if (score >= 40) return 'amber';
  return 'ruby';
};

// Get trust badge from score
export const getTrustBadge = (score) => {
  if (score >= 4.8) return { label: 'Diamond Crown', emoji: '💎' };
  if (score >= 4.0) return { label: 'Gold Shield', emoji: '🏆' };
  if (score >= 3.0) return { label: 'Silver Shield', emoji: '🥈' };
  return { label: 'Bronze Shield', emoji: '🥉' };
};

// Format transaction hash
export const formatTxHash = (hash, startChars = 10, endChars = 8) => {
  if (!hash) return '';
  if (hash.length <= startChars + endChars) return hash;
  return `${hash.slice(0, startChars)}...${hash.slice(-endChars)}`;
};

// Generate BSCScan link
export const getBSCScanLink = (hash, type = 'tx', isMainnet = false) => {
  const baseUrl = 'https://bscscan.com';
  return `${baseUrl}/${type}/${hash}`;
};

// Calculate funding percentage
export const calculateFundingPercentage = (raised, target) => {
  if (!target || target === 0) return 0;
  return Math.min(100, (raised / target) * 100);
};

// Generate gradient from name (for project avatars)
export const generateGradient = (name) => {
  if (!name) return 'linear-gradient(135deg, #D4AF37, #F0D060)';
  
  const gradients = [
    'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
    'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
    'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
    'linear-gradient(135deg, #30cfd0 0%, #330867 100%)',
    'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
    'linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)',
  ];
  
  const index = name.charCodeAt(0) % gradients.length;
  return gradients[index];
};

// Format token supply
export const formatTokenSupply = (supply) => {
  if (!supply && supply !== 0) return '0';
  const num = typeof supply === 'string' ? parseFloat(supply) : supply;
  return num.toLocaleString('en-US');
};

// Validate BNB amount
export const isValidBNBAmount = (amount, min = 0.01, max = 100) => {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  return !isNaN(num) && num >= min && num <= max;
};

// Calculate collateral required
export const calculateCollateral = (targetBNB, percentage = 20) => {
  return (targetBNB * percentage) / 100;
};

// Get category color
export const getCategoryColor = (category) => {
  const colors = {
    DeFi: '#3B82F6',
    Social: '#EC4899',
    GameFi: '#A855F7',
    Education: '#10B981',
    Infrastructure: '#6366F1',
    Healthcare: '#EF4444',
    RealFi: '#F59E0B',
    Environment: '#14B8A6',
    AI: '#8B5CF6',
    Other: '#6B7280',
  };
  return colors[category] || colors.Other;
};

// Format file size
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

// Debounce function
export const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

export default {
  formatBNB,
  formatUSD,
  formatINR,
  formatCompactNumber,
  truncateAddress,
  formatPercentage,
  formatDate,
  formatRelativeTime,
  getDaysRemaining,
  formatCountdown,
  getRiskLevel,
  getRiskColor,
  getTrustBadge,
  formatTxHash,
  getBSCScanLink,
  calculateFundingPercentage,
  generateGradient,
  formatTokenSupply,
  isValidBNBAmount,
  calculateCollateral,
  getCategoryColor,
  formatFileSize,
  debounce,
};
