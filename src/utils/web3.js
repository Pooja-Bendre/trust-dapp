import { ethers } from 'ethers';
import { NETWORKS, CONTRACT_ADDRESSES } from './constants';

// Get ethereum provider
export const getProvider = () => {
  if (typeof window !== 'undefined' && window.ethereum) {
    return new ethers.BrowserProvider(window.ethereum);
  }
  return null;
};

// Get signer
export const getSigner = async () => {
  const provider = getProvider();
  if (!provider) return null;
  return await provider.getSigner();
};

// Request wallet connection
export const requestWalletConnection = async () => {
  try {
    if (!window.ethereum) {
      throw new Error('Please install MetaMask to use this dApp');
    }
    
    const accounts = await window.ethereum.request({
      method: 'eth_requestAccounts',
    });
    
    return accounts[0];
  } catch (error) {
    console.error('Error connecting wallet:', error);
    throw error;
  }
};

// Get current account
export const getCurrentAccount = async () => {
  try {
    if (!window.ethereum) return null;
    
    const accounts = await window.ethereum.request({
      method: 'eth_accounts',
    });
    
    return accounts[0] || null;
  } catch (error) {
    console.error('Error getting account:', error);
    return null;
  }
};

// Get account balance
export const getAccountBalance = async (address) => {
  try {
    const provider = getProvider();
    if (!provider || !address) return '0';
    
    const balance = await provider.getBalance(address);
    return ethers.formatEther(balance);
  } catch (error) {
    console.error('Error getting balance:', error);
    return '0';
  }
};

// Get current network
export const getCurrentNetwork = async () => {
  try {
    if (!window.ethereum) return null;
    
    const chainId = await window.ethereum.request({
      method: 'eth_chainId',
    });
    
    return parseInt(chainId, 16);
  } catch (error) {
    console.error('Error getting network:', error);
    return null;
  }
};

// Switch to BSC network
export const switchToBSCNetwork = async (isMainnet = false) => {
  try {
    if (!window.ethereum) {
      throw new Error('MetaMask not installed');
    }
    
    const network = isMainnet ? NETWORKS.BSC_MAINNET : NETWORKS.BSC_TESTNET;
    
    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: network.chainId }],
      });
    } catch (switchError) {
      // This error code indicates that the chain has not been added to MetaMask
      if (switchError.code === 4902) {
        await window.ethereum.request({
          method: 'wallet_addEthereumChain',
          params: [network],
        });
      } else {
        throw switchError;
      }
    }
  } catch (error) {
    console.error('Error switching network:', error);
    throw error;
  }
};

// Check if on correct network
export const isCorrectNetwork = async (targetChainId = 97) => {
  try {
    const currentChainId = await getCurrentNetwork();
    return currentChainId === targetChainId;
  } catch (error) {
    console.error('Error checking network:', error);
    return false;
  }
};

// Parse transaction error
export const parseTransactionError = (error) => {
  if (!error) return 'Unknown error occurred';
  
  if (error.code === 'ACTION_REJECTED' || error.code === 4001) {
    return 'Transaction was rejected by user';
  }
  
  if (error.message?.includes('insufficient funds')) {
    return 'Insufficient funds for transaction';
  }
  
  if (error.message?.includes('gas required exceeds')) {
    return 'Transaction would fail. Please check parameters.';
  }
  
  if (error.reason) {
    return error.reason;
  }
  
  if (error.message) {
    return error.message;
  }
  
  return 'Transaction failed. Please try again.';
};

// Wait for transaction
export const waitForTransaction = async (txHash) => {
  try {
    const provider = getProvider();
    if (!provider) throw new Error('Provider not available');
    
    const receipt = await provider.waitForTransaction(txHash);
    return receipt;
  } catch (error) {
    console.error('Error waiting for transaction:', error);
    throw error;
  }
};

// Format wei to ether
export const weiToEther = (wei) => {
  try {
    return ethers.formatEther(wei);
  } catch (error) {
    console.error('Error converting wei to ether:', error);
    return '0';
  }
};

// Format ether to wei
export const etherToWei = (ether) => {
  try {
    return ethers.parseEther(ether.toString());
  } catch (error) {
    console.error('Error converting ether to wei:', error);
    return 0n;
  }
};

// Get contract instance
export const getContract = async (address, abi) => {
  try {
    const signer = await getSigner();
    if (!signer) throw new Error('Signer not available');
    
    return new ethers.Contract(address, abi, signer);
  } catch (error) {
    console.error('Error getting contract instance:', error);
    throw error;
  }
};

// Estimate gas for transaction
export const estimateGas = async (contract, method, params, value = 0) => {
  try {
    const gasEstimate = await contract[method].estimateGas(...params, { value });
    // Add 20% buffer
    return gasEstimate * 120n / 100n;
  } catch (error) {
    console.error('Error estimating gas:', error);
    throw error;
  }
};

// Listen to account changes
export const onAccountsChanged = (callback) => {
  if (!window.ethereum) return;
  
  window.ethereum.on('accountsChanged', (accounts) => {
    callback(accounts[0] || null);
  });
};

// Listen to chain changes
export const onChainChanged = (callback) => {
  if (!window.ethereum) return;
  
  window.ethereum.on('chainChanged', (chainId) => {
    callback(parseInt(chainId, 16));
  });
};

// Remove listeners
export const removeListeners = () => {
  if (!window.ethereum) return;
  
  window.ethereum.removeAllListeners('accountsChanged');
  window.ethereum.removeAllListeners('chainChanged');
};

// Generate random wallet address (for mock data)
export const generateMockAddress = () => {
  const characters = '0123456789abcdef';
  let address = '0x';
  for (let i = 0; i < 40; i++) {
    address += characters[Math.floor(Math.random() * characters.length)];
  }
  return address;
};

// Generate random transaction hash (for mock data)
export const generateMockTxHash = () => {
  const characters = '0123456789abcdef';
  let hash = '0x';
  for (let i = 0; i < 64; i++) {
    hash += characters[Math.floor(Math.random() * characters.length)];
  }
  return hash;
};

export default {
  getProvider,
  getSigner,
  requestWalletConnection,
  getCurrentAccount,
  getAccountBalance,
  getCurrentNetwork,
  switchToBSCNetwork,
  isCorrectNetwork,
  parseTransactionError,
  waitForTransaction,
  weiToEther,
  etherToWei,
  getContract,
  estimateGas,
  onAccountsChanged,
  onChainChanged,
  removeListeners,
  generateMockAddress,
  generateMockTxHash,
};
