import React from 'react';
import { Sun, Moon, Sparkles, Activity, Layers } from 'lucide-react';
import { DisplayMode, PrinterTelemetry, UserProfile } from '../types';

interface HeaderProps {
  user: UserProfile;
  printer: PrinterTelemetry;
  theme: 'dark' | 'light';
  displayMode: DisplayMode;
  onToggleTheme: () => void;
  onOpenPrinterModal?: () => void;
  onOpenCustomizer?: () => void;
  isCompact?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  user,
  printer,
  theme,
  displayMode,
  onToggleTheme,
  onOpenPrinterModal,
  onOpenCustomizer,
  isCompact = false,
}) => {
  const isDark = theme === 'dark';

  return (
    <header className={`px-4 pt-3 pb-3 border-b transition-colors duration-200 ${
      isDark 
        ? 'bg-[#0f172a]/95 border-slate-800/80 text-white' 
        : 'bg-white/95 border-slate-200 text-slate-900'
    }`}>
      {/* Top row: Title + Actions (Theme Switcher & Avatar) */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="inline-flex items-center justify-center p-1 rounded-md bg-emerald-500/10 text-emerald-500">
              <Layers className="w-4 h-4" />
            </span>
            <h1 className={`text-lg font-bold tracking-tight truncate ${
              isDark ? 'text-white' : 'text-slate-900'
            }`}>
              Controller 3D
            </h1>
            {isCompact && (
              <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono font-medium ${
                isDark ? 'bg-slate-800 text-emerald-400' : 'bg-slate-100 text-emerald-600'
              }`}>
                {isDark ? 'Dark' : 'Light'}
              </span>
            )}
          </div>
          
          {/* Welcome subtitle */}
          <p className={`text-xs mt-0.5 font-medium truncate ${
            isDark ? 'text-slate-400' : 'text-slate-500'
          }`}>
            Seja bem-vindo, <span className={`font-semibold ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>{user.name}</span>
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 flex-shrink-0">
          {/* Theme Toggle Button */}
          <button
            onClick={onToggleTheme}
            title={`Alternar tema (Atual: ${isDark ? 'Escuro' : 'Claro'})`}
            className={`p-1.5 rounded-full transition-all duration-200 flex items-center justify-center ${
              isDark 
                ? 'bg-slate-800 hover:bg-slate-700 text-amber-400 border border-slate-700' 
                : 'bg-slate-100 hover:bg-slate-200 text-amber-500 border border-slate-200'
            }`}
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* User Avatar */}
          <button 
            onClick={onOpenCustomizer}
            title="Editar dados do usuário"
            className="relative group focus:outline-none"
          >
            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shadow-sm transition-transform active:scale-95 ${
              isDark
                ? 'bg-gradient-to-tr from-emerald-600 to-teal-400 text-white ring-2 ring-emerald-500/30'
                : 'bg-gradient-to-tr from-emerald-500 to-teal-400 text-white ring-2 ring-emerald-500/20'
            }`}>
              {user.avatarInitial}
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-slate-900"></span>
          </button>
        </div>
      </div>

      {/* Printer Status Badge */}
      <div className="mt-2.5 flex items-center justify-between">
        <button
          onClick={onOpenPrinterModal}
          className={`flex items-center gap-2 px-2.5 py-1 rounded-lg text-xs font-medium transition-all group ${
            isDark
              ? 'bg-slate-800/80 hover:bg-slate-800 border border-slate-700/60 text-slate-200'
              : 'bg-slate-100/90 hover:bg-slate-100 border border-slate-200/80 text-slate-700'
          }`}
        >
          {/* Pulsing Green LED */}
          <div className="relative flex items-center justify-center">
            <span className="animate-ping absolute inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </div>

          <span className="font-semibold tracking-tight text-[11px] group-hover:text-emerald-500 transition-colors">
            {printer.name} {printer.status}
          </span>

          <span className={`text-[10px] px-1.5 py-0.2 rounded font-mono ${
            isDark ? 'bg-slate-900 text-slate-400' : 'bg-white text-slate-500'
          }`}>
            {printer.nozzleTemp}°C / {printer.bedTemp}°C
          </span>
        </button>

        {/* Live indicator tag */}
        <div className="flex items-center gap-1 text-[10px] text-emerald-500 font-medium">
          <Activity className="w-3 h-3 animate-pulse" />
          <span className="hidden sm:inline">Telemetry</span>
        </div>
      </div>
    </header>
  );
};
