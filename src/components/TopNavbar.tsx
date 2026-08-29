import React from 'react';
import { 
  Sun, 
  Moon, 
  Plus, 
  Bell,
  Crown,
  Sparkles
} from 'lucide-react';
import { UserProfile, TabKey, SystemNotification } from '../types';
import { StorageService } from '../services/storageService';
import { DemoUpgradeModal } from './common/DemoUpgradeModal';

interface TopNavbarProps {
  user: UserProfile;
  activeTab: TabKey;
  notifications?: SystemNotification[];
  isDark: boolean;
  onSelectTab: (tab: TabKey) => void;
  onToggleTheme: () => void;
  onOpenNotifications: () => void;
  onOpenNewOrderModal?: () => void;
}

export const TopNavbar: React.FC<TopNavbarProps> = ({
  user,
  activeTab,
  notifications = [],
  isDark,
  onSelectTab,
  onToggleTheme,
  onOpenNotifications,
  onOpenNewOrderModal,
}) => {
  const isDemo = StorageService.isDemoMode();
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = React.useState(false);
  const unreadCount = notifications.filter(n => !n.isRead).length;

  const authSession = StorageService.getAuthSession();
  const isAdmin = user.role === 'master_admin' || 
                  user.role === 'admin' || 
                  user.role === 'Criador & Administrador Master' ||
                  user.email?.toLowerCase() === 'lucas.ramos.moreira@gmail.com' ||
                  user.email?.toLowerCase() === 'lmoreira2019@gmail.com' ||
                  Boolean(authSession?.isAdmin);

  const navPills: Array<{ key: TabKey; label: string }> = [
    { key: 'home', label: '🏠 Início' },
    { key: 'calculator', label: '🧮 Calculadora' },
    { key: 'pos', label: '🛍️ PDV Express' },
    { key: 'products', label: '📦 Produtos' },
    { key: 'clients', label: '👥 Clientes' },
    { key: 'sales', label: '📑 Pedidos' },
    { key: 'quotes', label: '📄 Orçamentos' },
    { key: 'capacity', label: '⏱️ Projeção 24h' },
    { key: 'reports', label: '📊 Relatórios' },
    { key: 'profile', label: '⚙️ Minha Loja' },
    ...(isAdmin ? [{ key: 'admin' as TabKey, label: '👑 Admin Master' }] : []),
  ];

  return (
    <header className={`w-full px-4 sm:px-6 py-2.5 border-b transition-colors duration-200 select-none sticky top-0 z-40 no-print print:hidden ${
      isDark 
        ? 'bg-[#0f172a] border-slate-800 text-white' 
        : 'bg-white border-slate-200 text-slate-900 shadow-xs'
    }`}>
      <div className="max-w-[1600px] mx-auto flex items-center justify-between gap-3">
        {/* Left Side: Brand Logo + Novo Pedido + Nav Pills */}
        <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar py-0.5">
          {/* Logo / Brand Name */}
          <div 
            onClick={() => onSelectTab('home')}
            className="flex items-center gap-2 cursor-pointer group flex-shrink-0"
            title="Ir para o Dashboard"
          >
            <div 
              className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-950 font-extrabold text-sm shadow-sm group-hover:scale-105 transition-transform flex-shrink-0 bg-amber-500"
            >
              3D
            </div>
            <span className={`text-sm font-bold tracking-tight whitespace-nowrap hidden xl:inline ${
              isDark ? 'text-slate-200' : 'text-slate-800'
            }`}>
              Controle de Vendas · <span className="text-amber-500 font-extrabold">Controller 3D</span>
            </span>
          </div>

          {/* Divider */}
          <div className={`hidden md:block h-5 w-[1px] ${isDark ? 'bg-slate-800' : 'bg-slate-200'} mx-0.5 flex-shrink-0`} />

          {/* + Novo Pedido Button */}
          <button
            type="button"
            onClick={onOpenNewOrderModal || (() => onSelectTab('sales'))}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-xs flex-shrink-0 whitespace-nowrap ${
              isDark 
                ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700' 
                : 'bg-slate-900 hover:bg-slate-800 text-white border border-slate-900'
            }`}
          >
            <Plus className="w-3.5 h-3.5 text-amber-400 stroke-[3]" />
            <span>Novo pedido</span>
          </button>

          {/* Navigation Pills */}
          <nav className="flex items-center gap-1 flex-nowrap">
            {navPills.map((pill) => {
              const isActive = activeTab === pill.key;
              return (
                <button
                  key={pill.key}
                  type="button"
                  onClick={() => onSelectTab(pill.key)}
                  className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-bold transition-all cursor-pointer whitespace-nowrap flex-shrink-0 ${
                    isActive
                      ? 'bg-amber-500 text-slate-950 shadow-sm font-extrabold'
                      : isDark
                      ? 'bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 border border-slate-200'
                  }`}
                >
                  {pill.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Right Side: Notification Bell, Theme Toggle & User Avatar */}
        <div className="flex items-center gap-2 flex-shrink-0">
          {/* Botão Upgrade PRO se em modo Demonstração */}
          {isDemo && (
            <button
              type="button"
              onClick={() => setIsUpgradeModalOpen(true)}
              className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-extrabold text-[11px] flex items-center gap-1.5 shadow-md shadow-amber-500/20 cursor-pointer animate-pulse"
              title="Clique para desbloquear a versão PRO sem limites"
            >
              <Crown className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Desbloquear PRO</span>
            </button>
          )}

          {/* Sino de Notificações */}
          <button
            type="button"
            onClick={onOpenNotifications}
            title="Notificações do Sistema"
            className={`relative p-2 rounded-xl border transition-all cursor-pointer flex items-center justify-center ${
              isDark 
                ? 'bg-slate-900 hover:bg-slate-800 border-slate-800 text-amber-400' 
                : 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-amber-600'
            }`}
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 px-1.5 py-0.2 min-w-4 h-4 rounded-full bg-rose-600 text-white font-mono font-extrabold text-[9px] flex items-center justify-center shadow-sm">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Alternador de Tema (Sun / Moon) */}
          <button
            type="button"
            onClick={onToggleTheme}
            title={`Alternar tema (Atual: ${isDark ? 'Tema Escuro' : 'Tema Claro'})`}
            className={`p-2 rounded-xl border transition-all cursor-pointer flex items-center justify-center ${
              isDark 
                ? 'bg-slate-900 hover:bg-slate-800 border-slate-800 text-amber-400' 
                : 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-amber-600'
            }`}
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Avatar do Usuário */}
          <button
            type="button"
            onClick={() => onSelectTab('profile')}
            title={`Perfil: ${user.name} · ${user.storeName}`}
            className="relative group focus:outline-none cursor-pointer flex-shrink-0"
          >
            <div 
              className="w-8 h-8 rounded-full text-slate-950 font-bold text-xs flex items-center justify-center shadow-sm ring-2 ring-amber-500/40 group-hover:ring-amber-500 transition-all bg-amber-500"
            >
              {user.avatarInitial}
            </div>
            <span className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 ${
              isDark ? 'border-slate-900' : 'border-white'
            }`}></span>
          </button>
        </div>
      </div>

      <DemoUpgradeModal
        isOpen={isUpgradeModalOpen}
        onClose={() => setIsUpgradeModalOpen(false)}
        title="Desbloqueie o Controller 3D PRO"
        reason="Aproveite 100% dos recursos com cadastros ilimitados e sincronização na nuvem."
      />
    </header>
  );
};
