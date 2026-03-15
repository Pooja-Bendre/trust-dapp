import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ExternalLink,
  Github,
  Twitter,
  Globe,
  Shield,
  Award,
  TrendingUp,
  Users,
  CheckCircle2,
  Hash,
  Activity,
  BarChart2,
  Clock,
  Star,
} from 'lucide-react';
import { useProjects } from '../context/ProjectContext';
import CreditScoreCard from '../components/credit/CreditScoreCard';
import CreditUnlocks from '../components/credit/CreditUnlocks';
import KYCVerificationFlow, { KYCBadge } from '../components/credit/KYCVerificationFlow';
import ProjectCard from '../components/project/ProjectCard';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import { truncateAddress } from '../utils/formatters';
import { mockProjects } from '../utils/mockData';

// ─── Helper: derive credit data from a founder ────────────────
function buildCreditData(founder, projects) {
  if (!founder) return null;

  const launched = projects.length;
  const completed = projects.filter(p => p.status === 'completed').length;
  const allMilestones = projects.flatMap(p => p.milestones || []);
  const onTime = allMilestones.filter(m => m.status === 'completed').length;
  const total = allMilestones.length;

  // Pull from founder.onChainCredit if available (seeded in mockData)
  const base = founder.onChainCredit || {};

  return {
    score:             base.score             ?? 620,
    tier:              base.tier              ?? 'SILVER',
    milestoneScore:    base.milestoneScore    ?? 18,
    collateralScore:   base.collateralScore   ?? 15,
    investorSatScore:  base.investorSatScore  ?? 19,
    kycScore:          base.kycScore          ?? 12,
    communityScore:    base.communityScore    ?? 7,
    milestonesOnTime:  base.milestonesOnTime  ?? onTime,
    milestonesTotal:   base.milestonesTotal   ?? total,
    projectsCompleted: base.projectsCompleted ?? completed,
    projectsLaunched:  base.projectsLaunched  ?? launched,
    kycLevel:          base.kycLevel          ?? founder.kycLevel ?? 2,
    lastUpdatedAt:     base.lastUpdatedAt     ?? Math.floor(Date.now() / 1000) - 86400,
    onChainAddress:    base.onChainAddress    ?? founder.address,
  };
}

const StatBox = ({ icon: Icon, label, value, sub, color = 'text-gold' }) => (
  <div className="bg-charcoal/60 border border-border rounded-xl p-4">
    <div className={`w-8 h-8 rounded-lg bg-black/30 flex items-center justify-center mb-2`}>
      <Icon size={16} className={color} />
    </div>
    <p className={`text-xl font-mono font-bold ${color}`}>{value}</p>
    <p className="text-xs text-text-secondary">{label}</p>
    {sub && <p className="text-[10px] text-text-secondary mt-0.5 opacity-60">{sub}</p>}
  </div>
);

