import React from 'react';
import { motion } from 'framer-motion';
import { formatRelativeTime } from '../../utils/formatters';

const ActivityFeed = ({ activities }) => {
  const borderColors = {
    gold: 'border-l-gold',
    emerald: 'border-l-emerald',
    sapphire: 'border-l-sapphire',
    ruby: 'border-l-ruby',
    amber: 'border-l-amber',
  };

  return (
    <div className="card">
      <div className="flex items-center gap-2 mb-6">
        <h3 className="font-playfair font-bold text-xl text-text-primary">Live Activity</h3>
        <div className="w-2 h-2 rounded-full bg-emerald animate-pulse" />
      </div>

      <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
        {activities.map((activity, index) => (
          <motion.div
            key={activity.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
            className={`border-l-4 ${borderColors[activity.borderColor]} bg-cream dark:bg-charcoal/50 rounded-r-lg p-4 hover:shadow-md transition-shadow`}
          >
            <div className="flex items-start gap-3">
              <span className="text-2xl flex-shrink-0">{activity.icon}</span>
              <div className="flex-1">
                <p className="text-sm text-text-primary font-medium mb-1">
                  {activity.text}
                </p>
                {activity.project && (
                  <span className="inline-block text-xs text-gold font-semibold mb-1">
                    {activity.project}
                  </span>
                )}
                <p className="text-xs text-text-muted">
                  {formatRelativeTime(activity.timestamp)}
                </p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default ActivityFeed;
