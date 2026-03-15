import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  CheckCircle2,
  XCircle,
  ChevronDown,
  ChevronUp,
  Scan,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';

/**
 * RedFlagDetector
 * ─────────────────────────────────────────────────────────────
 * Scans a project object for on-chain and off-chain risk signals.
 * Returns colour-coded flags (🔴 RED / 🟡 YELLOW / 🟢 GREEN).
 *
 * Simple English: Like a smoke detector, but for startup scams.
 * It automatically checks 12 danger patterns — things that rug-pull
 * founders always do — and shows investors exactly what to watch for.
 *
 * Props:
 *   project {Object} — any project from mockData / context
 */

// ─── Detector logic ───────────────────────────────────────────
function runDetections(project) {
  const flags = [];

  const add = (severity, label, detail, pass) => {
    flags.push({ severity, label, detail, pass });
  };

  const f = project.founder || {};
  const t = project.tokenomics?.distribution || {};
  const m = project.milestones || [];
  const ai = project.aiRiskScores || {};
  const pred = project.prediction || {};

  // ── TEAM ──────────────────────────────────────────────────
  add(
    'HIGH',
    'Founder Identity Verified',
    f.kycLevel >= 2
      ? `KYC Level ${f.kycLevel} on-chain attestation found.`
      : 'No on-chain KYC attestation. Anonymous founders = higher rug risk.',
    f.kycLevel >= 2
  );

  add(
    'HIGH',
    'Founder Skin in the Game',
    project.collateralLocked >= project.target * 0.2
      ? `${((project.collateralLocked / project.target) * 100).toFixed(0)}% collateral locked. Founder has real money at stake.`
      : 'Collateral below 20% minimum. Founder risks little if project fails.',
    project.collateralLocked >= project.target * 0.2
  );

  add(
    'HIGH',
    'On-Chain Credit Score',
    f.onChainCredit
      ? `Score: ${f.onChainCredit.score} (${f.onChainCredit.tier}). Computed from past project history.`
      : 'No credit history found. First-time unranked founder.',
    f.onChainCredit?.score >= 500
  );

  // ── TOKENOMICS ────────────────────────────────────────────
  add(
    'HIGH',
    'Team Allocation Not Excessive',
    (t.team || 0) <= 25
      ? `Team holds ${t.team || 0}% of tokens. Within safe range.`
      : `Team holds ${t.team || 0}% of tokens! High allocation = dump risk at TGE.`,
    (t.team || 0) <= 25
  );

  add(
    'MEDIUM',
    'Reasonable Liquidity Allocation',
    (t.liquidity || 0) >= 20
      ? `${t.liquidity || 0}% allocated to liquidity. Good for price stability.`
      : `Only ${t.liquidity || 0}% for liquidity. Low liquidity = easy price manipulation.`,
    (t.liquidity || 0) >= 20
  );

  add(
    'MEDIUM',
    'Public Sale > 30%',
    (t.publicSale || 0) >= 30
      ? `${t.publicSale || 0}% public sale. Fair distribution to community.`
      : `Only ${t.publicSale || 0}% for public. Insider-heavy distribution.`,
    (t.publicSale || 0) >= 30
  );

  // ── MILESTONES ────────────────────────────────────────────
  add(
    'HIGH',
    'Milestone Roadmap Exists',
    m.length >= 2
      ? `${m.length} milestone gates defined. Funds locked until each is proved.`
      : 'Fewer than 2 milestones. No staged release = faster potential rug.',
    m.length >= 2
  );

  const completedMs = m.filter((ms) => ms.status === 'completed').length;
  add(
    'MEDIUM',
    'Track Record: Milestones Delivered',
    completedMs > 0
      ? `${completedMs} of ${m.length} milestones already completed with on-chain proof.`
      : 'No milestones completed yet. Watch for first delivery.',
    completedMs > 0
  );

  // ── AI SIGNALS ─────────────────────────────────────────────
  add(
    'HIGH',
    'Smart Contract Safety Score',
    ai.contractSafety >= 70
      ? `Contract safety ${ai.contractSafety}/100. Passed AI code analysis.`
      : `Contract safety ${ai.contractSafety || 0}/100. Potential vulnerabilities detected.`,
    (ai.contractSafety || 0) >= 70
  );

  add(
    'MEDIUM',
    'Community Confidence High',
    (pred.confidenceScore || 0) >= 60
      ? `${pred.confidenceScore}% community confidence. Wisdom of crowd is bullish.`
      : `Only ${pred.confidenceScore || 0}% community confidence. Market is bearish on this.`,
    (pred.confidenceScore || 0) >= 60
  );

  // ── TIMING ────────────────────────────────────────────────
  add(
    'MEDIUM',
    'Reasonable Raise Target',
    project.target <= 2000
      ? `Target: ${project.target} BNB. Proportional to project stage.`
      : `Target: ${project.target} BNB is very high for early stage. Verify team credibility.`,
    project.target <= 2000
  );

  add(
    'LOW',
    'Active Fundraise Window',
    project.daysLeft > 0
      ? `${project.daysLeft} days remaining. Fundraise is live.`
      : 'Fundraise ended.',
    project.daysLeft > 0
  );

  return flags;
}

