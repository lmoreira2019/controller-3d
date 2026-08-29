import React from 'react';
import { X, Box, Clock, DollarSign, Layers, Tag, ShoppingBag, Sparkles } from 'lucide-react';
import { TopProductItem } from '../types';

interface ProductDetailModalProps {
  product: TopProductItem | null;
  isOpen: boolean;
  onClose: () => void;
  theme?: 'dark' | 'light';
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  isOpen,
  onClose,
  theme = 'dark',
}) => {
  if (!isOpen || !product) return null;

  const isDark = theme === 'dark';

  // Details mock based on product
  const getProductSpecs = () => {
    switch (product.iconName) {
      case 'cat':
        return {
          printTime: '42 min',
          weightGrams: 28,
          materialCost: 'R$ 3,36',
          profitMargin: '82%',
          layerHeight: '0.16mm (Optimal)',
          infill: '15% Gyroid',
          colors: 'Bambu Verde + Preto Fosco (AMS Lite)'
        };
      case 'laptop':
        return {
          printTime: '3h 15m',
          weightGrams: 145,
          materialCost: 'R$ 17,40',
          profitMargin: '65%',
          layerHeight: '0.20mm (Strength)',
          infill: '30% Grid',
          colors: 'PETG Preto Reforçado'
        };
      case 'robot':
        return {
          printTime: '1h 50m',
          weightGrams: 62,
          materialCost: 'R$ 7,44',
          profitMargin: '78%',
          layerHeight: '0.12mm (High Detail)',
          infill: '20% Gyroid',
          colors: 'PLA Silk Dourado'
        };
      default:
        return {
          printTime: '1h 30m',
          weightGrams: 50,
          materialCost: 'R$ 6,00',
          profitMargin: '75%',
          layerHeight: '0.20mm',
          infill: '20%',
          colors: 'PLA Padrão'
        };
    }
  };

  const specs = getProductSpecs();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
      <div className={`border rounded-3xl max-w-md w-full p-5 sm:p-6 shadow-2xl relative max-h-[92vh] overflow-y-auto ${
        isDark ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-900'
      }`}>
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-700/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-500 flex items-center justify-center text-xl">
              {product.iconName === 'cat' ? '🐱' : product.iconName === 'laptop' ? '💻' : '🤖'}
            </div>
            <div>
              <h2 className="text-base font-bold">{product.name}</h2>
              <span className="text-xs text-emerald-500 font-semibold font-mono">
                {product.salesCount} unidades vendidas este mês
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className={`p-1.5 rounded-lg transition-colors ${
              isDark ? 'text-slate-400 hover:text-white hover:bg-slate-800' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Pricing & Profit Overview */}
        <div className={`my-4 p-3.5 rounded-xl border flex items-center justify-between ${
          isDark ? 'bg-slate-950/80 border-slate-800' : 'bg-slate-50 border-slate-200'
        }`}>
          <div>
            <span className="text-[11px] text-slate-400 block">Preço de Venda</span>
            <span className="text-lg font-bold text-emerald-500 font-mono">{product.price}</span>
          </div>
          <div className="text-right">
            <span className="text-[11px] text-slate-400 block">Margem de Lucro</span>
            <span className="text-sm font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded font-mono">
              {specs.profitMargin}
            </span>
          </div>
        </div>

        {/* 3D Print Specs */}
        <div className="space-y-2 text-xs">
          <h4 className="font-bold uppercase tracking-wider text-slate-400 text-[10px] mb-1">
            Ficha Técnica de Impressão 3D
          </h4>
          
          <div className="grid grid-cols-2 gap-2">
            <div className={`p-2.5 rounded-lg border ${isDark ? 'bg-slate-800/60 border-slate-700/60' : 'bg-slate-100 border-slate-200'}`}>
              <span className="text-[10px] text-slate-400 flex items-center gap-1">
                <Clock className="w-3 h-3 text-emerald-500" /> Tempo de Impressão
              </span>
              <p className="font-bold font-mono mt-0.5">{specs.printTime}</p>
            </div>

            <div className={`p-2.5 rounded-lg border ${isDark ? 'bg-slate-800/60 border-slate-700/60' : 'bg-slate-100 border-slate-200'}`}>
              <span className="text-[10px] text-slate-400 flex items-center gap-1">
                <Layers className="w-3 h-3 text-emerald-500" /> Peso / Consumo
              </span>
              <p className="font-bold font-mono mt-0.5">{specs.weightGrams}g ({specs.materialCost})</p>
            </div>

            <div className={`p-2.5 rounded-lg border ${isDark ? 'bg-slate-800/60 border-slate-700/60' : 'bg-slate-100 border-slate-200'}`}>
              <span className="text-[10px] text-slate-400">Altura de Camada</span>
              <p className="font-semibold mt-0.5">{specs.layerHeight}</p>
            </div>

            <div className={`p-2.5 rounded-lg border ${isDark ? 'bg-slate-800/60 border-slate-700/60' : 'bg-slate-100 border-slate-200'}`}>
              <span className="text-[10px] text-slate-400">Preenchimento (Infill)</span>
              <p className="font-semibold mt-0.5">{specs.infill}</p>
            </div>
          </div>

          <div className={`p-2.5 rounded-lg border mt-2 ${isDark ? 'bg-slate-800/60 border-slate-700/60' : 'bg-slate-100 border-slate-200'}`}>
            <span className="text-[10px] text-slate-400">Filamento & Cores</span>
            <p className="font-semibold mt-0.5 text-emerald-400">{specs.colors}</p>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-5 pt-3 border-t border-slate-700/50 flex justify-between items-center">
          <span className="text-[11px] text-slate-400">Estoque: <strong className="text-emerald-500">14 prontos</strong></span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-md"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
