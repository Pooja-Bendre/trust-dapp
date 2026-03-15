import React from 'react';
import { motion } from 'framer-motion';
import { Lock, Shield, CheckCircle } from 'lucide-react';
import { formatBNB } from '../../utils/formatters';

const CollateralLock = ({ collateralAmount, projectStatus = 'active' }) => {
  return (
    <div className="card bg-gradient-to-br from-emerald/5 to-emerald/10 border-2 border-emerald/30">
      <div className="text-center">
        {/* Icon */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 10 }}
          className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-emerald/20 mb-4"
        >
          <Shield size={40} className="text-emerald" />
        </motion.div>

        {/* Amount */}
        <div className="mb-4">
          <p className="text-sm text-text-secondary uppercase font-semibold mb-2">
            Collateral Locked
          </p>
          <p className="text-4xl font-mono font-bold text-emerald mb-1">
            {formatBNB(collateralAmount)} BNB
          </p>
          <p className="text-sm text-text-muted">
            20% of fundraise target
          </p>
        </div>

        {/* Status */}
        <div className="flex items-center justify-center gap-2 mb-6">
          <div className="w-2 h-2 rounded-full bg-emerald animate-pulse" />
          <span className="text-sm font-semibold text-emerald">
            {projectStatus === 'active' ? 'Locked & Secured' : 'Released to Founder'}
          </span>
        </div>

        {/* Info Box */}
        <div className="bg-white/50 dark:bg-charcoal/50 rounded-lg p-4 text-left">
          <h4 className="font-semibold text-text-primary mb-3 flex items-center gap-2">
            <Lock size={16} className="text-gold" />
            Investor Protection
          </h4>
          <ul className="space-y-2 text-sm text-text-secondary">
            <li className="flex items-start gap-2">
              <CheckCircle size={16} className="text-emerald mt-0.5 flex-shrink-0" />
              <span>Collateral held in smart contract escrow</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle size={16} className="text-emerald mt-0.5 flex-shrink-0" />
              <span>Released only when ALL milestones are completed</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle size={16} className="text-emerald mt-0.5 flex-shrink-0" />
              <span>Distributed to investors if project fails</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle size={16} className="text-emerald mt-0.5 flex-shrink-0" />
              <span>Non-custodial and fully transparent</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default CollateralLock;
