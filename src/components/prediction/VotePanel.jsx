import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ThumbsUp, ThumbsDown } from 'lucide-react';
import Button from '../ui/Button';
import CountdownTimer from '../ui/CountdownTimer';
import Modal from '../ui/Modal';
import { formatBNB, formatPercentage } from '../../utils/formatters';
import usePredictionMarket from '../../hooks/usePredictionMarket';

const VotePanel = ({ project }) => {
  const [showVoteModal, setShowVoteModal] = useState(false);
  const [voteType, setVoteType] = useState(null); // 'yes' or 'no'
  const [stakeAmount, setStakeAmount] = useState('');

  const { voteData: contractVoteData, loading, voteYes, voteNo } = usePredictionMarket(project.onChainId);

  // Use project's local prediction data as display values (fallback when no contract)
  const prediction = project.prediction || {};
  const totalVotes = (prediction.votesYes || 0) + (prediction.votesNo || 0);
  const yesPercent = totalVotes > 0 ? ((prediction.votesYes || 0) / totalVotes * 100).toFixed(1) : '50.0';
  const noPercent = totalVotes > 0 ? ((prediction.votesNo || 0) / totalVotes * 100).toFixed(1) : '50.0';

  // Use contract data if available, else fall back to mock prediction data
  const voteData = contractVoteData.yesVotes > 0 ? contractVoteData : {
    yesVotes: prediction.votesYes || 0,
    noVotes: prediction.votesNo || 0,
    totalStaked: prediction.totalStaked || 0,
    yesPercentage: yesPercent,
    noPercentage: noPercent,
  };

  const handleVote = async () => {
    if (!stakeAmount || parseFloat(stakeAmount) < 0.01) return;

    const result = voteType === 'yes' 
      ? await voteYes(parseFloat(stakeAmount))
      : await voteNo(parseFloat(stakeAmount));

    if (result.success) {
      setShowVoteModal(false);
      setStakeAmount('');
    }
  };

  const openVoteModal = (type) => {
    setVoteType(type);
    setShowVoteModal(true);
  };

  return (
    <div className="card border-2 border-sapphire/30">
      <div className="flex items-center gap-2 mb-4">
        <span className="text-2xl">🗳️</span>
        <h4 className="font-playfair font-bold text-lg text-text-primary">
          Community Confidence Vote
        </h4>
      </div>

      {/* Vote Bars */}
      <div className="space-y-3 mb-6">
        <div>
          <div className="flex justify-between items-center mb-2">
            <div className="flex items-center gap-2">
              <ThumbsUp size={16} className="text-emerald" />
              <span className="text-sm font-semibold text-text-primary">YES</span>
            </div>
            <span className="font-mono font-bold text-emerald">
              {voteData.yesPercentage}%
            </span>
          </div>
          <div className="h-4 bg-emerald/10 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-emerald rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${voteData.yesPercentage}%` }}
              transition={{ duration: 0.8 }}
            />
          </div>
          <p className="text-xs text-text-muted mt-1">
            {voteData.yesVotes} votes
          </p>
        </div>

        <div>
          <div className="flex justify-between items-center mb-2">
            <div className="flex items-center gap-2">
              <ThumbsDown size={16} className="text-ruby" />
              <span className="text-sm font-semibold text-text-primary">NO</span>
            </div>
            <span className="font-mono font-bold text-ruby">
              {voteData.noPercentage}%
            </span>
          </div>
          <div className="h-4 bg-ruby/10 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-ruby rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${voteData.noPercentage}%` }}
              transition={{ duration: 0.8 }}
            />
          </div>
          <p className="text-xs text-text-muted mt-1">
            {voteData.noVotes} votes
          </p>
        </div>
      </div>

      {/* Total Staked */}
      <div className="bg-cream dark:bg-charcoal/50 rounded-lg p-3 mb-4">
        <div className="flex justify-between items-center">
          <span className="text-sm text-text-muted">Total Staked</span>
          <span className="font-mono font-semibold text-gold">
            {formatBNB(voteData.totalStaked)} BNB
          </span>
        </div>
      </div>

      {/* Vote Buttons */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <Button
          variant="outline"
          className="border-2 border-emerald text-emerald hover:bg-emerald hover:text-white"
          onClick={() => openVoteModal('yes')}
        >
          <ThumbsUp size={18} />
          Vote YES
        </Button>
        <Button
          variant="outline"
          className="border-2 border-ruby text-ruby hover:bg-ruby hover:text-white"
          onClick={() => openVoteModal('no')}
        >
          <ThumbsDown size={18} />
          Vote NO
        </Button>
      </div>

      {/* Countdown */}
      {project.prediction?.voteActive && project.prediction?.voteEndsAt && (
        <div>
          <p className="text-xs text-center text-text-muted mb-2">Vote closes in:</p>
          <CountdownTimer endDate={project.prediction.voteEndsAt} />
        </div>
      )}

      {/* Info */}
      <div className="mt-4 pt-4 border-t border-border">
        <p className="text-xs text-text-muted">
          Stake BNB to vote. Winners claim a share of the losing side's stake.
        </p>
      </div>

      {/* Vote Modal */}
      <Modal
        isOpen={showVoteModal}
        onClose={() => setShowVoteModal(false)}
        title={`Vote ${voteType?.toUpperCase()}`}
        size="sm"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-text-secondary mb-2">
              Stake Amount (BNB)
            </label>
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={stakeAmount}
              onChange={(e) => setStakeAmount(e.target.value)}
              placeholder="0.00"
              className="w-full px-4 py-3 bg-white dark:bg-charcoal border-2 border-border focus:border-gold rounded-lg font-mono text-lg outline-none"
            />
          </div>

          <div className="flex gap-3">
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() => setShowVoteModal(false)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              className="flex-1"
              onClick={handleVote}
              loading={loading}
              disabled={!stakeAmount || parseFloat(stakeAmount) < 0.01}
            >
              Confirm Vote
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default VotePanel;
