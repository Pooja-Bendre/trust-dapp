import React from 'react';
import { motion } from 'framer-motion';
import { Check, Clock, Lock } from 'lucide-react';
import { formatDate } from '../../utils/formatters';

const MilestoneTracker = ({ milestones }) => {
  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <Check size={20} className="text-white" />;
      case 'active':
        return <Clock size={20} className="text-white" />;
      default:
        return <Lock size={20} className="text-white" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'bg-emerald border-emerald';
      case 'active':
        return 'bg-gold border-gold';
      default:
        return 'bg-gray-400 border-gray-400 dark:bg-gray-600 dark:border-gray-600';
    }
  };

  return (
    <div className="relative">
      {/* Vertical Line */}
      <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-border" />

      {/* Milestones */}
      <div className="space-y-8">
        {milestones.map((milestone, index) => (
          <motion.div
            key={milestone.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="relative pl-16"
          >
            {/* Status Circle */}
            <div
              className={`absolute left-0 w-12 h-12 rounded-full border-4 ${getStatusColor(
                milestone.status
              )} flex items-center justify-center shadow-lg`}
            >
              {getStatusIcon(milestone.status)}
            </div>

            {/* Content */}
            <div className="card p-6">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h4 className="font-playfair font-bold text-lg text-text-primary mb-1">
                    Milestone {milestone.id}: {milestone.name}
                  </h4>
                  <p className="text-sm text-text-muted">
                    {milestone.description}
                  </p>
                </div>
                <div className="text-right ml-4">
                  <div className="inline-block px-3 py-1 rounded-full bg-gold bg-opacity-10 border border-gold">
                    <span className="font-mono font-semibold text-gold">
                      {milestone.fundsUnlock}% Unlocks
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-6 text-sm">
                <div>
                  <span className="text-text-muted">Target Date: </span>
                  <span className="font-semibold text-text-primary">
                    {formatDate(milestone.targetDate)}
                  </span>
                </div>

                {milestone.status === 'completed' && milestone.completedDate && (
                  <div>
                    <span className="text-text-muted">Completed: </span>
                    <span className="font-semibold text-emerald">
                      {formatDate(milestone.completedDate)}
                    </span>
                  </div>
                )}

                {milestone.status === 'completed' && milestone.txHash && (
                  <span className="text-sapphire font-semibold" title="Explorer link removed">
                    On-chain verified
                  </span>
                )}
              </div>

              {milestone.status === 'completed' && (
                <div className="mt-3 pt-3 border-t border-border">
                  <div className="flex items-center gap-2">
                    <Check size={16} className="text-emerald" />
                    <span className="text-sm text-emerald font-semibold">
                      Milestone verified and funds released
                    </span>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default MilestoneTracker;
