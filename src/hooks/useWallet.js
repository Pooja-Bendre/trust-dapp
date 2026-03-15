import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import {
  requestWalletConnection,
  getCurrentAccount,
  getAccountBalance,
  getCurrentNetwork,
  switchToBSCNetwork,
  isCorrectNetwork,
  onAccountsChanged,
  onChainChanged,
  removeListeners,
} from '../utils/web3';
import { STORAGE_KEYS, TOAST_MESSAGES, NETWORKS } from '../utils/constants';

// Target chain ID (97 for BSC Testnet, 56 for BSC Mainnet)
const TARGET_CHAIN_ID = import.meta.env.VITE_CHAIN_ID
  ? parseInt(import.meta.env.VITE_CHAIN_ID)
  : 97;

const useWallet = () => {
  const [address, setAddress] = useState(null);
  const [balance, setBalance] = useState('0.00');
  const [chainId, setChainId] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isCorrectNet, setIsCorrectNet] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Connect wallet
  const connectWallet = async () => {
    try {
      setIsLoading(true);

      // Check if MetaMask is installed
      if (!window.ethereum) {
        toast.error('Please install MetaMask to use this dApp');
        return;
      }

      // Request connection
      const account = await requestWalletConnection();
      setAddress(account);
      setIsConnected(true);

      // Save to localStorage
      localStorage.setItem(STORAGE_KEYS.WALLET_CONNECTED, 'true');
      localStorage.setItem(STORAGE_KEYS.WALLET_ADDRESS, account);

      // Get balance
      const bal = await getAccountBalance(account);
      setBalance(bal);

      // Check network
      const network = await getCurrentNetwork();
      setChainId(network);

      const correctNet = await isCorrectNetwork(TARGET_CHAIN_ID);
      setIsCorrectNet(correctNet);

      if (!correctNet) {
        toast.error(TOAST_MESSAGES.WRONG_NETWORK);
        // Auto-switch to BSC
        setTimeout(() => {
          switchNetwork();
        }, 1000);
      } else {
        toast.success(TOAST_MESSAGES.WALLET_CONNECTED);
      }
    } catch (error) {
      console.error('Error connecting wallet:', error);
      if (error.code === 4001) {
        toast.error('Connection request rejected');
      } else {
        toast.error('Failed to connect wallet');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Disconnect wallet
  const disconnectWallet = () => {
    setAddress(null);
    setBalance('0.00');
    setIsConnected(false);
    setIsCorrectNet(false);
    setChainId(null);

    // Clear localStorage
    localStorage.removeItem(STORAGE_KEYS.WALLET_CONNECTED);
    localStorage.removeItem(STORAGE_KEYS.WALLET_ADDRESS);

    toast.success(TOAST_MESSAGES.WALLET_DISCONNECTED);
  };

  // Switch to BSC network
  const switchNetwork = async () => {
    try {
      setIsLoading(true);
      const isMainnet = TARGET_CHAIN_ID === 56;
      await switchToBSCNetwork(isMainnet);

      // Recheck network status
      const network = await getCurrentNetwork();
      setChainId(network);

      const correctNet = await isCorrectNetwork(TARGET_CHAIN_ID);
      setIsCorrectNet(correctNet);

      if (correctNet) {
        toast.success('Switched to BNB Chain');
      }
    } catch (error) {
      console.error('Error switching network:', error);
      toast.error('Failed to switch network');
    } finally {
      setIsLoading(false);
    }
  };

  // Refresh balance
  const refreshBalance = async () => {
    if (address) {
      const bal = await getAccountBalance(address);
      setBalance(bal);
    }
  };

  // Poll balance every 15 seconds so UI balance stays in sync after on-chain txns
  useEffect(() => {
    if (!address) return;
    const poll = async () => {
      const bal = await getAccountBalance(address);
      setBalance(bal);
    };
    const interval = setInterval(poll, 15000);
    return () => clearInterval(interval);
  }, [address]);

  // Auto-connect on mount if previously connected
  useEffect(() => {
    const wasConnected = localStorage.getItem(STORAGE_KEYS.WALLET_CONNECTED);

    if (wasConnected === 'true') {
      (async () => {
        const account = await getCurrentAccount();
        if (account) {
          setAddress(account);
          setIsConnected(true);

          const bal = await getAccountBalance(account);
          setBalance(bal);

          const network = await getCurrentNetwork();
          setChainId(network);

          const correctNet = await isCorrectNetwork(TARGET_CHAIN_ID);
          setIsCorrectNet(correctNet);
        } else {
          // Clear stale data
          localStorage.removeItem(STORAGE_KEYS.WALLET_CONNECTED);
          localStorage.removeItem(STORAGE_KEYS.WALLET_ADDRESS);
        }
      })();
    }
  }, []);

  // Listen to account changes
  useEffect(() => {
    onAccountsChanged((account) => {
      if (account) {
        setAddress(account);
        setIsConnected(true);
        localStorage.setItem(STORAGE_KEYS.WALLET_ADDRESS, account);
        refreshBalance();
      } else {
        disconnectWallet();
      }
    });

    onChainChanged((network) => {
      setChainId(network);
      const correctNet = network === TARGET_CHAIN_ID;
      setIsCorrectNet(correctNet);

      if (!correctNet) {
        toast.error(TOAST_MESSAGES.WRONG_NETWORK);
      }
    });

    // Cleanup
    return () => {
      removeListeners();
    };
  }, []);

  return {
    address,
    balance,
    chainId,
    isConnected,
    isCorrectNetwork: isCorrectNet,
    isLoading,
    connectWallet,
    disconnectWallet,
    switchNetwork,
    refreshBalance,
  };
};

export { useWallet };
