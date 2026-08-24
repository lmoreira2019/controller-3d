import React from 'react';
import { Award, Laptop, Bot, Box, ChevronRight } from 'lucide-react';
import { TopProductItem } from '../../types';

interface TopProductsCardProps {
  products: TopProductItem[];
  theme: 'dark' | 'light';
  onSelectProduct?: (product: TopProductItem) => void;
}

export const TopProductsCard: React.FC<TopProductsCardProps> = ({ 
  products, 
  theme,
  onSelectProduct 
}) => {
  const isDark = theme === 'dark';

  const getProductIcon = (iconName: string) => {
    switch (iconName) {
      case 'cat':
        return (
          <span className="text-sm select-none" role="img" aria-label="Gato">
            🐱
          </span>
        );
      case 'laptop':
        return <Laptop className="w-4 h-4" />;
      case 'robot':
        return <Bot className="w-4 h-4" />;
      default:
        return <Box className="w-4 h-4" />;
    }
  };

  const getRankBadge = (index: number) => {
    switch (index) {
      case 0:
        return 'bg-amber-500 text-slate-950 font-extrabold shadow-sm';
      case 1:
        return 'bg-slate-300 text-slate-900 font-bold';
      case 2:
        return 'bg-amber-700 text-white font-bold';
      default:
        return 'bg-slate-700 text-slate-200';
    }
  };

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
            isDark ? 'bg-emerald-500/15 text-emerald-400' : 'bg-emerald-50 text-emerald-600'
          }`}>
            <Award className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-500">
              Top Produtos
            </h3>
            <span className={`text-[11px] font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Mais Vendidos do Mês
            </span>
          </div>
        </div>

        <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold font-mono ${
          isDark ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-700'
        }`}>
          Ranking
        </span>
      </div>

      {/* Products List */}
      <div className="space-y-2.5">
        {products.map((item, index) => (
          <div
            key={item.id}
            onClick={() => onSelectProduct?.(item)}
            className={`p-3 rounded-xl flex items-center justify-between transition-all cursor-pointer border ${
              isDark
                ? 'bg-[#1e293b] border-slate-700/80 hover:border-emerald-500/40 hover:bg-[#1e293b]/90'
                : 'bg-slate-50 border-slate-200 hover:border-emerald-500/40 hover:bg-slate-100'
            }`}
          >
            <div className="flex items-center gap-3">
              {/* Rank Badge */}
              <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-mono ${getRankBadge(index)}`}>
                {index + 1}
              </span>

              {/* Product Icon */}
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                isDark ? 'bg-slate-900 text-slate-200' : 'bg-white text-slate-700 border border-slate-200 shadow-2xs'
              }`}>
                {getProductIcon(item.iconName)}
              </div>

              {/* Info */}
              <div>
                <h4 className="text-xs font-bold text-slate-200 truncate max-w-[120px] sm:max-w-[160px]">
                  {item.name}
                </h4>
                <p className={`text-[10px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  {item.filamentType}
                </p>
              </div>
            </div>

            {/* Sales & Price */}
            <div className="flex items-center gap-2 text-right">
              <div>
                <span className="text-xs font-bold font-mono text-emerald-400 block">
                  {item.salesCount} vendas
                </span>
                <span className={`text-[10px] font-mono font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  {item.price}
                </span>
              </div>
              <ChevronRight className={`w-4 h-4 ${isDark ? 'text-slate-600' : 'text-slate-400'}`} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
