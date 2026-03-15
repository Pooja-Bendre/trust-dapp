import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Lock, Users, Clock } from 'lucide-react';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import TrustMeter from '../ui/TrustMeter';
import ProgressBar from '../ui/ProgressBar';
import CreditScoreCard from '../credit/CreditScoreCard';
import { formatBNB, formatPercentage, getCategoryColor } from '../../utils/formatters';

const ProjectCard = ({ project }) => {
  const navigate = useNavigate();

  const fundingPercentage = (project.raised / project.target) * 100;

  const riskVariant = {
    LOW: 'emerald',
    MEDIUM: 'amber',
    HIGH: 'ruby',
  };

  const handleClick = () => {
    navigate(`/project/${project.id}`);
  };

  return (
    <Card
      hover={true}
      padding="none"
      className="overflow-hidden cursor-pointer group h-full"
      onClick={handleClick}
    >
        {/* Banner */}
        <div
          className="h-32 w-full relative overflow-hidden"
          style={{ background: project.banner }}
        >
          {/* Category Badge */}
          <div className="absolute top-4 left-4">
            <Badge
              variant="gold"
              size="sm"
              className="backdrop-blur-sm bg-white bg-opacity-90 shadow-md"
              style={{
                borderColor: getCategoryColor(project.category),
                color: getCategoryColor(project.category),
              }}
            >
              {project.category}
            </Badge>
          </div>

          {/* Risk Badge */}
          <div className="absolute top-4 right-4">
            <Badge variant={riskVariant[project.riskLevel]} size="sm" className="shadow-md">
              {project.riskLevel} RISK
            </Badge>
          </div>
        </div>

      <div className="p-6">
        {/* Logo */}
        <div className="flex justify-center -mt-16 mb-4">
          <div className="w-24 h-24 rounded-full border-4 border-white dark:border-charcoal shadow-lg overflow-hidden bg-white">
            <img
              src={project.logo}
              alt={project.name}
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Project Name & Tagline */}
        <div className="text-center mb-4">
          <h3 className="text-xl font-playfair font-bold text-text-primary mb-1">
            {project.name}
          </h3>
          <p className="text-sm text-text-muted line-clamp-2">
            {project.tagline}
          </p>
        </div>

        {/* Collateral Locked */}
        <div className="flex items-center justify-center gap-1 mb-6">
          <Lock size={14} className="text-emerald" />
          <span className="text-sm text-emerald font-semibold">
            {formatBNB(project.collateralLocked)} BNB Locked by Founder
          </span>
        </div>

        {/* Trust Meter */}
        <div className="flex justify-center mb-4">
          <TrustMeter score={project.trustScore} size="sm" showLabel={true} />
        </div>

        {/* Founder Credit Badge */}
        {project.founder?.onChainCredit && (
          <div className="flex justify-center mb-4">
            <CreditScoreCard creditData={project.founder.onChainCredit} compact />
          </div>
        )}

        {/* Funding Progress */}
        <div className="mb-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-semibold text-text-secondary uppercase">
              Raised
            </span>
            <span className="text-xs font-semibold text-text-secondary uppercase">
              Target
            </span>
          </div>
          <ProgressBar value={fundingPercentage} height="md" />
          <div className="flex justify-between items-center mt-2">
            <span className="font-mono font-bold text-gold">
              {formatBNB(project.raised)} BNB
            </span>
            <span className="font-mono text-text-muted">
              {formatBNB(project.target)} BNB
            </span>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-4 gap-2 mb-6">
          <div className="text-center">
            <p className="text-xs text-text-muted mb-1">Target</p>
            <p className="font-mono font-semibold text-sm text-text-primary">
              {project.target}
            </p>
          </div>
          <div className="text-center">
            <p className="text-xs text-text-muted mb-1">Raised</p>
            <p className="font-mono font-semibold text-sm text-gold">
              {project.raised}
            </p>
          </div>
          <div className="text-center">
            <p className="text-xs text-text-muted mb-1">Investors</p>
            <p className="font-mono font-semibold text-sm text-text-primary flex items-center justify-center gap-1">
              <Users size={12} />
              {project.investors}
            </p>
          </div>
          <div className="text-center">
            <p className="text-xs text-text-muted mb-1">Days Left</p>
            <p className="font-mono font-semibold text-sm text-text-primary flex items-center justify-center gap-1">
              <Clock size={12} />
              {project.daysLeft}
            </p>
          </div>
        </div>

        {/* View Project Button */}
        <button
          className="w-full btn-primary flex items-center justify-center gap-2"
        >
          View Project
          <ArrowRight size={18} />
        </button>
      </div>
    </Card>
  );
};

export default ProjectCard;
