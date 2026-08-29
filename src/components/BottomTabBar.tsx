import { Home, Package, Users, ShoppingCart, BarChart3, Calculator, Store } from 'lucide-react';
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
    { key: 'home' as TabKey, label: 'Início', icon: Home },
    { key: 'calculator' as TabKey, label: 'Calculadora', icon: Calculator },
    { key: 'pos' as TabKey, label: 'PDV Express', icon: ShoppingCart },
    { key: 'sales' as TabKey, label: 'Pedidos', icon: BarChart3 },
    { key: 'profile' as TabKey, label: 'Minha Loja', icon: Store },
  ];

  const isDark = theme === 'dark';

  return (
    <nav
      className={`w-full border-t select-none transition-colors duration-200 z-30 pb-safe md:hidden sticky bottom-0 ${
        isDark
          ? 'bg-[#0f172a]/95 border-slate-800 text-slate-400 backdrop-blur-lg'
          : 'bg-white/95 border-slate-200 text-slate-600 backdrop-blur-lg'
      }`}
    >
      {/* Tab items */}
      <div className="flex items-center justify-around px-1 py-1.5 max-w-lg mx-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;

          return (
            <button
              key={tab.key}
              onClick={() => onSelectTab(tab.key)}
              className={`flex flex-col items-center justify-center flex-1 py-1 px-1 rounded-xl transition-all duration-150 group relative cursor-pointer ${
                isActive
                  ? 'text-amber-400 scale-105'
                  : isDark
                  ? 'hover:text-slate-200 text-slate-400'
                  : 'hover:text-slate-900 text-slate-500'
              }`}
            >
              {/* Active Indicator */}
              {isActive && (
                <span className="absolute -top-1 w-1.5 h-1.5 rounded-full bg-amber-400 shadow-sm shadow-amber-400" />
              )}

              <Icon
                className={`w-5 h-5 transition-transform duration-150 ${
                  isActive ? 'stroke-[2.5px] -translate-y-0.5' : 'stroke-[1.75px]'
                }`}
              />
              <span
                className={`text-[10px] tracking-tight mt-0.5 font-medium transition-colors ${
                  isActive ? 'font-black text-amber-400' : ''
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
