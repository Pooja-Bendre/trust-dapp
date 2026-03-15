import { useState, useEffect } from 'react';
import useContract from './useContract';

// onChainId: numeric project ID from TrustLaunch contract, or undefined for simulated projects
const usePredictionMarket = (onChainId) => {
  const [voteData, setVoteData] = useState({
    yesVotes: 0,
    noVotes: 0,
    totalStaked: 0,
    confidenceScore: 0,
    yesPercentage: 0,
    noPercentage: 0,
  });
  const [loading, setLoading] = useState(false);
  const [hasVoted, setHasVoted] = useState(false);

  const { castVote, getVoteDetails } = useContract();

  // Fetch live vote data from PredictionMarket contract
  const fetchVoteData = async () => {
    if (onChainId === undefined || onChainId === null) return; // simulated project

    try {
      setLoading(true);
      const details = await getVoteDetails(onChainId);

      if (details) {
        const { yesVotes, noVotes, totalStaked } = details;
        const total = Number(yesVotes) + Number(noVotes);
        const yesPercentage = total > 0 ? (Number(yesVotes) / total) * 100 : 50;
        const noPercentage = total > 0 ? (Number(noVotes) / total) * 100 : 50;
        const confidenceScore = Math.round(yesPercentage);

        setVoteData({
          yesVotes: Number(yesVotes),
          noVotes: Number(noVotes),
          totalStaked: Number(totalStaked),
          confidenceScore,
          yesPercentage: yesPercentage.toFixed(1),
          noPercentage: noPercentage.toFixed(1),
        });
      }
    } catch (error) {
      console.error('Error fetching vote data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Vote YES (real on-chain)
  const voteYes = async (amount) => {
    const result = await castVote(onChainId, true, amount);
    if (result.success) {
      setHasVoted(true);
      setTimeout(fetchVoteData, 2000);
    }
    return result;
  };

  // Vote NO (real on-chain)
  const voteNo = async (amount) => {
    const result = await castVote(onChainId, false, amount);
    if (result.success) {
      setHasVoted(true);
      setTimeout(fetchVoteData, 2000);
    }
    return result;
  };

  // Fetch on mount and when onChainId changes
  useEffect(() => {
    fetchVoteData();
  }, [onChainId]);

  return {
    voteData,
    loading,
    hasVoted,
    voteYes,
    voteNo,
    refreshVoteData: fetchVoteData,
  };
};

export default usePredictionMarket;
