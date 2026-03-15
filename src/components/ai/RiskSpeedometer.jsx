import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Activity, AlertCircle, CheckCircle, AlertTriangle } from 'lucide-react';
import { getRiskLevel, getRiskColor } from '../../utils/formatters';

const RiskSpeedometer = ({ score, scanning = false }) => {
  const [needleRotation, setNeedleRotation] = useState(-90);

  useEffect(() => {
    if (!scanning) {
      // Map score (0-100) to rotation angle (-90 to 90)
      const rotation = (score / 100) * 180 - 90;
      setNeedleRotation(rotation);
    }
  }, [score, scanning]);

  const riskLevel = getRiskLevel(score);
  const riskColor = getRiskColor(score);

  const getRiskIcon = () => {
    switch (riskLevel) {
      case 'LOW':
        return <CheckCircle className="text-emerald" size={24} />;
      case 'MEDIUM':
        return <AlertTriangle className="text-amber" size={24} />;
      default:
        return <AlertCircle className="text-ruby" size={24} />;
    }
  };

  const getColorByScore = (score) => {
    if (score >= 70) return '#10B981'; // emerald
    if (score >= 40) return '#F59E0B'; // amber
    return '#EF4444'; // ruby
  };

  return (
    <div className="relative">
      {/* Speedometer SVG */}
      <svg viewBox="0 0 200 120" className="w-full">
        {/* Background Arc - Red Zone */}
        <path
          d="M 20 100 A 80 80 0 0 1 73 28"
          fill="none"
          stroke="#EF4444"
          strokeWidth="20"
          opacity="0.3"
        />
        {/* Yellow Zone */}
        <path
          d="M 73 28 A 80 80 0 0 1 127 28"
          fill="none"
          stroke="#F59E0B"
          strokeWidth="20"
          opacity="0.3"
        />
        {/* Green Zone */}
        <path
          d="M 127 28 A 80 80 0 0 1 180 100"
          fill="none"
          stroke="#10B981"
          strokeWidth="20"
          opacity="0.3"
        />

        {/* Needle */}
        <g transform={`rotate(${scanning ? 0 : needleRotation} 100 100)`}>
          <motion.line
            x1="100"
            y1="100"
            x2="100"
            y2="30"
            stroke={getColorByScore(score)}
            strokeWidth="3"
            strokeLinecap="round"
            initial={{ rotate: -90 }}
            animate={{ rotate: scanning ? [- 90, 90, -90] : 0 }}
            transition={
              scanning
                ? { duration: 2, repeat: Infinity, ease: 'linear' }
                : { duration: 1, ease: 'easeOut' }
            }
          />
          <circle cx="100" cy="100" r="8" fill={getColorByScore(score)} />
        </g>

        {/* Labels */}
        <text x="30" y="115" className="text-xs fill-ruby font-semibold">HIGH</text>
        <text x="85" y="20" className="text-xs fill-amber font-semibold">MED</text>
        <text x="160" y="115" className="text-xs fill-emerald font-semibold">LOW</text>
      </svg>

      {/* Score Display */}
      <div className="text-center mt-4">
        {scanning ? (
          <div className="flex items-center justify-center gap-2">
            <Activity className="animate-pulse text-gold" size={20} />
            <span className="text-sm font-semibold text-gold animate-pulse">
              Scanning...
            </span>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-center gap-2 mb-2">
              {getRiskIcon()}
              <span className={`text-2xl font-mono font-bold text-${riskColor}`}>
                {score}/100
              </span>
            </div>
            <div className={`inline-block px-4 py-1 rounded-full bg-${riskColor}/10 border border-${riskColor}`}>
              <span className={`text-sm font-bold text-${riskColor} uppercase`}>
                {riskLevel} RISK
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default RiskSpeedometer;
