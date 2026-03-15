import React from 'react';
import { motion } from 'framer-motion';
import {
  Lock,
  Unlock,
  TrendingDown,
  TrendingUp,
  Zap,
  Crown,
  Star,
  ChevronRight,
} from 'lucide-react';

/**
 * CreditUnlocks — "What Your Score Unlocks" Benefits Ladder
 * ─────────────────────────────────────────────────────────────
 * Simple English: Like a credit card with better perks the higher
 * your score — PLATINUM founders pay less collateral, raise more
 * money, and get faster approvals. This makes the score feel real
 * and worth building toward.
 *
 * Props:
 *   currentScore {Number}  — founder's current score (300-850)
 *   compact      {Boolean} — if true, show only current tier benefits
 */

const TIERS = [
  {
    tier: 'UNRATED',
    range: [300, 449],
    icon: '⬜',
    color: 'text-neutral-400',
    border: 'border-neutral-700',
    bg: 'bg-neutral-800/30',
    activeBg: 'bg-neutral-700/40',
    perks: [
      { icon: TrendingDown, label: 'Collateral required', value: '25% of raise', good: false },
      { icon: Lock,         label: 'Max raise',          value: '50 BNB',       good: false },
      { icon: Zap,          label: 'Milestone approval',  value: '7 days',      good: false },
      { icon: Star,         label: 'Platform badge',      value: 'None',        good: false },
    ],
  },
  {
    tier: 'BRONZE',
    range: [450, 549],
    icon: '🥉',
    color: 'text-orange-400',
    border: 'border-orange-700/50',
    bg: 'bg-orange-900/10',
    activeBg: 'bg-orange-800/20',
    perks: [
      { icon: TrendingDown, label: 'Collateral required', value: '22% of raise', good: false },
      { icon: Unlock,       label: 'Max raise',           value: '200 BNB',      good: true  },
      { icon: Zap,          label: 'Milestone approval',  value: '5 days',       good: true  },
      { icon: Star,         label: 'Platform badge',      value: 'Bronze',       good: true  },
    ],
  },
  {
    tier: 'SILVER',
    range: [550, 649],
    icon: '🥈',
    color: 'text-slate-300',
    border: 'border-slate-500/50',
    bg: 'bg-slate-700/10',
    activeBg: 'bg-slate-600/20',
    perks: [
      { icon: TrendingDown, label: 'Collateral required', value: '18% of raise', good: true  },
      { icon: Unlock,       label: 'Max raise',           value: '500 BNB',      good: true  },
      { icon: Zap,          label: 'Milestone approval',  value: '3 days',       good: true  },
      { icon: Star,         label: 'Platform features',   value: 'Analytics+',  good: true  },
    ],
  },
  {
    tier: 'GOLD',
    range: [650, 749],
    icon: '🥇',
    color: 'text-gold',
    border: 'border-gold/50',
    bg: 'bg-gold/5',
    activeBg: 'bg-gold/10',
    perks: [
      { icon: TrendingDown, label: 'Collateral required', value: '15% of raise', good: true  },
      { icon: Unlock,       label: 'Max raise',           value: '2000 BNB',     good: true  },
      { icon: Zap,          label: 'Milestone approval',  value: '24 hours',     good: true  },
      { icon: Crown,        label: 'Platform features',   value: 'Featured Listing', good: true },
    ],
  },
  {
    tier: 'PLATINUM',
    range: [750, 850],
    icon: '💎',
    color: 'text-cyan-400',
    border: 'border-cyan-500/50',
    bg: 'bg-cyan-500/5',
    activeBg: 'bg-cyan-500/10',
    perks: [
      { icon: TrendingDown, label: 'Collateral required', value: '10% of raise', good: true  },
      { icon: Unlock,       label: 'Max raise',           value: 'Unlimited',    good: true  },
      { icon: Zap,          label: 'Milestone approval',  value: 'Instant AI',   good: true  },
      { icon: Crown,        label: 'Platform features',   value: 'VIP + VC Intro', good: true },
    ],
  },
];