// ─── Severity config ──────────────────────────────────────────
const SEV = {
  HIGH:   { label: 'Critical',  color: 'text-red-400',    bgPass: 'bg-emerald-500/10 border-emerald-500/20', bgFail: 'bg-red-500/10 border-red-500/20' },
  MEDIUM: { label: 'Warning',   color: 'text-yellow-400', bgPass: 'bg-emerald-500/8  border-emerald-500/15', bgFail: 'bg-yellow-500/10 border-yellow-500/20' },
  LOW:    { label: 'Info',      color: 'text-blue-400',   bgPass: 'bg-blue-500/5     border-blue-500/10',   bgFail: 'bg-blue-500/5 border-blue-500/10' },
};

export default function RedFlagDetector({ project }) {
  const [expanded, setExpanded] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [scanned, setScanned] = useState(false);

  const flags = runDetections(project);
  const passed = flags.filter((f) => f.pass).length;
  const failed = flags.filter((f) => !f.pass).length;
  const criticalFails = flags.filter((f) => !f.pass && f.severity === 'HIGH').length;

  const overallSafe = criticalFails === 0 && failed <= 2;
  const overallColor = criticalFails > 0 ? 'text-red-400' : failed > 2 ? 'text-yellow-400' : 'text-emerald-400';
  const overallLabel = criticalFails > 0 ? 'HIGH RISK' : failed > 2 ? 'MODERATE RISK' : 'LOW RISK';
  const overallBg = criticalFails > 0 ? 'from-red-500/10' : failed > 2 ? 'from-yellow-500/10' : 'from-emerald-500/10';

  const handleScan = () => {
    setScanning(true);
    setTimeout(() => { setScanning(false); setScanned(true); }, 1800);
  };

  return (
    <div className={`rounded-2xl border bg-gradient-to-br ${overallBg} to-transparent border-border shadow-lg overflow-hidden`}>
      {/* Header */}
      <div className="p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            {overallSafe
              ? <ShieldCheck size={20} className="text-emerald-400" />
              : <ShieldAlert size={20} className="text-red-400" />
            }
            <h4 className="font-semibold text-text-primary">Red Flag Detector</h4>
          </div>
          <span className={`text-xs font-bold px-2 py-1 rounded-full border ${overallColor} ${overallSafe ? 'border-emerald-500/30 bg-emerald-500/10' : criticalFails > 0 ? 'border-red-500/30 bg-red-500/10' : 'border-yellow-500/30 bg-yellow-500/10'}`}>
            {overallLabel}
          </span>
        </div>

        {/* Score row */}
        <div className="flex items-center gap-4 mb-4">
          <div className="flex-1 h-2.5 rounded-full bg-neutral-800 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${(passed / flags.length) * 100}%` }}
              transition={{ duration: 1, ease: 'easeOut' }}
              className={`h-full rounded-full ${criticalFails > 0 ? 'bg-red-500' : failed > 2 ? 'bg-yellow-500' : 'bg-emerald-500'}`}
            />
          </div>
          <span className="font-mono font-bold text-text-primary whitespace-nowrap">
            {passed}/{flags.length} passed
          </span>
        </div>

        {/* Quick summary chips */}
        <div className="flex flex-wrap gap-2 mb-4">
          <span className="flex items-center gap-1 text-xs px-2 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <CheckCircle2 size={11} /> {passed} safe
          </span>
          {failed > 0 && (
            <span className="flex items-center gap-1 text-xs px-2 py-1 rounded-full bg-red-500/10 text-red-400 border border-red-500/20">
              <XCircle size={11} /> {criticalFails} critical
            </span>
          )}
          {failed - criticalFails > 0 && (
            <span className="flex items-center gap-1 text-xs px-2 py-1 rounded-full bg-yellow-500/10 text-yellow-400 border border-yellow-500/20">
              <AlertTriangle size={11} /> {failed - criticalFails} warnings
            </span>
          )}
        </div>

        {/* Expand toggle */}
        <button
          onClick={() => setExpanded((e) => !e)}
          className="w-full flex items-center justify-between text-sm font-semibold text-text-secondary hover:text-text-primary transition-colors p-2 rounded-lg hover:bg-white/5"
        >
          <span>{expanded ? 'Hide' : 'Show'} full scan ({flags.length} checks)</span>
          {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
      </div>

      {/* Expanded flags list */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden border-t border-border"
          >
            <div className="p-4 space-y-2 max-h-96 overflow-y-auto">
              {/* Group by severity */}
              {['HIGH', 'MEDIUM', 'LOW'].map((sev) => {
                const group = flags.filter((f) => f.severity === sev);
                if (!group.length) return null;
                return (
                  <div key={sev}>
                    <p className={`text-[10px] font-bold uppercase tracking-widest mb-2 ${SEV[sev].color}`}>
                      {SEV[sev].label} CHECKS
                    </p>
                    <div className="space-y-2 mb-3">
                      {group.map((flag, i) => (
                        <motion.div
                          key={i}
                          initial={{ opacity: 0, x: -6 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.04 }}
                          className={`flex items-start gap-3 p-3 rounded-xl border ${flag.pass ? SEV[sev].bgPass : SEV[sev].bgFail}`}
                        >
                          <div className="shrink-0 mt-0.5">
                            {flag.pass
                              ? <CheckCircle2 size={15} className="text-emerald-400" />
                              : <XCircle size={15} className={SEV[sev].color} />
                            }
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold text-text-primary mb-0.5">{flag.label}</p>
                            <p className="text-[11px] text-text-secondary leading-snug">{flag.detail}</p>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Disclaimer */}
            <div className="px-4 pb-4">
              <p className="text-[10px] text-text-secondary text-center opacity-60">
                Checks based on on-chain data · Not financial advice · Always DYOR
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
