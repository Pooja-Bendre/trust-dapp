import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ThumbsUp, ThumbsDown, Vote } from 'lucide-react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import CountdownTimer from '../ui/CountdownTimer';

const GovernanceVote = ({ vote }) => {
  const [selectedOption, setSelectedOption] = useState(null);
  const [voted, setVoted] = useState(false);

  const handleVote = () => {
    if (selectedOption !== null) {
      // In real app, this would call smart contract
      setVoted(true);
    }
  };

  if (!vote) return null;

  return (
    <Card className="border-2 border-amber/30">
      <div className="flex items-center gap-2 mb-4">
        <Vote size={20} className="text-amber" />
        <h4 className="font-playfair font-bold text-lg text-text-primary">
          Active Governance Vote
        </h4>
      </div>

      {/* Project Name */}
      <div className="mb-4">
        <span className="text-sm text-text-muted">Project: </span>
        <span className="font-semibold text-gold">{vote.projectName}</span>
      </div>

      {/* Question */}
      <div className="bg-cream dark:bg-charcoal/50 rounded-lg p-4 mb-4">
        <h5 className="font-semibold text-text-primary mb-2">Vote Question:</h5>
        <p className="text-text-secondary">{vote.question}</p>
      </div>

      {/* Options */}
      {!voted ? (
        <>
          <div className="space-y-3 mb-4">
            <button
              onClick={() => setSelectedOption('yes')}
              className={`w-full p-4 rounded-lg border-2 transition-all ${
                selectedOption === 'yes'
                  ? 'border-emerald bg-emerald/10'
                  : 'border-border hover:border-emerald/50'
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                    selectedOption === 'yes' ? 'border-emerald' : 'border-border'
                  }`}
                >
                  {selectedOption === 'yes' && (
                    <div className="w-3 h-3 rounded-full bg-emerald" />
                  )}
                </div>
                <ThumbsUp size={18} className="text-emerald" />
                <span className="font-semibold text-text-primary">YES - Approve Extension</span>
              </div>
            </button>

            <button
              onClick={() => setSelectedOption('no')}
              className={`w-full p-4 rounded-lg border-2 transition-all ${
                selectedOption === 'no'
                  ? 'border-ruby bg-ruby/10'
                  : 'border-border hover:border-ruby/50'
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                    selectedOption === 'no' ? 'border-ruby' : 'border-border'
                  }`}
                >
                  {selectedOption === 'no' && (
                    <div className="w-3 h-3 rounded-full bg-ruby" />
                  )}
                </div>
                <ThumbsDown size={18} className="text-ruby" />
                <span className="font-semibold text-text-primary">NO - Trigger Refund</span>
              </div>
            </button>
          </div>

          {/* Voting Power */}
          <div className="bg-gold/10 border border-gold rounded-lg p-3 mb-4">
            <div className="flex justify-between items-center text-sm">
              <span className="text-text-muted">Your Voting Power:</span>
              <span className="font-mono font-semibold text-gold">
                {vote.votingPower.toFixed(2)} votes
              </span>
            </div>
            <p className="text-xs text-text-muted mt-1">
              Based on your investment size
            </p>
          </div>

          {/* Submit Button */}
          <Button
            variant="primary"
            className="w-full mb-4"
            onClick={handleVote}
            disabled={selectedOption === null}
          >
            Cast Your Vote
          </Button>
        </>
      ) : (
        <div className="text-center py-6 mb-4">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald/20 mb-3"
          >
            <ThumbsUp size={32} className="text-emerald" />
          </motion.div>
          <p className="font-semibold text-emerald mb-1">Vote Submitted!</p>
          <p className="text-sm text-text-muted">
            You voted {selectedOption?.toUpperCase()}
          </p>
        </div>
      )}

      {/* Deadline */}
      <div className="text-center">
        <p className="text-xs text-text-muted mb-2">Vote ends in:</p>
        <CountdownTimer endDate={vote.deadline} />
      </div>
    </Card>
  );
};

export default GovernanceVote;
