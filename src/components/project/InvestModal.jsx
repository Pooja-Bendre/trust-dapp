import React, { useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { ExternalLink, Zap, Shield } from 'lucide-react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { formatBNB, formatINR } from '../../utils/formatters';
import { CONSTANTS } from '../../utils/constants';
import { useWallet } from '../../hooks/useWallet';
import { useProjects } from '../../context/ProjectContext';
import useContract, { isContractDeployed } from '../../hooks/useContract';

const InvestModal = ({ isOpen, onClose, project }) => {
  const [amount, setAmount] = useState('');
  const [txHash, setTxHash] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const { invest } = useProjects();
  const { balance, address, refreshBalance } = useWallet();
  const { investOnChain } = useContract();

  // True when this project exists on-chain and contracts are deployed
  const isOnChain = project?.onChainId !== undefined && project?.onChainId !== null && isContractDeployed();

  const handleInvest = async () => {
    if (!amount || parseFloat(amount) < CONSTANTS.MIN_INVESTMENT) return;
    if (!address) return;

    setLoading(true);

    if (isOnChain) {
      // ── REAL BNB transaction via MetaMask ──
      const result = await investOnChain(project.onChainId, parseFloat(amount));
      if (result.success) {
        // Record in local context so dashboard updates immediately
        invest(project.id, parseFloat(amount), address);
        setTxHash(result.txHash);
        setSuccess(true);
        // Refresh wallet balance so MetaMask reduction is reflected in UI
        setTimeout(() => refreshBalance(), 2000);
        confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 }, colors: ['#D4AF37', '#F0D060', '#10B981', '#ffffff'] });
      }
    } else {
      // ── Simulated (no on-chain counterpart) ──
      await new Promise((r) => setTimeout(r, 2000));
      const tx = invest(project.id, parseFloat(amount), address);
      setTxHash(tx || '');
      setSuccess(true);
      confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 }, colors: ['#D4AF37', '#F0D060', '#10B981', '#ffffff'] });
    }

    setLoading(false);
  };

  const handleMax = () => {
    const maxAmount = Math.min(
      parseFloat(balance) - 0.01, // Leave some for gas
      CONSTANTS.MAX_INVESTMENT
    );
    setAmount(maxAmount.toFixed(2));
  };

  const amountINR = amount ? parseFloat(amount) * CONSTANTS.BNB_TO_INR : 0;

  if (success) {
    return (
      <Modal isOpen={isOpen} onClose={onClose} title="Investment Successful! 🎉" size="md">
        <div className="text-center py-6">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200 }}
            className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-emerald/20 mb-6"
          >
            <svg className="w-12 h-12 text-emerald" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </motion.div>

          <h3 className="text-2xl font-playfair font-bold mb-2">
            You invested {formatBNB(amount)} BNB!
          </h3>
          <p className="text-text-muted mb-6">
            Your investment is now protected by smart contracts
          </p>

          {txHash && (
            <div className="inline-flex items-center gap-2 text-sapphire mb-6" title="Explorer link removed">
              {isOnChain ? 'Transaction submitted on-chain' : 'Transaction Reference'}
              <ExternalLink size={16} />
            </div>
          )}

          {/* Mode badge */}
          <div className={`inline-flex items-center gap-2 text-xs font-semibold px-3 py-1 rounded-full mb-4 ${
            isOnChain ? 'bg-emerald/20 text-emerald' : 'bg-amber-100 text-amber-700'
          }`}>
            {isOnChain
              ? <><Zap size={12} /> Real BNB on BSC Testnet</>
              : <><Shield size={12} /> Simulated (display data only)</>}
          </div>

          <div className="space-y-3">
            <Button
              variant="primary"
              className="w-full"
              onClick={() => (window.location.href = '/dashboard/investor')}
            >
              View in Dashboard
            </Button>
            <Button variant="secondary" className="w-full" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      </Modal>
    );
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Invest in ${project.name}`} size="md">
      <div className="space-y-6">
        {/* Mode Banner */}
        {isOnChain ? (
          <div className="bg-emerald/10 border border-emerald/30 rounded-lg p-4">
            <p className="text-sm text-emerald font-semibold flex items-center gap-2">
              <Zap size={16} />
              Real testnet BNB — MetaMask will open for confirmation
            </p>
            <p className="text-xs text-emerald/70 mt-1">Minimum: 0.1 BNB · Network: BSC Testnet</p>
          </div>
        ) : (
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 dark:bg-amber-900/20 dark:border-amber-700/40">
            <p className="text-sm text-amber-700 font-semibold flex items-center gap-2 dark:text-amber-400">
              <Shield size={16} />
              Simulated project — no real BNB spent
            </p>
            <p className="text-xs text-amber-600/80 mt-1 dark:text-amber-500/70">Launch your own project to invest real testnet BNB on-chain.</p>
          </div>
        )}

        {/* Amount Input */}
        <div>
          <label className="block text-sm font-semibold text-text-secondary mb-2">
            Investment Amount (BNB)
          </label>
          <div className="relative">
            <input
              type="number"
              min={CONSTANTS.MIN_INVESTMENT}
              max={CONSTANTS.MAX_INVESTMENT}
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className="w-full px-4 py-3 bg-white dark:bg-charcoal border-2 border-border focus:border-gold rounded-lg font-mono text-lg outline-none transition-colors"
            />
            <button
              onClick={handleMax}
              className="absolute right-3 top-1/2 -translate-y-1/2 px-3 py-1 text-xs font-semibold text-gold border border-gold rounded-full hover:bg-gold hover:text-white transition-colors"
            >
              MAX
            </button>
          </div>
          {amount && (
            <p className="text-sm text-text-muted mt-2">
              ≈ {formatINR(amountINR)} at current rate
            </p>
          )}
        </div>

        {/* Your Balance */}
        <div className="flex justify-between items-center text-sm">
          <span className="text-text-muted">Your Balance:</span>
          <span className="font-mono font-semibold text-text-primary">
            {formatBNB(balance)} BNB
          </span>
        </div>

        {/* Investment Summary */}
        <div className="bg-cream dark:bg-charcoal/50 rounded-lg p-4 space-y-2">
          <h4 className="font-semibold text-text-primary mb-3">Investment Summary</h4>
          <div className="flex justify-between text-sm">
            <span className="text-text-muted">Project:</span>
            <span className="font-semibold text-text-primary">{project.name}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-text-muted">Your Investment:</span>
            <span className="font-mono font-semibold text-gold">
              {amount || '0.00'} BNB
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-text-muted">Network Fee:</span>
            <span className="font-mono text-text-secondary">~0.001 BNB</span>
          </div>
        </div>

        {/* Terms */}
        <div className="text-xs text-text-muted">
          <p>
            By investing, you agree that funds are released milestone-by-milestone. If milestones are
            not met, you are eligible for a pro-rata refund including a share of the locked collateral.
          </p>
        </div>

        {/* Buttons */}
        <div className="flex gap-3">
          <Button
            variant="secondary"
            className="flex-1"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            className="flex-1"
            onClick={handleInvest}
            loading={loading}
            disabled={
              !amount ||
              parseFloat(amount) < CONSTANTS.MIN_INVESTMENT ||
              (isOnChain && parseFloat(amount) < 0.1) ||
              parseFloat(amount) > parseFloat(balance)
            }
          >
            Invest Now
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default InvestModal;
