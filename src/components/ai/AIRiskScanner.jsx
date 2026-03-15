import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, ChevronDown, ChevronUp, Shield } from 'lucide-react';
import RiskSpeedometer from './RiskSpeedometer';
import RiskScoreBar from './RiskScoreBar';

const AIRiskScanner = ({ project }) => {
  const [expanded, setExpanded] = useState(false);
  const [scanning, setScanning] = useState(false);

  const aiScores = project.aiRiskScores || {
    overall: 0,
    contractSafety: 0,
    teamCredibility: 0,
    tokenomicsHealth: 0,
    communitySentiment: 0,
    marketViability: 0,
    aiSummary: 'No risk analysis available.',
  };

  const handleScan = () => {
    setScanning(true);
    setTimeout(() => {
      setScanning(false);
    }, 2000);
  };

  return (
    <div className="card border-2 border-sapphire/30">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Bot size={24} className="text-sapphire" />
          <h4 className="font-playfair font-bold text-lg text-text-primary">
            AI Risk Analysis
          </h4>
        </div>
        <div className="flex items-center gap-2">
          <Shield size={18} className="text-gold" />
          <span className="text-xs font-semibold text-gold">VERIFIED</span>
        </div>
      </div>

      {/* Speedometer */}
      <div className="mb-6">
        <RiskSpeedometer score={aiScores.overall} scanning={scanning} />
      </div>

      {/* Overall Score */}
      <div className="bg-gradient-to-r from-sapphire/10 to-sapphire/5 rounded-lg p-4 mb-4">
        <h5 className="font-semibold text-text-primary mb-2">Overall Risk Score</h5>
        <RiskScoreBar label="Aggregate Safety Score" score={aiScores.overall} />
      </div>

      {/* Detailed Scores */}
      <div className="space-y-3 mb-4">
        <RiskScoreBar label="Smart Contract Safety" score={aiScores.contractSafety} />
        <RiskScoreBar label="Team Credibility" score={aiScores.teamCredibility} />
        <RiskScoreBar label="Tokenomics Health" score={aiScores.tokenomicsHealth} />
        <RiskScoreBar label="Community Sentiment" score={aiScores.communitySentiment} />
        <RiskScoreBar label="Market Viability" score={aiScores.marketViability} />
      </div>

      {/* AI Summary */}
      <div className="bg-cream dark:bg-charcoal/50 rounded-lg p-4 mb-4">
        <h5 className="font-semibold text-text-primary mb-2 flex items-center gap-2">
          <Bot size={16} className="text-sapphire" />
          AI Summary
        </h5>
        <p className="text-sm text-text-secondary leading-relaxed">
          {aiScores.aiSummary}
        </p>
      </div>

      {/* Full Report Toggle */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between p-3 rounded-lg border border-border hover:bg-cream dark:hover:bg-charcoal/50 transition-colors"
      >
        <span className="font-semibold text-text-primary">Full Detailed Report</span>
        {expanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
      </button>

      {/* Expanded Report */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="mt-4 space-y-4 pt-4 border-t border-border">
              <div>
                <h6 className="font-semibold text-text-primary mb-2">Smart Contract Analysis</h6>
                <p className="text-sm text-text-secondary">
                  Contracts have been audited by third-party security firm. No critical vulnerabilities found. 
                  Code follows best practices and uses OpenZeppelin libraries.
                </p>
              </div>
              <div>
                <h6 className="font-semibold text-text-primary mb-2">Team Background</h6>
                <p className="text-sm text-text-secondary">
                  Founder has verified LinkedIn profile with 8+ years in blockchain development. 
                  No previous failed projects or scam allegations found.
                </p>
              </div>
              <div>
                <h6 className="font-semibold text-text-primary mb-2">Market Analysis</h6>
                <p className="text-sm text-text-secondary">
                  Target market shows strong growth potential. Similar projects have achieved 3-5x returns. 
                  Clear product-market fit identified.
                </p>
              </div>
              <div>
                <h6 className="font-semibold text-text-primary mb-2">Community Check</h6>
                <p className="text-sm text-text-secondary">
                  Social media presence is authentic with engaged followers. Telegram group has active discussions. 
                  No bot activity detected.
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Rescan Button */}
      <button
        onClick={handleScan}
        disabled={scanning}
        className="mt-4 w-full py-2 text-sm font-semibold text-sapphire border border-sapphire rounded-lg hover:bg-sapphire hover:text-white transition-colors disabled:opacity-50"
      >
        {scanning ? 'Scanning...' : 'Re-scan Project'}
      </button>
    </div>
  );
};

export default AIRiskScanner;
