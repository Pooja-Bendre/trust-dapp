import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  SlidersHorizontal,
  Lock,
  TrendingUp,
  Users,
  Clock,
  Shield,
  Zap,
  CheckCircle,
  AlertTriangle,
  DollarSign,
  ArrowRight,
  X,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import toast from 'react-hot-toast';
import { useProjects } from '../context/ProjectContext';
import { useWallet } from '../hooks/useWallet';
import Badge from '../components/ui/Badge';
import ProgressBar from '../components/ui/ProgressBar';
import CountdownTimer from '../components/ui/CountdownTimer';
import { formatBNB, formatDate, truncateAddress } from '../utils/formatters';
import { CATEGORIES, CONSTANTS } from '../utils/constants';

// ─── Invest Modal (inline) ───────────────────────────────────────────────────
const QuickInvestModal = ({ project, onClose, onInvest }) => {
  const { balance } = useWallet();
  const [amount, setAmount] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [success, setSuccess] = useState(false);
  const [txHash, setTxHash] = useState('');

  const amountNum = parseFloat(amount) || 0;
  const maxInvest = Math.min(parseFloat(balance) - 0.005, CONSTANTS.MAX_INVESTMENT, project.target - project.raised);
  const usdValue = amountNum * CONSTANTS.BNB_TO_USD;
  const inrValue = amountNum * CONSTANTS.BNB_TO_INR;

  const handleInvest = async () => {
    if (!amount || amountNum < CONSTANTS.MIN_INVESTMENT) {
      toast.error(`Minimum investment is ${CONSTANTS.MIN_INVESTMENT} BNB`);
      return;
    }
    if (amountNum > parseFloat(balance) - 0.005) {
      toast.error('Insufficient balance (need gas buffer)');
      return;
    }

    setIsProcessing(true);
    await new Promise((r) => setTimeout(r, 2000));
    const tx = onInvest(amountNum);
    setTxHash(tx || '');
    setSuccess(true);
    setIsProcessing(false);
    confetti({ particleCount: 120, spread: 70, origin: { y: 0.6 }, colors: ['#D4AF37', '#10B981', '#fff'] });
  };

  if (success) {
    return (
      <div className="text-center py-4">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="w-20 h-20 bg-emerald/20 rounded-full flex items-center justify-center mx-auto mb-5"
        >
          <CheckCircle className="text-emerald" size={40} />
        </motion.div>
        <h3 className="text-2xl font-bold mb-2">Investment Confirmed! 🎉</h3>
        <p className="text-text-muted mb-2">
          You invested <span className="font-bold text-gold">{formatBNB(amountNum)} BNB</span> in {project.name}
        </p>
        <p className="text-xs text-text-muted mb-6 font-mono break-all">{txHash}</p>
        <div className="flex gap-3 justify-center">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-gold text-white rounded-lg font-semibold hover:bg-gold-hover transition-all"
          >
            Done
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <img
          src={project.logo}
          alt={project.name}
          className="w-12 h-12 rounded-xl"
          onError={(e) => (e.target.src = `https://ui-avatars.com/api/?name=${project.name}&background=D4AF37&color=fff`)}
        />
        <div>
          <h3 className="font-bold text-lg">{project.name}</h3>
          <p className="text-sm text-text-muted">{project.category}</p>
        </div>
      </div>

      {/* Project stats */}
      <div className="grid grid-cols-3 gap-3 mb-6 p-4 bg-cream dark:bg-charcoal rounded-xl">
        <div className="text-center">
          <p className="text-xs text-text-muted">Trust Score</p>
          <p className="font-bold text-gold">{project.trustScore}%</p>
        </div>
        <div className="text-center">
          <p className="text-xs text-text-muted">Raised</p>
          <p className="font-bold">{Math.round((project.raised / project.target) * 100)}%</p>
        </div>
        <div className="text-center">
          <p className="text-xs text-text-muted">Days Left</p>
          <p className="font-bold">{project.daysLeft}d</p>
        </div>
      </div>

      {/* Amount input */}
      <div className="mb-4">
        <label className="block text-sm font-semibold mb-2">Amount (BNB)</label>
        <div className="relative">
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder={`Min ${CONSTANTS.MIN_INVESTMENT} BNB`}
            step="0.01"
            min={CONSTANTS.MIN_INVESTMENT}
            className="w-full px-4 py-3 pr-16 bg-cream dark:bg-charcoal border border-border rounded-xl focus:outline-none focus:border-gold font-mono text-lg"
          />
          <button
            onClick={() => setAmount(Math.max(0, maxInvest).toFixed(4))}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-gold hover:text-gold-hover"
          >
            MAX
          </button>
        </div>
        {amountNum > 0 && (
          <p className="text-xs text-text-muted mt-1">
            ≈ ${usdValue.toLocaleString('en-US', { maximumFractionDigits: 0 })} USD /
            ₹{inrValue.toLocaleString('en-IN', { maximumFractionDigits: 0 })} INR
          </p>
        )}
        <p className="text-xs text-text-muted mt-1">
          Available: <span className="font-mono font-bold">{formatBNB(parseFloat(balance))} BNB</span>
        </p>
      </div>

      {/* Quick amounts */}
      <div className="flex gap-2 mb-6">
        {[0.1, 0.5, 1, 5].map((v) => (
          <button
            key={v}
            onClick={() => setAmount(String(v))}
            className={`flex-1 py-2 rounded-lg text-sm font-semibold border transition-all ${
              parseFloat(amount) === v
                ? 'bg-gold text-white border-gold'
                : 'border-border hover:border-gold hover:text-gold'
            }`}
          >
            {v} BNB
          </button>
        ))}
      </div>

      {/* Collateral protection note */}
      <div className="flex items-start gap-2 p-3 bg-emerald/10 rounded-lg mb-5 text-sm">
        <Shield className="text-emerald flex-shrink-0 mt-0.5" size={16} />
        <p className="text-emerald">
          <span className="font-semibold">Protected by Smart Contract:</span> Funds release only when milestones are verified.
          Refund if milestones fail.
        </p>
      </div>

      <button
        onClick={handleInvest}
        disabled={isProcessing || !amount || amountNum < CONSTANTS.MIN_INVESTMENT}
        className="w-full py-4 bg-gold hover:bg-gold-hover text-white font-bold rounded-xl transition-all shadow-gold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-lg"
      >
        {isProcessing ? (
          <>
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            Processing...
          </>
        ) : (
          <>
            <DollarSign size={20} />
            Invest {amount ? `${amount} BNB` : 'Now'}
          </>
        )}
      </button>
    </div>
  );
};

// ─── Main InvestPage ─────────────────────────────────────────────────────────
const InvestPage = () => {
  const navigate = useNavigate();
  const { projects, invest, getInvestments } = useProjects();
  const { address, connectWallet } = useWallet();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [sortBy, setSortBy] = useState('trust');
  const [riskFilter, setRiskFilter] = useState('All');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);

  const myInvestments = useMemo(() => getInvestments(address), [address, getInvestments]);
  const investedIds = new Set(myInvestments.map((i) => i.projectId));

  const filtered = useMemo(() => {
    let list = projects.filter((p) => p.status === 'active' || p.status === 'funded');
    if (search) list = list.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()) || p.tagline?.toLowerCase().includes(search.toLowerCase()));
    if (category !== 'All') list = list.filter((p) => p.category === category);
    if (riskFilter !== 'All') list = list.filter((p) => p.riskLevel === riskFilter);

    return list.sort((a, b) => {
      if (sortBy === 'trust') return b.trustScore - a.trustScore;
      if (sortBy === 'raised') return b.raised - a.raised;
      if (sortBy === 'ending') return a.daysLeft - b.daysLeft;
      if (sortBy === 'newest') return new Date(b.createdAt) - new Date(a.createdAt);
      return 0;
    });
  }, [projects, search, category, riskFilter, sortBy]);

  const handleInvest = (project) => {
    if (!address) {
      toast.error('Connect your wallet to invest');
      connectWallet();
      return;
    }
    setSelectedProject(project);
  };

  const handleConfirmInvest = (amount) => {
    if (!selectedProject) return null;
    return invest(selectedProject.id, amount, address);
  };

  const riskColor = { LOW: 'text-emerald', MEDIUM: 'text-amber-500', HIGH: 'text-ruby' };
  const riskBg = { LOW: 'bg-emerald/10 border-emerald/30', MEDIUM: 'bg-amber-500/10 border-amber-500/30', HIGH: 'bg-ruby/10 border-ruby/30' };

  return (
    <div className="min-h-screen pt-24 pb-20 bg-off-white dark:bg-black">
      {/* Invest Modal */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            onClick={(e) => e.target === e.currentTarget && setSelectedProject(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-charcoal rounded-2xl p-6 md:p-8 w-full max-w-md shadow-2xl relative"
            >
              <button
                onClick={() => setSelectedProject(null)}
                className="absolute top-4 right-4 p-2 rounded-full hover:bg-cream dark:hover:bg-black/30 transition-colors"
              >
                <X size={20} />
              </button>
              <QuickInvestModal
                project={selectedProject}
                onClose={() => setSelectedProject(null)}
                onInvest={handleConfirmInvest}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="container-custom">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="heading-lg mb-2">Invest in Projects</h1>
              <p className="text-text-secondary">
                All investments are protected by smart contracts with milestone-based fund releases.
              </p>
            </div>
            {!address && (
              <button
                onClick={connectWallet}
                className="px-6 py-3 bg-gold text-white font-semibold rounded-xl hover:bg-gold-hover transition-all shadow-gold flex-shrink-0"
              >
                Connect Wallet to Invest
              </button>
            )}
            {address && myInvestments.length > 0 && (
              <button
                onClick={() => navigate('/dashboard/investor')}
                className="px-6 py-3 border border-gold text-gold rounded-xl font-semibold hover:bg-gold/10 transition-all flex-shrink-0 flex items-center gap-2"
              >
                My Portfolio ({myInvestments.length})
                <ArrowRight size={16} />
              </button>
            )}
          </div>

          {/* Stats bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
            {[
              { icon: Shield, label: 'Active Projects', value: filtered.length, color: 'text-gold' },
              { icon: Lock, label: 'BNB Protected', value: `${projects.reduce((s, p) => s + p.collateralLocked, 0).toFixed(0)} BNB`, color: 'text-emerald' },
              { icon: Users, label: 'Total Investors', value: projects.reduce((s, p) => s + p.investors, 0).toLocaleString(), color: 'text-sapphire' },
              { icon: TrendingUp, label: 'You Invested In', value: myInvestments.length, color: 'text-gold' },
            ].map((stat, i) => (
              <div key={i} className="card p-4 flex items-center gap-3">
                <stat.icon className={stat.color} size={20} />
                <div>
                  <p className="text-xs text-text-muted">{stat.label}</p>
                  <p className={`font-bold font-mono ${stat.color}`}>{stat.value}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Search & Filters */}
        <div className="card p-5 mb-8">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" size={18} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search projects..."
                className="w-full pl-11 pr-4 py-3 bg-cream dark:bg-charcoal border border-border rounded-xl focus:outline-none focus:border-gold transition-colors"
              />
            </div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-4 py-3 bg-cream dark:bg-charcoal border border-border rounded-xl focus:outline-none focus:border-gold cursor-pointer"
            >
              <option value="trust">Highest Trust</option>
              <option value="raised">Most Funded</option>
              <option value="ending">Ending Soon</option>
              <option value="newest">Newest</option>
            </select>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`px-5 py-3 rounded-xl font-semibold flex items-center gap-2 transition-all ${showFilters ? 'bg-gold text-white' : 'border border-border hover:border-gold'}`}
            >
              <SlidersHorizontal size={18} />
              Filters
            </button>
          </div>

          {showFilters && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mt-4 pt-4 border-t border-border">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-semibold text-text-muted mb-2 uppercase">Category</p>
                  <div className="flex flex-wrap gap-2">
                    {CATEGORIES.slice(0, 8).map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setCategory(cat)}
                        className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-all ${category === cat ? 'bg-gold text-white' : 'bg-cream dark:bg-charcoal border border-border hover:border-gold'}`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-xs font-semibold text-text-muted mb-2 uppercase">Risk Level</p>
                  <div className="flex flex-wrap gap-2">
                    {['All', 'LOW', 'MEDIUM', 'HIGH'].map((r) => (
                      <button
                        key={r}
                        onClick={() => setRiskFilter(r)}
                        className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-all ${riskFilter === r ? 'bg-gold text-white' : 'bg-cream dark:bg-charcoal border border-border hover:border-gold'}`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </div>

        {/* Results count */}
        <div className="flex items-center justify-between mb-5">
          <p className="text-sm text-text-muted">
            Showing <span className="font-bold text-text-primary">{filtered.length}</span> projects
            {category !== 'All' && ` in ${category}`}
          </p>
        </div>

        {/* Project Grid */}
        {filtered.length === 0 ? (
          <div className="text-center py-20 text-text-muted">
            <Search size={48} className="mx-auto mb-4 opacity-30" />
            <p className="text-lg">No projects found. Try different filters.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filtered.map((project, index) => {
              const pct = project.target > 0 ? Math.min((project.raised / project.target) * 100, 100) : 0;
              const alreadyInvested = investedIds.has(project.id);
              const myInvAmount = myInvestments.find((i) => i.projectId === project.id)?.amount || 0;

              return (
                <motion.div
                  key={project.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.04 }}
                  className="card overflow-hidden hover:shadow-xl transition-all group"
                >
                  {/* Banner */}
                  <div
                    className="h-24 relative"
                    style={{ background: project.banner || 'linear-gradient(135deg, #D4AF37, #A8860A)' }}
                  >
                    {alreadyInvested && (
                      <div className="absolute top-3 right-3 flex items-center gap-1 bg-emerald text-white text-xs font-bold px-2 py-1 rounded-full">
                        <CheckCircle size={12} />
                        Invested
                      </div>
                    )}
                    <div className={`absolute top-3 left-3 px-2 py-1 rounded-full text-xs font-bold border ${riskBg[project.riskLevel] || riskBg.MEDIUM}`}>
                      <span className={riskColor[project.riskLevel] || 'text-amber-500'}>{project.riskLevel} Risk</span>
                    </div>
                  </div>

                  <div className="p-5">
                    {/* Header */}
                    <div className="flex items-start gap-3 -mt-10 mb-4 relative z-10">
                      <img
                        src={project.logo}
                        alt={project.name}
                        className="w-16 h-16 rounded-xl border-3 border-white dark:border-charcoal shadow-lg"
                        onError={(e) => (e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(project.name)}&background=D4AF37&color=fff`)}
                      />
                      <div className="pt-6 flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-bold text-base truncate">{project.name}</h3>
                          <Badge variant="gold" size="sm">{project.category}</Badge>
                        </div>
                        <p className="text-xs text-text-muted truncate">{project.tagline}</p>
                      </div>
                    </div>

                    {/* Funding Progress */}
                    <div className="mb-4">
                      <div className="flex justify-between text-sm mb-1.5">
                        <span className="text-text-muted">
                          <span className="font-bold text-text-primary">{formatBNB(project.raised)} BNB</span> raised
                        </span>
                        <span className="font-bold text-gold">{Math.round(pct)}%</span>
                      </div>
                      <ProgressBar value={pct} colorClass="bg-gold" className="h-2" />
                      <div className="flex justify-between text-xs text-text-muted mt-1">
                        <span>of {formatBNB(project.target)} BNB goal</span>
                        <span className="flex items-center gap-1">
                          <Users size={10} />
                          {project.investors} investors
                        </span>
                      </div>
                    </div>

                    {/* Stats row */}
                    <div className="grid grid-cols-3 gap-2 mb-4">
                      <div className="text-center p-2 bg-cream dark:bg-charcoal rounded-lg">
                        <p className="text-xs text-text-muted">Trust</p>
                        <p className="font-bold text-gold text-sm">{project.trustScore}%</p>
                      </div>
                      <div className="text-center p-2 bg-cream dark:bg-charcoal rounded-lg">
                        <p className="text-xs text-text-muted">Collateral</p>
                        <p className="font-bold text-emerald text-sm">{formatBNB(project.collateralLocked)} BNB</p>
                      </div>
                      <div className="text-center p-2 bg-cream dark:bg-charcoal rounded-lg">
                        <p className="text-xs text-text-muted">Days Left</p>
                        <p className="font-bold text-sm flex items-center justify-center gap-1">
                          <Clock size={12} className="text-gold" />{project.daysLeft}
                        </p>
                      </div>
                    </div>

                    {/* Milestones count */}
                    <div className="flex items-center gap-2 mb-4 text-xs text-text-muted">
                      <Zap size={12} className="text-gold" />
                      {project.milestones?.length || 0} milestones •{' '}
                      {project.milestones?.filter((m) => m.status === 'completed').length || 0} completed
                    </div>

                    {/* My investment */}
                    {alreadyInvested && (
                      <div className="mb-4 p-2 bg-emerald/10 border border-emerald/20 rounded-lg text-xs text-emerald font-semibold text-center">
                        Your investment: {formatBNB(myInvAmount)} BNB
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex gap-2">
                      <button
                        onClick={() => navigate(`/project/${project.id}`)}
                        className="flex-1 py-2.5 rounded-xl border border-border hover:border-gold font-semibold text-sm transition-all"
                      >
                        View Details
                      </button>
                      <button
                        onClick={() => handleInvest(project)}
                        className="flex-1 py-2.5 rounded-xl bg-gold text-white font-semibold text-sm hover:bg-gold-hover transition-all shadow-gold flex items-center justify-center gap-1"
                      >
                        <DollarSign size={14} />
                        {alreadyInvested ? 'Invest More' : 'Invest'}
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Bottom CTA */}
        {!address && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="card p-10 text-center mt-12 bg-gradient-to-br from-gold/10 to-transparent border border-gold/20"
          >
            <Lock className="mx-auto mb-4 text-gold" size={40} />
            <h2 className="text-2xl font-bold mb-3">Connect Wallet to Start Investing</h2>
            <p className="text-text-muted mb-6">All investments protected by milestone-based smart contracts on BNB Chain.</p>
            <button
              onClick={connectWallet}
              className="px-8 py-3 bg-gold text-white font-semibold rounded-xl hover:bg-gold-hover transition-all shadow-gold"
            >
              Connect MetaMask
            </button>
          </motion.div>
        )}

        {/* Founder CTA */}
        <div className="card p-6 mt-8 flex flex-col md:flex-row items-center justify-between gap-4 bg-gradient-to-r from-charcoal/5 to-transparent dark:from-white/5">
          <div>
            <h3 className="font-bold text-lg">Are you a founder?</h3>
            <p className="text-text-muted text-sm">Launch your project with locked collateral and raise funds from verified investors.</p>
          </div>
          <button
            onClick={() => navigate('/launch')}
            className="px-6 py-3 rounded-xl border border-gold text-gold font-semibold hover:bg-gold hover:text-white transition-all flex items-center gap-2 whitespace-nowrap"
          >
            Launch a Project
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default InvestPage;
