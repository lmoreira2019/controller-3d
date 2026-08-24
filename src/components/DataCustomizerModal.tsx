import React, { useState } from 'react';
import { X, User, Sliders, DollarSign, Clock, RefreshCw, Check } from 'lucide-react';
import { AppDashboardData } from '../types';

interface DataCustomizerModalProps {
  data: AppDashboardData;
  isOpen: boolean;
  onClose: () => void;
  onUpdateData: (newData: AppDashboardData) => void;
  onResetData: () => void;
}

export const DataCustomizerModal: React.FC<DataCustomizerModalProps> = ({
  data,
  isOpen,
  onClose,
  onUpdateData,
  onResetData,
}) => {
  if (!isOpen) return null;

  const [userName, setUserName] = useState(data.user.name);
  const [revenueMonthly, setRevenueMonthly] = useState(data.monthlySummary.revenueRaw);
  const [costMonthly, setCostMonthly] = useState(data.monthlySummary.costFormatted);
  const [estimatedProfitRevenue, setEstimatedProfitRevenue] = useState(data.estimatedProfit.revenueFormatted);
  const [profitPct, setProfitPct] = useState(data.estimatedProfit.profitPercentage);
  const [currentHours, setCurrentHours] = useState(data.dailyProductivity.currentHours);
  const [goalHours, setGoalHours] = useState(data.dailyProductivity.goalHours);
  const [idleTime, setIdleTime] = useState(data.downtimeMaintenance.idleTimeFormatted);
  const [idleCost, setIdleCost] = useState(data.downtimeMaintenance.idleCostFormatted);
  const [nextMaintenanceDays, setNextMaintenanceDays] = useState(data.downtimeMaintenance.nextMaintenanceDays);
  const [printerStatus, setPrinterStatus] = useState(data.printer.status);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: AppDashboardData = {
      ...data,
      user: {
        ...data.user,
        name: userName,
        avatarInitial: userName.charAt(0).toUpperCase() || 'U',
      },
      printer: {
        ...data.printer,
        status: printerStatus as any,
      },
      monthlySummary: {
        ...data.monthlySummary,
        revenueRaw: revenueMonthly,
        costFormatted: costMonthly,
      },
      estimatedProfit: {
        ...data.estimatedProfit,
        revenueFormatted: estimatedProfitRevenue,
        profitPercentage: Number(profitPct),
      },
      dailyProductivity: {
        ...data.dailyProductivity,
        currentHours: Number(currentHours),
        goalHours: Number(goalHours),
      },
      downtimeMaintenance: {
        ...data.downtimeMaintenance,
        idleTimeFormatted: idleTime,
        idleCostFormatted: idleCost,
        nextMaintenanceDays: Number(nextMaintenanceDays),
      },
    };
    onUpdateData(updated);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl max-w-lg w-full max-h-[90vh] flex flex-col text-white shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-emerald-400" />
            <h2 className="text-sm font-bold">Personalizar Dados Dinâmicos</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* User Name */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Nome do Usuário (Saudação Dinâmica)
            </label>
            <input
              type="text"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
              placeholder="ex: João, Lucas, Maria..."
            />
          </div>

          {/* Printer Status */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Status da Impressora Bambu Lab
            </label>
            <select
              value={printerStatus}
              onChange={(e) => setPrinterStatus(e.target.value as any)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
            >
              <option value="Online">Online</option>
              <option value="Imprimindo">Imprimindo</option>
              <option value="Ociosa">Ociosa</option>
              <option value="Offline">Offline</option>
            </select>
          </div>

          {/* Resumo Mensal */}
          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2">
            <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
              1. Resumo Mensal
            </h4>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Receita Mensal</label>
                <input
                  type="text"
                  value={revenueMonthly}
                  onChange={(e) => setRevenueMonthly(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-md px-2 py-1.5 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Custo Mensal</label>
                <input
                  type="text"
                  value={costMonthly}
                  onChange={(e) => setCostMonthly(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-md px-2 py-1.5 text-xs text-white"
                />
              </div>
            </div>
          </div>

          {/* Lucro Estimado */}
          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2">
            <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
              2. Lucro Estimado
            </h4>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Receita Projetada</label>
                <input
                  type="text"
                  value={estimatedProfitRevenue}
                  onChange={(e) => setEstimatedProfitRevenue(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-md px-2 py-1.5 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">% de Lucro</label>
                <input
                  type="number"
                  value={profitPct}
                  onChange={(e) => setProfitPct(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded-md px-2 py-1.5 text-xs text-white"
                />
              </div>
            </div>
          </div>

          {/* Produtividade */}
          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2">
            <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
              3. Produtividade Diária
            </h4>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Horas Atuais</label>
                <input
                  type="number"
                  value={currentHours}
                  onChange={(e) => setCurrentHours(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded-md px-2 py-1.5 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Meta de Horas</label>
                <input
                  type="number"
                  value={goalHours}
                  onChange={(e) => setGoalHours(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded-md px-2 py-1.5 text-xs text-white"
                />
              </div>
            </div>
          </div>

          {/* Ociosidade & Manutenção */}
          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2">
            <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider">
              4. Ociosidade & Manutenção
            </h4>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-[10px] text-slate-400 mb-1">Tempo Ocioso</label>
                <input
                  type="text"
                  value={idleTime}
                  onChange={(e) => setIdleTime(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-md px-2 py-1.5 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-[10px] text-slate-400 mb-1">Custo Ocioso</label>
                <input
                  type="text"
                  value={idleCost}
                  onChange={(e) => setIdleCost(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-md px-2 py-1.5 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-[10px] text-slate-400 mb-1">Dias Manutenção</label>
                <input
                  type="number"
                  value={nextMaintenanceDays}
                  onChange={(e) => setNextMaintenanceDays(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded-md px-2 py-1.5 text-xs text-white"
                />
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
            <button
              type="button"
              onClick={onResetData}
              className="flex items-center gap-1 text-xs text-slate-400 hover:text-white px-2 py-1 rounded transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Restaurar Padrão
            </button>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white shadow-md shadow-emerald-900/40 flex items-center gap-1.5"
              >
                <Check className="w-3.5 h-3.5" /> Salvar Alterações
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
