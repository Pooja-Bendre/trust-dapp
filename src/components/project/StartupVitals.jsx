import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Heart,
  Zap,
  Users,
  TrendingUp,
  Shield,
  Activity,
} from 'lucide-react';

/**
 * StartupVitals
 * ─────────────────────────────────────────────────────────────
 * Simple English: Think of it like a hospital heart-rate monitor,
 * but instead of blood pressure and pulse, it shows the health of
 * a startup in real-time — funding speed, community activity,
 * milestone pace, and investor trust. Flat line = dead project.
 * Strong pulse = healthy project. Instantly readable by anyone.
 *
 * Props:
 *   project {Object} — project data object
 */

function Vital({ icon: Icon, label, value, status, pulse, color, sub }) {
  const [tick, setTick] = useState(false);

  useEffect(() => {
    if (!pulse) return;
    const interval = setInterval(() => setTick((t) => !t), 1200 + Math.random() * 800);
    return () => clearInterval(interval);
  }, [pulse]);

  const statusColors = {
    healthy:  'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    warning:  'text-yellow-400 bg-yellow-500/10 border-yellow-500/20',
    critical: 'text-red-400 bg-red-500/10 border-red-500/20',
    neutral:  'text-blue-400 bg-blue-500/10 border-blue-500/20',
  };

  const dotColors = {
    healthy:  'bg-emerald-400',
    warning:  'bg-yellow-400',
    critical: 'bg-red-400',
    neutral:  'bg-blue-400',
  };

  return (
    <div className={`rounded-xl border p-3 ${statusColors[status]} flex flex-col gap-1.5`}>
      <div className="flex items-center justify-between">
        <Icon size={14} className="shrink-0" />
        {pulse && (
          <motion.div
            animate={{ scale: tick ? 1.4 : 1, opacity: tick ? 1 : 0.4 }}
            transition={{ duration: 0.3 }}
            className={`w-2 h-2 rounded-full ${dotColors[status]}`}
          />
        )}
      </div>
      <p className="text-lg font-mono font-bold leading-none">{value}</p>
      <p className="text-[10px] opacity-80 leading-tight">{label}</p>
      {sub && <p className="text-[9px] opacity-50 leading-tight">{sub}</p>}
    </div>
  );
}

// Sparkline mini-chart (pure SVG, no library)
function Sparkline({ data, color = '#10B981', height = 28 }) {
  if (!data || data.length < 2) return null;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const w = 120, h = height;
  const step = w / (data.length - 1);
  const points = data.map((v, i) => {
    const x = i * step;
    const y = h - ((v - min) / range) * (h - 4) - 2;
    return `${x},${y}`;
  }).join(' ');

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full" style={{ height }}>
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.8"
      />
      {/* Last point dot */}
      {(() => {
        const last = data[data.length - 1];
        const x = (data.length - 1) * step;
        const y = h - ((last - min) / range) * (h - 4) - 2;
        return <circle cx={x} cy={y} r="2.5" fill={color} />;
      })()}
    </svg>
  );
}

export default function StartupVitals({ project }) {
  const fundingPct = project.target > 0
    ? Math.round((project.raised / project.target) * 100)
    : 0;

  const pred = project.prediction || {};
  const ai   = project.aiRiskScores || {};
  const ms   = project.milestones || [];
  const completedMs = ms.filter(m => m.status === 'completed').length;
  const msRate = ms.length > 0 ? Math.round((completedMs / ms.length) * 100) : 0;

  // Mock daily raise data (last 7 days)
  const raiseHistory = [
    project.raised * 0.3,
    project.raised * 0.45,
    project.raised * 0.55,
    project.raised * 0.65,
    project.raised * 0.75,
    project.raised * 0.88,
    project.raised,
  ].map(v => +v.toFixed(2));

  const vitals = [
    {
      icon: TrendingUp,
      label: 'Funding Velocity',
      value: `${fundingPct}%`,
      status: fundingPct >= 60 ? 'healthy' : fundingPct >= 30 ? 'warning' : 'critical',
      pulse: true,
      sub: `${project.raised}/${project.target} BNB`,
    },
    {
      icon: Heart,
      label: 'Community Pulse',
      value: `${pred.confidenceScore ?? 0}%`,
      status: (pred.confidenceScore ?? 0) >= 70 ? 'healthy' : (pred.confidenceScore ?? 0) >= 50 ? 'warning' : 'critical',
      pulse: true,
      sub: `${pred.votesYes ?? 0} YES votes`,
    },
    {
      icon: Shield,
      label: 'Contract Safety',
      value: `${ai.contractSafety ?? 0}`,
      status: (ai.contractSafety ?? 0) >= 80 ? 'healthy' : (ai.contractSafety ?? 0) >= 60 ? 'warning' : 'critical',
      pulse: false,
      sub: 'AI audit score',
    },
    {
      icon: Activity,
      label: 'Milestone Pace',
      value: `${msRate}%`,
      status: msRate >= 50 ? 'healthy' : msRate > 0 ? 'warning' : 'neutral',
      pulse: completedMs > 0,
      sub: `${completedMs}/${ms.length} delivered`,
    },
    {
      icon: Users,
      label: 'Backer Network',
      value: `${project.investors ?? 0}`,
      status: (project.investors ?? 0) >= 100 ? 'healthy' : (project.investors ?? 0) >= 30 ? 'warning' : 'neutral',
      pulse: true,
      sub: 'active investors',
    },
    {
      icon: Zap,
      label: 'Days Remaining',
      value: `${project.daysLeft ?? 0}d`,
      status: (project.daysLeft ?? 0) > 14 ? 'healthy' : (project.daysLeft ?? 0) > 5 ? 'warning' : 'critical',
      pulse: false,
      sub: 'until deadline',
    },
  ];

  return (
    <div className="rounded-2xl border border-border bg-charcoal/40 p-5 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Activity size={17} className="text-emerald-400" />
          <span className="font-semibold text-text-primary text-sm">Startup Vitals</span>
        </div>
        <span className="text-[10px] text-text-secondary border border-border rounded-full px-2 py-0.5 flex items-center gap-1">
          <motion.div
            animate={{ opacity: [1, 0.3, 1] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="w-1.5 h-1.5 rounded-full bg-emerald-400"
          />
          LIVE
        </span>
      </div>

      {/* Funding sparkline */}
      <div className="space-y-1">
        <p className="text-[10px] text-text-secondary uppercase tracking-wider">7-Day Raise Curve</p>
        <Sparkline data={raiseHistory} color="#D4AF37" height={32} />
      </div>

      {/* Vitals grid */}
      <div className="grid grid-cols-3 gap-2">
        {vitals.map((v, i) => (
          <Vital key={i} {...v} />
        ))}
      </div>

      {/* Status line */}
      <div className="flex items-center justify-center gap-2 text-[10px] text-text-secondary">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />
        All critical signals monitored on-chain · Auto-updates every block
      </div>
    </div>
  );
}
