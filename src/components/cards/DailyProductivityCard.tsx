import React, { useState } from 'react';
import { Clock, BarChart2, Target, CheckCircle2, Zap } from 'lucide-react';
import { DailyProductivityData } from '../../types';

interface DailyProductivityCardProps {
  data: DailyProductivityData;
  theme: 'dark' | 'light';
}

export const DailyProductivityCard: React.FC<DailyProductivityCardProps> = ({ data, theme }) => {
  const isDark = theme === 'dark';
  const progressPercent = Math.round((data.currentHours / data.goalHours) * 100);
  const maxHoursInChart = Math.max(...data.chartDays.map(d => d.hours), 12);
  const [selectedDayIndex, setSelectedDayIndex] = useState<number | null>(3); // default Thursday (Qui)

  const selectedDay = selectedDayIndex !== null ? data.chartDays[selectedDayIndex] : null;

  return (
    <div
      className={`rounded-2xl p-5 transition-all duration-200 border ${
        isDark
          ? 'bg-[#111827] border-slate-800 shadow-lg shadow-black/40 text-white'
          : 'bg-white border-slate-200 shadow-sm text-slate-900'
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className={`p-1.5 rounded-lg ${
            isDark ? 'bg-emerald-500/15 text-emerald-400' : 'bg-emerald-50 text-emerald-600'
          }`}>
            <Clock className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-500">
              Produtividade Diária
            </h3>
            <span className={`text-[11px] font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Horas de Extrusão da Máquina
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-1 rounded-full">
          <Target className="w-3.5 h-3.5 text-emerald-500" />
          <span className="text-[11px] font-bold text-emerald-500 font-mono">
            {progressPercent}% atingido
          </span>
        </div>
      </div>

      {/* Goal Display */}
      <div className={`p-3 rounded-xl my-2 flex items-center justify-between border ${
        isDark ? 'bg-[#1e293b] border-slate-700/80' : 'bg-slate-50 border-slate-200'
      }`}>
        <div className="flex items-baseline gap-1.5">
          <span className={`text-xs font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            Total da Semana:
          </span>
          <span className="text-sm font-bold text-emerald-500 font-mono">
            {data.currentHours}h
          </span>
          <span className={`text-xs font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            /
          </span>
          <span className={`text-sm font-bold font-mono ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
            {data.goalHours}h
          </span>
        </div>
        <span className={`text-[10px] px-2 py-0.5 rounded-md font-bold tracking-wide uppercase ${
          isDark ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-500/30' : 'bg-emerald-100 text-emerald-800'
        }`}>
          {data.periodLabel}
        </span>
      </div>

      {/* Interactive Green Bar Chart */}
      <div className="mt-3 pt-1">
        <div className="flex items-end justify-between gap-2 h-24 px-1">
          {data.chartDays.map((item, idx) => {
            const barHeightPercent = Math.max(10, Math.round((item.hours / maxHoursInChart) * 100));
            const isSelected = selectedDayIndex === idx;
            
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setSelectedDayIndex(idx)}
                className="flex-1 flex flex-col items-center gap-1 group cursor-pointer focus:outline-none"
              >
                <div className="w-full flex items-end justify-center h-16 relative">
                  <span className={`text-[10px] font-mono font-bold mb-1 transition-all ${
                    isSelected
                      ? 'text-emerald-400 scale-110'
                      : isDark ? 'text-slate-500' : 'text-slate-400'
                  }`}>
                    {item.hours}h
                  </span>
                  
                  <div
                    style={{ height: `${barHeightPercent}%` }}
                    className={`w-full max-w-[28px] rounded-t-md transition-all duration-200 ${
                      isSelected
                        ? 'bg-emerald-400 shadow-md shadow-emerald-500/50 ring-2 ring-emerald-400/40'
                        : item.hours > 0
                        ? 'bg-emerald-600/80 hover:bg-emerald-500'
                        : isDark ? 'bg-slate-800' : 'bg-slate-200'
                    }`}
                  />
                </div>
                <span className={`text-[11px] font-bold transition-colors ${
                  isSelected
                    ? 'text-emerald-500 font-bold'
                    : isDark ? 'text-slate-400 group-hover:text-slate-200' : 'text-slate-600 group-hover:text-slate-900'
                }`}>
                  {item.day}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Day Details Panel */}
      {selectedDay && (
        <div className={`mt-3 p-2.5 rounded-xl text-xs flex items-center justify-between border animate-in fade-in duration-150 ${
          isDark ? 'bg-slate-900 border-slate-800' : 'bg-slate-100 border-slate-200'
        }`}>
          <div className="flex items-center gap-2">
            <Zap className="w-3.5 h-3.5 text-emerald-500" />
            <span className="text-[11px] font-medium">
              <strong>{selectedDay.day} ({selectedDay.date})</strong>: {selectedDay.hours}h de impressão
            </span>
          </div>
          <span className="text-[10px] text-emerald-500 font-bold font-mono">
            {Math.round((selectedDay.hours / 24) * 100)}% de ocupação diária
          </span>
        </div>
      )}
    </div>
  );
};
