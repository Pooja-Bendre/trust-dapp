import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle, Lock, Vote, Bot, Target, Shield, TrendingUp } from 'lucide-react';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import ProjectCard from '../components/project/ProjectCard';
import StatCounter from '../components/ui/StatCounter';
import { mockProjects, platformStats, testimonials } from '../utils/mockData';
import { CATEGORIES } from '../utils/constants';

const Home = () => {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState('All');

  const filteredProjects =
    selectedCategory === 'All'
      ? mockProjects
      : mockProjects.filter((p) => p.category === selectedCategory);

  // Animation Variants
  const fadeInUp = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  return (
    <div className="min-h-screen">
      {/* SECTION 1 - HERO */}
      <section className="pt-32 pb-20 bg-white dark:bg-black">
        <div className="container-custom">
          <div className="max-w-4xl mx-auto text-center">
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="mb-8"
            >
              <Badge variant="gold" className="text-base px-6 py-3">
                🔒 Built on BNB Chain • Secured by Smart Contracts
              </Badge>
            </motion.div>

            {/* Main Heading */}
            <div className="mb-6">
              {['Launch Without Fear.', 'Invest With Confidence.'].map((line, index) => (
                <motion.h1
                  key={index}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.2 + 0.3, duration: 0.8 }}
                  className="heading-hero text-gold"
                >
                  {line}
                </motion.h1>
              ))}
            </div>

            {/* Subheading */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8, duration: 0.8 }}
              className="text-xl text-text-secondary mb-10 max-w-2xl mx-auto leading-relaxed"
            >
              The world's first rug-pull-proof launchpad where code enforces trust, community validates
              every project, and founders prove commitment before raising a single rupee.
            </motion.p>

            {/* CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1, duration: 0.6 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-6"
            >
              <Button
                variant="primary"
                size="lg"
                onClick={() => navigate('/explore')}
                icon={<ArrowRight size={20} />}
              >
                Explore Projects
              </Button>
              <Button variant="secondary" size="lg" onClick={() => navigate('/launch')}>
                Launch Your Project
              </Button>
            </motion.div>

            {/* Small Text */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.2 }}
              className="text-sm text-text-muted"
            >
              No setup fees • Connect wallet to start
            </motion.p>

            {/* Social Proof */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.4 }}
              className="mt-12 pt-8 border-t border-border"
            >
              <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-text-muted">
                <span className="flex items-center gap-2">
                  <CheckCircle size={16} className="text-emerald" />
                  <strong className="font-mono text-gold">368</strong> Projects Launched
                </span>
                <span className="hidden sm:inline">•</span>
                <span className="flex items-center gap-2">
                  <Lock size={16} className="text-emerald" />
                  <strong className="font-mono text-gold">$2.4M</strong> Protected
                </span>
                <span className="hidden sm:inline">•</span>
                <span className="flex items-center gap-2">
                  <Shield size={16} className="text-emerald" />
                  <strong className="font-mono text-gold">12,400</strong> Investors
                </span>
                <span className="hidden sm:inline">•</span>
                <span className="flex items-center gap-2">
                  <span className="text-2xl">🚫</span>
                  <strong className="font-mono text-emerald">0</strong> Rug Pulls
                </span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* SECTION 2 - ANIMATED STATS */}
      <section className="py-20 bg-cream dark:bg-off-white">
        <div className="container-custom">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { label: 'Total Value Protected', value: platformStats.totalValueProtected, prefix: '$', decimals: 1 },
              { label: 'Projects Launched', value: platformStats.projectsLaunched, suffix: '' },
              { label: 'Rug Pulls Prevented', value: platformStats.rugPullsPrevented, suffix: ' 🎉' },
              { label: 'Average Trust Score', value: platformStats.averageTrustScore, suffix: '/5', decimals: 1 },
            ].map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1, duration: 0.6 }}
                className="text-center p-6 bg-white dark:bg-charcoal rounded-2xl shadow-card"
              >
                <div className="text-4xl lg:text-5xl font-mono font-bold mb-2">
                  <StatCounter
                    end={stat.value}
                    prefix={stat.prefix || ''}
                    suffix={stat.suffix || ''}
                    decimals={stat.decimals || 0}
                  />
                </div>
                <p className="text-sm text-text-secondary font-semibold uppercase">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 3 - HOW IT WORKS */}
      <section className="section-padding bg-white dark:bg-black">
        <div className="container-custom">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeInUp}
            className="text-center mb-16"
          >
            <h2 className="heading-md mb-4">How TrustLaunch Works</h2>
            <p className="text-text-secondary max-w-2xl mx-auto">
              Four simple steps that eliminate rug pulls and protect every investor
            </p>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8"
          >
            {[
              {
                icon: Lock,
                number: 1,
                title: 'Founder Locks Collateral',
                description: 'Founders lock 20% of raise target as guarantee. Scammers self-filter. Genuine builders welcome.',
              },
              {
                icon: Vote,
                number: 2,
                title: 'Community Votes Confidence',
                description: '7-day prediction market opens. Real money staked on YES/NO. Wisdom of crowd validates every project.',
              },
              {
                icon: Bot,
                number: 3,
                title: 'AI Scans for Risk',
                description: 'Our AI analyzes code, team history, tokenomics, and market fit. Full risk report before you invest.',
              },
              {
                icon: Target,
                number: 4,
                title: 'Funds Unlock by Milestone',
                description: 'Money releases ONLY when milestones are proven on-chain. Miss a milestone? Investors get refunded.',
              },
            ].map((step) => (
              <motion.div
                key={step.number}
                variants={fadeInUp}
                className="card border-t-4 border-t-gold text-center hover:shadow-gold"
              >
                {/* Number Badge */}
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gold-gradient text-white font-bold text-2xl mb-4">
                  {step.number}
                </div>

                {/* Icon */}
                <div className="flex justify-center mb-4">
                  <step.icon size={48} className="text-gold" />
                </div>

                {/* Content */}
                <h3 className="font-playfair font-bold text-xl mb-3">{step.title}</h3>
                <p className="text-text-muted leading-relaxed">{step.description}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* SECTION 4 - FEATURED PROJECTS */}
      <section className="section-padding bg-cream dark:bg-off-white">
        <div className="container-custom">
          <div className="text-center mb-12">
            <h2 className="heading-md mb-3">
              Live Projects
              <span className="inline-block ml-3 w-16 h-1 bg-gold-gradient" />
            </h2>
            <p className="text-text-secondary mb-8">All projects verified, collateral locked</p>

            {/* Filter Tabs */}
            <div className="flex flex-wrap items-center justify-center gap-3">
              {CATEGORIES.slice(0, 10).map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-4 py-2 rounded-full font-semibold text-sm transition-all ${
                    selectedCategory === category
                      ? 'bg-gold text-white shadow-gold'
                      : 'bg-white dark:bg-charcoal text-text-secondary hover:bg-gold/10 border border-border'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          {/* Project Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredProjects.map((project, index) => (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1, duration: 0.5 }}
              >
                <ProjectCard project={project} />
              </motion.div>
            ))}
          </div>

          {/* View All Button */}
          <div className="text-center mt-12">
            <Button variant="primary" size="lg" onClick={() => navigate('/explore')}>
              View All Projects
              <ArrowRight size={20} />
            </Button>
          </div>
        </div>
      </section>

      {/* SECTION 5 - TRUST STATS */}
      <section className="section-padding bg-charcoal text-white">
        <div className="container-custom text-center">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            <h2 className="heading-lg mb-4 text-gold">
              In crypto, trust is earned — not promised.
            </h2>
            <p className="text-xl text-gray-300 mb-16 max-w-2xl mx-auto">
              TrustLaunch makes trust programmable.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
              {[
                { value: '$0', label: 'Lost to Scams', icon: '🛡️' },
                { value: '100%', label: 'Milestone Success Rate', icon: '🎯' },
                { value: '94%', label: 'Investor Satisfaction', icon: '⭐' },
              ].map((stat, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.8 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.2 }}
                >
                  <div className="text-6xl mb-4">{stat.icon}</div>
                  <div className="text-5xl font-mono font-bold text-gold mb-2">{stat.value}</div>
                  <div className="text-lg text-gray-300">{stat.label}</div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* SECTION 6 - TESTIMONIALS */}
      <section className="section-padding bg-white dark:bg-black">
        <div className="container-custom">
          <h2 className="heading-md text-center mb-12">Trusted by Builders & Investors</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={testimonial.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.15 }}
                className="card"
              >
                <div className="text-6xl text-gold mb-4">"</div>
                <p className="text-text-secondary leading-relaxed mb-6 italic">
                  {testimonial.quote}
                </p>
                <div className="flex items-center gap-3">
                  <img
                    src={testimonial.avatar}
                    alt={testimonial.name}
                    className="w-12 h-12 rounded-full"
                  />
                  <div>
                    <p className="font-semibold text-text-primary">{testimonial.name}</p>
                    <p className="text-sm text-text-muted">{testimonial.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 7 - CTA BANNER */}
      <section className="section-padding bg-gold-gradient text-white">
        <div className="container-custom text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
          >
            <h2 className="heading-lg mb-6">Ready to launch or invest?</h2>
            <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto">
              Join thousands of founders and investors building the future on BNB Chain
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button
                variant="secondary"
                size="lg"
                className="bg-white text-gold hover:bg-white/90"
                onClick={() => navigate('/explore')}
              >
                Start Investing
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="border-2 border-white text-white hover:bg-white hover:text-gold"
                onClick={() => navigate('/launch')}
              >
                Launch Your Project
              </Button>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default Home;
