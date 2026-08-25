import React, { useState, useEffect } from 'react';
import { 
  Clock, 
  Layers, 
  DollarSign, 
  TrendingUp, 
  Sparkles, 
  Printer, 
  Calendar, 
  CheckCircle2, 
  Box, 
  Scale, 
  Zap, 
  ArrowRight,
  Calculator,
  Sliders,
  HelpCircle,
  Award,
  Crown,
  Search,
  RotateCcw
} from 'lucide-react';
import { StorageService } from '../../services/storageService';
import { DbService } from '../../services/dbService';
import { ProductItemData } from '../../types';
import { DemoUpgradeModal } from '../common/DemoUpgradeModal';

interface CapacitySimulatorViewProps {
  isDark: boolean;
}

export const CapacitySimulatorView: React.FC<CapacitySimulatorViewProps> = ({ isDark }) => {
  const isDemo = StorageService.isDemoMode();
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);

  // Registered Catalog Products
  const [registeredProducts, setRegisteredProducts] = useState<ProductItemData[]>([]);
  const [selectedCatalogId, setSelectedCatalogId] = useState('');

  useEffect(() => {
    DbService.getProducts().then(setRegisteredProducts).catch(console.error);
  }, []);

  // Machine & Workshop Routine Settings
  const [hoursPerDay, setHoursPerDay] = useState<number>(24); // 24 horas por dia
  const [daysPerMonth, setDaysPerMonth] = useState<number>(30); // 30 dias no mês
  const [printerCount, setPrinterCount] = useState<number>(1); // Quantidade de impressoras (Print Farm)
  const [efficiencyRate, setEfficiencyRate] = useState<number>(90); // 90% de aproveitamento real (troca de mesa/bobina)

  // Product Specs to simulate (Limpo por Padrão)
  const [productName, setProductName] = useState('');
  const [printTimeHours, setPrintTimeHours] = useState<number | string>('');
  const [printTimeMinutes, setPrintTimeMinutes] = useState<number | string>('');
  const [weightGrams, setWeightGrams] = useState<number | string>('');
  const [filamentPriceKg, setFilamentPriceKg] = useState<number | string>(90.00); // R$ 90/kg
  const [energyCostHour, setEnergyCostHour] = useState<number | string>(0.11); // R$ 0,11/hora (120W)
  const [packagingCost, setPackagingCost] = useState<number | string>(0); // Embalagem
  const [salePriceUnit, setSalePriceUnit] = useState<number | string>(''); // Preço de venda unitário

  const handleSelectProduct = (productId: string) => {
    setSelectedCatalogId(productId);
    if (!productId) return;
    const prod = registeredProducts.find(p => p.id === productId);
    if (prod) {
      setProductName(prod.name);
      const totalH = prod.timeHours || 0;
      const h = Math.floor(totalH);
      const m = Math.round((totalH - h) * 60);
      setPrintTimeHours(h > 0 || m === 0 ? h : '');
      setPrintTimeMinutes(m > 0 ? m : '');
      setWeightGrams(prod.weightGrams || '');
      setSalePriceUnit(prod.priceB2C || prod.priceB2B || '');
      setPackagingCost(prod.accessoryCost || 0);
    }
  };

  // Preset models for 1-click comparison
  const presetModels = [
    {
      name: 'Peça Longa (12 Horas)',
      time: 12.0,
      weight: 120,
      salePrice: 96.00,
      packaging: 2.00,
    },
    {
      name: 'Vaso Espiral (1h 30m)',
      time: 1.5,
      weight: 40,
      salePrice: 27.30,
      packaging: 1.50,
    },
    {
      name: 'Sagrada Família (4h 30m)',
      time: 4.5,
      weight: 88,
      salePrice: 70.00,
      packaging: 2.00,
    },
    {
      name: 'Chaveiro Rápido (30m)',
      time: 0.5,
      weight: 12,
      salePrice: 15.00,
      packaging: 0.80,
    },
    {
      name: 'Suporte Notebook (3h 12m)',
      time: 3.2,
      weight: 110,
      salePrice: 58.00,
      packaging: 2.50,
    }
  ];

  const handleSelectPreset = (p: typeof presetModels[0]) => {
    setProductName(p.name);
    const h = Math.floor(p.time);
    const m = Math.round((p.time - h) * 60);
    setPrintTimeHours(h > 0 || m === 0 ? h : '');
    setPrintTimeMinutes(m > 0 ? m : '');
    setWeightGrams(p.weight);
    setSalePriceUnit(p.salePrice);
    setPackagingCost(p.packaging);
  };

  const handleClearSimulator = () => {
    setProductName('');
    setPrintTimeHours('');
    setPrintTimeMinutes('');
    setWeightGrams('');
    setSalePriceUnit('');
    setPackagingCost(0);
    setSelectedCatalogId('');
  };

  const numHours = typeof printTimeHours === 'number' ? printTimeHours : parseFloat(String(printTimeHours).replace(',', '.')) || 0;
  const numMinutes = typeof printTimeMinutes === 'number' ? printTimeMinutes : parseFloat(String(printTimeMinutes).replace(',', '.')) || 0;
  const numPrintTime = numHours + (numMinutes / 60);
  const numWeight = typeof weightGrams === 'number' ? weightGrams : parseFloat(String(weightGrams).replace(',', '.')) || 0;
  const numFilamentKg = typeof filamentPriceKg === 'number' ? filamentPriceKg : parseFloat(filamentPriceKg) || 90;
  const numEnergyHour = typeof energyCostHour === 'number' ? energyCostHour : parseFloat(energyCostHour) || 0.11;
  const numPackaging = typeof packagingCost === 'number' ? packagingCost : parseFloat(packagingCost) || 0;
  const numSalePrice = typeof salePriceUnit === 'number' ? salePriceUnit : parseFloat(salePriceUnit) || 0;

  // --- MATHEMATICAL ENGINE ---
  // 1. Horas totais disponíveis no mês
  const totalAvailableHours = hoursPerDay * daysPerMonth * printerCount;
  const effectiveHours = totalAvailableHours * (efficiencyRate / 100);

  // 2. Peças por dia por máquina
  const piecesPerDayPerPrinter = numPrintTime > 0 ? Number((hoursPerDay / numPrintTime).toFixed(2)) : 0;
  // Peças totais por dia (todas as máquinas)
  const totalPiecesPerDay = piecesPerDayPerPrinter * printerCount;

  // 3. Peças totais produzidas no mês
  const monthlyPieces = numPrintTime > 0 ? Math.floor(effectiveHours / numPrintTime) : 0;

  // 4. Custos unitários
  const unitFilamentCost = (numWeight / 1000) * numFilamentKg;
  const unitEnergyCost = numPrintTime * numEnergyHour;
  const unitDirectCost = unitFilamentCost + unitEnergyCost + numPackaging;

  // 5. Totais Mensais
  const totalFilamentKg = Number(((monthlyPieces * numWeight) / 1000).toFixed(2));
  const totalSpoolsNeeded = Math.ceil((monthlyPieces * numWeight) / 1000);
  const totalCostMonth = Number((monthlyPieces * unitDirectCost).toFixed(2));
  const totalRevenueMonth = Number((monthlyPieces * numSalePrice).toFixed(2));
  const totalProfitMonth = Number((totalRevenueMonth - totalCostMonth).toFixed(2));

  const netMarginPercent = totalRevenueMonth > 0 ? Number(((totalProfitMonth / totalRevenueMonth) * 100).toFixed(1)) : 0;
  const profitPerHourOfPrint = totalAvailableHours > 0 ? Number((totalProfitMonth / totalAvailableHours).toFixed(2)) : 0;

  const formatBRL = (val: number) => `R$ ${val.toFixed(2).replace('.', ',')}`;

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6 select-none font-sans">
      {/* Header Banner */}
      <div className={`p-5 sm:p-6 rounded-2xl border flex flex-wrap items-center justify-between gap-4 ${
        isDark ? 'bg-[#111827] border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900 shadow-sm'
      }`}>
        <div>
          <div className="flex items-center gap-2.5">
            <span className="p-1.5 rounded-lg bg-amber-500/20 text-amber-400">
              <Clock className="w-5 h-5" />
            </span>
            <h1 className="text-lg sm:text-xl font-bold tracking-tight">
              Simulador de Capacidade Produtiva & Lucro Mensal
            </h1>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-mono font-bold">
              ESTIMATIVA 24 HORAS
            </span>
          </div>
          <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            Descubra quantas peças cabem no seu dia (24h) e calcule o gasto e o lucro mensal máximo de cada produto na sua impressora
          </p>
        </div>

        {/* Quick Presets Carousel */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
          <span className="text-[11px] font-bold text-slate-400 mr-1 whitespace-nowrap">Testar modelo:</span>
          {presetModels.map((p, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleSelectPreset(p)}
              className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap border ${
                productName === p.name
                  ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-sm'
                  : isDark
                  ? 'bg-slate-800 text-slate-300 hover:text-white border-slate-700'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border-slate-200'
              }`}
            >
              {p.name}
            </button>
          ))}
        </div>
      </div>

      {/* 4 Big KPI Projections Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Produção Mensal */}
        <div className={`p-5 rounded-2xl border ${isDark ? 'bg-[#111827] border-slate-800' : 'bg-white border-slate-200 shadow-sm'}`}>
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Capacidade Mensal
            </span>
            <span className="text-[10px] font-mono font-bold text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded">
              {piecesPerDayPerPrinter} peças/dia
            </span>
          </div>
          <p className="text-3xl font-extrabold font-mono text-cyan-400 mt-2">
            {monthlyPieces} <span className="text-sm text-slate-400 font-normal">peças / mês</span>
          </p>
          <span className="text-[11px] text-slate-400 mt-1 block font-mono">
            {totalFilamentKg} kg de filamento (~{totalSpoolsNeeded} rolos)
          </span>
        </div>

        {/* Custo Total de Produção */}
        <div className={`p-5 rounded-2xl border ${isDark ? 'bg-[#111827] border-slate-800' : 'bg-white border-slate-200 shadow-sm'}`}>
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Custo Total no Mês
            </span>
            <span className="text-[10px] font-mono font-bold text-rose-400 bg-rose-500/10 px-1.5 py-0.5 rounded">
              {formatBRL(unitDirectCost)} / un
            </span>
          </div>
          <p className="text-3xl font-extrabold font-mono text-rose-400 mt-2">
            {formatBRL(totalCostMonth)}
          </p>
          <span className="text-[11px] text-slate-400 mt-1 block">
            Filamento + Energia + Embalagem
          </span>
        </div>

        {/* Faturamento Bruto Estimado */}
        <div className={`p-5 rounded-2xl border ${isDark ? 'bg-[#111827] border-slate-800' : 'bg-white border-slate-200 shadow-sm'}`}>
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Faturamento Bruto
            </span>
            <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded">
              {formatBRL(numSalePrice)} / un
            </span>
          </div>
          <p className="text-3xl font-extrabold font-mono text-white mt-2">
            {formatBRL(totalRevenueMonth)}
          </p>
          <span className="text-[11px] text-slate-400 mt-1 block">
            {monthlyPieces} vendas projetadas
          </span>
        </div>

        {/* LUCRO LÍQUIDO REAL NO BOLSO */}
        <div className={`p-5 rounded-2xl border bg-gradient-to-br ${
          isDark 
            ? 'from-emerald-950/80 via-[#111827] to-[#111827] border-emerald-500/40' 
            : 'from-emerald-50 via-white to-white border-emerald-300 shadow-sm'
        }`}>
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-400">
              LUCRO LÍQUIDO REAL
            </span>
            <span className="text-[10px] font-mono font-bold text-emerald-300 bg-emerald-500/20 px-2 py-0.5 rounded-full border border-emerald-500/30">
              {netMarginPercent}% Margem
            </span>
          </div>
          <p className="text-3xl font-extrabold font-mono text-emerald-400 mt-2">
            +{formatBRL(totalProfitMonth)}
          </p>
          <span className="text-[11px] font-mono font-bold text-emerald-500 mt-1 block">
            +{formatBRL(profitPerHourOfPrint)} de lucro por hora de máquina
          </span>
        </div>
      </div>

      {/* Main Configuration Grid: Left Inputs vs Right Day Timeline & Farm Simulator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column: Parâmetros da Máquina e do Produto (5 Cols) */}
        <div className={`lg:col-span-5 p-5 sm:p-6 rounded-2xl border space-y-4 ${
          isDark ? 'bg-[#111827] border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900 shadow-sm'
        }`}>
          <h2 className="text-sm font-bold flex items-center gap-2 text-amber-400 border-b border-slate-800 pb-3">
            <Sliders className="w-4 h-4" />
            <span>1. Parâmetros de Produção & Peça</span>
          </h2>

          {/* Quick Picker from Registered Catalog */}
          {registeredProducts.length > 0 && (
            <div className="p-3 rounded-xl bg-[#1e293b]/70 border border-slate-700/80 space-y-1 text-xs">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1">
                <Search className="w-3 h-3" />
                <span>Puxar dos Meus Produtos Cadastrados</span>
              </label>
              <select
                value={selectedCatalogId}
                onChange={(e) => handleSelectProduct(e.target.value)}
                className={`w-full px-2.5 py-1.5 rounded-lg border text-xs ${isDark ? 'bg-[#0f172a] border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-900'}`}
              >
                <option value="">Selecione um produto cadastrado...</option>
                {registeredProducts.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.timeHours}h • {p.weightGrams}g • R$ {p.priceB2C?.toFixed(2) || '0.00'})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="space-y-3.5 text-xs">
            <div>
              <label className="block text-[11px] font-bold text-slate-400 mb-1">Nome da Peça / Modelo 3D</label>
              <input
                type="text"
                placeholder="Ex: Vaso Espiral ou Suporte Notebook"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                className={`w-full px-3 py-2 rounded-xl border font-semibold ${isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
              />
            </div>

            {/* Peso por Peça (Gramas - Aceita Decimais Ex: 12.5g) */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block text-[11px] font-bold text-slate-400">
                  ⚖️ Peso por Peça (Gramas)
                </label>
                <span className="text-[10px] text-cyan-400 font-mono">Aceita decimais (ex: 12.5g)</span>
              </div>
              <div className="relative">
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  value={weightGrams}
                  onChange={(e) => setWeightGrams(e.target.value)}
                  className={`w-full px-3 py-2 font-mono font-bold rounded-xl border text-sm ${isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
                />
                <span className="absolute right-3 top-2.5 text-xs text-slate-400 font-bold font-mono">g</span>
              </div>
            </div>

            {/* Tempo de Impressão por Peça (Horas + Minutos como no Fatiador) */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block text-[11px] font-bold text-slate-400">
                  ⏱️ Tempo por Peça (Fatiador)
                </label>
                <span className="text-[10px] text-amber-400 font-mono font-bold">
                  {numHours > 0 || numMinutes > 0 ? (
                    `${numHours}h ${numMinutes}min (${numPrintTime.toFixed(2).replace('.', ',')}h de máquina)`
                  ) : (
                    'Ex: 1h 30min'
                  )}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={printTimeHours}
                    onChange={(e) => setPrintTimeHours(e.target.value)}
                    className={`w-full px-3 py-2 font-mono font-bold rounded-xl border text-sm ${isDark ? 'bg-[#1e293b] border-slate-700 text-amber-400' : 'bg-slate-50 border-slate-200 text-amber-700'}`}
                  />
                  <span className="absolute right-3 top-2.5 text-xs text-slate-400 font-bold font-mono">horas</span>
                </div>

                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    max="59"
                    placeholder="0"
                    value={printTimeMinutes}
                    onChange={(e) => setPrintTimeMinutes(e.target.value)}
                    className={`w-full px-3 py-2 font-mono font-bold rounded-xl border text-sm ${isDark ? 'bg-[#1e293b] border-slate-700 text-amber-400' : 'bg-slate-50 border-slate-200 text-amber-700'}`}
                  />
                  <span className="absolute right-3 top-2.5 text-xs text-slate-400 font-bold font-mono">minutos</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1">
                  💰 Preço de Venda Unitário
                </label>
                <input
                  type="number"
                  step="1"
                  min="0"
                  placeholder="R$ 0,00"
                  value={salePriceUnit}
                  onChange={(e) => setSalePriceUnit(e.target.value === '' ? '' : parseFloat(e.target.value) || 0)}
                  className={`w-full px-3 py-2 font-mono font-bold rounded-xl border ${isDark ? 'bg-[#1e293b] border-slate-700 text-emerald-400' : 'bg-slate-50 border-slate-200 text-emerald-700'}`}
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1">
                  📦 Custo Embalagem / Envio
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  value={packagingCost}
                  onChange={(e) => setPackagingCost(e.target.value === '' ? 0 : parseFloat(e.target.value) || 0)}
                  className={`w-full px-3 py-2 font-mono rounded-xl border ${isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
                />
              </div>
            </div>

            {/* Print Farm Scale Slider */}
            <div className="p-3.5 rounded-xl bg-[#1e293b] border border-slate-700 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-[11px] font-bold text-slate-300 flex items-center gap-1.5">
                  <Printer className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Quantidade de Impressoras (Print Farm):</span>
                </span>
                <span className="text-base font-bold font-mono text-cyan-400">
                  {printerCount} máquina{printerCount > 1 ? 's' : ''}
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                step="1"
                value={printerCount}
                onChange={(e) => {
                  const val = parseInt(e.target.value);
                  if (isDemo && val > 1) {
                    setIsUpgradeModalOpen(true);
                    return;
                  }
                  setPrinterCount(val);
                }}
                className="w-full accent-cyan-400 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                <span>1 Impressora (Bambu A1 Mini)</span>
                <span>5 Impressoras</span>
                <span>10 Impressoras (Farm)</span>
              </div>
            </div>

            {/* Working Hours Routine */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1">Horas Operando por Dia</label>
                <select
                  value={hoursPerDay}
                  onChange={(e) => setHoursPerDay(parseInt(e.target.value))}
                  className={`w-full px-3 py-2 rounded-xl font-mono font-bold border ${isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
                >
                  <option value={24}>🌙 24 horas (Produção Contínua)</option>
                  <option value={18}>☀️ 18 horas (Com pausa)</option>
                  <option value={12}>🏢 12 horas (Horário Comercial)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1">Dias de Produção / Mês</label>
                <select
                  value={daysPerMonth}
                  onChange={(e) => setDaysPerMonth(parseInt(e.target.value))}
                  className={`w-full px-3 py-2 rounded-xl font-mono font-bold border ${isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
                >
                  <option value={30}>30 dias (Mês Completo)</option>
                  <option value={26}>26 dias (Seg a Sáb)</option>
                  <option value={22}>22 dias (Dias Úteis)</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Visual 24h Daily Timeline + Month Profit Breakdown (7 Cols) */}
        <div className={`lg:col-span-7 p-5 sm:p-6 rounded-2xl border space-y-5 ${
          isDark ? 'bg-[#111827] border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900 shadow-sm'
        }`}>
          <h2 className="text-sm font-bold flex items-center gap-2 text-emerald-400 border-b border-slate-800 pb-3">
            <Sparkles className="w-4 h-4" />
            <span>2. Como seu Dia de 24 Horas é Ocupado</span>
          </h2>

          {/* Visual 24h Bar Representation */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-slate-300">
              <span className="font-bold">Ciclos de Impressão no Dia (24 Horas):</span>
              <strong className="text-amber-400 font-mono">
                {piecesPerDayPerPrinter} peças por dia por impressora
              </strong>
            </div>

            {/* The 24-hour visual block bar */}
            <div className="w-full h-10 rounded-xl bg-slate-900 border border-slate-700 p-1 flex gap-1 overflow-hidden">
              {Array.from({ length: Math.min(24, Math.floor(24 / Math.max(0.5, numPrintTime || 1))) }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-full flex-1 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-500 text-slate-950 font-mono font-extrabold text-[10px] flex items-center justify-center shadow-xs"
                  title={`Peça ${idx + 1}: ${numPrintTime}h`}
                >
                  {numPrintTime}h
                </div>
              ))}
              {numPrintTime > 0 && 24 % numPrintTime !== 0 && (
                <div 
                  className="h-full rounded-lg bg-slate-800 text-slate-500 font-mono text-[9px] flex items-center justify-center px-2"
                  title="Tempo residual"
                >
                  {(24 % numPrintTime).toFixed(1)}h ociosa
                </div>
              )}
            </div>
            <p className="text-[11px] text-slate-400">
              Cada bloco representa 1 ciclo de impressão de <strong>{numPrintTime}h</strong>. Em 24 horas, você conclui <strong>{piecesPerDayPerPrinter} peças por dia</strong>.
            </p>
          </div>

          {/* Financial Breakdown Table for the Month */}
          <div className="p-4 rounded-xl bg-[#1e293b] border border-slate-700 space-y-2.5 text-xs">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300 block mb-1">
              Balanço Financeiro Mensal Projetado ({monthlyPieces} Peças):
            </span>

            <div className="flex justify-between text-slate-300">
              <span>Filamento ({totalFilamentKg} kg a R$ {numFilamentKg.toFixed(2)}/kg):</span>
              <strong className="font-mono text-rose-400">
                - {formatBRL((monthlyPieces * numWeight / 1000) * numFilamentKg)}
              </strong>
            </div>

            <div className="flex justify-between text-slate-300">
              <span>Energia Elétrica ({Math.round(monthlyPieces * numPrintTime)} horas totais):</span>
              <strong className="font-mono text-rose-400">
                - {formatBRL(monthlyPieces * numPrintTime * numEnergyHour)}
              </strong>
            </div>

            <div className="flex justify-between text-slate-300">
              <span>Embalagens ({monthlyPieces} envios):</span>
              <strong className="font-mono text-rose-400">
                - {formatBRL(monthlyPieces * numPackaging)}
              </strong>
            </div>

            <div className="pt-2 border-t border-slate-700 flex justify-between text-slate-200">
              <span>Receita Bruta com Vendas ({monthlyPieces}x {formatBRL(numSalePrice)}):</span>
              <strong className="font-mono text-cyan-400 text-sm">{formatBRL(totalRevenueMonth)}</strong>
            </div>

            <div className="pt-2 border-t border-emerald-500/40 flex justify-between items-baseline">
              <span className="text-sm font-bold text-emerald-400">LUCRO LÍQUIDO FINAL NO BOLSO:</span>
              <span className="text-xl font-extrabold font-mono text-emerald-400">+{formatBRL(totalProfitMonth)}</span>
            </div>
          </div>

          {/* Strategic Insight Box */}
          <div className="p-3.5 rounded-xl bg-gradient-to-r from-emerald-950/40 via-slate-900 to-slate-900 border border-emerald-500/30 text-xs space-y-1">
            <strong className="text-emerald-400 flex items-center gap-1.5">
              <Award className="w-4 h-4 text-amber-400" />
              <span>Insight Estratégico Maker:</span>
            </strong>
            <p className="text-slate-300 text-[11px] leading-relaxed">
              Produzindo <strong>{productName || 'sua peça'}</strong> por {daysPerMonth} dias ({printerCount} máquina{printerCount > 1 ? 's' : ''}), você fatura <strong>{formatBRL(totalRevenueMonth)}</strong>, gasta <strong>{formatBRL(totalCostMonth)}</strong> com insumos e embolsa <strong>{formatBRL(totalProfitMonth)} de lucro limpo</strong>!
            </p>
          </div>
        </div>
      </div>

      <DemoUpgradeModal
        isOpen={isUpgradeModalOpen}
        onClose={() => setIsUpgradeModalOpen(false)}
        title="Simulador Multi-Impressoras (Print Farm) PRO"
        reason="A simulação de fazendas com múltiplas impressoras 3D simultâneas é exclusiva para assinantes PRO."
      />
    </div>
  );
};