function getTierIndex(score) {
  if (score >= 750) return 4; // PLATINUM
  if (score >= 650) return 3; // GOLD
  if (score >= 550) return 2; // SILVER
  if (score >= 450) return 1; // BRONZE
  return 0;                    // UNRATED
}

export default function CreditUnlocks({ currentScore = 300, compact = false }) {
  const currentTierIdx = getTierIndex(currentScore);
  const nextTierIdx = Math.min(currentTierIdx + 1, TIERS.length - 1);
  const nextTier = TIERS[nextTierIdx];
  const pointsToNext = currentTierIdx < 4
    ? nextTier.range[0] - currentScore
    : 0;

  if (compact) {
    const current = TIERS[currentTierIdx];
    return (
      <div className={`rounded-xl border p-3 ${current.bg} ${current.border}`}>
        <p className={`text-xs font-bold mb-2 ${current.color}`}>{current.icon} {current.tier} BENEFITS</p>
        <div className="grid grid-cols-2 gap-1.5">
          {current.perks.map((p, i) => {
            const Icon = p.icon;
            return (
              <div key={i} className="flex items-center gap-1.5">
                <Icon size={10} className={p.good ? 'text-emerald-400' : 'text-text-secondary'} />
                <span className="text-[10px] text-text-secondary">{p.value}</span>
              </div>
            );
          })}
        </div>
        {pointsToNext > 0 && (
          <p className={`text-[10px] mt-2 ${nextTier.color}`}>
            +{pointsToNext} pts → {nextTier.icon} {nextTier.tier}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider">
          What Your Score Unlocks
        </p>
        {pointsToNext > 0 && (
          <span className={`text-xs font-semibold ${nextTier.color}`}>
            {pointsToNext} pts to {nextTier.icon} {nextTier.tier}
          </span>
        )}
      </div>

      <div className="space-y-2">
        {TIERS.map((t, idx) => {
          const isActive = idx === currentTierIdx;
          const isUnlocked = idx <= currentTierIdx;
          const isNext = idx === currentTierIdx + 1;

          return (
            <motion.div
              key={t.tier}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.06 }}
              className={`rounded-xl border p-3 transition-all ${
                isActive
                  ? `${t.activeBg} ${t.border} ring-1 ring-current`
                  : isUnlocked
                  ? `${t.bg} ${t.border} opacity-70`
                  : 'bg-neutral-900/20 border-neutral-800/40 opacity-40'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-base">{t.icon}</span>
                  <span className={`text-xs font-bold ${t.color}`}>{t.tier}</span>
                  <span className="text-[10px] text-text-secondary font-mono">{t.range[0]}–{t.range[1]}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  {isActive && (
                    <span className={`text-[10px] font-bold border rounded-full px-2 py-0.5 ${t.color} ${t.border} bg-black/20`}>
                      CURRENT
                    </span>
                  )}
                  {isNext && (
                    <span className="text-[10px] text-text-secondary border border-border rounded-full px-2 py-0.5">
                      NEXT
                    </span>
                  )}
                  {!isUnlocked && !isNext && (
                    <Lock size={12} className="text-neutral-600" />
                  )}
                </div>
              </div>

              {/* Perks grid */}
              <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                {t.perks.map((perk, pi) => {
                  const PIcon = perk.icon;
                  return (
                    <div key={pi} className="flex items-center gap-1.5">
                      <PIcon
                        size={10}
                        className={isUnlocked && perk.good ? 'text-emerald-400' : 'text-text-secondary'}
                      />
                      <div className="min-w-0">
                        <p className="text-[9px] text-text-secondary leading-tight truncate">{perk.label}</p>
                        <p className={`text-[10px] font-semibold leading-tight truncate ${
                          isUnlocked && perk.good ? 'text-text-primary' : 'text-text-secondary'
                        }`}>
                          {perk.value}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          );
        })}
      </div>

      <p className="text-[10px] text-text-secondary text-center opacity-60">
        Benefits enforced automatically by TrustLaunch smart contracts
      </p>
    </div>
  );
}
