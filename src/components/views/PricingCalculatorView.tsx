import React, { useState } from 'react';
import { 
  Calculator, 
  Layers, 
  Zap, 
  AlertTriangle, 
  DollarSign, 
  TrendingUp, 
  CheckCircle2, 
  Box, 
  ShoppingCart, 
  RotateCcw, 
  FileSpreadsheet, 
  Sparkles,
  Info,
  Clock,
  Percent,
  Check,
  ArrowRight,
  ShieldCheck,
  FileText
} from 'lucide-react';
import { PricingCalculatorForm, PricingCalculationResult } from '../../types';

interface PricingCalculatorViewProps {
  isDark: boolean;
  onSaveAsItem?: (item: any) => void;
  onRegisterSale?: (sale: any) => void;
  onOpenQuoteWithItem?: (item: any) => void;
}

export const PricingCalculatorView: React.FC<PricingCalculatorViewProps> = ({
  isDark,
  onSaveAsItem,
  onRegisterSale,
  onOpenQuoteWithItem,
}) => {
  // Input Form State
  const [itemName, setItemName] = useState('Vaso Espiral');
  const [filamentType, setFilamentType] = useState('PLA Bambu Verde');
  const [filamentPriceKg, setFilamentPriceKg] = useState(90.00); // R$ 90,00 por kg (R$ 0,09/g)
  const [printWeightGrams, setPrintWeightGrams] = useState(40); // 40g
  const [printTimeHours, setPrintTimeHours] = useState(1.5); // 1.5 horas
  const [energyCostKwh, setEnergyCostKwh] = useState(0.95); // R$ 0,95 por kWh
  const [printerPowerWatts, setPrinterPowerWatts] = useState(120); // 120W Bambu Lab A1 Mini
  const [failureRatePercentage, setFailureRatePercentage] = useState(5); // 5%
  const [packagingCost, setPackagingCost] = useState(1.50); // Embalagem
  const [quantity, setQuantity] = useState(1);

  // Pricing Strategy (Simple, Clear & Direct)
  const [strategy, setStrategy] = useState<'b2b' | 'b2c' | 'premium' | 'custom'>('b2c');
  const [customMultiplier, setCustomMultiplier] = useState(5.0);

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // 1. CÁLCULO DE CUSTO REAL DIRETO (Sem confusão!)
  // Custo Filamento = (Peso em gramas / 1000) * Preço do Kg
  const filamentCost = (printWeightGrams / 1000) * filamentPriceKg;
  // Custo Energia = (Watts / 1000) * Horas * Preço do kWh
  const energyCost = (printerPowerWatts / 1000) * printTimeHours * energyCostKwh;
  // Custo Perda / Desgaste = (Filamento + Energia) * (taxa / 100)
  const failureCost = (filamentCost + energyCost) * (failureRatePercentage / 100);
  // Custo Unitário Total
  const unitCost = filamentCost + energyCost + failureCost + packagingCost;
  const totalCost = unitCost * quantity;

  // 2. MULTIPLICADOR DE PREÇO (Estratégia Clara)
  let activeMultiplier = 4.0;
  if (strategy === 'b2b') activeMultiplier = 3.0; // Atacado / Lojas
  if (strategy === 'b2c') activeMultiplier = 6.0; // Consumidor Final Padrão
  if (strategy === 'premium') activeMultiplier = 8.0; // Peça Complexa / Alta Definição
  if (strategy === 'custom') activeMultiplier = customMultiplier;

  // 3. PREÇOS E LUCRO
  const suggestedUnitPrice = Number((unitCost * activeMultiplier).toFixed(2));
  const suggestedTotalPrice = Number((suggestedUnitPrice * quantity).toFixed(2));
  const unitProfit = Number((suggestedUnitPrice - unitCost).toFixed(2));
  const totalProfit = Number((unitProfit * quantity).toFixed(2));
  const netMargin = suggestedUnitPrice > 0 ? Number(((unitProfit / suggestedUnitPrice) * 100).toFixed(1)) : 0;

  // Preço B2B e B2C fixos para comparação
  const priceB2B = Number((unitCost * 3.0).toFixed(2));
  const priceB2C = Number((unitCost * 6.0).toFixed(2));

  const formatBRL = (val: number) => `R$ ${val.toFixed(2).replace('.', ',')}`;

  const handleSaveItem = () => {
    onSaveAsItem?.({
      name: itemName,
      category: 'Geral',
      timeHours: printTimeHours,
      weightGrams: printWeightGrams,
      accessoryCost: packagingCost,
      cost: unitCost,
      priceB2B: priceB2B,
      priceB2C: priceB2C,
    });
    triggerToast(`"${itemName}" adicionado ao Catálogo de Produtos!`);
  };

  const handleRegisterSale = () => {
    onRegisterSale?.({
      id: `#VND-${Math.floor(1000 + Math.random() * 9000)}`,
      client: 'Cliente Balcão',
      item: `${quantity}x ${itemName}`,
      value: formatBRL(suggestedTotalPrice),
      profit: formatBRL(totalProfit),
      status: 'Imprimindo',
    });
    triggerToast(`Venda de ${formatBRL(suggestedTotalPrice)} enviada para a fila de impressão!`);
  };

  const handleOpenQuote = () => {
    onOpenQuoteWithItem?.({
      description: itemName,
      filamentType,
      quantity,
      unitPrice: suggestedUnitPrice,
    });
    triggerToast('Item enviado para o Emissor de Orçamentos!');
  };

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6 select-none font-sans">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-16 right-6 z-50 px-4 py-2.5 bg-amber-500 text-slate-950 text-xs font-bold rounded-xl shadow-2xl flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
          <Check className="w-4 h-4 stroke-[3]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className={`p-5 rounded-2xl border flex flex-wrap items-center justify-between gap-4 ${
        isDark ? 'bg-[#111827] border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900 shadow-sm'
      }`}>
        <div>
          <div className="flex items-center gap-2.5">
            <span className="p-1.5 rounded-lg bg-amber-500/20 text-amber-400">
              <Calculator className="w-5 h-5" />
            </span>
            <h1 className="text-lg sm:text-xl font-bold tracking-tight">
              Calculadora de Precificação Descomplicada
            </h1>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-mono font-bold">
              PREÇO TRANSPARENTE
            </span>
          </div>
          <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            Veja exatamente quanto você gasta por peça e escolha a margem ideal para o seu bolso sem fórmulas confusas
          </p>
        </div>

        {/* Quick Action to Quote */}
        <button
          type="button"
          onClick={handleOpenQuote}
          className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold shadow-md shadow-amber-950/40 transition-all cursor-pointer flex items-center gap-2"
        >
          <FileText className="w-4 h-4 stroke-[2.5]" />
          <span>Gerar Orçamento com este Preço</span>
        </button>
      </div>

      {/* Main 2-Column Grid: Left Inputs vs Right Clear Price Decision */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Side: Custos de Produção (5 Cols) */}
        <div className={`lg:col-span-5 p-5 rounded-2xl border space-y-4 ${
          isDark ? 'bg-[#111827] border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900 shadow-sm'
        }`}>
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h2 className="text-sm font-bold flex items-center gap-2">
              <Layers className="w-4 h-4 text-cyan-400" />
              <span>1. Custos de Produção da Peça</span>
            </h2>
            <span className="text-[10px] text-slate-400 font-mono">Bambu Lab A1 Mini</span>
          </div>

          {/* Inputs */}
          <div className="space-y-3 text-xs">
            <div>
              <label className="block text-[11px] font-bold text-slate-400 mb-1">Nome da Peça / Modelo</label>
              <input
                type="text"
                value={itemName}
                onChange={(e) => setItemName(e.target.value)}
                className={`w-full px-3 py-2 rounded-xl border ${isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1">Peso da Peça (Gramas)</label>
                <input
                  type="number"
                  min="1"
                  value={printWeightGrams}
                  onChange={(e) => setPrintWeightGrams(parseFloat(e.target.value) || 0)}
                  className={`w-full px-3 py-2 font-mono font-bold rounded-xl border ${isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1">Tempo de Impressão (Horas)</label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  value={printTimeHours}
                  onChange={(e) => setPrintTimeHours(parseFloat(e.target.value) || 0)}
                  className={`w-full px-3 py-2 font-mono font-bold rounded-xl border ${isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1">Preço do Rolo (R$/Kg)</label>
                <input
                  type="number"
                  step="5"
                  value={filamentPriceKg}
                  onChange={(e) => setFilamentPriceKg(parseFloat(e.target.value) || 0)}
                  className={`w-full px-3 py-2 font-mono rounded-xl border ${isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1">Embalagem / Caixa (R$)</label>
                <input
                  type="number"
                  step="0.5"
                  value={packagingCost}
                  onChange={(e) => setPackagingCost(parseFloat(e.target.value) || 0)}
                  className={`w-full px-3 py-2 font-mono rounded-xl border ${isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-400 mb-1">Quantidade de Peças</label>
              <input
                type="number"
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                className={`w-full px-3 py-2 font-mono font-bold rounded-xl border ${isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
              />
            </div>
          </div>

          {/* Breakdown Box of Real Direct Costs */}
          <div className="p-4 rounded-xl bg-[#1e293b] border border-slate-700 space-y-2 text-xs">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
              Detalhamento de Custo Unitário:
            </span>
            <div className="flex justify-between text-slate-300">
              <span>Filamento ({printWeightGrams}g):</span>
              <strong className="font-mono">{formatBRL(filamentCost)}</strong>
            </div>
            <div className="flex justify-between text-slate-300">
              <span>Energia Elétrica ({printTimeHours}h):</span>
              <strong className="font-mono">{formatBRL(energyCost)}</strong>
            </div>
            <div className="flex justify-between text-slate-300">
              <span>Desgaste & Risco de Falha (5%):</span>
              <strong className="font-mono">{formatBRL(failureCost)}</strong>
            </div>
            <div className="flex justify-between text-slate-300">
              <span>Embalagem / Saquinho:</span>
              <strong className="font-mono">{formatBRL(packagingCost)}</strong>
            </div>

            <div className="pt-2 border-t border-slate-700 flex justify-between items-baseline">
              <span className="text-sm font-bold text-white">CUSTO TOTAL DIRETO:</span>
              <span className="text-base font-bold font-mono text-rose-400">{formatBRL(unitCost)} / un</span>
            </div>
          </div>
        </div>

        {/* Right Side: Sugestão de Preço Clara & Lucro Limpo (7 Cols) */}
        <div className={`lg:col-span-7 p-5 rounded-2xl border space-y-5 ${
          isDark ? 'bg-[#111827] border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900 shadow-sm'
        }`}>
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h2 className="text-sm font-bold flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              <span>2. Escolha sua Estratégia de Preço</span>
            </h2>
            <span className="text-xs text-emerald-400 font-bold font-mono">Margem Real: {netMargin}%</span>
          </div>

          {/* 3 Simple Preset Pricing Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Strategy 1: B2B Atacado */}
            <div 
              onClick={() => setStrategy('b2b')}
              className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                strategy === 'b2b'
                  ? 'bg-cyan-950/60 border-cyan-400 ring-2 ring-cyan-400/30'
                  : 'bg-[#1e293b]/60 border-slate-700 hover:border-slate-600'
              }`}
            >
              <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400 block">
                Atacado / B2B (3x)
              </span>
              <strong className="text-lg font-mono text-white block mt-1">
                {formatBRL(unitCost * 3.0)}
              </strong>
              <span className="text-[10px] text-slate-400 block mt-1">
                Lucro: <strong className="text-emerald-400 font-mono">{formatBRL(unitCost * 2.0)}</strong> (66.7%)
              </span>
              <p className="text-[9px] text-slate-500 mt-1">Ideal para revendedores e lotes acima de 10 unidades.</p>
            </div>

            {/* Strategy 2: B2C Varejo Padrão (Recommended) */}
            <div 
              onClick={() => setStrategy('b2c')}
              className={`p-3.5 rounded-xl border cursor-pointer transition-all relative overflow-hidden ${
                strategy === 'b2c'
                  ? 'bg-amber-950/60 border-amber-400 ring-2 ring-amber-400/30'
                  : 'bg-[#1e293b]/60 border-slate-700 hover:border-slate-600'
              }`}
            >
              <span className="text-[9px] px-1.5 py-0.2 rounded bg-amber-500 text-slate-950 font-bold font-mono absolute top-2 right-2">
                MAIS USADO
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 block">
                Varejo / B2C (6x)
              </span>
              <strong className="text-lg font-mono text-white block mt-1">
                {formatBRL(unitCost * 6.0)}
              </strong>
              <span className="text-[10px] text-slate-400 block mt-1">
                Lucro: <strong className="text-emerald-400 font-mono">{formatBRL(unitCost * 5.0)}</strong> (83.3%)
              </span>
              <p className="text-[9px] text-slate-500 mt-1">Preço ideal para venda direta a cliente final.</p>
            </div>

            {/* Strategy 3: Premium / Alta Definição */}
            <div 
              onClick={() => setStrategy('premium')}
              className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                strategy === 'premium'
                  ? 'bg-purple-950/60 border-purple-400 ring-2 ring-purple-400/30'
                  : 'bg-[#1e293b]/60 border-slate-700 hover:border-slate-600'
              }`}
            >
              <span className="text-[10px] font-bold uppercase tracking-wider text-purple-400 block">
                Premium / Arte (8x)
              </span>
              <strong className="text-lg font-mono text-white block mt-1">
                {formatBRL(unitCost * 8.0)}
              </strong>
              <span className="text-[10px] text-slate-400 block mt-1">
                Lucro: <strong className="text-emerald-400 font-mono">{formatBRL(unitCost * 7.0)}</strong> (87.5%)
              </span>
              <p className="text-[9px] text-slate-500 mt-1">Para action figures, peças pintadas ou exclusivas.</p>
            </div>
          </div>

          {/* Big Result Box (Crystal Clear Summary) */}
          <div className="p-5 rounded-2xl bg-gradient-to-r from-emerald-950/70 via-[#1e293b] to-slate-900 border border-emerald-500/40 space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 block">
                  PREÇO FINAL SUGERIDO ({strategy.toUpperCase()})
                </span>
                <span className="text-3xl font-extrabold font-mono text-white mt-1 block">
                  {formatBRL(suggestedUnitPrice)} <span className="text-xs text-slate-400 font-normal">/ unidade</span>
                </span>
              </div>

              <div className="text-right">
                <span className="text-xs text-slate-400 block">LUCRO LÍQUIDO LIMPO:</span>
                <span className="text-2xl font-bold font-mono text-emerald-400 block">
                  +{formatBRL(totalProfit)}
                </span>
                <span className="text-[11px] text-slate-300 font-semibold font-mono">
                  Margem de {netMargin}% sobre o valor
                </span>
              </div>
            </div>

            {/* Explanatory Sentence in Plain Portuguese */}
            <div className="p-3 rounded-xl bg-black/40 border border-emerald-500/20 text-xs text-slate-200 flex items-center gap-2.5">
              <Sparkles className="w-4 h-4 text-amber-400 flex-shrink-0" />
              <span>
                💡 <strong>Explicação direta:</strong> Você gasta <strong className="text-rose-400">{formatBRL(unitCost)}</strong> para produzir a peça. Vendendo a <strong className="text-emerald-400">{formatBRL(suggestedUnitPrice)}</strong>, sobram <strong className="text-emerald-400">{formatBRL(unitProfit)} de lucro limpo</strong> no seu bolso por unidade!
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2">
            <button
              type="button"
              onClick={handleSaveItem}
              className="px-4 py-2.5 rounded-xl bg-[#1e293b] hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold transition-all cursor-pointer flex items-center gap-2"
            >
              <Box className="w-4 h-4 text-cyan-400" />
              <span>Salvar no Catálogo de Produtos</span>
            </button>

            <button
              type="button"
              onClick={handleRegisterSale}
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-950/40 transition-all cursor-pointer flex items-center gap-2"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Registrar Venda Direta</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
