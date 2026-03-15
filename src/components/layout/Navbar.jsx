import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Sun, Moon, ChevronDown, LogOut, User } from 'lucide-react';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import { truncateAddress, formatBNB } from '../../utils/formatters';
import { useWallet } from '../../hooks/useWallet';
import { useDarkMode } from '../../hooks/useDarkMode';

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [walletMenuOpen, setWalletMenuOpen] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();
  const { address, balance, isConnected, isCorrectNetwork, connectWallet, disconnectWallet } = useWallet();
  const { isDark, toggleDarkMode } = useDarkMode();

  // Handle scroll
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { path: '/explore', label: 'Explore' },
    { path: '/invest', label: 'Invest' },
    { path: '/launch', label: 'Launch' },
    { path: '/dashboard/investor', label: 'Dashboard' },
    { path: '/leaderboard', label: 'Leaderboard' },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'bg-white/90 dark:bg-charcoal/90 backdrop-blur-md border-b border-border shadow-md'
          : 'bg-transparent'
      }`}
    >
      <div className="container-custom">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10">
              <svg viewBox="0 0 64 64" fill="none">
                <path
                  d="M32 4L8 16V28C8 43.464 17.656 57.312 32 60C46.344 57.312 56 43.464 56 28V16L32 4Z"
                  fill="url(#gold-gradient)"
                />
                <defs>
                  <linearGradient id="gold-gradient" x1="8" y1="4" x2="56" y2="60">
                    <stop stopColor="#F0D060" />
                    <stop offset="0.5" stopColor="#D4AF37" />
                    <stop offset="1" stopColor="#A8860A" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
            <span className="font-playfair font-bold text-2xl text-text-primary group-hover:text-gold transition-colors">
              TrustLaunch
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <motion.div key={link.path} whileHover={{ y: -2 }} whileTap={{ y: 0 }}>
                <Link
                  to={link.path}
                  className={`font-sans font-semibold text-sm transition-all duration-300 relative ${
                    isActive(link.path)
                      ? 'text-gold'
                      : 'text-text-secondary hover:text-gold'
                  }`}
                >
                  {link.label}
                  {isActive(link.path) && (
                    <motion.div
                      layoutId="nav-indicator"
                      className="absolute -bottom-1 left-0 right-0 h-0.5 bg-gold rounded-full"
                      initial={false}
                      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    />
                  )}
                </Link>
              </motion.div>
            ))}
          </div>

          {/* Right Side */}
          <div className="hidden md:flex items-center gap-4">
            {/* Dark Mode Toggle */}
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-full hover:bg-cream dark:hover:bg-charcoal transition-colors"
              aria-label="Toggle dark mode"
            >
              {isDark ? (
                <Sun size={20} className="text-gold" />
              ) : (
                <Moon size={20} className="text-text-primary" />
              )}
            </button>

            {/* Network Badge */}
            <Badge variant="amber" size="sm" className="bg-yellow-50 border-yellow-300">
              <div className="w-2 h-2 rounded-full bg-yellow-500 animate-pulse" />
              BNB Chain
            </Badge>

            {/* Wallet Button */}
            {!isConnected ? (
              <Button variant="primary" size="sm" onClick={connectWallet}>
                Connect Wallet
              </Button>
            ) : (
              <div className="relative">
                <button
                  onClick={() => setWalletMenuOpen(!walletMenuOpen)}
                  className="flex items-center gap-3 px-4 py-2 rounded-full border-2 border-gold bg-white dark:bg-charcoal hover:shadow-gold transition-all"
                >
                  <div className="w-8 h-8 rounded-full bg-gold-gradient flex items-center justify-center text-white font-bold text-sm">
                    {address?.[2]?.toUpperCase()}
                  </div>
                  <div className="text-left">
                    <p className="text-xs text-text-muted">Address</p>
                    <p className="font-mono font-semibold text-sm text-text-primary">
                      {truncateAddress(address)}
                    </p>
                  </div>
                  <div className="text-left border-l border-border pl-3">
                    <p className="text-xs text-text-muted">Balance</p>
                    <p className="font-mono font-semibold text-sm text-gold">
                      {formatBNB(balance)} BNB
                    </p>
                  </div>
                  <ChevronDown size={16} className="text-text-muted" />
                </button>

                {/* Dropdown Menu */}
                <AnimatePresence>
                  {walletMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="absolute right-0 mt-2 w-64 bg-white dark:bg-charcoal border border-border rounded-lg shadow-card-hover overflow-hidden"
                    >
                      <button
                        onClick={() => {
                          navigate('/dashboard/investor');
                          setWalletMenuOpen(false);
                        }}
                        className="w-full px-4 py-3 flex items-center gap-3 hover:bg-cream dark:hover:bg-charcoal/50 transition-colors text-left"
                      >
                        <User size={18} className="text-gold" />
                        <span className="font-semibold text-text-primary">Dashboard</span>
                      </button>
                      <button
                        onClick={() => {
                          disconnectWallet();
                          setWalletMenuOpen(false);
                        }}
                        className="w-full px-4 py-3 flex items-center gap-3 hover:bg-cream dark:hover:bg-charcoal/50 transition-colors text-left border-t border-border"
                      >
                        <LogOut size={18} className="text-ruby" />
                        <span className="font-semibold text-ruby">Disconnect</span>
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-text-primary"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="md:hidden overflow-hidden bg-white dark:bg-charcoal border-t border-border"
            >
              <div className="py-4 space-y-2">
                {navLinks.map((link) => (
                  <Link
                    key={link.path}
                    to={link.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`block px-4 py-3 font-semibold rounded-lg transition-colors ${
                      isActive(link.path)
                        ? 'bg-gold/10 text-gold'
                        : 'text-text-secondary hover:bg-cream dark:hover:bg-charcoal/50'
                    }`}
                  >
                    {link.label}
                  </Link>
                ))}

                <div className="px-4 pt-4 border-t border-border space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-text-primary">Dark Mode</span>
                    <button
                      onClick={toggleDarkMode}
                      className="p-2 rounded-full bg-cream dark:bg-charcoal"
                    >
                      {isDark ? <Sun size={20} className="text-gold" /> : <Moon size={20} />}
                    </button>
                  </div>

                  {!isConnected ? (
                    <Button variant="primary" className="w-full" onClick={connectWallet}>
                      Connect Wallet
                    </Button>
                  ) : (
                    <>
                      <div className="bg-cream dark:bg-charcoal/50 rounded-lg p-3">
                        <p className="text-xs text-text-muted mb-1">Address</p>
                        <p className="font-mono font-semibold text-sm">{truncateAddress(address)}</p>
                        <p className="text-xs text-text-muted mt-2">Balance</p>
                        <p className="font-mono font-semibold text-gold">{formatBNB(balance)} BNB</p>
                      </div>
                      <Button
                        variant="outline"
                        className="w-full border-ruby text-ruby"
                        onClick={disconnectWallet}
                      >
                        Disconnect Wallet
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </nav>
  );
};

export default Navbar;
