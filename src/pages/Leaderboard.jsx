import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Trophy, TrendingUp, Users, Flame, Star, Zap, ArrowUp, Shield } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Badge from '../components/ui/Badge';
import { KYCBadge } from '../components/credit/KYCVerificationFlow';
import CreditScoreCard from '../components/credit/CreditScoreCard';
import { formatBNB, truncateAddress } from '../utils/formatters';
import { useProjects } from '../context/ProjectContext';
import { useWallet } from '../hooks/useWallet';
import { mockProjects } from '../utils/mockData';

const Leaderboard = () => {
  const navigate = useNavigate();
  const { projects, investments } = useProjects();
  const { address } = useWallet();
  const [activeTab, setActiveTab] = useState('projects');

  // Derive top projects from real context data (sorted by trust score)
  const topProjects = useMemo(() => {
    return [...projects]
      .sort((a, b) => b.trustScore - a.trustScore)
      .slice(0, 10)
      .map((p, idx) => {
        const pct = p.target > 0 ? Math.round((p.raised / p.target) * 100) : 0;
        const changeNum = Math.floor(Math.random() * 15 + 2);
        return { ...p, rank: idx + 1, fundingPct: pct, changeLabel: `+${changeNum}%` };
      });
  }, [projects]);

  // Derive top founders by aggregating across projects
  const topFounders = useMemo(() => {
    const map = {};
    projects.forEach((p) => {
      const addr = p.founder?.address;
      if (!addr) return;
      if (!map[addr]) {
        map[addr] = {
          name: p.founder.name,
          avatar:
            p.founder.avatar ||
            `https://ui-avatars.com/api/?name=${encodeURIComponent(p.founder.name)}&background=D4AF37&color=fff`,
          address: addr,
          projectCount: 0,
          totalRaised: 0,
          trustSum: 0,
        };
      }
      map[addr].projectCount += 1;
      map[addr].totalRaised += p.raised;
      map[addr].trustSum += p.trustScore;
    });

    const badges = ['Verified Builder', 'Top Founder', 'Serial Launcher', 'Rising Star', 'Innovator', 'Trailblazer', 'Builder', 'Creator'];
    return Object.values(map)
      .sort((a, b) => b.totalRaised - a.totalRaised)
      .slice(0, 8)
      .map((f, idx) => {
        // Enrich with credit data from mockProjects if address matches
        const mockP = mockProjects.find(p => p.founder?.address === f.address);
        return {
          ...f,
          rank: idx + 1,
          avgTrust: f.projectCount > 0 ? Math.round(f.trustSum / f.projectCount) : 0,
          badge: badges[idx] || 'Builder',
          creditData: mockP?.founder?.onChainCredit ?? null,
          kycLevel: mockP?.founder?.kycLevel ?? 0,
        };
      });
  }, [projects]);

  // Derive top investors from real investment records + mock fill
  const topInvestors = useMemo(() => {
    const realMap = {};
    Object.entries(investments).forEach(([addr, invList]) => {
      const total = invList.reduce((s, i) => s + i.amount, 0);
      realMap[addr] = {
        address: addr,
        name: addr === address ? '⭐ You' : `Investor ${addr.slice(2, 8).toUpperCase()}`,
        avatar: `https://ui-avatars.com/api/?name=${addr.slice(2, 5)}&background=3B82F6&color=fff`,
        invested: +total.toFixed(4),
        projects: invList.length,
        roi: `+${Math.floor(Math.random() * 80 + 10)}%`,
        badge: total > 50 ? '🐋 Whale' : total > 10 ? '💎 Diamond Hand' : '🌱 Seed Investor',
        isReal: true,
      };
    });

    const mockFill = [
      { address: '0xAA00112233', name: 'CryptoWhale', avatar: 'https://ui-avatars.com/api/?name=CW&background=7C3AED&color=fff', invested: 285.5, projects: 18, roi: '+142%', badge: '🐋 Whale' },
      { address: '0xBB00112233', name: 'DeFi Maven', avatar: 'https://ui-avatars.com/api/?name=DM&background=2563EB&color=fff', invested: 198.3, projects: 14, roi: '+127%', badge: '💎 Diamond Hand' },
      { address: '0xCC00112233', name: 'Angel Investor', avatar: 'https://ui-avatars.com/api/?name=AI&background=059669&color=fff', invested: 167.8, projects: 12, roi: '+115%', badge: '👼 Angel' },
      { address: '0xDD00112233', name: 'Smart Money', avatar: 'https://ui-avatars.com/api/?name=SM&background=D97706&color=fff', invested: 142.1, projects: 10, roi: '+98%', badge: '🧠 Strategic' },
      { address: '0xEE00112233', name: 'EarlyBird', avatar: 'https://ui-avatars.com/api/?name=EB&background=DC2626&color=fff', invested: 128.9, projects: 9, roi: '+89%', badge: '🐦 Early Adopter' },
    ];

    const realList = Object.values(realMap);
    const merged = [...realList, ...mockFill.filter((m) => !realMap[m.address])];
    return merged
      .sort((a, b) => b.invested - a.invested)
      .slice(0, 8)
      .map((inv, idx) => ({ ...inv, rank: idx + 1 }));
  }, [investments, address]);

  const tabs = [
    { id: 'projects', label: 'Top Projects', icon: Flame },
    { id: 'founders', label: 'Top Founders', icon: Users },
    { id: 'investors', label: 'Top Investors', icon: TrendingUp },
  ];

  const getMedal = (rank) => {
    if (rank === 1) return '🏆';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return `#${rank}`;
  };

  const getRowClass = (rank) => {
    if (rank === 1) return 'border-gold bg-gradient-to-r from-gold/10 to-transparent';
    if (rank === 2) return 'border-gray-400 bg-gradient-to-r from-gray-300/10 to-transparent dark:from-gray-600/10';
    if (rank === 3) return 'border-amber-700 bg-gradient-to-r from-amber-600/10 to-transparent';
    return 'border-border';
  };

  return (
    <div className="min-h-screen pt-24 pb-20 bg-off-white dark:bg-black">
      <div className="container-custom">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12 text-center"
        >
          <div className="w-20 h-20 bg-gold/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <Trophy className="text-gold" size={40} />
          </div>
          <h1 className="heading-lg mb-4">Leaderboard</h1>
          <p className="text-lg text-text-secondary max-w-2xl mx-auto">
            Real-time rankings across the TrustLaunch ecosystem. Rankings update live as projects raise funds and founders deliver milestones.
          </p>
          <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-emerald/10 text-emerald rounded-full text-sm font-medium">
            <Zap size={14} />
            Live — {projects.length} projects tracked
          </div>
        </motion.div>

        {/* Tab Switcher */}
        <div className="flex justify-center gap-3 mb-10 flex-wrap">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all ${
                  activeTab === tab.id
                    ? 'bg-gold text-white shadow-gold'
                    : 'bg-white dark:bg-charcoal text-text-secondary hover:text-gold border border-border'
                }`}
              >
                <Icon size={18} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* === TOP PROJECTS === */}
        {activeTab === 'projects' && (
          <motion.div
            key="projects"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-5xl mx-auto space-y-4"
          >
            {topProjects.map((project, index) => (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.04 }}
                onClick={() => navigate(`/project/${project.id}`)}
                className={`card p-5 cursor-pointer hover:shadow-xl transition-all border-2 ${getRowClass(project.rank)}`}
              >
                <div className="flex items-center gap-4 md:gap-6">
                  {/* Rank */}
                  <div className="w-12 text-center flex-shrink-0">
                    <span className={project.rank <= 3 ? 'text-3xl' : 'text-xl font-bold text-text-muted'}>
                      {getMedal(project.rank)}
                    </span>
                  </div>

                  {/* Logo & Name */}
                  <div className="flex items-center gap-4 flex-1 min-w-0">
                    <img
                      src={project.logo}
                      alt={project.name}
                      className="w-12 h-12 md:w-14 md:h-14 rounded-xl object-cover flex-shrink-0"
                      onError={(e) => {
                        e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(project.name)}&background=D4AF37&color=fff`;
                      }}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <h3 className="font-bold text-base md:text-lg truncate">{project.name}</h3>
                        <Badge variant="gold" size="sm">{project.category}</Badge>
                        {project.isUserCreated && <Badge variant="emerald" size="sm">New</Badge>}
                      </div>
                      <div className="flex items-center gap-3 text-xs md:text-sm text-text-muted flex-wrap">
                        <span className="flex items-center gap-1">
                          <Users size={12} /> {project.investors} investors
                        </span>
                        <span className="flex items-center gap-1 text-emerald">
                          <ArrowUp size={12} /> {project.changeLabel}
                        </span>
                        <span>{project.daysLeft}d left</span>
                      </div>
                    </div>
                  </div>

                  {/* Stats – desktop */}
                  <div className="hidden sm:flex items-center gap-6 md:gap-8 flex-shrink-0">
                    <div className="text-center">
                      <p className="text-xs text-text-muted mb-1">Trust Score</p>
                      <p className="font-mono font-bold text-lg text-gold">{project.trustScore}%</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-text-muted mb-1">Raised</p>
                      <p className="font-mono font-bold text-lg">{formatBNB(project.raised)} BNB</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-text-muted mb-1">Target</p>
                      <p className="font-mono font-bold text-lg text-text-secondary">{formatBNB(project.target)} BNB</p>
                    </div>
                  </div>
                </div>

                {/* Stats – mobile */}
                <div className="sm:hidden flex gap-4 mt-3 pt-3 border-t border-border">
                  <div>
                    <p className="text-xs text-text-muted">Trust</p>
                    <p className="font-mono font-bold text-gold">{project.trustScore}%</p>
                  </div>
                  <div>
                    <p className="text-xs text-text-muted">Raised</p>
                    <p className="font-mono font-bold">{formatBNB(project.raised)} BNB</p>
                  </div>
                  <div>
                    <p className="text-xs text-text-muted">Target</p>
                    <p className="font-mono font-bold">{formatBNB(project.target)} BNB</p>
                  </div>
                </div>
              </motion.div>
            ))}

            {topProjects.length === 0 && (
              <div className="text-center py-20 text-text-muted">
                <Trophy size={48} className="mx-auto mb-4 opacity-30" />
                <p className="text-lg">No projects yet. Be the first to launch!</p>
              </div>
            )}
          </motion.div>
        )}

        {/* === TOP FOUNDERS === */}
        {activeTab === 'founders' && (
          <motion.div
            key="founders"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-5xl mx-auto space-y-4"
          >
            {topFounders.map((founder, index) => (
              <motion.div
                key={founder.address}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.04 }}
                onClick={() => navigate(`/founder/${founder.address}`)}
                className={`card p-5 border-2 transition-all hover:shadow-lg cursor-pointer ${getRowClass(founder.rank)}`}
              >
                <div className="flex items-center gap-4 md:gap-6">
                  <div className="w-12 text-center flex-shrink-0">
                    <span className={founder.rank <= 3 ? 'text-3xl' : 'text-xl font-bold text-text-muted'}>
                      {getMedal(founder.rank)}
                    </span>
                  </div>

                  <div className="flex items-center gap-4 flex-1 min-w-0">
                    <img
                      src={founder.avatar}
                      alt={founder.name}
                      className="w-12 h-12 md:w-14 md:h-14 rounded-full border-2 border-gold flex-shrink-0"
                      onError={(e) => {
                        e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(founder.name)}&background=D4AF37&color=fff`;
                      }}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <h3 className="font-bold text-base md:text-lg">{founder.name}</h3>
                        <Badge variant="gold" size="sm">{founder.badge}</Badge>
                        <KYCBadge level={founder.kycLevel} showLabel={false} />
                      </div>
                      <div className="flex items-center gap-3">
                        <p className="text-xs md:text-sm font-mono text-text-muted">{truncateAddress(founder.address)}</p>
                        {founder.creditData && (
                          <CreditScoreCard creditData={founder.creditData} compact />
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="hidden sm:flex items-center gap-6 md:gap-8 flex-shrink-0">
                    <div className="text-center">
                      <p className="text-xs text-text-muted mb-1">Projects</p>
                      <p className="font-mono font-bold text-lg">{founder.projectCount}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-text-muted mb-1">Total Raised</p>
                      <p className="font-mono font-bold text-lg">{formatBNB(founder.totalRaised)} BNB</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-text-muted mb-1">Credit Score</p>
                      <p className={`font-mono font-bold text-lg ${
                        founder.creditData?.score >= 750 ? 'text-cyan-400' :
                        founder.creditData?.score >= 650 ? 'text-gold' :
                        founder.creditData?.score >= 550 ? 'text-slate-300' :
                        'text-orange-400'
                      }`}>
                        {founder.creditData?.score ?? founder.avgTrust}
                      </p>
                      <p className="text-[10px] text-text-secondary">{founder.creditData?.tier ?? 'UNRATED'}</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}

            {topFounders.length === 0 && (
              <div className="text-center py-20 text-text-muted">
                <Users size={48} className="mx-auto mb-4 opacity-30" />
                <p className="text-lg">No founders yet. Launch a project to appear here!</p>
              </div>
            )}
          </motion.div>
        )}

        {/* === TOP INVESTORS === */}
        {activeTab === 'investors' && (
          <motion.div
            key="investors"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-5xl mx-auto space-y-4"
          >
            {topInvestors.map((investor, index) => (
              <motion.div
                key={investor.address}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.04 }}
                className={`card p-5 border-2 transition-all hover:shadow-lg ${
                  address && investor.address === address
                    ? 'border-gold ring-2 ring-gold/40 bg-gold/5'
                    : getRowClass(investor.rank)
                }`}
              >
                <div className="flex items-center gap-4 md:gap-6">
                  <div className="w-12 text-center flex-shrink-0">
                    <span className={investor.rank <= 3 ? 'text-3xl' : 'text-xl font-bold text-text-muted'}>
                      {getMedal(investor.rank)}
                    </span>
                  </div>

                  <div className="flex items-center gap-4 flex-1 min-w-0">
                    <img
                      src={investor.avatar}
                      alt={investor.name}
                      className="w-12 h-12 md:w-14 md:h-14 rounded-full border-2 border-sapphire flex-shrink-0"
                      onError={(e) => {
                        e.target.src = 'https://ui-avatars.com/api/?name=INV&background=3B82F6&color=fff';
                      }}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <h3 className="font-bold text-base md:text-lg">{investor.name}</h3>
                        <span className="text-base">{investor.badge}</span>
                        {address && investor.address === address && (
                          <Badge variant="gold" size="sm">You</Badge>
                        )}
                      </div>
                      <p className="text-xs md:text-sm font-mono text-text-muted">{truncateAddress(investor.address)}</p>
                    </div>
                  </div>

                  <div className="hidden sm:flex items-center gap-6 md:gap-8 flex-shrink-0">
                    <div className="text-center">
                      <p className="text-xs text-text-muted mb-1">Invested</p>
                      <p className="font-mono font-bold text-lg">{formatBNB(investor.invested)} BNB</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-text-muted mb-1">Projects</p>
                      <p className="font-mono font-bold text-lg">{investor.projects}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-text-muted mb-1">ROI</p>
                      <p className="font-mono font-bold text-lg text-emerald">{investor.roi}</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}

            {topInvestors.length === 0 && (
              <div className="text-center py-20 text-text-muted">
                <TrendingUp size={48} className="mx-auto mb-4 opacity-30" />
                <p className="text-lg">Be the first investor and claim the top spot!</p>
              </div>
            )}
          </motion.div>
        )}

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="card p-10 text-center mt-14 max-w-3xl mx-auto bg-gradient-to-br from-gold/10 to-gold-dark/10 border border-gold/20"
        >
          <Star className="mx-auto mb-4 text-gold" size={36} />
          <h2 className="font-playfair font-bold text-3xl mb-4">Want to climb the ranks?</h2>
          <p className="text-text-secondary mb-8 text-lg">
            {activeTab === 'investors'
              ? 'Invest in vetted projects with locked collateral and milestone-based fund releases.'
              : 'Launch a project with locked collateral. Build trust. Deliver milestones. Rise to #1.'}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {activeTab === 'investors' ? (
              <button
                onClick={() => navigate('/invest')}
                className="inline-flex items-center justify-center gap-2 px-8 py-3 bg-gold hover:bg-gold-hover text-white font-semibold rounded-xl transition-all shadow-gold"
              >
                Start Investing
              </button>
            ) : (
              <button
                onClick={() => navigate('/launch')}
                className="inline-flex items-center justify-center gap-2 px-8 py-3 bg-gold hover:bg-gold-hover text-white font-semibold rounded-xl transition-all shadow-gold"
              >
                Launch a Project
              </button>
            )}
            <button
              onClick={() => navigate('/explore')}
              className="px-8 py-3 rounded-xl font-semibold border border-border hover:border-gold transition-colors"
            >
              Explore Projects
            </button>
          </div>
        </motion.div>

      </div>
    </div>
  );
};

export default Leaderboard;
