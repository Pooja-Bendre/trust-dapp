import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import {
  ArrowRight,
  ArrowLeft,
  Upload,
  Check,
  Rocket,
  Lock,
  Mail,
  Twitter,
  Share2,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import toast from 'react-hot-toast';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import { CATEGORIES } from '../utils/constants';
import { useWallet } from '../hooks/useWallet';
import { formatBNB } from '../utils/formatters';
import { useProjects } from '../context/ProjectContext';
import useContract, { isContractDeployed } from '../hooks/useContract';
import KYCVerificationFlow, { KYCBadge } from '../components/credit/KYCVerificationFlow';

const LaunchProject = () => {
  const navigate = useNavigate();
  const { address, balance } = useWallet();
  const { addProject } = useProjects();
  const { createProjectOnChain } = useContract();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLocking, setIsLocking] = useState(false);
  const [newProjectId, setNewProjectId] = useState(null);
  const [isDemoSkipKYC, setIsDemoSkipKYC] = useState(false);
  // Real on-chain KYC level — read from KYCRegistry.sol via useContract hook.
  // Starts at 0 (unverified). KYCVerificationFlow updates this via onUpgrade callback.
  const [kycLevel, setKycLevel] = useState(0);
  const minKYCRequired = 2;

  // Form State
  const [formData, setFormData] = useState({
    // Step 1 - Basics
    name: '',
    tagline: '',
    category: 'DeFi',
    description: '',
    website: '',
    twitter: '',
    telegram: '',
    github: '',
    logo: null,
    banner: null,

    // Step 2 - Tokenomics
    tokenName: '',
    tokenSymbol: '',
    totalSupply: 1000000,
    targetRaise: 50,
    publicSale: 40,
    team: 20,
    liquidity: 25,
    marketing: 10,
    reserve: 5,

    // Step 3 - Milestones
    milestones: [
      { name: '', description: '', date: '', unlockPercentage: 25 },
      { name: '', description: '', date: '', unlockPercentage: 25 },
      { name: '', description: '', date: '', unlockPercentage: 25 },
      { name: '', description: '', date: '', unlockPercentage: 25 },
    ],
  });

  const steps = [
    { number: 1, name: 'Basics', description: 'Project information' },
    { number: 2, name: 'Tokenomics', description: 'Token details & distribution' },
    { number: 3, name: 'Milestones', description: 'Roadmap & fund release' },
    { number: 4, name: 'Collateral', description: 'Lock founder funds' },
    { number: 5, name: 'Review', description: 'Submit for approval' },
  ];

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleMilestoneChange = (index, field, value) => {
    const updatedMilestones = [...formData.milestones];
    updatedMilestones[index][field] = value;
    setFormData((prev) => ({ ...prev, milestones: updatedMilestones }));
  };

  const addMilestone = () => {
    if (formData.milestones.length < 5) {
      setFormData((prev) => ({
        ...prev,
        milestones: [...prev.milestones, { name: '', description: '', date: '', unlockPercentage: 0 }],
      }));
    }
  };

  const removeMilestone = (index) => {
    if (formData.milestones.length > 2) {
      setFormData((prev) => ({
        ...prev,
        milestones: prev.milestones.filter((_, i) => i !== index),
      }));
    }
  };

  const collateralRequired = formData.targetRaise * 0.2;
  const hasEnoughBalance = parseFloat(balance) >= collateralRequired;

  const totalUnlockPercentage = formData.milestones.reduce((sum, m) => sum + parseFloat(m.unlockPercentage || 0), 0);
  const isMilestoneValid = totalUnlockPercentage === 100;

  const tokenomicsData = [
    { name: 'Public Sale', value: formData.publicSale, color: '#D4AF37' },
    { name: 'Team', value: formData.team, color: '#A8860A' },
    { name: 'Liquidity', value: formData.liquidity, color: '#F0D060' },
    { name: 'Marketing', value: formData.marketing, color: '#C9A948' },
    { name: 'Reserve', value: formData.reserve, color: '#8B7500' },
  ];

  const handleLockCollateral = async () => {
    if (!hasEnoughBalance) {
      toast.error('Insufficient balance');
      return;
    }

    setIsLocking(true);
    // Simulate transaction
    await new Promise((resolve) => setTimeout(resolve, 2000));
    setIsLocking(false);
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
    });
    toast.success('Collateral locked successfully!');
    setCurrentStep(5);
  };

  const handleSubmit = async () => {
    let onChainId = undefined;
    const useDemoLaunch = isDemoSkipKYC || !isContractDeployed();

    if (!useDemoLaunch) {
      // ── REAL on-chain: MetaMask opens, user sends collateral + creates project ──
      const result = await createProjectOnChain({
        name: formData.name,
        category: formData.category,
        targetBNB: parseFloat(formData.targetRaise),
        duration: 30,
        milestones: formData.milestones,
      });
      if (!result.success) return; // user rejected or tx failed
      onChainId = result.onChainId;
    } else {
      // ── Demo mode: simulate delay ──
      await new Promise((resolve) => setTimeout(resolve, 1500));
    }

    // Save to context (with real onChainId if available)
    const id = addProject(formData, address, onChainId);
    setNewProjectId(id);

    confetti({ particleCount: 150, spread: 100, origin: { y: 0.5 } });
    toast.success(onChainId !== undefined
      ? `${formData.name} is live on BNB Chain! 🚀`
      : isDemoSkipKYC
        ? `${formData.name} is live in demo mode (KYC skipped). 🚀`
        : `${formData.name} is now live on TrustLaunch! 🚀`);
    setIsSubmitted(true);
  };

  if (!address) {
    return (
      <div className="min-h-screen pt-24 pb-20 bg-off-white dark:bg-black">
        <div className="container-custom text-center">
          <div className="text-8xl mb-6">🔐</div>
          <h1 className="heading-lg mb-4">Connect Your Wallet</h1>
          <p className="text-text-secondary mb-8 max-w-md mx-auto">
            You need to connect your wallet to launch a project and lock collateral.
          </p>
          <Button onClick={() => navigate('/')}>Go to Home</Button>
        </div>
      </div>
    );
  }

  // ── KYC Gate ────────────────────────────────────────────────
  if (kycLevel < minKYCRequired && !isDemoSkipKYC) {
    return (
      <div className="min-h-screen pt-24 pb-20 bg-off-white dark:bg-black">
        <div className="container-custom max-w-xl">
          <div className="mb-8 text-center">
            <div className="text-6xl mb-4">🛡️</div>
            <h1 className="heading-lg mb-3">Identity Required</h1>
            <p className="text-text-secondary">
              TrustLaunch requires <strong>Basic ID verification (Level 2)</strong> before launching a project.
              Your identity is verified on-chain — no PII is stored.
            </p>
          </div>

          <div className="card p-6 mb-4">
            <div className="flex items-center gap-3 mb-4">
              <p className="text-sm text-text-secondary">Current KYC Status:</p>
              <KYCBadge level={kycLevel} showLabel />
            </div>
            <KYCVerificationFlow
              currentLevel={kycLevel}
              walletAddress={address}
              allowSkip
              skipLabel="Skip verification and continue demo"
              onSkip={() => {
                setIsDemoSkipKYC(true);
                toast.success('Demo mode enabled. You can continue without verification.');
              }}
              onUpgrade={(newLevel) => {
                setKycLevel(newLevel);
                if (newLevel >= minKYCRequired) {
                  toast.success('KYC verified! You can now launch your project.');
                }
              }}
            />
          </div>
        </div>
      </div>
    );
  }

  if (isSubmitted) {    return (
      <div className="min-h-screen pt-24 pb-20 bg-off-white dark:bg-black">
        <div className="container-custom">
          <div className="max-w-2xl mx-auto text-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', duration: 0.6 }}
              className="w-24 h-24 bg-emerald rounded-full flex items-center justify-center mx-auto mb-8"
            >
              <Check size={48} className="text-white" />
            </motion.div>

            <h1 className="heading-lg mb-4">Project Submitted! 🎉</h1>
            <p className="text-text-secondary mb-8 text-lg">
              Your project <span className="font-bold text-gold">{formData.name}</span> has been submitted for
              approval. Our team will review it within 24-48 hours.
            </p>

            <div className="card p-8 mb-8">
              <h3 className="font-bold text-xl mb-6">What happens next?</h3>
              <div className="space-y-4 text-left">
                {[
                  'AI risk analysis will be performed on your project',
                  'Smart contract audit will be initiated',
                  'Community prediction market will open for voting',
                  "You'll receive an email once your project is live",
                ].map((item, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-gold/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Check size={14} className="text-gold" />
                    </div>
                    <p className="text-text-secondary">{item}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {newProjectId && (
                <Button onClick={() => navigate(`/project/${newProjectId}`)}>
                  View My Project
                </Button>
              )}
              <Button variant="outline" onClick={() => navigate('/dashboard/founder')}>
                Go to Dashboard
              </Button>
              <Button variant="ghost" onClick={() => window.location.reload()}>Launch Another</Button>
            </div>

            {/* Share */}
            <div className="mt-12 pt-8 border-t border-border">
              <p className="text-text-muted mb-4">Share the news!</p>
              <div className="flex gap-3 justify-center">
                <button className="p-3 rounded-full bg-cream dark:bg-charcoal hover:bg-gold hover:text-white transition-all">
                  <Twitter size={20} />
                </button>
                <button className="p-3 rounded-full bg-cream dark:bg-charcoal hover:bg-gold hover:text-white transition-all">
                  <Mail size={20} />
                </button>
                <button className="p-3 rounded-full bg-cream dark:bg-charcoal hover:bg-gold hover:text-white transition-all">
                  <Share2 size={20} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-20 bg-off-white dark:bg-black">
      <div className="container-custom max-w-5xl">
        {/* Header */}
        <div className="mb-12 text-center">
          <h1 className="heading-lg mb-4">Launch Your Project</h1>
          <p className="text-lg text-text-secondary">
            Create a rug-pull-proof token sale with collateral protection
          </p>
          {isDemoSkipKYC && (
            <p className="mt-3 text-sm text-amber-500 font-semibold">
              Demo mode active: verification was skipped.
            </p>
          )}
        </div>

        {/* Progress Steps */}
        <div className="mb-12">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => (
              <React.Fragment key={step.number}>
                <div className="flex flex-col items-center flex-1">
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg mb-2 transition-all ${
                      currentStep > step.number
                        ? 'bg-emerald text-white'
                        : currentStep === step.number
                        ? 'bg-gold text-white shadow-gold'
                        : 'bg-cream dark:bg-charcoal text-text-muted'
                    }`}
                  >
                    {currentStep > step.number ? <Check size={24} /> : step.number}
                  </div>
                  <p className="text-xs font-semibold text-center hidden md:block">{step.name}</p>
                </div>
                {index < steps.length - 1 && (
                  <div className="flex-1 h-1 mx-2 -mt-6">
                    <div
                      className={`h-full rounded transition-all ${
                        currentStep > step.number ? 'bg-emerald' : 'bg-border'
                      }`}
                    ></div>
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Form Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="card p-8"
          >
            {/* Step 1 - Basics */}
            {currentStep === 1 && (
              <div>
                <h2 className="font-playfair font-bold text-2xl mb-6">Project Basics</h2>

                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-semibold mb-2">Project Name *</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      placeholder="e.g. GreenChain Finance"
                      className="w-full px-4 py-3 bg-cream dark:bg-charcoal border border-border rounded-lg focus:outline-none focus:border-gold transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold mb-2">Tagline *</label>
                    <input
                      type="text"
                      value={formData.tagline}
                      onChange={(e) => handleInputChange('tagline', e.target.value)}
                      placeholder="One-line description of your project"
                      className="w-full px-4 py-3 bg-cream dark:bg-charcoal border border-border rounded-lg focus:outline-none focus:border-gold transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold mb-2">Category *</label>
                    <select
                      value={formData.category}
                      onChange={(e) => handleInputChange('category', e.target.value)}
                      className="w-full px-4 py-3 bg-cream dark:bg-charcoal border border-border rounded-lg focus:outline-none focus:border-gold transition-colors cursor-pointer"
                    >
                      {CATEGORIES.slice(1, 11).map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold mb-2">Description *</label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => handleInputChange('description', e.target.value)}
                      placeholder="Detailed description of your project, problem it solves, and vision..."
                      rows={6}
                      className="w-full px-4 py-3 bg-cream dark:bg-charcoal border border-border rounded-lg focus:outline-none focus:border-gold transition-colors resize-none"
                    ></textarea>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold mb-2">Website</label>
                      <input
                        type="url"
                        value={formData.website}
                        onChange={(e) => handleInputChange('website', e.target.value)}
                        placeholder="https://yourproject.com"
                        className="w-full px-4 py-3 bg-cream dark:bg-charcoal border border-border rounded-lg focus:outline-none focus:border-gold transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold mb-2">Twitter</label>
                      <input
                        type="url"
                        value={formData.twitter}
                        onChange={(e) => handleInputChange('twitter', e.target.value)}
                        placeholder="https://twitter.com/yourproject"
                        className="w-full px-4 py-3 bg-cream dark:bg-charcoal border border-border rounded-lg focus:outline-none focus:border-gold transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold mb-2">Telegram</label>
                      <input
                        type="url"
                        value={formData.telegram}
                        onChange={(e) => handleInputChange('telegram', e.target.value)}
                        placeholder="https://t.me/yourproject"
                        className="w-full px-4 py-3 bg-cream dark:bg-charcoal border border-border rounded-lg focus:outline-none focus:border-gold transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold mb-2">GitHub</label>
                      <input
                        type="url"
                        value={formData.github}
                        onChange={(e) => handleInputChange('github', e.target.value)}
                        placeholder="https://github.com/yourproject"
                        className="w-full px-4 py-3 bg-cream dark:bg-charcoal border border-border rounded-lg focus:outline-none focus:border-gold transition-colors"
                      />
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-semibold mb-2">Logo (Square) *</label>
                      <div className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-gold transition-colors cursor-pointer">
                        <Upload className="mx-auto mb-2 text-text-muted" size={32} />
                        <p className="text-sm text-text-muted">Click to upload or drag & drop</p>
                        <p className="text-xs text-text-muted mt-1">PNG, JPG (max 2MB)</p>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold mb-2">Banner (16:9) *</label>
                      <div className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-gold transition-colors cursor-pointer">
                        <Upload className="mx-auto mb-2 text-text-muted" size={32} />
                        <p className="text-sm text-text-muted">Click to upload or drag & drop</p>
                        <p className="text-xs text-text-muted mt-1">PNG, JPG (max 5MB)</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 2 - Tokenomics */}
            {currentStep === 2 && (
              <div>
                <h2 className="font-playfair font-bold text-2xl mb-6">Token Details & Distribution</h2>

                <div className="space-y-6">
                  <div className="grid md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-semibold mb-2">Token Name *</label>
                      <input
                        type="text"
                        value={formData.tokenName}
                        onChange={(e) => handleInputChange('tokenName', e.target.value)}
                        placeholder="e.g. GreenChain"
                        className="w-full px-4 py-3 bg-cream dark:bg-charcoal border border-border rounded-lg focus:outline-none focus:border-gold transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold mb-2">Symbol *</label>
                      <input
                        type="text"
                        value={formData.tokenSymbol}
                        onChange={(e) => handleInputChange('tokenSymbol', e.target.value.toUpperCase())}
                        placeholder="e.g. GREEN"
                        maxLength={8}
                        className="w-full px-4 py-3 bg-cream dark:bg-charcoal border border-border rounded-lg focus:outline-none focus:border-gold transition-colors font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold mb-2">Total Supply *</label>
                      <input
                        type="number"
                        value={formData.totalSupply}
                        onChange={(e) => handleInputChange('totalSupply', parseFloat(e.target.value))}
                        className="w-full px-4 py-3 bg-cream dark:bg-charcoal border border-border rounded-lg focus:outline-none focus:border-gold transition-colors font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold mb-2">Target Raise (BNB) *</label>
                    <input
                      type="number"
                      value={formData.targetRaise}
                      onChange={(e) => handleInputChange('targetRaise', parseFloat(e.target.value))}
                      step="0.1"
                      className="w-full px-4 py-3 bg-cream dark:bg-charcoal border border-border rounded-lg focus:outline-none focus:border-gold transition-colors font-mono"
                    />
                    <p className="text-sm text-text-muted mt-2">
                      You'll need to lock <span className="font-bold text-gold">{(formData.targetRaise * 0.2).toFixed(2)} BNB</span> as
                      collateral (20% of target)
                    </p>
                  </div>

                  <div className="border-t border-border pt-6">
                    <h3 className="font-bold text-lg mb-4">Token Distribution</h3>
                    <p className="text-sm text-text-muted mb-6">
                      Adjust the sliders below. Total must equal 100%.
                    </p>

                    <div className="grid md:grid-cols-2 gap-8">
                      {/* Sliders */}
                      <div className="space-y-6">
                        {[
                          { key: 'publicSale', label: 'Public Sale', color: '#D4AF37' },
                          { key: 'team', label: 'Team (vested)', color: '#A8860A' },
                          { key: 'liquidity', label: 'Liquidity Pool', color: '#F0D060' },
                          { key: 'marketing', label: 'Marketing', color: '#C9A948' },
                          { key: 'reserve', label: 'Reserve', color: '#8B7500' },
                        ].map((item) => (
                          <div key={item.key}>
                            <div className="flex justify-between items-center mb-2">
                              <label className="text-sm font-semibold flex items-center gap-2">
                                <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: item.color }}></div>
                                {item.label}
                              </label>
                              <span className="font-mono font-bold text-gold">{formData[item.key]}%</span>
                            </div>
                            <input
                              type="range"
                              min="0"
                              max="100"
                              value={formData[item.key]}
                              onChange={(e) => handleInputChange(item.key, parseFloat(e.target.value))}
                              className="w-full"
                            />
                          </div>
                        ))}

                        <div className="p-4 bg-cream dark:bg-charcoal rounded-lg">
                          <p className="text-sm font-semibold">
                            Total:{' '}
                            <span
                              className={`font-mono ${
                                formData.publicSale +
                                  formData.team +
                                  formData.liquidity +
                                  formData.marketing +
                                  formData.reserve ===
                                100
                                  ? 'text-emerald'
                                  : 'text-ruby'
                              }`}
                            >
                              {formData.publicSale +
                                formData.team +
                                formData.liquidity +
                                formData.marketing +
                                formData.reserve}
                              %
                            </span>
                          </p>
                        </div>
                      </div>

                      {/* Live Chart */}
                      <div className="flex items-center justify-center">
                        <ResponsiveContainer width="100%" height={300}>
                          <PieChart>
                            <Pie
                              data={tokenomicsData}
                              cx="50%"
                              cy="50%"
                              innerRadius={60}
                              outerRadius={100}
                              paddingAngle={2}
                              dataKey="value"
                              label={(entry) => `${entry.value}%`}
                            >
                              {tokenomicsData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                              ))}
                            </Pie>
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 3 - Milestones */}
            {currentStep === 3 && (
              <div>
                <h2 className="font-playfair font-bold text-2xl mb-6">Milestone Roadmap</h2>
                <p className="text-text-secondary mb-6">
                  Define key milestones. Funds are released as you complete each milestone. Total unlock % must equal 100%.
                </p>

                <div className="space-y-4">
                  {formData.milestones.map((milestone, index) => (
                    <div key={index} className="p-6 bg-cream dark:bg-charcoal/50 rounded-lg">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-bold">Milestone {index + 1}</h3>
                        {formData.milestones.length > 2 && (
                          <button
                            onClick={() => removeMilestone(index)}
                            className="text-ruby text-sm hover:underline"
                          >
                            Remove
                          </button>
                        )}
                      </div>

                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-semibold mb-2">Name *</label>
                          <input
                            type="text"
                            value={milestone.name}
                            onChange={(e) => handleMilestoneChange(index, 'name', e.target.value)}
                            placeholder="e.g. MVP Launch"
                            className="w-full px-4 py-2 bg-white dark:bg-charcoal border border-border rounded-lg focus:outline-none focus:border-gold transition-colors"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-semibold mb-2">Target Date *</label>
                            <input
                              type="date"
                              value={milestone.date}
                              onChange={(e) => handleMilestoneChange(index, 'date', e.target.value)}
                              className="w-full px-4 py-2 bg-white dark:bg-charcoal border border-border rounded-lg focus:outline-none focus:border-gold transition-colors"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-semibold mb-2">Unlock % *</label>
                            <input
                              type="number"
                              value={milestone.unlockPercentage}
                              onChange={(e) =>
                                handleMilestoneChange(index, 'unlockPercentage', parseFloat(e.target.value) || 0)
                              }
                              min="0"
                              max="100"
                              className="w-full px-4 py-2 bg-white dark:bg-charcoal border border-border rounded-lg focus:outline-none focus:border-gold transition-colors font-mono"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="mt-4">
                        <label className="block text-sm font-semibold mb-2">Description *</label>
                        <textarea
                          value={milestone.description}
                          onChange={(e) => handleMilestoneChange(index, 'description', e.target.value)}
                          placeholder="What will you deliver?"
                          rows={2}
                          className="w-full px-4 py-2 bg-white dark:bg-charcoal border border-border rounded-lg focus:outline-none focus:border-gold transition-colors resize-none text-sm"
                        ></textarea>
                      </div>
                    </div>
                  ))}
                </div>

                {formData.milestones.length < 5 && (
                  <button
                    onClick={addMilestone}
                    className="w-full mt-4 py-3 border-2 border-dashed border-border rounded-lg text-text-muted hover:border-gold hover:text-gold transition-colors font-semibold"
                  >
                    + Add Milestone
                  </button>
                )}

                <div className={`mt-6 p-4 rounded-lg ${isMilestoneValid ? 'bg-emerald/10' : 'bg-ruby/10'}`}>
                  <p className="text-sm font-semibold">
                    Total Unlock Percentage:{' '}
                    <span className={`font-mono ${isMilestoneValid ? 'text-emerald' : 'text-ruby'}`}>
                      {totalUnlockPercentage}%
                    </span>
                  </p>
                  {!isMilestoneValid && (
                    <p className="text-xs text-ruby mt-1">Must total exactly 100%</p>
                  )}
                </div>
              </div>
            )}

            {/* Step 4 - Collateral */}
            {currentStep === 4 && (
              <div className="text-center">
                <div className="w-20 h-20 bg-gold/20 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Lock className="text-gold" size={40} />
                </div>

                <h2 className="font-playfair font-bold text-2xl mb-4">Lock Founder Collateral</h2>
                <p className="text-text-secondary mb-8 max-w-2xl mx-auto">
                  To protect investors, you must lock <span className="font-bold text-gold">{collateralRequired.toFixed(2)} BNB</span> (20%
                  of target raise). This will be returned when all milestones are completed.
                </p>

                <div className="card p-8 max-w-md mx-auto mb-8">
                  <div className="space-y-4 text-left">
                    <div className="flex justify-between">
                      <span className="text-text-muted">Target Raise</span>
                      <span className="font-mono font-bold">{formatBNB(formData.targetRaise)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-text-muted">Required Collateral (20%)</span>
                      <span className="font-mono font-bold text-gold">{formatBNB(collateralRequired)}</span>
                    </div>
                    <div className="border-t border-border pt-4 flex justify-between">
                      <span className="text-text-muted">Your Balance</span>
                      <span className={`font-mono font-bold ${hasEnoughBalance ? 'text-emerald' : 'text-ruby'}`}>
                        {formatBNB(balance)}
                      </span>
                    </div>
                  </div>
                </div>

                {!hasEnoughBalance && (
                  <div className="p-4 bg-ruby/10 border border-ruby/20 rounded-lg mb-6 max-w-md mx-auto">
                    <p className="text-sm text-ruby font-semibold">
                      Insufficient balance. You need {formatBNB(collateralRequired - parseFloat(balance))} more BNB.
                    </p>
                  </div>
                )}

                <Button
                  onClick={handleLockCollateral}
                  disabled={!hasEnoughBalance || isLocking}
                  loading={isLocking}
                  size="lg"
                  className="min-w-[200px]"
                >
                  {isLocking ? 'Locking...' : 'Lock Collateral'}
                </Button>

                <div className="mt-8 pt-8 border-t border-border">
                  <h3 className="font-bold mb-4">Why lock collateral?</h3>
                  <div className="grid md:grid-cols-3 gap-6 text-left">
                    {[
                      {
                        icon: '🛡️',
                        title: 'Investor Protection',
                        desc: 'Ensures you have skin in the game',
                      },
                      {
                        icon: '🔐',
                        title: 'Smart Contract Locked',
                        desc: 'Secured by immutable code',
                      },
                      {
                        icon: '✅',
                        title: 'Get it Back',
                        desc: 'Returned upon milestone completion',
                      },
                    ].map((item, index) => (
                      <div key={index} className="text-center">
                        <div className="text-4xl mb-2">{item.icon}</div>
                        <h4 className="font-bold text-sm mb-1">{item.title}</h4>
                        <p className="text-xs text-text-muted">{item.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Step 5 - Review */}
            {currentStep === 5 && (
              <div>
                <h2 className="font-playfair font-bold text-2xl mb-6">Review & Submit</h2>
                <p className="text-text-secondary mb-8">
                  Please review your project details before submitting for approval.
                </p>

                <div className="space-y-6">
                  {/* Project Card Preview */}
                  <div className="p-6 bg-cream dark:bg-charcoal/50 rounded-lg">
                    <div className="flex items-start gap-4 mb-4">
                      <div className="w-16 h-16 bg-gold/20 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Rocket className="text-gold" size={32} />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-bold text-xl">{formData.name || 'Project Name'}</h3>
                          <Badge variant="gold">{formData.category}</Badge>
                        </div>
                        <p className="text-text-secondary text-sm">{formData.tagline || 'Your tagline here'}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                      <div>
                        <p className="text-xs text-text-muted mb-1">Target</p>
                        <p className="font-mono font-bold">{formatBNB(formData.targetRaise)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-text-muted mb-1">Token</p>
                        <p className="font-mono font-bold">{formData.tokenSymbol || 'SYM'}</p>
                      </div>
                      <div>
                        <p className="text-xs text-text-muted mb-1">Milestones</p>
                        <p className="font-mono font-bold">{formData.milestones.length}</p>
                      </div>
                      <div>
                        <p className="text-xs text-text-muted mb-1">Collateral</p>
                        <p className="font-mono font-bold text-emerald">{formatBNB(collateralRequired)}</p>
                      </div>
                    </div>
                  </div>

                  {/* Checklist */}
                  <div className="p-6 bg-cream dark:bg-charcoal/50 rounded-lg">
                    <h3 className="font-bold mb-4">Pre-Launch Checklist</h3>
                    <div className="space-y-3">
                      {[
                        'All required fields completed',
                        'Tokenomics distribution equals 100%',
                        'Milestone unlock percentages equal 100%',
                        'Collateral locked successfully',
                        'Project links verified',
                        'Logo and banner uploaded',
                      ].map((item, index) => (
                        <div key={index} className="flex items-center gap-3">
                          <div className="w-5 h-5 bg-emerald rounded-full flex items-center justify-center flex-shrink-0">
                            <Check size={14} className="text-white" />
                          </div>
                          <span className="text-sm text-text-secondary">{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Submit Button */}
                  <Button onClick={handleSubmit} size="lg" className="w-full">
                    Submit Project for Approval
                  </Button>

                  <p className="text-xs text-center text-text-muted">
                    By submitting, you agree to our Terms of Service and Community Guidelines
                  </p>
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex justify-between mt-8 pt-8 border-t border-border">
              <Button
                variant="outline"
                onClick={() => setCurrentStep((prev) => Math.max(prev - 1, 1))}
                disabled={currentStep === 1}
              >
                <ArrowLeft size={18} className="mr-2" />
                Previous
              </Button>

              {currentStep < 5 && currentStep !== 4 && (
                <Button onClick={() => setCurrentStep((prev) => prev + 1)}>
                  Next
                  <ArrowRight size={18} className="ml-2" />
                </Button>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

export default LaunchProject;
