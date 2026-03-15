import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Shield,
  TrendingUp,
  TrendingDown,
  Clock,
  Award,
  Hash,
  Zap,
  CheckCircle,
  AlertCircle,
  Activity,
} from 'lucide-react';

/**
 * CreditScoreCard
 * ──────────────────────────────────────────────────────────────
 * Renders a startup-grade on-chain credit score UI.
 *
 * Props:
 *   creditData  {Object}  — on-chain credit breakdown (see shape below)
 *   compact     {Boolean} — if true render a small inline variant
 *
 * creditData shape:
 * {
 *   score:             Number   300-850
 *   tier:              String   'PLATINUM'|'GOLD'|'SILVER'|'BRONZE'|'UNRATED'
 *   milestoneScore:    Number   weighted sub-score (0-30)
 *   collateralScore:   Number   weighted sub-score (0-20)
 *   investorSatScore:  Number   weighted sub-score (0-25)
 *   kycScore:          Number   weighted sub-score (0-15)
 *   communityScore:    Number   weighted sub-score (0-10)
 *   milestonesOnTime:  Number
 *   milestonesTotal:   Number
 *   projectsCompleted: Number
 *   projectsLaunched:  Number
 *   kycLevel:          Number   0-4
 *   lastUpdatedAt:     Number   unix timestamp
 *   onChainAddress:    String
 * }
 */

const TIER_CONFIG = {
  PLATINUM: {
    label: 'PLATINUM',
    color: 'text-cyan-400',
    bg: 'from-cyan-500/20 to-blue-500/10',
    border: 'border-cyan-500/40',
    ring: '#06b6d4',
    glow: 'shadow-cyan-500/20',
    icon: '💎',
    description: 'Elite founder. Top 5% on TrustLaunch.',
  },
  GOLD: {
    label: 'GOLD',
    color: 'text-gold',
    bg: 'from-gold/20 to-amber-500/10',
    border: 'border-gold/40',
    ring: '#D4AF37',
    glow: 'shadow-gold/20',
    icon: '🥇',
    description: 'Strong track record. Trusted by investors.',
  },
  SILVER: {
    label: 'SILVER',
    color: 'text-slate-300',
    bg: 'from-slate-400/20 to-slate-500/10',
    border: 'border-slate-400/40',
    ring: '#94a3b8',
    glow: 'shadow-slate-400/20',
    icon: '🥈',
    description: 'Developing history. Building credibility.',
  },
  BRONZE: {
    label: 'BRONZE',
    color: 'text-orange-400',
    bg: 'from-orange-500/20 to-orange-600/10',
    border: 'border-orange-500/40',
    ring: '#f97316',
    glow: 'shadow-orange-500/20',
    icon: '🥉',
    description: 'New but verified. Gaining on-chain history.',
  },
  UNRATED: {
    label: 'UNRATED',
    color: 'text-text-secondary',
    bg: 'from-neutral-500/10 to-neutral-600/5',
    border: 'border-neutral-500/30',
    ring: '#6b7280',
    glow: 'shadow-neutral-500/10',
    icon: '⬜',
    description: 'Insufficient history or pending verification.',
  },
};

const KYC_LABELS = ['NONE', 'EMAIL', 'BASIC ID', 'ADVANCED', 'INSTITUTIONAL'];
const KYC_COLORS = ['text-red-400', 'text-yellow-400', 'text-blue-400', 'text-emerald-400', 'text-cyan-400'];

const Dimension = ({ label, weight, score, max, color }) => {
  const pct = max > 0 ? (score / max) * 100 : 0;
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className="text-text-secondary">{label}</span>
        <span className="font-mono font-semibold text-text-primary">
          {score}/{max}
          <span className="text-text-secondary ml-1">({weight}%)</span>
        </span>
      </div>
      <div className="h-1.5 rounded-full bg-neutral-800 overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className={`h-full rounded-full ${color}`}
        />
      </div>
    </div>
  );
};

// Arc SVG gauge for the score
const ScoreGauge = ({ score, ring }) => {
  const MIN = 300, MAX = 850;
  const pct = (score - MIN) / (MAX - MIN);
  const radius = 54;
  const stroke = 8;
  const circumference = Math.PI * radius; // half circle
  const offset = circumference * (1 - pct);
  const cx = 70, cy = 70;

  return (
    <svg viewBox="0 0 140 80" className="w-full max-w-[180px]">
      {/* Track */}
      <path
        d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
        fill="none"
        stroke="#1f2937"
        strokeWidth={stroke}
        strokeLinecap="round"
      />
      {/* Fill */}
      <path
        d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
        fill="none"
        stroke={ring}
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        style={{ transition: 'stroke-dashoffset 1s ease' }}
      />
      {/* Score text */}
      <text x={cx} y={cy - 6} textAnchor="middle" fill={ring} fontSize="22" fontWeight="bold" fontFamily="monospace">
        {score}
      </text>
      <text x={cx} y={cy + 10} textAnchor="middle" fill="#6b7280" fontSize="8" fontFamily="sans-serif">
        CREDIT SCORE
      </text>
      {/* Min / Max labels */}
      <text x={cx - radius + 4} y={cy + 16} fill="#4b5563" fontSize="7">300</text>
      <text x={cx + radius - 4} y={cy + 16} textAnchor="end" fill="#4b5563" fontSize="7">850</text>
    </svg>
  );
};

