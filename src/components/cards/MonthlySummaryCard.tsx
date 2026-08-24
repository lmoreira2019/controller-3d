import React from 'react';
import { ArrowUpRight, ArrowDownRight, Calendar, DollarSign } from 'lucide-react';
import { MonthlySummaryData } from '../../types';

interface MonthlySummaryCardProps {
  data: MonthlySummaryData;
  theme: 'dark' | 'light';
}

export const MonthlySummaryCard: React.FC<MonthlySummaryCardProps> = ({ data, theme }) => {
  const isDark = theme === 'dark';

  return (
    <div
      className={`rounded-2xl p-5 transition-all duration-200 border ${
        isDark
          ? 'bg-[#111827] border-slate-800 shadow-lg shadow-black/40 text-white'
          : 'bg-white border-slate-200 shadow-sm text-slate-900'
      }`}
    >
      {/* Header section */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className={`p-1.5 rounded-lg ${
            isDark ? 'bg-emerald-500/15 text-emerald-400' : 'bg-emerald-50 text-emerald-600'
          }`}>
            <Calendar className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-500">
              Resumo Mensal
            </h3>
            <span className={`text-[11px] font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              {data.period}
            </span>
          </div>
        </div>

        <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold font-mono ${
          isDark ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-700'
        }`}>
          Fechamento
        </span>
      </div>

      {/* Metric 1: Revenue */}
      <div className={`p-3.5 rounded-xl mb-3 flex items-center justify-between border ${
        isDark ? 'bg-[#1e293b] border-slate-700/80' : 'bg-slate-50 border-slate-200'
      }`}>
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-500 flex-shrink-0">
            <ArrowUpRight className="w-4 h-4" strokeWidth={2.5} />
          </div>
          <div>
            <p className={`text-[11px] font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Receita Bruta
            </p>
            <p className="text-base font-bold tracking-tight text-emerald-500 font-mono">
              {data.revenueRaw}
            </p>
          </div>
        </div>

        <span className={`text-xs font-bold font-mono px-2 py-0.5 rounded-lg flex items-center gap-0.5 ${
          data.revenueGrowth >= 0
            ? 'bg-emerald-500/15 text-emerald-500'
            : 'bg-rose-500/15 text-rose-500'
        }`}>
          +{data.revenueGrowth}%
        </span>
      </div>

      {/* Metric 2: Cost */}
      <div className={`p-3.5 rounded-xl flex items-center justify-between border ${
        isDark ? 'bg-[#1e293b] border-slate-700/80' : 'bg-slate-50 border-slate-200'
      }`}>
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-rose-500/20 flex items-center justify-center text-rose-500 flex-shrink-0">
            <ArrowDownRight className="w-4 h-4" strokeWidth={2.5} />
          </div>
          <div>
            <p className={`text-[11px] font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Custo Total de Produção
            </p>
            <p className="text-base font-bold tracking-tight text-rose-500 font-mono">
              {data.costFormatted}
            </p>
          </div>
        </div>

        <span className={`text-xs font-bold font-mono px-2 py-0.5 rounded-lg flex items-center gap-0.5 ${
          data.costGrowth <= 0
            ? 'bg-emerald-500/15 text-emerald-500'
            : 'bg-rose-500/15 text-rose-500'
        }`}>
          {data.costGrowth}%
        </span>
      </div>
    </div>
  );
};
