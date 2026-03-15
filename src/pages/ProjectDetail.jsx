import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip } from 'recharts';
import {
  ArrowLeft,
  ExternalLink,
  Twitter,
  Globe,
  Github,
  MessageCircle,
  Users,
  FileText,
  TrendingUp,
  Shield,
} from 'lucide-react';
import toast from 'react-hot-toast';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import TrustMeter from '../components/ui/TrustMeter';
import ProgressBar from '../components/ui/ProgressBar';
import MilestoneTracker from '../components/project/MilestoneTracker';
import CollateralLock from '../components/project/CollateralLock';
import InvestModal from '../components/project/InvestModal';
import VotePanel from '../components/prediction/VotePanel';
import AIRiskScanner from '../components/ai/AIRiskScanner';
import RedFlagDetector from '../components/project/RedFlagDetector';
import StartupVitals from '../components/project/StartupVitals';
import CreditScoreCard from '../components/credit/CreditScoreCard';
import { KYCBadge } from '../components/credit/KYCVerificationFlow';
import { useProjects } from '../context/ProjectContext';
import { useWallet } from '../hooks/useWallet';
import { formatBNB, formatUSD, formatINR, formatDate } from '../utils/formatters';
import CountdownTimer from '../components/ui/CountdownTimer';

const ProjectDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [isInvestModalOpen, setIsInvestModalOpen] = useState(false);

  const { getProject, getInvestments, invest } = useProjects();
  const { address, connectWallet } = useWallet();

  const project = getProject(id);
  const myInvestments = getInvestments(address);
  const myInvestment = myInvestments.find((i) => i.projectId === id);

  // Simulate whale alert toast
  useEffect(() => {
    if (project) {
      const timer = setTimeout(() => {
        toast.custom((t) => (
          <div
            className={`${
              t.visible ? 'animate-enter' : 'animate-leave'
            } max-w-md w-full bg-white dark:bg-charcoal shadow-xl rounded-lg pointer-events-auto flex ring-1 ring-black ring-opacity-5`}
          >
            <div className="flex-1 w-0 p-4">
              <div className="flex items-start">
                <div className="flex-shrink-0 pt-0.5">
                  <div className="text-3xl">🐋</div>
                </div>
                <div className="ml-3 flex-1">
                  <p className="text-sm font-medium text-text-primary">Whale Alert!</p>
                  <p className="mt-1 text-sm text-text-secondary">
                    Someone just invested <span className="font-bold text-gold">7.5 BNB</span> in {project.name}
                  </p>
                </div>
              </div>
            </div>
            <div className="flex border-l border-border">
              <button
                onClick={() => toast.dismiss(t.id)}
                className="w-full border border-transparent rounded-none rounded-r-lg p-4 flex items-center justify-center text-sm font-medium text-gold hover:text-gold-hover focus:outline-none"
              >
                Close
              </button>
            </div>
          </div>
        ));
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [project]);

  if (!project) {
    return (
      <div className="min-h-screen pt-24 pb-20 bg-off-white dark:bg-black">
        <div className="container-custom text-center">
          <div className="text-8xl mb-6">😞</div>
          <h1 className="heading-lg mb-4">Project Not Found</h1>
          <p className="text-text-secondary mb-8">This project doesn't exist or has been removed.</p>
          <Button onClick={() => navigate('/explore')}>Browse Projects</Button>
        </div>
      </div>
    );
  }

  const fundingPercentage = (project.raised / project.target) * 100;
  const tokenomicsData = [
    { name: 'Public Sale', value: project.tokenomics.distribution.publicSale, color: '#D4AF37' },
    { name: 'Team', value: project.tokenomics.distribution.team, color: '#A8860A' },
    { name: 'Liquidity', value: project.tokenomics.distribution.liquidity, color: '#F0D060' },
    { name: 'Reserve', value: project.tokenomics.distribution.reserve, color: '#8B7500' },
  ];

  const tabs = [
    { id: 'overview', label: 'Overview', icon: FileText },
    { id: 'milestones', label: 'Milestones', icon: TrendingUp },
    { id: 'team', label: 'Team', icon: Users },
    { id: 'documents', label: 'Documents', icon: FileText },
  ];

  return (
    <div className="min-h-screen pt-24 pb-20 bg-off-white dark:bg-black">
      <div className="container-custom">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-text-secondary hover:text-gold mb-6 transition-colors group"
        >
          <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
          Back
        </button>

        {/* Project Header */}
        <div className="card mb-8 overflow-hidden">
          {/* Banner */}
          <div
            className="h-48 relative"
            style={{
              background: project.banner,
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
          </div>

          {/* Header Content */}
          <div className="p-8">
            <div className="flex flex-col md:flex-row gap-6 -mt-20 relative z-10">
              {/* Logo */}
              <div className="w-24 h-24 rounded-xl overflow-hidden border-4 border-white dark:border-charcoal shadow-lg bg-white flex-shrink-0">
                <img src={project.logo} alt={project.name} className="w-full h-full object-cover" />
              </div>

              {/* Info */}
              <div className="flex-1">
                <div className="flex flex-wrap items-start gap-3 mb-3">
                  <h1 className="font-playfair font-bold text-3xl md:text-4xl text-white dark:text-white">
                    {project.name}
                  </h1>
                  <Badge variant="gold">{project.category}</Badge>
                  <Badge
                    variant={
                      project.riskLevel === 'LOW' ? 'emerald' : project.riskLevel === 'MEDIUM' ? 'amber' : 'ruby'
                    }
                  >
                    {project.riskLevel} RISK
                  </Badge>
                </div>
                <p className="text-lg text-cream mb-4">{project.tagline}</p>

                {/* Social Links */}
                <div className="flex flex-wrap gap-3">
                  {project.links.website && (
                    <a
                      href={project.links.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-white transition-colors"
                    >
                      <Globe size={18} />
                      Website
                    </a>
                  )}
                  {project.links.twitter && (
                    <a
                      href={project.links.twitter}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-white transition-colors"
                    >
                      <Twitter size={18} />
                      Twitter
                    </a>
                  )}
                  {project.links.github && (
                    <a
                      href={project.links.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-white transition-colors"
                    >
                      <Github size={18} />
                      GitHub
                    </a>
                  )}
                  {project.links.telegram && (
                    <a
                      href={project.links.telegram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-white transition-colors"
                    >
                      <MessageCircle size={18} />
                      Telegram
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - 2/3 */}
          <div className="lg:col-span-2">
            {/* Tab Navigation */}
            <div className="flex gap-2 mb-6 overflow-x-auto">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold whitespace-nowrap transition-all ${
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

            {/* Tab Content */}
            <div className="card p-8">
              {/* Overview Tab */}
              {activeTab === 'overview' && (
                <div>
                  <h2 className="font-playfair font-bold text-2xl mb-6">Project Overview</h2>

                  {/* Description */}
                  <div className="mb-8">
                    <h3 className="font-bold text-lg mb-3">About</h3>
                    <p className="text-text-secondary leading-relaxed">{project.description}</p>
                  </div>

                  {/* Tokenomics */}
                  <div className="mb-8">
                    <h3 className="font-bold text-lg mb-4">Token Distribution</h3>
                    <div className="grid md:grid-cols-2 gap-8">
                      {/* Pie Chart */}
                      <ResponsiveContainer width="100%" height={250}>
                        <PieChart>
                          <Pie
                            data={tokenomicsData}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={90}
                            paddingAngle={2}
                            dataKey="value"
                            label={(entry) => `${entry.value}%`}
                          >
                            {tokenomicsData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <RechartsTooltip />
                        </PieChart>
                      </ResponsiveContainer>

                      {/* Legend */}
                      <div className="flex flex-col justify-center gap-3">
                        {tokenomicsData.map((item) => (
                          <div key={item.name} className="flex items-center gap-3">
                            <div
                              className="w-4 h-4 rounded-sm flex-shrink-0"
                              style={{ backgroundColor: item.color }}
                            ></div>
                            <span className="text-sm text-text-secondary flex-1">{item.name}</span>
                            <span className="font-mono font-bold text-text-primary">{item.value}%</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Token Info */}
                  <div className="grid grid-cols-2 gap-6">
                    <div className="p-4 bg-cream dark:bg-charcoal/50 rounded-lg">
                      <p className="text-sm text-text-muted mb-1">Token Name</p>
                      <p className="font-bold text-text-primary">{project.tokenomics?.name}</p>
                    </div>
                    <div className="p-4 bg-cream dark:bg-charcoal/50 rounded-lg">
                      <p className="text-sm text-text-muted mb-1">Symbol</p>
                      <p className="font-mono font-bold text-text-primary">{project.tokenomics?.symbol}</p>
                    </div>
                    <div className="p-4 bg-cream dark:bg-charcoal/50 rounded-lg">
                      <p className="text-sm text-text-muted mb-1">Total Supply</p>
                      <p className="font-mono font-bold text-text-primary">
                        {project.tokenomics?.totalSupply ? (project.tokenomics.totalSupply / 1000000).toLocaleString() + 'M' : 'TBA'}
                      </p>
                    </div>
                    <div className="p-4 bg-cream dark:bg-charcoal/50 rounded-lg">
                      <p className="text-sm text-text-muted mb-1">Network</p>
                      <p className="font-bold text-text-primary">
                        {project.onChainId !== undefined ? 'BSC Testnet' : 'BNB Chain'}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Milestones Tab */}
              {activeTab === 'milestones' && (
                <div>
                  <h2 className="font-playfair font-bold text-2xl mb-6">Milestone Roadmap</h2>
                  <p className="text-text-secondary mb-8">
                    Funds are released in stages as the team completes verified milestones. This ensures accountability
                    and protects investor capital.
                  </p>
                  <MilestoneTracker milestones={project.milestones} />
                </div>
              )}

              {/* Team Tab */}
              {activeTab === 'team' && (
                <div>
                  <h2 className="font-playfair font-bold text-2xl mb-6">Meet the Team</h2>
                  <div className="grid md:grid-cols-2 gap-6">
                    {project.team.map((member, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="p-6 bg-cream dark:bg-charcoal/50 rounded-lg"
                      >
                        <div className="flex items-start gap-4">
                          <img
                            src={member.avatar}
                            alt={member.name}
                            className="w-16 h-16 rounded-full object-cover flex-shrink-0"
                          />
                          <div className="flex-1">
                            <div className="flex items-center gap-2 flex-wrap mb-1">
                              <h3 className="font-bold text-lg">{member.name}</h3>
                              {/* Show credit compact badge for founder (index 0) */}
                              {index === 0 && project.founder?.onChainCredit && (
                                <CreditScoreCard
                                  creditData={project.founder.onChainCredit}
                                  compact
                                />
                              )}
                            </div>
                            <p className="text-sm text-gold mb-2">{member.role}</p>
                            <p className="text-sm text-text-muted mb-3">{member.bio}</p>
                            <div className="flex flex-wrap gap-3">
                              {member.linkedin && (
                                <a
                                  href={member.linkedin}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-sm text-gold hover:underline flex items-center gap-1"
                                >
                                  <ExternalLink size={14} />
                                  LinkedIn
                                </a>
                              )}
                              {index === 0 && (
                                <button
                                  onClick={() => navigate(`/founder/${project.founder?.address || member.address}`)}
                                  className="text-sm text-sapphire hover:underline flex items-center gap-1"
                                >
                                  <Shield size={14} />
                                  On-Chain Profile
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}

              {/* Documents Tab */}
              {activeTab === 'documents' && (
                <div>
                  <h2 className="font-playfair font-bold text-2xl mb-6">Project Documents</h2>
                  <div className="space-y-3">
                    {[
                      { name: 'Whitepaper', size: '2.4 MB', date: '2024-01-15' },
                      { name: 'Tokenomics Model', size: '1.1 MB', date: '2024-01-20' },
                      { name: 'Smart Contract Audit', size: '890 KB', date: '2024-01-25' },
                      { name: 'Roadmap PDF', size: '450 KB', date: '2024-01-18' },
                    ].map((doc, index) => (
                      <div
                        key={index}
                        className="p-4 bg-cream dark:bg-charcoal/50 rounded-lg flex items-center justify-between hover:border-gold border border-transparent transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-3">
                          <FileText className="text-gold" size={24} />
                          <div>
                            <p className="font-semibold text-text-primary">{doc.name}</p>
                            <p className="text-sm text-text-muted">
                              {doc.size} • {formatDate(doc.date)}
                            </p>
                          </div>
                        </div>
                        <ExternalLink className="text-text-muted" size={18} />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column - 1/3 Sticky */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              {/* Investment Card */}
              <div className="card p-6">
                <div className="flex items-center justify-center mb-6">
                  <TrustMeter score={project.trustScore} size="md" />
                </div>

                {/* Funding Progress */}
                <div className="mb-6">
                  <div className="flex justify-between items-baseline mb-2">
                    <span className="font-mono font-bold text-2xl text-text-primary">
                      {formatBNB(project.raised)}
                    </span>
                    <span className="text-sm text-text-muted">of {formatBNB(project.target)}</span>
                  </div>
                  <ProgressBar value={fundingPercentage} color="gold" />
                  <div className="flex justify-between items-center mt-2">
                    <span className="text-sm text-text-secondary">{fundingPercentage.toFixed(1)}% funded</span>
                    <span className="text-sm font-semibold text-gold">{project.investors} backers</span>
                  </div>
                </div>

                {/* Real-time Countdown */}
                {project.endDate && (
                  <div className="mb-6">
                    <p className="text-xs text-center text-text-muted mb-3 font-semibold uppercase tracking-wide">Sale Ends In</p>
                    <CountdownTimer endDate={project.endDate} />
                  </div>
                )}

                {/* Quick Stats */}
                <div className="grid grid-cols-2 gap-3 mb-6">
                  <div className="text-center p-3 bg-cream dark:bg-charcoal/50 rounded-lg">
                    <p className="text-xs text-text-muted mb-1">Days Left</p>
                    <p className="font-mono font-bold text-lg text-text-primary">{project.daysLeft}</p>
                  </div>
                  <div className="text-center p-3 bg-cream dark:bg-charcoal/50 rounded-lg">
                    <p className="text-xs text-text-muted mb-1">Min. Investment</p>
                    <p className="font-mono font-bold text-lg text-text-primary">0.1 BNB</p>
                  </div>
                </div>

                {/* My investment badge */}
                {myInvestment && (
                  <div className="mb-4 p-3 bg-emerald/10 border border-emerald/20 rounded-xl text-sm text-emerald text-center font-semibold">
                    ✅ You invested {formatBNB(myInvestment.amount)} BNB
                  </div>
                )}

                {address ? (
                  <Button onClick={() => setIsInvestModalOpen(true)} className="w-full" size="lg">
                    {myInvestment ? 'Invest More' : 'Invest Now'}
                  </Button>
                ) : (
                  <Button onClick={connectWallet} className="w-full" size="lg" variant="outline">
                    Connect Wallet to Invest
                  </Button>
                )}

                <p className="text-xs text-center text-text-muted mt-4">
                  <Shield className="inline-block mr-1" size={12} />
                  Protected by collateral lock
                </p>
              </div>

              {/* Collateral Lock */}
              <CollateralLock
                collateralAmount={project.collateralLocked}
                projectStatus={project.status}
              />

              {/* Founder On-Chain Credit Score */}
              {project.founder?.onChainCredit && (
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider">Founder Credit Score</p>
                    <KYCBadge level={project.founder.kycLevel ?? 0} showLabel />
                  </div>
                  <CreditScoreCard creditData={project.founder.onChainCredit} />
                </div>
              )}

              {/* Prediction Market */}
              <div className="card p-6">
                <VotePanel project={project} />
              </div>

              {/* AI Risk Scanner */}
              <AIRiskScanner project={project} />

              {/* Startup Vitals */}
              <StartupVitals project={project} />

              {/* Red Flag Detector */}
              <RedFlagDetector project={project} />
            </div>
          </div>
        </div>
      </div>

      {/* Invest Modal */}
      <InvestModal
        isOpen={isInvestModalOpen}
        onClose={() => setIsInvestModalOpen(false)}
        project={project}
      />
    </div>
  );
};

export default ProjectDetail;
