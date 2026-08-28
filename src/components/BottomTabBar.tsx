import React from 'react';
import { Home, Package, Users, ShoppingCart, BarChart3, Calculator, Timer } from 'lucide-react';
import { TabKey } from '../types';

interface BottomTabBarProps {
  activeTab: TabKey;
  onSelectTab: (tab: TabKey) => void;
  theme?: 'dark' | 'light';
}

export const BottomTabBar: React.FC<BottomTabBarProps> = ({
  activeTab,
  onSelectTab,
  theme = 'dark',
}) => {
  const tabs = [
    { key: 'calculator' as TabKey, label: 'Calculadora', icon: Calculator },
    { key: 'pos' as TabKey, label: 'PDV Express', icon: ShoppingCart },
    { key: 'products' as TabKey, label: 'Produtos', icon: Package },
    { key: 'clients' as TabKey, label: 'Clientes', icon: Users },
    { key: 'sales' as TabKey, label: 'Pedidos', icon: BarChart3 },
  ];

  const isDark = theme === 'dark';

  return (
    <nav
      className={`w-full border-t select-none transition-colors duration-200 z-20 pb-safe ${
        isDark
          ? 'bg-[#0f172a]/95 border-slate-800 text-slate-400 backdrop-blur-md'
          : 'bg-white/95 border-slate-200 text-slate-600 backdrop-blur-md'
      }`}
    >
      {/* Tab items */}
      <div className="flex items-center justify-around px-2 py-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;

          return (
            <button
              key={tab.key}
              onClick={() => onSelectTab(tab.key)}
              className={`flex flex-col items-center justify-center flex-1 py-1 px-1 rounded-xl transition-all duration-150 group relative cursor-pointer ${
                isActive
                  ? 'text-emerald-500 scale-105'
                  : isDark
                  ? 'hover:text-slate-200 text-slate-400'
                  : 'hover:text-slate-900 text-slate-500'
              }`}
            >
              {/* Active Dot */}
              {isActive && (
                <span className="absolute -top-1 w-1 h-1 rounded-full bg-emerald-500 shadow-sm shadow-emerald-400" />
              )}

              <Icon
                className={`w-5 h-5 transition-transform duration-150 ${
                  isActive ? 'stroke-[2.5px] -translate-y-0.5' : 'stroke-[1.75px]'
                }`}
              />
              <span
                className={`text-[10px] tracking-tight mt-1 font-medium transition-colors ${
                  isActive ? 'font-bold text-emerald-500' : ''
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* iOS Home Indicator Swipe Bar */}
      <div className="w-full flex justify-center pb-2 pt-0.5">
        <div
          className={`h-1 w-32 rounded-full ${
            isDark ? 'bg-slate-700/80' : 'bg-slate-300/80'
          }`}
        />
      </div>
    </nav>
  );
};
