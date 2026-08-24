import React, { useState } from 'react';
import { AlertTriangle, Wrench, Timer, CheckCircle, RotateCcw } from 'lucide-react';
import { DowntimeMaintenanceData } from '../../types';

interface DowntimeMaintenanceCardProps {
  data: DowntimeMaintenanceData;
  theme: 'dark' | 'light';
}

export const DowntimeMaintenanceCard: React.FC<DowntimeMaintenanceCardProps> = ({ data, theme }) => {
  const isDark = theme === 'dark';
  const [maintenanceDone, setMaintenanceDone] = useState(false);

  const handleMaintenanceToggle = () => {
    setMaintenanceDone(!maintenanceDone);
  };

  const daysLeft = maintenanceDone ? 30 : data.nextMaintenanceDays;
  const percentage = maintenanceDone ? 10 : data.maintenancePercentage;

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
            isDark ? 'bg-amber-500/15 text-amber-400' : 'bg-amber-50 text-amber-600'
          }`}>
            <AlertTriangle className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-500">
              Ociosidade & Manutenção
            </h3>
            <span className={`text-[11px] font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Eficiência Operacional
            </span>
          </div>
        </div>

        {maintenanceDone ? (
          <span className="text-[10px] px-2.5 py-0.5 rounded-full font-bold bg-emerald-500/15 text-emerald-500 border border-emerald-500/30">
            Em dia
          </span>
        ) : (
          <span className="text-[10px] px-2.5 py-0.5 rounded-full font-bold bg-rose-500/15 text-rose-500 border border-rose-500/30 animate-pulse">
            Atenção
          </span>
        )}
      </div>

      {/* Row 1: Tempo Ocioso */}
      <div className={`p-3.5 rounded-xl mb-3 flex items-center justify-between border ${
        isDark ? 'bg-[#1e293b] border-slate-700/80' : 'bg-slate-50 border-slate-200'
      }`}>
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-amber-500/20 flex items-center justify-center text-amber-500 flex-shrink-0">
            <Timer className="w-4 h-4" />
          </div>
          <div>
            <p className={`text-[11px] font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Tempo Ocioso no Mês
            </p>
            <p className={`text-sm font-bold font-mono ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
              {data.idleTimeFormatted}
            </p>
          </div>
        </div>

        <div className="text-right">
          <p className={`text-[10px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Custo Ocioso</p>
          <p className="text-sm font-bold text-amber-500 font-mono">
            {data.idleCostFormatted}
          </p>
        </div>
      </div>

      {/* Row 2: Manutenção Próxima */}
      <div className={`p-3.5 rounded-xl border transition-all ${
        maintenanceDone
          ? isDark ? 'bg-emerald-950/20 border-emerald-500/30' : 'bg-emerald-50 border-emerald-200'
          : isDark ? 'bg-rose-950/20 border-rose-500/30' : 'bg-rose-50/70 border-rose-200'
      }`}>
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Wrench className={`w-4 h-4 ${maintenanceDone ? 'text-emerald-500' : 'text-rose-500'}`} />
            <span className={`text-[11px] font-bold ${
              maintenanceDone 
                ? isDark ? 'text-emerald-300' : 'text-emerald-900' 
                : isDark ? 'text-rose-300' : 'text-rose-900'
            }`}>
              {maintenanceDone ? 'Manutenção Concluída' : `Troca de ${data.maintenancePart} em ${daysLeft} dias`}
            </span>
          </div>
          <span className={`text-xs font-mono font-bold ${maintenanceDone ? 'text-emerald-500' : 'text-rose-500'}`}>
            {percentage}%
          </span>
        </div>

        {/* Maintenance Bar */}
        <div className={`w-full h-2 rounded-full overflow-hidden mb-3 ${
          maintenanceDone ? 'bg-emerald-950' : 'bg-rose-200/50 dark:bg-rose-950'
        }`}>
          <div 
            className={`h-full rounded-full transition-all duration-500 ${
              maintenanceDone 
                ? 'bg-emerald-500 shadow-sm shadow-emerald-500/50' 
                : 'bg-rose-500 shadow-sm shadow-rose-500/50'
            }`} 
            style={{ width: `${percentage}%` }}
          />
        </div>

        {/* Action Button */}
        <button
          type="button"
          onClick={handleMaintenanceToggle}
          className={`w-full py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs ${
            maintenanceDone
              ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              : 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-900/30'
          }`}
        >
          {maintenanceDone ? (
            <>
              <RotateCcw className="w-3.5 h-3.5" /> Reabrir Alerta
            </>
          ) : (
            <>
              <CheckCircle className="w-3.5 h-3.5" /> Concluir Manutenção
            </>
          )}
        </button>
      </div>
    </div>
  );
};