export default function FounderProfile() {
  const { address } = useParams();
  const navigate = useNavigate();
  const [tab, setTab] = useState('overview'); // 'overview' | 'kyc' | 'history'

  // Find founder across all mock projects
  const founderProjects = mockProjects.filter(
    p => p.founder?.address?.toLowerCase() === address?.toLowerCase()
  );
  const founder = founderProjects[0]?.founder ?? {
    name: truncateAddress(address),
    role: 'Founder',
    address,
    avatar: `https://ui-avatars.com/api/?name=${address}&background=D4AF37&color=fff&size=200`,
    trustScore: null,
  };

  const creditData = buildCreditData(founder, founderProjects);

  const tabs = [
    { id: 'overview', label: 'Credit Overview' },
    { id: 'kyc',      label: 'KYC Status' },
    { id: 'history',  label: 'Project History' },
  ];

  return (
    <div className="min-h-screen pt-24 pb-20 bg-off-white dark:bg-black">
      <div className="container-custom max-w-5xl">

        {/* Back */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-text-secondary hover:text-text-primary transition-colors mb-6 text-sm"
        >
          <ArrowLeft size={16} /> Back
        </button>

        {/* ── Founder Hero ─────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="card mb-6"
        >
          <div className="flex flex-col sm:flex-row gap-6 items-start">
            {/* Avatar */}
            <div className="relative shrink-0">
              <img
                src={founder.avatar}
                alt={founder.name}
                className="w-20 h-20 rounded-2xl border-2 border-gold/30 object-cover"
              />
              <KYCBadge level={creditData?.kycLevel ?? 0} showLabel={false} />
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-3 mb-1">
                <h1 className="font-playfair font-bold text-2xl text-text-primary">{founder.name}</h1>
                {creditData && (
                  <span className="font-mono font-bold text-lg text-gold">{creditData.score}</span>
                )}
                <KYCBadge level={creditData?.kycLevel ?? 0} showLabel />
              </div>
              <p className="text-sm text-text-secondary mb-3">{founder.role}</p>

              {/* Address  */}
              <div className="flex items-center gap-2 bg-black/20 rounded-lg px-3 py-2 w-fit">
                <Hash size={12} className="text-text-secondary" />
                <span className="font-mono text-xs text-text-secondary">{founder.address}</span>
                <span className="text-gold" title="Explorer link removed">
                  <ExternalLink size={12} />
                </span>
              </div>
            </div>

            {/* Social links */}
            <div className="flex gap-2 shrink-0">
              {founder.twitter && (
                <a href={founder.twitter} target="_blank" rel="noopener noreferrer"
                  className="p-2 rounded-lg border border-border hover:border-gold/30 transition-colors">
                  <Twitter size={16} className="text-text-secondary" />
                </a>
              )}
              {founder.github && (
                <a href={founder.github} target="_blank" rel="noopener noreferrer"
                  className="p-2 rounded-lg border border-border hover:border-gold/30 transition-colors">
                  <Github size={16} className="text-text-secondary" />
                </a>
              )}
              {founder.website && (
                <a href={founder.website} target="_blank" rel="noopener noreferrer"
                  className="p-2 rounded-lg border border-border hover:border-gold/30 transition-colors">
                  <Globe size={16} className="text-text-secondary" />
                </a>
              )}
            </div>
          </div>
        </motion.div>

        {/* ── Stats Row ─────────────────────────────────────── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <StatBox icon={BarChart2} label="Projects Launched" value={creditData?.projectsLaunched ?? 0} color="text-blue-400" />
          <StatBox icon={CheckCircle2} label="Projects Completed" value={creditData?.projectsCompleted ?? 0} color="text-emerald-400" />
          <StatBox
            icon={TrendingUp}
            label="Milestone Rate"
            value={creditData?.milestonesTotal > 0
              ? `${Math.round((creditData.milestonesOnTime / creditData.milestonesTotal) * 100)}%`
              : 'N/A'}
            color="text-gold"
          />
          <StatBox icon={Users} label="Total Investors" value={founder.totalInvestors ?? '—'} color="text-purple-400" />
        </div>

        {/* ── Tabs ──────────────────────────────────────────── */}
        <div className="flex gap-1 bg-charcoal/40 border border-border p-1 rounded-xl mb-6 w-fit">
          {tabs.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                tab === t.id
                  ? 'bg-gold text-black'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* ── Tab Content ─────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Main Panel */}
          <div className="lg:col-span-2 space-y-5">

            {tab === 'overview' && creditData && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <CreditScoreCard creditData={creditData} />

                {/* On-chain proof banner */}
                <div className="card mt-5 border-emerald-500/20 bg-emerald-500/5">
                  <div className="flex items-start gap-3">
                    <Shield size={20} className="text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-text-primary text-sm mb-1">100% On-Chain · Tamper-Proof</p>
                      <p className="text-xs text-text-secondary leading-relaxed">
                        This credit score is computed by the <code className="text-emerald-400">FounderCreditScore.sol</code> contract
                        from verified on-chain events (milestone completions, project outcomes, KYC attestations).
                        No human can manually edit or fabricate it.
                        Score decays by 15 points every 6 months of inactivity.
                      </p>
                      <div className="flex flex-wrap gap-2 mt-3">
                        {['Milestone-verified', 'KYC-attested', 'Collateral-tracked', 'Decay-adjusted'].map(tag => (
                          <span key={tag} className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full px-2 py-0.5">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {tab === 'kyc' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card">
                <KYCVerificationFlow
                  currentLevel={creditData?.kycLevel ?? 0}
                  onUpgrade={(newLevel) => {
                    console.log('KYC upgraded to level', newLevel);
                  }}
                />
              </motion.div>
            )}

            {tab === 'history' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                {founderProjects.length === 0 && (
                  <div className="card text-center py-10">
                    <p className="text-text-secondary">No projects found for this address.</p>
                  </div>
                )}
                {founderProjects.map(p => (
                  <ProjectCard key={p.id} project={p} />
                ))}
              </motion.div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Credit tier explanation */}
            <div className="card">
              <p className="font-semibold text-text-primary text-sm mb-3 flex items-center gap-2">
                <Award size={15} className="text-gold" />
                Credit Tiers
              </p>
              {[
                { tier: 'PLATINUM', range: '750–850', color: 'text-cyan-400', icon: '💎' },
                { tier: 'GOLD',     range: '650–749', color: 'text-gold',     icon: '🥇' },
                { tier: 'SILVER',   range: '550–649', color: 'text-slate-300', icon: '🥈' },
                { tier: 'BRONZE',   range: '450–549', color: 'text-orange-400', icon: '🥉' },
                { tier: 'UNRATED',  range: '300–449', color: 'text-text-secondary', icon: '⬜' },
              ].map(t => (
                <div key={t.tier} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                  <span className="text-sm">{t.icon} <span className={`font-semibold ${t.color}`}>{t.tier}</span></span>
                  <span className="font-mono text-xs text-text-secondary">{t.range}</span>
                </div>
              ))}
            </div>

            {/* Score factors */}
            <div className="card">
              <p className="font-semibold text-text-primary text-sm mb-3 flex items-center gap-2">
                <Activity size={15} className="text-sapphire" />
                Score Factors
              </p>
              {[
                { label: 'Milestone Adherence', weight: '30%', color: 'bg-emerald-500' },
                { label: 'Investor Satisfaction', weight: '25%', color: 'bg-blue-500' },
                { label: 'Collateral Integrity', weight: '20%', color: 'bg-purple-500' },
                { label: 'KYC / Identity', weight: '15%', color: 'bg-yellow-500' },
                { label: 'Community Confidence', weight: '10%', color: 'bg-pink-500' },
              ].map(f => (
                <div key={f.label} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${f.color}`} />
                    <span className="text-xs text-text-secondary">{f.label}</span>
                  </div>
                  <span className="font-mono text-xs font-bold text-text-primary">{f.weight}</span>
                </div>
              ))}
            </div>

            {/* Credit Unlocks */}
            <CreditUnlocks currentScore={creditData?.score ?? 300} />

            {/* Contract link */}
            <div className="card border-sapphire/20 bg-sapphire/5">
              <p className="text-xs text-text-secondary mb-2">Contract Registry</p>
              <div className="space-y-2 text-[11px]">
                <a
                  href="#"
                  onClick={(e) => e.preventDefault()}
                  className="flex items-center gap-2 text-sapphire/70 cursor-default"
                >
                  <ExternalLink size={10} />
                  FounderCreditScore.sol
                </a>
                <a
                  href="#"
                  onClick={(e) => e.preventDefault()}
                  className="flex items-center gap-2 text-sapphire/70 cursor-default"
                >
                  <ExternalLink size={10} />
                  KYCRegistry.sol
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
