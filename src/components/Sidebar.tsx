import React from 'react';
import { 
  Layers, 
  Home, 
  Package, 
  Users, 
  ShoppingCart, 
  BarChart3, 
  Activity, 
  Box, 
  Printer, 
  Sparkles,
  Calculator,
  Timer,
  ChevronRight,
  Disc,
  DollarSign
} from 'lucide-react';
import { TabKey, PrinterTelemetry } from '../types';

interface SidebarProps {
  activeTab: TabKey;
  onSelectTab: (tab: TabKey) => void;
  printer: PrinterTelemetry;
  onOpenPrinterModal: () => void;
  isDark: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  printer,
  onOpenPrinterModal,
  isDark,
}) => {
  const menuItems: Array<{ key: TabKey; label: string; icon: any; badge?: string; isHighlight?: boolean }> = [
    { key: 'calculator', label: 'Calculadora de Precificação', icon: Calculator, badge: 'NOVO', isHighlight: true },
    { key: 'home', label: 'Dashboard Geral', icon: Home },
    { key: 'products', label: 'Cadastro de Itens & STL', icon: Package, badge: 'Catálogo' },
    { key: 'clients', label: 'Cadastro de Clientes', icon: Users, badge: 'CRM' },
    { key: 'sales', label: 'Vendas & Fila 3D', icon: ShoppingCart, badge: 'Pedidos' },
    { key: 'downtime', label: 'Ociosidade & Manutenção', icon: Timer, badge: 'Máquinas' },
    { key: 'reports', label: 'Relatórios & Custos', icon: BarChart3, badge: 'Financeiro' },
  ];

  return (
    <aside className={`w-64 flex-shrink-0 flex flex-col justify-between border-r transition-colors duration-200 select-none ${
      isDark 
        ? 'bg-[#0f172a] border-slate-800 text-slate-200' 
        : 'bg-white border-slate-200 text-slate-800'
    }`}>
      {/* Top Part: Brand + Printer Status */}
      <div className="p-4 space-y-4">
        {/* Brand Logo */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 via-teal-500 to-cyan-500 flex items-center justify-center text-white shadow-lg shadow-emerald-900/30">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base font-bold tracking-tight text-emerald-500">
              Controller 3D
            </h1>
            <p className={`text-[10px] font-medium uppercase tracking-wider ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Gestão Maker Completa
            </p>
          </div>
        </div>

        {/* Printer Status Card */}
        <button
          type="button"
          onClick={onOpenPrinterModal}
          className={`w-full text-left p-3 rounded-xl border transition-all group cursor-pointer ${
            isDark 
              ? 'bg-slate-900/80 border-slate-800 hover:border-emerald-500/50 hover:bg-slate-800/60' 
              : 'bg-slate-50 border-slate-200 hover:border-emerald-500/50 hover:bg-emerald-50/40'
          }`}
        >
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center gap-2">
              {/* Pulsing Green LED */}
              <div className="relative flex items-center justify-center">
                <span className="animate-ping absolute inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </div>
              <span className={`text-xs font-bold ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
                {printer.name}
              </span>
            </div>
            <span className="text-[10px] font-bold text-emerald-500 bg-emerald-500/10 px-1.5 py-0.5 rounded font-mono">
              {printer.status}
            </span>
          </div>

          <div className="flex items-center justify-between text-[11px]">
            <span className={isDark ? 'text-slate-400' : 'text-slate-500'}>
              Bico: <strong className="font-mono text-emerald-500">{printer.nozzleTemp}°C</strong>
            </span>
            <span className={isDark ? 'text-slate-400' : 'text-slate-500'}>
              Mesa: <strong className="font-mono text-amber-500">{printer.bedTemp}°C</strong>
            </span>
          </div>
        </button>

        {/* Navigation Menu */}
        <nav className="space-y-1 pt-1">
          <p className={`text-[10px] font-bold uppercase tracking-wider px-3 mb-2 ${
            isDark ? 'text-slate-500' : 'text-slate-400'
          }`}>
            Módulos de Gestão
          </p>

          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.key;

            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onSelectTab(item.key)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer group ${
                  isActive
                    ? item.isHighlight
                      ? 'bg-gradient-to-r from-purple-600 to-cyan-500 text-white shadow-md shadow-cyan-900/30'
                      : isDark 
                        ? 'bg-emerald-600 text-white shadow-md shadow-emerald-900/30' 
                        : 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                    : isDark
                      ? 'text-slate-400 hover:text-white hover:bg-slate-800/80'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className={`w-4 h-4 transition-transform group-hover:scale-110 ${
                    isActive ? 'text-white' : item.isHighlight ? 'text-cyan-400' : isDark ? 'text-slate-400' : 'text-slate-500'
                  }`} />
                  <span className="truncate">{item.label}</span>
                </div>

                {item.badge && (
                  <span className={`text-[9px] px-1.5 py-0.2 rounded font-mono font-bold ${
                    isActive 
                      ? 'bg-black/30 text-white' 
                      : item.isHighlight
                      ? 'bg-cyan-500/20 text-cyan-400'
                      : isDark ? 'bg-slate-800 text-slate-400' : 'bg-slate-200 text-slate-600'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom AMS Lite Filament Spool Monitor */}
      <div className={`p-4 border-t ${isDark ? 'border-slate-800/80 bg-slate-950/40' : 'border-slate-200 bg-slate-50/60'}`}>
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            AMS Lite (Slots)
          </span>
          <button
            type="button"
            onClick={onOpenPrinterModal}
            className="text-[10px] text-emerald-500 font-bold hover:underline cursor-pointer"
          >
            Ver Telemetria
          </button>
        </div>

        <div className="grid grid-cols-4 gap-1.5">
          {printer.loadedFilaments.map((fil) => (
            <div
              key={fil.slot}
              title={`${fil.type} - ${fil.colorName} (${fil.remainingPercentage}%)`}
              className={`p-1.5 rounded-lg border text-center ${
                isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
              }`}
            >
              <div className="flex justify-center mb-1">
                <div
                  className="w-3.5 h-3.5 rounded-full border border-white/20 shadow-xs"
                  style={{ backgroundColor: fil.colorHex }}
                />
              </div>
              <span className="text-[9px] font-bold font-mono text-emerald-500 block">
                {fil.remainingPercentage}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
};
