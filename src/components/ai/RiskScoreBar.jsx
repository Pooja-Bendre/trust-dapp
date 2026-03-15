import React from 'react';
import { motion } from 'framer-motion';

const RiskScoreBar = ({ label, score, maxScore = 100 }) => {
  const percentage = (score / maxScore) * 100;

  const getColor = (score) => {
    if (score >= 80) return { bg: 'bg-emerald', text: 'text-emerald' };
    if (score >= 60) return { bg: 'bg-gold', text: 'text-gold' };
    if (score >= 40) return { bg: 'bg-amber', text: 'text-amber' };
    return { bg: 'bg-ruby', text: 'text-ruby' };
  };

  const colorScheme = getColor(score);

  return (
    <div className="mb-4">
      <div className="flex justify-between items-center mb-2">
        <span className="text-sm font-medium text-text-secondary">{label}</span>
        <span className={`font-mono font-bold ${colorScheme.text}`}>
          {score}/{maxScore}
        </span>
      </div>
      <div className="h-2.5 bg-cream dark:bg-charcoal rounded-full overflow-hidden">
        <motion.div
          className={`h-full ${colorScheme.bg} rounded-full`}
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.8, delay: 0.1 }}
        />
      </div>
    </div>
  );
};

export default RiskScoreBar;
