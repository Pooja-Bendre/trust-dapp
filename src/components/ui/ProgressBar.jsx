import React from 'react';
import { motion } from 'framer-motion';

const ProgressBar = ({
  value, // 0-100
  max = 100,
  height = 'md', // sm, md, lg
  showLabel = false,
  label = '',
  className = '',
  color = 'gold', // gold, emerald, sapphire, ruby
}) => {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100));

  const heightClasses = {
    sm: 'h-2',
    md: 'h-3',
    lg: 'h-4',
  };

  const colorClasses = {
    gold: 'bg-gold-gradient',
    emerald: 'bg-emerald',
    sapphire: 'bg-sapphire',
    ruby: 'bg-ruby',
  };

  return (
    <div className={`w-full ${className}`}>
      {showLabel && (
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-text-secondary">{label}</span>
          <span className="text-sm font-mono font-semibold text-gold">{percentage.toFixed(0)}%</span>
        </div>
      )}
      <div className={`progress-bar ${heightClasses[height]}`}>
        <motion.div
          className={`progress-fill ${colorClasses[color]}`}
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        />
      </div>
    </div>
  );
};

export default ProgressBar;
