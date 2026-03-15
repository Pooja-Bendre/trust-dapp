import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import {
  Rocket,
  TrendingUp,
  Users,
  DollarSign,
  Shield,
  CheckCircle,
  Clock,
  AlertCircle,
  ExternalLink,
  Upload,
  MessageCircle,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useWallet } from '../hooks/useWallet';
import { useProjects } from '../context/ProjectContext';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import ProgressBar from '../components/ui/ProgressBar';
import MilestoneTracker from '../components/project/MilestoneTracker';
import StatCounter from '../components/ui/StatCounter';
import CreditScoreCard from '../components/credit/CreditScoreCard';
import { KYCBadge } from '../components/credit/KYCVerificationFlow';
import { formatBNB, formatUSD, truncateAddress } from '../utils/formatters';
import { mockProjects } from '../utils/mockData';

const FounderDashboard = () => {
  const navigate = useNavigate();
  const { address, balance } = useWallet();
  const { getFounderProjects } = useProjects();
  const [activeTab, setActiveTab] = useState('overview');

  // Get real founder projects from context
  const founderProjects = useMemo(
    () => (address ? getFounderProjects(address) : []),
    [address, getFounderProjects]
  );

  // Derive on-chain credit data from the first mock project for demo
  const mockFounderProject = mockProjects.find(p => p.founder?.onChainCredit);
  const founderCreditData = mockFounderProject?.founder?.onChainCredit ?? null;
  const founderKYCLevel  = mockFounderProject?.founder?.kycLevel ?? 0;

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

  // Use first founder project or fall back to GreenChain demo data
  const myProject = founderProjects.length > 0 ? founderProjects[0] : {
    id: 'greenchain',
    name: 'GreenChain Finance',
    logo: 'https://api.dicebear.com/7.x/shapes/svg?seed=greenchain',
    category: 'DeFi',
    status: 'active',
    trustScore: 94,
    raised: 42.5,
    target: 50.0,
    backers: 127,
    daysLeft: 23,
    collateralLocked: 10.0,
    milestones: [
      {
        id: 1,
        name: 'Smart Contract Development',
        description: 'Complete core smart contracts with audit',
        status: 'completed',
        date: '2024-01-15',
        unlockPercentage: 25,
        txHash: '0x1234...5678',
      },
      {
        id: 2,
        name: 'Beta Platform Launch',
        description: 'Launch beta version with 100+ users',
        status: 'in-progress',
        date: '2024-03-01',
        unlockPercentage: 25,
      },
      {
        id: 3,
        name: 'Exchange Listing',
        description: 'List token on major DEX',
        status: 'pending',
        date: '2024-04-15',
        unlockPercentage: 25,
      },
      {
        id: 4,
        name: 'Full Platform Launch',
        description: 'Public launch with all features',
        status: 'pending',
        date: '2024-06-01',
        unlockPercentage: 25,
      },
    ],
  };

  const fundingPercentage = (myProject.raised / myProject.target) * 100;
  const fundsAvailable = myProject.raised * 0.25; // First milestone completed
  const fundsLocked = myProject.raised - fundsAvailable;

  // Mock chart data
  const fundraiseData = [
    { day: 'Day 1', amount: 5 },
    { day: 'Day 2', amount: 8 },
    { day: 'Day 3', amount: 12 },
    { day: 'Day 4', amount: 18 },
    { day: 'Day 5', amount: 25 },
    { day: 'Day 6', amount: 35 },
    { day: 'Day 7', amount: 42.5 },
  ];

  const backerData = [
    { range: '0-1 BNB', count: 45 },
    { range: '1-5 BNB', count: 52 },
    { range: '5-10 BNB', count: 20 },
    { range: '10+ BNB', count: 10 },
  ];

  const communityInsights = {
    totalComments: 234,
    averageSentiment: 'Positive',
    predictionYes: 78,
    predictionNo: 22,
    whaleInvestors: 12,
  };

  return (
    <div className="min-h-screen pt-24 pb-20 bg-off-white dark:bg-black">
      <div className="container-custom">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="heading-lg mb-2">Founder Dashboard</h1>
              <p className="text-text-secondary">Manage your project and track progress</p>
            </div>

            <div className="flex items-center gap-3">
              {founderProjects.length === 0 && (
                <span className="text-sm text-text-muted italic">Showing demo data — launch a project to see yours</span>
              )}
              <Button variant="outline" onClick={() => navigate(`/project/${myProject.id}`)}>
                View Public Page
              </Button>
              <Button onClick={() => navigate('/launch')}>
                <Rocket size={18} className="mr-2" />
                New Project
              </Button>
            </div>
          </div>
        </div>

        {/* Project Health Card */}
        <div className="card p-8 mb-8">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Left - Project Info */}
            <div className="flex-1">
              <div className="flex items-start gap-4 mb-6">
                <img src={myProject.logo} alt={myProject.name} className="w-16 h-16 rounded-xl object-cover" />
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h2 className="font-playfair font-bold text-2xl">{myProject.name}</h2>
                    <Badge variant="gold">{myProject.category}</Badge>
                    <Badge variant="emerald">ACTIVE</Badge>
                    <KYCBadge level={founderKYCLevel} showLabel />
                  </div>
                  <div className="flex items-center gap-4 text-sm text-text-muted">
                    <span>Trust Score: <span className="font-bold text-gold">{myProject.trustScore}%</span></span>
                    <span>•</span>
                    <span>{myProject.backers} backers</span>
                    <span>•</span>
                    <span>{myProject.daysLeft} days left</span>
                  </div>
                </div>
              </div>

              {/* Funding Progress */}
              <div className="mb-6">
                <div className="flex justify-between items-baseline mb-2">
                  <span className="font-mono font-bold text-3xl text-text-primary">{formatBNB(myProject.raised)}</span>
                  <span className="text-text-muted">of {formatBNB(myProject.target)}</span>
                </div>
                <ProgressBar value={fundingPercentage} color="gold" height="lg" />
                <div className="flex justify-between items-center mt-2">
                  <span className="text-sm text-text-secondary">{fundingPercentage.toFixed(1)}% funded</span>
                  <span className="text-sm font-semibold text-gold">{formatBNB(myProject.target - myProject.raised)} to go</span>
                </div>
              </div>

              {/* Quick Stats Grid */}
              <div className="grid grid-cols-3 gap-4">
                <div className="p-4 bg-cream dark:bg-charcoal/50 rounded-lg">
                  <p className="text-xs text-text-muted mb-1">Available</p>
                  <p className="font-mono font-bold text-emerald">{formatBNB(fundsAvailable)}</p>
                </div>
                <div className="p-4 bg-cream dark:bg-charcoal/50 rounded-lg">
                  <p className="text-xs text-text-muted mb-1">Locked</p>
                  <p className="font-mono font-bold text-amber">{formatBNB(fundsLocked)}</p>
                </div>
                <div className="p-4 bg-cream dark:bg-charcoal/50 rounded-lg">
                  <p className="text-xs text-text-muted mb-1">Collateral</p>
                  <p className="font-mono font-bold text-sapphire">{formatBNB(myProject.collateralLocked)}</p>
                </div>
              </div>
            </div>

            {/* Right - Key Metrics */}
            <div className="lg:w-80 grid grid-cols-2 gap-4">
              <div className="p-4 bg-gold/10 rounded-lg">
                <DollarSign className="text-gold mb-2" size={24} />
                <p className="text-xs text-text-muted mb-1">Raised</p>
                <p className="font-mono font-bold text-lg">
                  <StatCounter value={myProject.raised} suffix=" BNB" decimals={1} />
                </p>
              </div>
              <div className="p-4 bg-sapphire/10 rounded-lg">
                <Users className="text-sapphire mb-2" size={24} />
                <p className="text-xs text-text-muted mb-1">Backers</p>
                <p className="font-mono font-bold text-lg">
                  <StatCounter value={myProject.backers} />
                </p>
              </div>
              <div className="p-4 bg-emerald/10 rounded-lg">
                <TrendingUp className="text-emerald mb-2" size={24} />
                <p className="text-xs text-text-muted mb-1">Performance</p>
                <p className="font-mono font-bold text-lg">{myProject.trustScore}%</p>
              </div>
              <div className="p-4 bg-amber/10 rounded-lg">
                <Clock className="text-amber mb-2" size={24} />
                <p className="text-xs text-text-muted mb-1">Days Left</p>
                <p className="font-mono font-bold text-lg">
                  <StatCounter value={myProject.daysLeft} />
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - 2/3 */}
          <div className="lg:col-span-2 space-y-8">
            {/* Fundraise Analytics */}
            <div className="card p-6">
              <h2 className="font-playfair font-bold text-2xl mb-6">Fundraise Progress</h2>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={fundraiseData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="day" stroke="#9CA3AF" style={{ fontSize: '12px' }} />
                  <YAxis stroke="#9CA3AF" style={{ fontSize: '12px' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#fff',
                      border: '1px solid #E5E7EB',
                      borderRadius: '8px',
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="amount"
                    stroke="#D4AF37"
                    strokeWidth={3}
                    dot={{ fill: '#D4AF37', r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Backer Distribution */}
            <div className="card p-6">
              <h2 className="font-playfair font-bold text-2xl mb-6">Backer Distribution</h2>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={backerData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="range" stroke="#9CA3AF" style={{ fontSize: '12px' }} />
                  <YAxis stroke="#9CA3AF" style={{ fontSize: '12px' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#fff',
                      border: '1px solid #E5E7EB',
                      borderRadius: '8px',
                    }}
                  />
                  <Bar dataKey="count" fill="#D4AF37" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Milestone Management */}
            <div className="card p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-playfair font-bold text-2xl">Milestone Progress</h2>
                <Badge variant="gold">1/4 Completed</Badge>
              </div>

              <div className="p-4 bg-amber/10 border border-amber/20 rounded-lg mb-6 flex items-start gap-3">
                <AlertCircle className="text-amber flex-shrink-0 mt-0.5" size={20} />
                <div className="flex-1">
                  <p className="font-semibold text-sm mb-1">Action Required: Submit Milestone 2 Proof</p>
                  <p className="text-xs text-text-muted mb-3">
                    Upload proof of completion for "Beta Platform Launch" to unlock next 25% of funds.
                  </p>
                  <Button size="sm">
                    <Upload size={16} className="mr-2" />
                    Submit Proof
                  </Button>
                </div>
              </div>

              <MilestoneTracker milestones={myProject.milestones} />
            </div>
          </div>

          {/* Right Column - 1/3 */}
          <div className="space-y-6">
            {/* On-Chain Credit Score */}
            {founderCreditData && (
              <CreditScoreCard creditData={founderCreditData} />
            )}

            {/* Collateral Status */}
            <div className="card p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-sapphire/20 rounded-lg flex items-center justify-center">
                  <Shield className="text-sapphire" size={24} />
                </div>
                <div>
                  <h3 className="font-bold">Collateral Locked</h3>
                  <p className="text-sm text-text-muted">Investor Protection</p>
                </div>
              </div>

              <div className="p-4 bg-cream dark:bg-charcoal/50 rounded-lg mb-4">
                <p className="text-xs text-text-muted mb-1">Locked Amount</p>
                <p className="font-mono font-bold text-2xl text-sapphire">{formatBNB(myProject.collateralLocked)}</p>
                <p className="text-xs text-text-muted mt-1">{formatUSD(myProject.collateralLocked * 310)}</p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle className="text-emerald" size={16} />
                  <span className="text-text-secondary">Locked in smart contract</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle className="text-emerald" size={16} />
                  <span className="text-text-secondary">Released on completion</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle className="text-emerald" size={16} />
                  <span className="text-text-secondary">Refunded if milestones fail</span>
                </div>
              </div>
            </div>

            {/* Community Insights */}
            <div className="card p-6">
              <h3 className="font-bold text-lg mb-4">Community Insights</h3>

              <div className="space-y-4">
                <div className="p-4 bg-cream dark:bg-charcoal/50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-text-muted">Prediction Market</span>
                    <Badge variant="emerald">BULLISH</Badge>
                  </div>
                  <div className="flex gap-2 mb-2">
                    <div className="flex-1 h-2 bg-emerald rounded-full" style={{ width: `${communityInsights.predictionYes}%` }}></div>
                    <div className="flex-1 h-2 bg-ruby rounded-full" style={{ width: `${communityInsights.predictionNo}%` }}></div>
                  </div>
                  <p className="text-xs text-text-muted">
                    {communityInsights.predictionYes}% predict success
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-cream dark:bg-charcoal/50 rounded-lg">
                    <p className="text-xs text-text-muted mb-1">Comments</p>
                    <p className="font-mono font-bold">{communityInsights.totalComments}</p>
                  </div>
                  <div className="p-3 bg-cream dark:bg-charcoal/50 rounded-lg">
                    <p className="text-xs text-text-muted mb-1">Sentiment</p>
                    <p className="font-bold text-emerald text-sm">{communityInsights.averageSentiment}</p>
                  </div>
                </div>

                <div className="p-4 bg-gold/10 border border-gold/20 rounded-lg">
                  <p className="font-semibold text-sm mb-1">🐋 Whale Investors</p>
                  <p className="text-xs text-text-muted">
                    {communityInsights.whaleInvestors} investors with 5+ BNB stake
                  </p>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="card p-6">
              <h3 className="font-bold text-lg mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <button className="w-full p-4 bg-cream dark:bg-charcoal/50 rounded-lg text-left hover:border-gold border border-transparent transition-all flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-sm mb-1">Update Project</p>
                    <p className="text-xs text-text-muted">Edit details & roadmap</p>
                  </div>
                  <ExternalLink size={16} className="text-text-muted" />
                </button>
                <button className="w-full p-4 bg-cream dark:bg-charcoal/50 rounded-lg text-left hover:border-gold border border-transparent transition-all flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-sm mb-1">Post Update</p>
                    <p className="text-xs text-text-muted">Share progress with backers</p>
                  </div>
                  <MessageCircle size={16} className="text-text-muted" />
                </button>
                <button className="w-full p-4 bg-cream dark:bg-charcoal/50 rounded-lg text-left hover:border-gold border border-transparent transition-all flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-sm mb-1">Withdraw Funds</p>
                    <p className="text-xs text-text-muted">{formatBNB(fundsAvailable)} available</p>
                  </div>
                  <DollarSign size={16} className="text-emerald" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FounderDashboard;
