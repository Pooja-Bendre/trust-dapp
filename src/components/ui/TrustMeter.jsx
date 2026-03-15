import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

const TrustMeter = ({ score, size = 'md', showLabel = true }) => {
  const [animatedScore, setAnimatedScore] = useState(0);

  const sizes = {
    sm: { radius: 40, strokeWidth: 6, fontSize: 'text-xl' },
    md: { radius: 60, strokeWidth: 8, fontSize: 'text-3xl' },
    lg: { radius: 80, strokeWidth: 10, fontSize: 'text-4xl' },
  };

  const { radius, strokeWidth, fontSize } = sizes[size];
  const circumference = 2 * Math.PI * radius;
  const percentage = Math.min(100, Math.max(0, score));

  // Calculate stroke dash offset for the ring
  const offset = circumference - (percentage / 100) * circumference;

  // Determine color based on score
  const getColor = (score) => {
    if (score >= 70) return { stroke: '#10B981', glow: 'rgba(16,185,129,0.4)' }; // emerald
    if (score >= 50) return { stroke: '#F59E0B', glow: 'rgba(245,158,11,0.4)' }; // amber
    return { stroke: '#EF4444', glow: 'rgba(239,68,68,0.4)' }; // ruby
  };

  const colorScheme = getColor(percentage);

  // Animate score counting up
  useEffect(() => {
    let startTime;
    let animationFrame;

    const animate = (currentTime) => {
      if (!startTime) startTime = currentTime;
      const progress = Math.min((currentTime - startTime) / 1500, 1); // 1.5 second duration

      const easedProgress = 1 - Math.pow(1 - progress, 3); // easeOutCubic
      const currentScore = easedProgress * percentage;

      setAnimatedScore(currentScore);

      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate);
      }
    };

    animationFrame = requestAnimationFrame(animate);

    return () => {
      if (animationFrame) {
        cancelAnimationFrame(animationFrame);
      }
    };
  }, [percentage]);

  const svgSize = (radius + strokeWidth) * 2;

  return (
    <div className="flex flex-col items-center">
      <div className="relative">
        <svg
          width={svgSize}
          height={svgSize}
          className="transform -rotate-90"
        >
          {/* Background Circle */}
          <circle
            cx={svgSize / 2}
            cy={svgSize / 2}
            r={radius}
            stroke="currentColor"
            strokeWidth={strokeWidth}
            fill="none"
            className="text-cream dark:text-charcoal"
          />

          {/* Animated Progress Circle */}
          <motion.circle
            cx={svgSize / 2}
            cy={svgSize / 2}
            r={radius}
            stroke={colorScheme.stroke}
            strokeWidth={strokeWidth}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{
              duration: 1.5,
              ease: [0.4, 0, 0.2, 1],
            }}
            style={{
              filter: `drop-shadow(0 0 8px ${colorScheme.glow})`,
            }}
            className="trust-ring"
          />
        </svg>

        {/* Center Text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`${fontSize} font-mono font-bold`} style={{ color: colorScheme.stroke }}>
            {Math.round(animatedScore)}
          </span>
          <span className="text-xs text-text-muted uppercase font-semibold">Score</span>
        </div>
      </div>

      {showLabel && (
        <div className="mt-4 text-center">
          <p className="text-sm font-semibold text-text-secondary">
            Community Confidence
          </p>
        </div>
      )}
    </div>
  );
};

export default TrustMeter;
