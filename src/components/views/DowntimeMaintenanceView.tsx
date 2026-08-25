import React, { useState } from 'react';
import { 
  Timer, 
  Wrench, 
  AlertTriangle, 
  DollarSign, 
  CheckCircle2, 
  Plus, 
  Clock, 
  Activity, 
  Check, 
  RotateCcw,
  Sparkles,
  BarChart2,
  Printer
} from 'lucide-react';
import { DowntimeMaintenanceData, PrinterTelemetry } from '../../types';

interface DowntimeMaintenanceViewProps {
  data: DowntimeMaintenanceData;
  printer: PrinterTelemetry;
  isDark: boolean;
}

export const DowntimeMaintenanceView: React.FC<DowntimeMaintenanceViewProps> = ({
  data,
  printer,
  isDark,
}) => {
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  // Maintenance Tasks Checklist (Zero Horas Inicial)
  const [maintenanceList, setMaintenanceList] = useState([
    {
      id: 'm1',
      name: 'Troca e Calibração do Bico (Nozzle 0.4mm)',
      component: 'Hotend / Bico',
      intervalHours: 300,
      currentHours: 0,
      daysRemaining: 38,
      percentage: 0,
      status: 'ok',
      lastDone: 'Em dia',
    },
    {
      id: 'm2',
      name: 'Lubrificação das Guias Lineares e Fusos',
      component: 'Eixos X, Y e Z',
      intervalHours: 200,
      currentHours: 0,
      daysRemaining: 25,
      percentage: 0,
      status: 'ok',
      lastDone: 'Em dia',
    },
    {
      id: 'm3',
      name: 'Limpeza dos Roletes de Tração do Extrusor',
      component: 'Extrusor Direct Drive',
      intervalHours: 150,
      currentHours: 0,
      daysRemaining: 19,
      percentage: 0,
      status: 'ok',
      lastDone: 'Em dia',
    },
    {
      id: 'm4',
      name: 'Inspeção e Tensão das Correias Dentadas',
      component: 'Correias FDM',
      intervalHours: 500,
      currentHours: 0,
      daysRemaining: 62,
      percentage: 0,
      status: 'ok',
      lastDone: 'Em dia',
    }
  ]);

  // Downtime Logs (Limpo por Padrão)
  const [downtimeLogs, setDowntimeLogs] = useState<Array<{
    id: string;
    date: string;
    printer: string;
    duration: string;
    reason: string;
    cost: string;
  }>>([]);

  const handleLoadDemoDowntime = () => {
    setDowntimeLogs([
      { id: 'd1', date: 'Hoje, 09:15', printer: printer.name || 'Impressora Principal', duration: '45 min', reason: 'Troca de carretel de filamento & limpeza do bico', cost: 'R$ 9,00' },
      { id: 'd2', date: 'Ontem, 16:30', printer: printer.name || 'Impressora Principal', duration: '1h 20m', reason: 'Aguardando fatiamento de novo lote STL', cost: 'R$ 16,00' },
    ]);
    showToast('Exemplo de paradas carregado!');
  };

  const handleCompleteMaintenance = (id: string) => {
    setMaintenanceList(prev => prev.map(m => {
      if (m.id === id) {
        return {
          ...m,
          currentHours: 0,
          daysRemaining: Math.round(m.intervalHours / 8),
          percentage: 0,
          status: 'ok',
          lastDone: 'Hoje (Concluído)',
        };
      }
      return m;
    }));
    showToast('Manutenção registrada com sucesso! Contador reiniciado.');
  };

  const handleAddNewDowntimeLog = () => {
    const newLog = {
      id: `d-${Date.now()}`,
      date: 'Agora mesmo',
      printer: printer.name || 'Impressora Principal',
      duration: '30 min',
      reason: 'Pausa operacional / troca de filamento',
      cost: 'R$ 6,00'
    };
    setDowntimeLogs([newLog, ...downtimeLogs]);
    showToast('Registro de ociosidade adicionado!');
  };

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-5 select-none">
      {/* Toast alert */}
      {toastMsg && (
        <div className="fixed top-16 right-6 z-50 px-4 py-2.5 bg-emerald-600 text-white text-xs font-bold rounded-xl shadow-2xl flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
          <Check className="w-4 h-4" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-amber-500/20 text-amber-400">
              <Timer className="w-5 h-5" />
            </span>
            <h1 className="text-lg sm:text-xl font-bold tracking-tight">
              Ociosidade & Manutenção de Máquinas
            </h1>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 font-mono font-bold border border-amber-500/30">
              EFICIÊNCIA OPERACIONAL
            </span>
          </div>
          <p className={`text-xs mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            Monitore o custo de máquinas paradas e garanta a saúde da sua impressora {printer.name}
          </p>
        </div>

        <button
          type="button"
          onClick={handleAddNewDowntimeLog}
          className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold shadow-md shadow-amber-900/30 transition-all cursor-pointer flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Registrar Parada / Ociosidade</span>
        </button>
      </div>

      {/* KPI Cards: Ociosidade & Eficiência */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className={`p-4 rounded-2xl border ${isDark ? 'bg-[#161b22] border-slate-800' : 'bg-white border-slate-200'}`}>
          <span className="text-[11px] font-medium text-slate-400 block">⏱️ Tempo Total Ocioso (Mês)</span>
          <p className="text-xl font-bold font-mono text-amber-400 mt-1">
            {data.idleTimeFormatted}
          </p>
          <span className="text-[10px] text-slate-400 mt-1 block">Apenas 3.8% do tempo disponível</span>
        </div>

        <div className={`p-4 rounded-2xl border ${isDark ? 'bg-[#161b22] border-slate-800' : 'bg-white border-slate-200'}`}>
          <span className="text-[11px] font-medium text-slate-400 block">💸 Custo da Ociosidade</span>
          <p className="text-xl font-bold font-mono text-rose-400 mt-1">
            {data.idleCostFormatted}
          </p>
          <span className="text-[10px] text-slate-400 mt-1 block">R$ 12,00 / hora parada estimada</span>
        </div>

        <div className={`p-4 rounded-2xl border ${isDark ? 'bg-[#161b22] border-slate-800' : 'bg-white border-slate-200'}`}>
          <span className="text-[11px] font-medium text-slate-400 block">⚡ Taxa de Aproveitamento</span>
          <p className="text-xl font-bold font-mono text-emerald-400 mt-1">
            96.2%
          </p>
          <span className="text-[10px] text-emerald-500 font-semibold mt-1 block">Alta produtividade Maker</span>
        </div>

        <div className={`p-4 rounded-2xl border ${isDark ? 'bg-[#161b22] border-slate-800' : 'bg-white border-slate-200'}`}>
          <span className="text-[11px] font-medium text-slate-400 block">🔧 Próxima Manutenção</span>
          <p className="text-xl font-bold font-mono text-rose-400 mt-1">
            {data.nextMaintenanceDays} dias ({data.maintenancePart})
          </p>
          <span className="text-[10px] text-rose-400 font-semibold mt-1 block animate-pulse">Atenção ao desgaste do bico</span>
        </div>
      </div>

      {/* Grid: Maintenance Checklist & Downtime Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Checklist de Manutenção Preventiva */}
        <div className={`p-5 rounded-2xl border ${isDark ? 'bg-[#161b22] border-slate-800' : 'bg-white border-slate-200'} space-y-4`}>
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold flex items-center gap-2">
              <Wrench className="w-4 h-4 text-emerald-500" />
              <span>Plano de Manutenção Preventiva (3D Maker)</span>
            </h3>
            <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-emerald-500/15 text-emerald-400 font-mono">
              Bambu Lab A1 Mini
            </span>
          </div>

          <div className="space-y-3">
            {maintenanceList.map((item) => (
              <div
                key={item.id}
                className={`p-3.5 rounded-xl border transition-all ${
                  item.status === 'urgent'
                    ? isDark ? 'bg-rose-950/20 border-rose-500/40' : 'bg-rose-50 border-rose-200'
                    : isDark ? 'bg-slate-900/60 border-slate-800' : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <h4 className="text-xs font-bold text-slate-200">{item.name}</h4>
                    <span className="text-[10px] text-slate-400">
                      Componente: <strong>{item.component}</strong> • Última revisão: {item.lastDone}
                    </span>
                  </div>

                  <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                    item.status === 'urgent' ? 'bg-rose-500 text-white' : item.status === 'warning' ? 'bg-amber-500 text-slate-950' : 'bg-emerald-500/20 text-emerald-400'
                  }`}>
                    {item.daysRemaining} dias ({item.percentage}%)
                  </span>
                </div>

                {/* Progress bar */}
                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden mb-3">
                  <div
                    className={`h-full rounded-full transition-all ${
                      item.status === 'urgent' ? 'bg-rose-500' : item.status === 'warning' ? 'bg-amber-500' : 'bg-emerald-500'
                    }`}
                    style={{ width: `${item.percentage}%` }}
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => handleCompleteMaintenance(item.id)}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-emerald-400 hover:text-white transition-all cursor-pointer flex items-center gap-1.5"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Concluir Manutenção</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Registro de Ociosidade & Histórico de Paradas */}
        <div className={`p-5 rounded-2xl border ${isDark ? 'bg-[#161b22] border-slate-800' : 'bg-white border-slate-200'} space-y-4`}>
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-400" />
              <span>Histórico de Paradas e Ociosidade</span>
            </h3>
            <span className="text-xs text-amber-400 font-mono font-bold">
              Total: {data.idleCostFormatted}
            </span>
          </div>

          <div className="space-y-2.5">
            {downtimeLogs.length === 0 ? (
              <div className="py-8 px-4 text-center flex flex-col items-center justify-center">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-2 ${
                  isDark ? 'bg-slate-800/80 text-slate-500' : 'bg-slate-100 text-slate-400'
                }`}>
                  <Clock className="w-6 h-6" />
                </div>
                <h4 className="text-xs font-bold text-slate-300 mb-1">Nenhuma parada registrada</h4>
                <p className="text-[11px] text-slate-500 max-w-xs mb-3">
                  Registre pausas para troca de filamento ou limpeza de mesa para apurar o custo de máquina ociosa.
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleAddNewDowntimeLog}
                    className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition-colors cursor-pointer"
                  >
                    + Registrar Parada
                  </button>
                  <button
                    type="button"
                    onClick={handleLoadDemoDowntime}
                    className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-400 text-xs font-semibold border border-slate-700 transition-colors cursor-pointer"
                  >
                    ✨ Ver Exemplo
                  </button>
                </div>
              </div>
            ) : (
              downtimeLogs.map((log) => (
                <div
                  key={log.id}
                  className={`p-3 rounded-xl border flex items-center justify-between ${
                    isDark ? 'bg-slate-900/60 border-slate-800' : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono text-slate-400">{log.date}</span>
                      <span className="text-[10px] font-bold text-amber-400 bg-amber-500/15 px-1.5 py-0.2 rounded font-mono">
                        {log.duration}
                      </span>
                    </div>
                    <h4 className="text-xs font-semibold text-slate-200 mt-1">{log.reason}</h4>
                    <span className="text-[10px] text-slate-500">{log.printer}</span>
                  </div>

                  <div className="text-right">
                    <span className="text-xs font-bold text-rose-400 font-mono block">-{log.cost}</span>
                    <span className="text-[9px] text-slate-500">Custo fixo</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
