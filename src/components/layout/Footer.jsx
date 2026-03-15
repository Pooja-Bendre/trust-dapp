import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Twitter, Send, Github, MessageCircle, Mail, ArrowRight } from 'lucide-react';
import Button from '../ui/Button';
import { SOCIAL_LINKS } from '../../utils/constants';

const Footer = () => {
  const [email, setEmail] = useState('');

  const handleNewsletterSubscribe = (e) => {
    e.preventDefault();
    // In real app, this would submit to newsletter service
    alert('Thanks for subscribing!');
    setEmail('');
  };

  const productLinks = [
    { label: 'Explore Projects', path: '/explore' },
    { label: 'Launch Your Project', path: '/launch' },
    { label: 'Investor Dashboard', path: '/dashboard/investor' },
    { label: 'Founder Dashboard', path: '/dashboard/founder' },
    { label: 'Leaderboard', path: '/leaderboard' },
  ];

  const resourceLinks = [
    { label: 'Documentation', path: '#' },
    { label: 'Smart Contracts', path: '#' },
    { label: 'Audit Reports', path: '#' },
    { label: 'FAQ', path: '#' },
    { label: 'Blog', path: '#' },
  ];

  const socialLinks = [
    { icon: Twitter, url: SOCIAL_LINKS.TWITTER, label: 'Twitter' },
    { icon: Send, url: SOCIAL_LINKS.TELEGRAM, label: 'Telegram' },
    { icon: MessageCircle, url: SOCIAL_LINKS.DISCORD, label: 'Discord' },
    { icon: Github, url: SOCIAL_LINKS.GITHUB, label: 'GitHub' },
  ];

  return (
    <footer className="bg-charcoal text-white pb-12 pt-16 no-print">
      <div className="container-custom">
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
          {/* Column 1: About */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10">
                <svg viewBox="0 0 64 64" fill="none">
                  <path
                    d="M32 4L8 16V28C8 43.464 17.656 57.312 32 60C46.344 57.312 56 43.464 56 28V16L32 4Z"
                    fill="url(#footer-gold-gradient)"
                  />
                  <defs>
                    <linearGradient id="footer-gold-gradient" x1="8" y1="4" x2="56" y2="60">
                      <stop stopColor="#F0D060" />
                      <stop offset="0.5" stopColor="#D4AF37" />
                      <stop offset="1" stopColor="#A8860A" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>
              <span className="font-playfair font-bold text-2xl">TrustLaunch</span>
            </div>
            <p className="text-sm text-gray-400 mb-6 leading-relaxed">
              The world's first rug-pull-proof launchpad on BNB Chain. Launch without fear, invest with confidence.
            </p>
            {/* Social Icons */}
            <div className="flex items-center gap-3">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-full bg-white/10 hover:bg-gold flex items-center justify-center transition-colors"
                  aria-label={social.label}
                >
                  <social.icon size={18} />
                </a>
              ))}
            </div>
          </div>

          {/* Column 2: Product */}
          <div>
            <h4 className="font-playfair font-bold text-lg mb-4">Product</h4>
            <ul className="space-y-3">
              {productLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.path}
                    className="text-sm text-gray-400 hover:text-gold transition-colors inline-flex items-center gap-2 group"
                  >
                    <span>{link.label}</span>
                    <ArrowRight
                      size={14}
                      className="opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Resources */}
          <div>
            <h4 className="font-playfair font-bold text-lg mb-4">Resources</h4>
            <ul className="space-y-3">
              {resourceLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.path}
                    className="text-sm text-gray-400 hover:text-gold transition-colors inline-flex items-center gap-2 group"
                  >
                    <span>{link.label}</span>
                    <ArrowRight
                      size={14}
                      className="opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Newsletter */}
          <div>
            <h4 className="font-playfair font-bold text-lg mb-4">Stay Updated</h4>
            <p className="text-sm text-gray-400 mb-4">
              Get the latest project launches and updates delivered to your inbox.
            </p>
            <form onSubmit={handleNewsletterSubscribe} className="space-y-3">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                required
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-gold transition-colors"
              />
              <Button type="submit" variant="primary" className="w-full">
                <Mail size={18} />
                Subscribe
              </Button>
            </form>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-white/10">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm text-gray-400">
              © 2026 TrustLaunch • Built on{' '}
              <span className="text-gold font-semibold">BNB Chain</span> •
              All investments protected by smart contracts
            </p>

            {/* BNB Chain Badge */}
            <div className="flex items-center gap-2 px-4 py-2 bg-amber/10 border border-amber/30 rounded-lg">
              <div className="w-6 h-6 rounded-full bg-amber flex items-center justify-center text-white font-bold text-xs">
                B
              </div>
              <span className="text-sm font-semibold text-amber">Powered by BNB Chain</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
