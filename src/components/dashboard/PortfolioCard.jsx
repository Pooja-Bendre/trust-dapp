import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, ExternalLink } from 'lucide-react';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import { formatBNB, formatPercentage } from '../../utils/formatters';

const PortfolioCard = ({ investment }) => {
  const navigate = useNavigate();

  const isPositive = investment.change >= 0;
  const statusColors = {
    'on-track': 'emerald',
    'at-risk': 'amber',
    completed: 'sapphire',
  };

  return (
    <Card hover={true} className="cursor-pointer" onClick={() => navigate(`/project/${investment.projectId}`)}>
      <div className="flex items-start gap-4">
        {/* Logo */}
        <div className="w-16 h-16 rounded-full overflow-hidden flex-shrink-0 border-2 border-gold">
          <img src={investment.projectLogo} alt={investment.projectName} className="w-full h-full object-cover" />
        </div>

        <div className="flex-1">
          {/* Header */}
          <div className="flex items-start justify-between mb-3">
            <div>
              <h4 className="font-playfair font-bold text-lg text-text-primary mb-1">
                {investment.projectName}
              </h4>
              <Badge variant="gold" size="sm">{investment.category}</Badge>
            </div>
            <Badge variant={statusColors[investment.status]} size="sm">
              {investment.status.replace('-', ' ').toUpperCase()}
            </Badge>
          </div>

          {/* Investment Details */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            <div>
              <p className="text-xs text-text-muted mb-1">Invested</p>
              <p className="font-mono font-semibold text-text-primary">
                {formatBNB(investment.invested)} BNB
              </p>
            </div>
            <div>
              <p className="text-xs text-text-muted mb-1">Current Value</p>
              <p className="font-mono font-semibold text-gold">
                {formatBNB(investment.currentValue)} BNB
              </p>
            </div>
            <div>
              <p className="text-xs text-text-muted mb-1">Change</p>
              <div className="flex items-center gap-1">
                {isPositive ? (
                  <TrendingUp size={14} className="text-emerald" />
                ) : (
                  <TrendingDown size={14} className="text-ruby" />
                )}
                <span className={`font-mono font-semibold ${isPositive ? 'text-emerald' : 'text-ruby'}`}>
                  {isPositive ? '+' : ''}{formatPercentage(investment.change)}
                </span>
              </div>
            </div>
            <div>
              <p className="text-xs text-text-muted mb-1">Progress</p>
              <p className="font-mono font-semibold text-text-primary">
                {investment.milestonesCompleted}/{investment.totalMilestones}
              </p>
            </div>
          </div>

          {/* Milestone Progress Bar */}
          <div className="mb-3">
            <div className="flex justify-between items-center mb-1">
              <span className="text-xs text-text-muted">Milestone Progress</span>
              <span className="text-xs font-semibold text-gold">
                {Math.round((investment.milestonesCompleted / investment.totalMilestones) * 100)}%
              </span>
            </div>
            <div className="h-2 bg-cream dark:bg-charcoal rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gold-gradient rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${(investment.milestonesCompleted / investment.totalMilestones) * 100}%` }}
                transition={{ duration: 0.8 }}
              />
            </div>
          </div>

          {/* Next Unlock */}
          <div className="flex items-center justify-between text-sm">
            <span className="text-text-muted">Next unlock:</span>
            <span className="font-semibold text-text-primary">{investment.nextMilestone}</span>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default PortfolioCard;
