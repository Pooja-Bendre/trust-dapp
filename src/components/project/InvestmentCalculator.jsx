import React, { useState } from 'react';
import { TrendingUp } from 'lucide-react';
import { formatBNB } from '../../utils/formatters';

const InvestmentCalculator = ({ projectName }) => {
  const [amount, setAmount] = useState(1);

  const scenarios = [
    { name: 'Conservative', multiplier: 1.2, color: 'text-sapphire' },
    { name: 'Moderate', multiplier: 2.0, color: 'text-gold' },
    { name: 'Optimistic', multiplier: 5.0, color: 'text-emerald' },
  ];

  return (
    <div className="card bg-gradient-to-br from-gold/5 to-gold/10 border-gold/30">
      <div className="flex items-center gap-2 mb-4">
        <TrendingUp size={20} className="text-gold" />
        <h4 className="font-semibold text-text-primary">Investment Calculator</h4>
      </div>

      {/* Slider */}
      <div className="mb-6">
        <label className="block text-sm text-text-secondary mb-2">
          Investment Amount: {formatBNB(amount)} BNB
        </label>
        <input
          type="range"
          min="0.1"
          max="10"
          step="0.1"
          value={amount}
          onChange={(e) => setAmount(parseFloat(e.target.value))}
          className="w-full h-2 bg-cream dark:bg-charcoal rounded-lg appearance-none cursor-pointer accent-gold"
        />
        <div className="flex justify-between text-xs text-text-muted mt-1">
          <span>0.1 BNB</span>
          <span>10 BNB</span>
        </div>
      </div>

      {/* Scenarios */}
      <div className="space-y-3">
        {scenarios.map((scenario) => (
          <div
            key={scenario.name}
            className="bg-white/60 dark:bg-charcoal/60 rounded-lg p-4 flex justify-between items-center"
          >
            <div>
              <p className="text-sm font-semibold text-text-primary">
                {scenario.name} Scenario
              </p>
              <p className="text-xs text-text-muted">{scenario.multiplier}x return</p>
            </div>
            <div className="text-right">
              <p className={`font-mono font-bold text-lg ${scenario.color}`}>
                {formatBNB(amount * scenario.multiplier)} BNB
              </p>
              <p className="text-xs text-emerald">
                +{formatBNB(amount * (scenario.multiplier - 1))} profit
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Disclaimer */}
      <div className="mt-4 pt-4 border-t border-border">
        <p className="text-xs text-text-muted text-center">
          Based on similar BNB Chain project performance. Not financial advice.
        </p>
      </div>
    </div>
  );
};

export default InvestmentCalculator;
