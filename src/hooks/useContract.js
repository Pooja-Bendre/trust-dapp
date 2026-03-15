import { useState } from 'react';
import { toast } from 'react-hot-toast';
import { ethers } from 'ethers';
import { getContract, parseTransactionError, waitForTransaction, etherToWei } from '../utils/web3';
import { CONTRACT_ADDRESSES, TOAST_MESSAGES } from '../utils/constants';

// ─── ABIs matching the deployed TrustLaunch.sol exactly ──────────────────────
const TRUSTLAUNCH_ABI = [
  `function createProject(
      string calldata name,
      string calldata category,
      uint256 targetRaise,
      uint256 duration,
      string[] calldata milestoneDescriptions,
      uint256[] calldata unlockPercentages,
      uint256[] calldata targetDates
  ) external payable`,
  'function invest(uint256 projectId) external payable',
  'function triggerRefund(uint256 projectId) external',
  'function releaseFunds(uint256 projectId, uint256 milestoneId) external',
  `function getProject(uint256 projectId) external view returns (
      tuple(
        uint256 id,
        address founder,
        string name,
        string category,
        uint256 targetRaise,
        uint256 raisedAmount,
        uint256 createdAt,
        uint256 deadline,
        uint256 collateralAmount,
        uint8 status,
        uint256 milestoneCount,
        uint256 completedMilestones,
        uint256 releasedFunds
      )
  )`,
  'function getInvestment(uint256 projectId, address investor) external view returns (uint256)',
  'function getProjectInvestors(uint256 projectId) external view returns (address[])',
  'function projectCounter() external view returns (uint256)',
  'event ProjectCreated(uint256 indexed projectId, address indexed founder, string name, uint256 targetRaise)',
  'event InvestmentMade(uint256 indexed projectId, address indexed investor, uint256 amount)',
];

const PREDICTION_MARKET_ABI = [
  // VoteOption enum: YES = 0, NO = 1
  'function castVote(uint256 projectId, uint8 option) external payable',
  'function getConfidenceScore(uint256 projectId) external view returns (uint256)',
  'function getVoteDetails(uint256 projectId) external view returns (uint256 yesVotes, uint256 noVotes, uint256 totalStaked)',
  'event VoteCast(uint256 indexed projectId, address indexed voter, uint8 option, uint256 amount)',
];

const MILESTONE_ORACLE_ABI = [
  'function submitProof(uint256 projectId, uint256 milestoneId, string memory ipfsHash, string memory description) external',
  'event ProofSubmitted(uint256 indexed projectId, uint256 indexed milestoneId, string ipfsHash)',
];
// ─────────────────────────────────────────────────────────────────────────────

/** Returns true if the TrustLaunch contract address is configured */
export const isContractDeployed = () =>
  Boolean(CONTRACT_ADDRESSES.TRUSTLAUNCH && CONTRACT_ADDRESSES.TRUSTLAUNCH.length === 42);

