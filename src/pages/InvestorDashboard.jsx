import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, TrendingDown, Briefcase, Activity, Trophy, Vote } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useWallet } from '../hooks/useWallet';
import { useProjects } from '../context/ProjectContext';
import Button from '../components/ui/Button';
import StatCounter from '../components/ui/StatCounter';
import PortfolioCard from '../components/dashboard/PortfolioCard';
import ActivityFeed from '../components/dashboard/ActivityFeed';
import GovernanceVote from '../components/dashboard/GovernanceVote';
import { formatBNB, formatUSD, truncateAddress } from '../utils/formatters';

const InvestorDashboard = () => {
  const navigate = useNavigate();
  const { address, balance } = useWallet();
  const { getInvestments, getProject } = useProjects();
  const [timeRange, setTimeRange] = useState('7d');

  // Real investment data from context
  const myInvestments = useMemo(() => getInvestments(address), [address, getInvestments]);

  // Build portfolio from real investments + enrich with project data
  const portfolio = useMemo(() => {
    return myInvestments.map((inv) => {
      const project = getProject(inv.projectId);
      if (!project) return null;
      const gain = inv.amount * 0.15; // simulated 15% gain for demo
      return {
        id: inv.projectId,
        projectId: inv.projectId,
        projectName: project.name,
        projectLogo: project.logo,
        category: project.category,
        status: 'on-track',
        invested: inv.amount,
        currentValue: +(inv.amount * 1.15).toFixed(4),
        change: 15,
        nextMilestone: project.milestones?.find(m => m.status === 'active')?.name || 'Awaiting milestone',
        nextUnlock: `${(inv.amount * 0.3).toFixed(2)} BNB`,
        milestonesCompleted: project.milestones?.filter(m => m.status === 'completed').length || 0,
        totalMilestones: project.milestones?.length || 0,
      };
    }).filter(Boolean);
  }, [myInvestments, getProject]);

  const totalInvested = portfolio.reduce((s, p) => s + p.invested, 0);
  const portfolioValue = portfolio.reduce((s, p) => s + p.currentValue, 0);
  const totalReturns = portfolioValue - totalInvested;
  const change24h = totalInvested > 0 ? +((totalReturns / totalInvested) * 100).toFixed(1) : 0;
  const activeProjects = portfolio.length;

  if (!address) {
    return (
      <div className="min-h-screen pt-24 pb-20 bg-off-white dark:bg-black">
        <div className="container-custom text-center">
          <div className="text-8xl mb-6">🔐</div>
          <h1 className="heading-lg mb-4">Connect Your Wallet</h1>
          <p className="text-text-secondary mb-8">You need to connect your wallet to view your dashboard.</p>
          <Button onClick={() => navigate('/')}>Go to Home</Button>
        </div>
      </div>
    );
  }

  const activeVote = {
    projectName: portfolio.length > 0 ? portfolio[0].projectName : 'GreenChain Finance',
    question: 'Should the project extend the development timeline by 2 weeks to include advanced security features?',
    deadline: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
    votingPower: Math.max(totalInvested, 5.0),
  };

  // Mock activity feed
  const recentActivities = [
    {
      id: 1,
      icon: '✅',
      text: 'Milestone completed',
      project: 'GreenChain Finance',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
      borderColor: 'emerald',
    },
    {
      id: 2,
      icon: '💰',
      text: 'Refund processed successfully',
      project: 'AgriToken',
      timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000),
      borderColor: 'gold',
    },
    {
      id: 3,
      icon: '🗳️',
      text: 'New governance vote started',
      project: 'GreenChain Finance',
      timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000),
      borderColor: 'amber',
    },
    {
      id: 4,
      icon: '📊',
      text: 'Portfolio value increased by 5%',
      project: null,
      timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000),
      borderColor: 'sapphire',
    },
    {
      id: 5,
      icon: '🎯',
      text: 'Investment unlocked',
      project: 'NovaDeFi',
      timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
      borderColor: 'gold',
    },
    {
      id: 6,
      icon: '⚠️',
      text: 'Risk level updated',
      project: 'PriyaCoin',
      timestamp: new Date(Date.now() - 36 * 60 * 60 * 1000),
      borderColor: 'ruby',
    },
  ];

  // Mock chart data
  const portfolioChartData = [
    { date: 'Mon', value: 105 },
    { date: 'Tue', value: 108 },
    { date: 'Wed', value: 112 },
    { date: 'Thu', value: 115 },
    { date: 'Fri', value: 120 },
    { date: 'Sat', value: 123 },
    { date: 'Sun', value: 127.5 },
  ];

  const categoryData = [
    { name: 'DeFi', value: 45, color: '#D4AF37' },
    { name: 'Social', value: 25, color: '#10B981' },
    { name: 'Gaming', value: 20, color: '#8B5CF6' },
    { name: 'RWA', value: 10, color: '#F59E0B' },
  ];

  return (
    <div className="min-h-screen pt-24 pb-20 bg-off-white dark:bg-black">
      <div className="container-custom">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="heading-lg mb-2">Investor Dashboard</h1>
              <p className="text-text-secondary">Welcome back, {truncateAddress(address)}</p>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm text-text-muted mb-1">Wallet Balance</p>
                <p className="font-mono font-bold text-xl">{formatBNB(balance)}</p>
              </div>
              <Button onClick={() => navigate('/explore')}>Browse Projects</Button>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="card p-6"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 bg-gold/20 rounded-lg flex items-center justify-center">
                <Briefcase className="text-gold" size={24} />
              </div>
              <div className={`flex items-center gap-1 text-sm ${change24h >= 0 ? 'text-emerald' : 'text-ruby'}`}>
                {change24h >= 0 ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                {Math.abs(change24h)}%
              </div>
            </div>
            <p className="text-sm text-text-muted mb-1">Portfolio Value</p>
            <p className="font-mono font-bold text-2xl mb-1">
              <StatCounter end={portfolioValue} suffix=" BNB" decimals={2} />
            </p>
            <p className="text-xs text-text-muted">{formatUSD(portfolioValue * 310)}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="card p-6"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 bg-sapphire/20 rounded-lg flex items-center justify-center">
                <Activity className="text-sapphire" size={24} />
              </div>
            </div>
            <p className="text-sm text-text-muted mb-1">Total Invested</p>
            <p className="font-mono font-bold text-2xl mb-1">
              <StatCounter end={totalInvested} suffix=" BNB" decimals={2} />
            </p>
            <p className="text-xs text-text-muted">{formatUSD(totalInvested * 310)}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="card p-6"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 bg-emerald/20 rounded-lg flex items-center justify-center">
                <Trophy className="text-emerald" size={24} />
              </div>
            </div>
            <p className="text-sm text-text-muted mb-1">Total Returns</p>
            <p className="font-mono font-bold text-2xl text-emerald mb-1">
              +<StatCounter end={totalReturns} suffix=" BNB" decimals={2} />
            </p>
            <p className="text-xs text-emerald">+{totalInvested > 0 ? ((totalReturns / totalInvested) * 100).toFixed(1) : '0.0'}% ROI</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="card p-6"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 bg-amber/20 rounded-lg flex items-center justify-center">
                <Vote className="text-amber" size={24} />
              </div>
            </div>
            <p className="text-sm text-text-muted mb-1">Active Projects</p>
            <p className="font-mono font-bold text-2xl mb-1">
              <StatCounter end={activeProjects} />
            </p>
            <p className="text-xs text-text-muted">Across 3 categories</p>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - 2/3 */}
          <div className="lg:col-span-2 space-y-8">
            {/* Portfolio Value Chart */}
            <div className="card p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-playfair font-bold text-2xl">Portfolio Performance</h2>
                <div className="flex gap-2">
                  {['24h', '7d', '30d', '1y'].map((range) => (
                    <button
                      key={range}
                      onClick={() => setTimeRange(range)}
                      className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-all ${
                        timeRange === range
                          ? 'bg-gold text-white'
                          : 'bg-cream dark:bg-charcoal text-text-muted hover:text-gold'
                      }`}
                    >
                      {range}
                    </button>
                  ))}
                </div>
              </div>

              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={portfolioChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="date" stroke="#9CA3AF" style={{ fontSize: '12px' }} />
                  <YAxis stroke="#9CA3AF" style={{ fontSize: '12px' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#fff',
                      border: '1px solid #E5E7EB',
                      borderRadius: '8px',
                    }}
                  />
                  <Line type="monotone" dataKey="value" stroke="#D4AF37" strokeWidth={3} dot={{ fill: '#D4AF37', r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Category Breakdown */}
            <div className="card p-6">
              <h2 className="font-playfair font-bold text-2xl mb-6">Investment by Category</h2>
              <div className="grid md:grid-cols-2 gap-8">
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {categoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>

                <div className="flex flex-col justify-center gap-3">
                  {categoryData.map((item) => (
                    <div key={item.name} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: item.color }}></div>
                        <span className="text-sm text-text-secondary">{item.name}</span>
                      </div>
                      <span className="font-mono font-bold">{item.value}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Portfolio Holdings */}
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-playfair font-bold text-2xl">Your Investments</h2>
                <Button variant="outline" size="sm" onClick={() => navigate('/invest')}>
                  + New Investment
                </Button>
              </div>

              <div className="space-y-4">
                {portfolio.length === 0 ? (
                  <div className="card p-12 text-center">
                    <p className="text-text-muted text-lg mb-4">No investments yet.</p>
                    <Button onClick={() => navigate('/invest')}>Start Investing</Button>
                  </div>
                ) : (
                  portfolio.map((item, index) => (
                    <motion.div key={item.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.1 }}>
                      <PortfolioCard investment={item} />
                    </motion.div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Right Column - 1/3 */}
          <div className="space-y-6">
            {/* Governance Vote */}
            <GovernanceVote vote={activeVote} />

            {/* Activity Feed */}
            <ActivityFeed activities={recentActivities} />

            {/* Quick Actions */}
            <div className="card p-6">
              <h3 className="font-bold text-lg mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <button
                  onClick={() => navigate('/invest')}
                  className="w-full p-4 bg-cream dark:bg-charcoal/50 rounded-lg text-left hover:border-gold border border-transparent transition-all"
                >
                  <p className="font-semibold text-sm mb-1">Explore New Projects</p>
                  <p className="text-xs text-text-muted">Find vetted opportunities</p>
                </button>
                <button
                  onClick={() => navigate('/leaderboard')}
                  className="w-full p-4 bg-cream dark:bg-charcoal/50 rounded-lg text-left hover:border-gold border border-transparent transition-all"
                >
                  <p className="font-semibold text-sm mb-1">View Leaderboard</p>
                  <p className="text-xs text-text-muted">See top performers</p>
                </button>
                <button className="w-full p-4 bg-cream dark:bg-charcoal/50 rounded-lg text-left hover:border-gold border border-transparent transition-all">
                  <p className="font-semibold text-sm mb-1">Claim Rewards</p>
                  <p className="text-xs text-text-muted">0.5 BNB available</p>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvestorDashboard;
