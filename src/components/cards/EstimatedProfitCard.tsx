import React, { useState } from 'react';
import { TrendingUp, Sparkles, Calculator, ChevronDown, ChevronUp } from 'lucide-react';
import { EstimatedProfitData } from '../../types';

interface EstimatedProfitCardProps {
  data: EstimatedProfitData;
  theme: 'dark' | 'light';
}

export const EstimatedProfitCard: React.FC<EstimatedProfitCardProps> = ({ data, theme }) => {
  const isDark = theme === 'dark';
  const [showCalculator, setShowCalculator] = useState(false);
  const [markupMultiplier, setMarkupMultiplier] = useState(2.2);

  const baseCost = 1620;
  const simulatedRevenue = Math.round(baseCost * markupMultiplier);
  const simulatedProfit = simulatedRevenue - baseCost;
  const simulatedMargin = Math.round((simulatedProfit / simulatedRevenue) * 100);

  const cleanRevenue = data.revenueFormatted.replace('Revenue ', '');

  return (
    <div
      className={`rounded-2xl p-5 transition-all duration-200 border ${
        isDark
          ? 'bg-[#111827] border-slate-800 shadow-lg shadow-black/40 text-white'
          : 'bg-white border-slate-200 shadow-sm text-slate-900'
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className={`p-1.5 rounded-lg ${
            isDark ? 'bg-emerald-500/15 text-emerald-400' : 'bg-emerald-50 text-emerald-600'
          }`}>
            <TrendingUp className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-500">
              Lucro Estimado
            </h3>
            <span className={`text-[11px] font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Projeção Líquida
            </span>
          </div>
        </div>

        {/* Profit Percentage Badge */}
        <div className="flex items-center gap-1 bg-emerald-500/15 border border-emerald-500/30 text-emerald-500 px-2.5 py-1 rounded-full text-xs font-bold font-mono">
          <Sparkles className="w-3.5 h-3.5" />
          <span>+{data.profitPercentage}%</span>
        </div>
      </div>

      {/* Main Metric */}
      <div className={`p-3.5 rounded-xl border flex flex-col justify-center ${
        isDark 
          ? 'bg-[#1e293b] border-slate-700/80' 
          : 'bg-slate-50 border-slate-200'
      }`}>
        <span className={`text-[11px] font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
          Lucro Líquido Projetado
        </span>
        <div className="flex items-baseline justify-between mt-1">
          <span className="text-xl font-extrabold tracking-tight text-emerald-500 font-mono">
            {cleanRevenue}
          </span>
          <span className={`text-[11px] font-bold font-mono ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>
            Margem: 66.6%
          </span>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full mt-2.5 overflow-hidden">
          <div 
            className="bg-emerald-500 h-full rounded-full transition-all duration-500" 
            style={{ width: '66.6%' }}
          />
        </div>

        {/* Toggle Mini Calculator */}
        <button
          type="button"
          onClick={() => setShowCalculator(!showCalculator)}
          className={`mt-2.5 pt-2 border-t flex items-center justify-between text-[11px] font-bold transition-colors cursor-pointer ${
            isDark ? 'border-slate-800 text-slate-400 hover:text-emerald-400' : 'border-slate-200 text-slate-600 hover:text-emerald-600'
          }`}
        >
          <span className="flex items-center gap-1">
            <Calculator className="w-3.5 h-3.5" /> Simulador Rápido de Markup
          </span>
          {showCalculator ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>

        {showCalculator && (
          <div className="mt-2 pt-2 space-y-2 text-xs border-t border-slate-700/50 animate-in fade-in duration-150">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-slate-400">Multiplicador Markup (x{markupMultiplier})</span>
              <input
                type="range"
                min="1.5"
                max="4.0"
                step="0.1"
                value={markupMultiplier}
                onChange={(e) => setMarkupMultiplier(parseFloat(e.target.value))}
                className="w-24 accent-emerald-500 cursor-pointer"
              />
            </div>
            <div className="flex items-center justify-between font-mono text-[11px]">
              <span className="text-slate-400">Receita: <strong>R$ {simulatedRevenue},00</strong></span>
              <span className="text-emerald-500 font-bold">Lucro: R$ {simulatedProfit},00 ({simulatedMargin}%)</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