const useContract = () => {
  const [loading, setLoading] = useState(false);
  const [txHash, setTxHash] = useState('');

  // ─── INVEST on-chain (real BNB via MetaMask) ────────────────────────────
  const investOnChain = async (onChainProjectId, amountBNB) => {
    if (!isContractDeployed()) {
      toast.error('Contract not deployed. Add addresses to .env first.');
      return { success: false };
    }
    try {
      setLoading(true);
      const contract = await getContract(CONTRACT_ADDRESSES.TRUSTLAUNCH, TRUSTLAUNCH_ABI);
      const amountWei = etherToWei(String(amountBNB));

      toast.loading('Waiting for MetaMask confirmation…', { id: 'tx-pending' });
      const tx = await contract.invest(onChainProjectId, { value: amountWei });

      setTxHash(tx.hash);
      toast.loading(`Confirming on-chain…`, { id: 'tx-pending' });

      const receipt = await waitForTransaction(tx.hash);
      toast.dismiss('tx-pending');

      if (receipt.status === 1) {
        toast.success('Investment confirmed on BSC Testnet! 🎉');
        return { success: true, txHash: tx.hash };
      } else {
        toast.error('Transaction reverted on-chain');
        return { success: false };
      }
    } catch (error) {
      toast.dismiss('tx-pending');
      if (error.code === 4001) {
        toast.error('Transaction rejected in MetaMask');
      } else {
        toast.error(parseTransactionError(error));
      }
      return { success: false, error };
    } finally {
      setLoading(false);
    }
  };

  // ─── CREATE PROJECT on-chain ────────────────────────────────────────────
  const createProjectOnChain = async (formData) => {
    if (!isContractDeployed()) {
      toast.error('Contract not deployed. Add addresses to .env first.');
      return { success: false, onChainId: null };
    }
    try {
      setLoading(true);

      const { name, category, targetBNB, duration, milestones = [] } = formData;

      // Build milestone arrays; guarantee percentages sum exactly to 100
      const descriptions = milestones.map((m) => m.title || m.description || 'Milestone');
      const rawPct = milestones.map((m) => parseInt(m.percentage || m.unlockPercentage || 0));
      const totalPct = rawPct.reduce((a, b) => a + b, 0);
      const percentages = rawPct.map((p, i) =>
        i === rawPct.length - 1 ? p + (100 - totalPct) : p
      );

      // Target dates — 30 days apart from now
      const now = Math.floor(Date.now() / 1000);
      const targetDates = milestones.map((_, i) => now + (i + 1) * 30 * 24 * 60 * 60);

      // Collateral = 20% of target raise
      const targetWei = ethers.parseEther(String(targetBNB || 1));
      const collateralWei = (targetWei * 20n) / 100n;

      const contract = await getContract(CONTRACT_ADDRESSES.TRUSTLAUNCH, TRUSTLAUNCH_ABI);

      toast.loading('Waiting for MetaMask confirmation…', { id: 'tx-pending' });
      const tx = await contract.createProject(
        name,
        category,
        targetWei,
        duration || 30,
        descriptions,
        percentages,
        targetDates,
        { value: collateralWei }
      );

      setTxHash(tx.hash);
      toast.loading('Confirming on-chain…', { id: 'tx-pending' });

      const receipt = await waitForTransaction(tx.hash);
      toast.dismiss('tx-pending');

      if (receipt.status === 1) {
        // Extract on-chain project ID from ProjectCreated event
        const iface = new ethers.Interface(TRUSTLAUNCH_ABI);
        let onChainId = null;
        for (const log of receipt.logs) {
          try {
            const parsed = iface.parseLog(log);
            if (parsed && parsed.name === 'ProjectCreated') {
              onChainId = Number(parsed.args.projectId);
              break;
            }
          } catch (_) { /* skip non-matching logs */ }
        }
        toast.success('Project created on BSC Testnet! 🚀');
        return { success: true, onChainId, txHash: tx.hash };
      } else {
        toast.error('Transaction reverted on-chain');
        return { success: false, onChainId: null };
      }
    } catch (error) {
      toast.dismiss('tx-pending');
      if (error.code === 4001) {
        toast.error('Transaction rejected in MetaMask');
      } else {
        toast.error(parseTransactionError(error));
      }
      return { success: false, onChainId: null, error };
    } finally {
      setLoading(false);
    }
  };

  // ─── READ: on-chain project data ────────────────────────────────────────
  const getOnChainProject = async (onChainId) => {
    if (!isContractDeployed()) return null;
    try {
      const contract = await getContract(CONTRACT_ADDRESSES.TRUSTLAUNCH, TRUSTLAUNCH_ABI);
      return await contract.getProject(onChainId);
    } catch (error) {
      console.error('getOnChainProject error:', error);
      return null;
    }
  };

  // ─── CAST VOTE ───────────────────────────────────────────────────────────
  // option: YES = 0, NO = 1 (matches VoteOption enum in PredictionMarket.sol)
  const castVote = async (onChainProjectId, isYes, amountBNB) => {
    if (!isContractDeployed()) return { success: false };
    if (onChainProjectId === undefined || onChainProjectId === null) {
      toast.error('This project is not yet on-chain.');
      return { success: false };
    }
    try {
      setLoading(true);
      const contract = await getContract(CONTRACT_ADDRESSES.PREDICTION_MARKET, PREDICTION_MARKET_ABI);
      const amountWei = etherToWei(String(amountBNB));
      const option = isYes ? 0 : 1; // VoteOption.YES = 0, NO = 1
      toast.loading('Waiting for MetaMask…', { id: 'tx-pending' });
      const tx = await contract.castVote(onChainProjectId, option, { value: amountWei });
      setTxHash(tx.hash);
      const receipt = await waitForTransaction(tx.hash);
      toast.dismiss('tx-pending');
      if (receipt.status === 1) {
        toast.success(TOAST_MESSAGES.VOTE_SUCCESS);
        return { success: true, txHash: tx.hash };
      }
      return { success: false };
    } catch (error) {
      toast.dismiss('tx-pending');
      toast.error(parseTransactionError(error));
      return { success: false };
    } finally {
      setLoading(false);
    }
  };

  // ─── READ: on-chain vote details ─────────────────────────────────────────
  const getVoteDetails = async (onChainProjectId) => {
    if (!isContractDeployed() || onChainProjectId === undefined || onChainProjectId === null) return null;
    try {
      const contract = await getContract(CONTRACT_ADDRESSES.PREDICTION_MARKET, PREDICTION_MARKET_ABI);
      const [yesVotes, noVotes, totalStaked] = await contract.getVoteDetails(onChainProjectId);
      return { yesVotes, noVotes, totalStaked };
    } catch (error) {
      console.error('getVoteDetails error:', error);
      return null;
    }
  };

  // ─── SUBMIT MILESTONE PROOF ──────────────────────────────────────────────
  const submitMilestoneProof = async (projectId, milestoneId, ipfsHash, description) => {
    if (!isContractDeployed()) return { success: false };
    try {
      setLoading(true);
      const contract = await getContract(CONTRACT_ADDRESSES.MILESTONE_ORACLE, MILESTONE_ORACLE_ABI);
      toast.loading('Waiting for MetaMask…', { id: 'tx-pending' });
      const tx = await contract.submitProof(projectId, milestoneId, ipfsHash, description);
      setTxHash(tx.hash);
      const receipt = await waitForTransaction(tx.hash);
      toast.dismiss('tx-pending');
      if (receipt.status === 1) {
        toast.success(TOAST_MESSAGES.MILESTONE_SUBMITTED);
        return { success: true, txHash: tx.hash };
      }
      return { success: false };
    } catch (error) {
      toast.dismiss('tx-pending');
      toast.error(parseTransactionError(error));
      return { success: false };
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    txHash,
    isContractDeployed,
    investOnChain,
    createProjectOnChain,
    getOnChainProject,
    castVote,
    getVoteDetails,
    submitMilestoneProof,
  };
};

export default useContract;