export default function CreditScoreCard({ creditData, compact = false }) {
  const data = useMemo(() => ({
    score: 300,
    tier: 'UNRATED',
    milestoneScore: 0,
    collateralScore: 0,
    investorSatScore: 0,
    kycScore: 0,
    communityScore: 0,
    milestonesOnTime: 0,
    milestonesTotal: 0,
    projectsCompleted: 0,
    projectsLaunched: 0,
    kycLevel: 0,
    lastUpdatedAt: 0,
    onChainAddress: null,
    ...creditData,
  }), [creditData]);

  const tier = TIER_CONFIG[data.tier] || TIER_CONFIG.UNRATED;
  const milestoneRate = data.milestonesTotal > 0
    ? Math.round((data.milestonesOnTime / data.milestonesTotal) * 100)
    : 0;
  const successRate = data.projectsLaunched > 0
    ? Math.round((data.projectsCompleted / data.projectsLaunched) * 100)
    : 0;

  // ─── Compact badge variant ──────────────────────────────────
  if (compact) {
    return (
      <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border bg-gradient-to-r ${tier.bg} ${tier.border}`}>
        <span className="text-base">{tier.icon}</span>
        <span className={`font-mono font-bold text-sm ${tier.color}`}>{data.score}</span>
        <span className={`text-xs font-semibold ${tier.color} opacity-80`}>{tier.label}</span>
        <Shield size={12} className={tier.color} />
      </div>
    );
  }

  // ─── Full card variant ──────────────────────────────────────
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={`rounded-2xl border bg-gradient-to-br ${tier.bg} ${tier.border} shadow-xl ${tier.glow} p-5 space-y-5`}
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Shield size={18} className={tier.color} />
          <span className="font-semibold text-text-primary text-sm tracking-wide">ON-CHAIN CREDIT SCORE</span>
        </div>
        <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded-full border ${tier.border} ${tier.color}`}>
          {tier.icon} {tier.label}
        </span>
      </div>

      {/* Gauge + tier desc */}
      <div className="flex flex-col items-center gap-1">
        <ScoreGauge score={data.score} ring={tier.ring} />
        <p className="text-xs text-text-secondary text-center">{tier.description}</p>
      </div>

      {/* Dimensions */}
      <div className="space-y-3">
        <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider">Score Breakdown</p>
        <Dimension label="Milestone Adherence" weight={30} score={data.milestoneScore} max={30} color="bg-emerald-500" />
        <Dimension label="Investor Satisfaction" weight={25} score={data.investorSatScore} max={25} color="bg-blue-500" />
        <Dimension label="Collateral Integrity" weight={20} score={data.collateralScore} max={20} color="bg-purple-500" />
        <Dimension label="KYC / Identity" weight={15} score={data.kycScore} max={15} color="bg-yellow-500" />
        <Dimension label="Community Confidence" weight={10} score={data.communityScore} max={10} color="bg-pink-500" />
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-3 pt-1">
        <div className="bg-black/20 rounded-xl p-3 text-center">
          <p className="text-lg font-mono font-bold text-text-primary">{milestoneRate}%</p>
          <p className="text-[10px] text-text-secondary leading-tight">Milestone Rate</p>
        </div>
        <div className="bg-black/20 rounded-xl p-3 text-center">
          <p className="text-lg font-mono font-bold text-text-primary">{successRate}%</p>
          <p className="text-[10px] text-text-secondary leading-tight">Project Success</p>
        </div>
        <div className="bg-black/20 rounded-xl p-3 text-center">
          <p className={`text-lg font-mono font-bold ${KYC_COLORS[data.kycLevel]}`}>
            {KYC_LABELS[data.kycLevel]}
          </p>
          <p className="text-[10px] text-text-secondary leading-tight">KYC Level</p>
        </div>
      </div>

      {/* On-chain proof link */}
      {data.onChainAddress && (
        <div className="flex items-center gap-2 bg-black/30 rounded-lg px-3 py-2">
          <Hash size={12} className="text-text-secondary shrink-0" />
          <span className="font-mono text-[10px] text-text-secondary truncate">{data.onChainAddress}</span>
          <span className={`ml-auto text-[10px] font-semibold ${tier.color} shrink-0`} title="Explorer link removed">
            On-chain
          </span>
        </div>
      )}

      {/* Timestamp */}
      {data.lastUpdatedAt > 0 && (
        <p className="text-[10px] text-text-secondary text-center flex items-center justify-center gap-1">
          <Activity size={10} />
          Score updated on-chain ·{' '}
          {new Date(data.lastUpdatedAt * 1000).toLocaleDateString('en-IN', { dateStyle: 'medium' })}
        </p>
      )}
    </motion.div>
  );
}
