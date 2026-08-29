import React, { useState, useEffect } from 'react';
import { 
  Calculator, 
  Layers, 
  Zap, 
  DollarSign, 
  TrendingUp, 
  CheckCircle2, 
  Box, 
  ShoppingCart, 
  Sparkles,
  Info,
  Clock,
  Check,
  ArrowRight,
  FileText,
  Store,
  Tag,
  Search,
  Package,
  HelpCircle,
  X,
  Send,
  Plus,
  Scale,
  Percent,
  Cpu,
  RotateCcw
} from 'lucide-react';
import { ProductItemData, FilamentSupplyItem, PackagingSupplyItem, UserProfile } from '../../types';
import { DbService } from '../../services/dbService';

interface PricingCalculatorViewProps {
  isDark: boolean;
  user?: UserProfile;
  onSaveAsProduct?: (product: ProductItemData) => void;
  onOpenPosWithItem?: (item: any) => void;
  onOpenQuoteWithItem?: (item: any) => void;
}

export const PricingCalculatorView: React.FC<PricingCalculatorViewProps> = ({
  isDark,
  user,
  onSaveAsProduct,
  onOpenPosWithItem,
  onOpenQuoteWithItem,
}) => {
  // Database / Storage Registered Data
  const [registeredProducts, setRegisteredProducts] = useState<ProductItemData[]>([]);
  const [registeredFilaments, setRegisteredFilaments] = useState<FilamentSupplyItem[]>([]);
  const [registeredPackagings, setRegisteredPackagings] = useState<PackagingSupplyItem[]>([]);

  useEffect(() => {
    DbService.getProducts().then(setRegisteredProducts).catch(console.error);
    DbService.getFilaments().then(setRegisteredFilaments).catch(console.error);
    DbService.getPackaging().then(setRegisteredPackagings).catch(console.error);
  }, []);

  // Preset / Catalog Pickers
  const [selectedProductId, setSelectedProductId] = useState('');
  const [selectedFilamentId, setSelectedFilamentId] = useState('');
  const [selectedPackagingId, setSelectedPackagingId] = useState('');

  // 1. FILAMENTO
  const [filamentPrice, setFilamentPrice] = useState<number | string>('');
  const [filamentUsed, setFilamentUsed] = useState<number | string>('');
  const [spoolWeightGrams, setSpoolWeightGrams] = useState<number>(1000);

  // 2. ENERGIA & IMPRESSORA
  const [printerWatts, setPrinterWatts] = useState<string>('120');
  const [customWatts, setCustomWatts] = useState<number | string>('');
  const [printHours, setPrintHours] = useState<number | string>('');
  const [printMinutes, setPrintMinutes] = useState<number | string>('');
  const [kwhPrice, setKwhPrice] = useState<number | string>(0.95);

  // 3. CUSTO FIXO & MÃO DE OBRA
  const [fixedCost, setFixedCost] = useState<number | string>('');
  const [laborCost, setLaborCost] = useState<number | string>('');

  // Product Name (for saving or quotes)
  const [productName, setProductName] = useState('');

  // Modals & Helpers
  const [isWattsGuideOpen, setIsWattsGuideOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Marketplace Simulation Toggle
  const [showMarketplace, setShowMarketplace] = useState(false);
  const [marketplacePlatform, setMarketplacePlatform] = useState<'shopee' | 'ml' | 'tiktok' | 'custom'>('shopee');

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  // Helper parse numbers
  const numFilamentPrice = typeof filamentPrice === 'number' ? filamentPrice : parseFloat(String(filamentPrice).replace(',', '.')) || 0;
  const numFilamentUsed = typeof filamentUsed === 'number' ? filamentUsed : parseFloat(String(filamentUsed).replace(',', '.')) || 0;
  const numSpoolWeight = spoolWeightGrams > 0 ? spoolWeightGrams : 1000;

  const activeWatts = printerWatts === 'custom' 
    ? (typeof customWatts === 'number' ? customWatts : parseFloat(String(customWatts).replace(',', '.')) || 0)
    : parseFloat(printerWatts) || 120;

  const numHours = typeof printHours === 'number' ? printHours : parseFloat(String(printHours).replace(',', '.')) || 0;
  const numMinutes = typeof printMinutes === 'number' ? printMinutes : parseFloat(String(printMinutes).replace(',', '.')) || 0;
  const totalHours = numHours + (numMinutes / 60);

  const numKwhPrice = typeof kwhPrice === 'number' ? kwhPrice : parseFloat(String(kwhPrice).replace(',', '.')) || 0.95;
  const numFixedCost = typeof fixedCost === 'number' ? fixedCost : parseFloat(String(fixedCost).replace(',', '.')) || 0;
  const numLaborCost = typeof laborCost === 'number' ? laborCost : parseFloat(String(laborCost).replace(',', '.')) || 0;

  // FORMULAS
  // 1. Custo por grama e Custo do filamento
  const costPerGram = numSpoolWeight > 0 ? (numFilamentPrice / numSpoolWeight) : 0;
  const totalFilamentCost = costPerGram * numFilamentUsed;

  // 2. Custo de energia (kWh = (Watts/1000) * Horas)
  const energyKwhConsumed = (activeWatts / 1000) * totalHours;
  const totalEnergyCost = energyKwhConsumed * numKwhPrice;

  // 3. Custo de Produção Base (Filamento + Energia + Fixo)
  const baseProductionCost = totalFilamentCost + totalEnergyCost + numFixedCost;

  // 4. Preço de Venda Final Sugerido
  const finalSalePrice = baseProductionCost + numLaborCost;

  // 5. Estatísticas
  const costPerHour = totalHours > 0 ? (finalSalePrice / totalHours) : 0;
  const profitMarginPercent = finalSalePrice > 0 ? ((numLaborCost / finalSalePrice) * 100) : 0;

  // Marketplace Rates
  let mpCommission = 14;
  let mpFixed = 4.00;
  if (marketplacePlatform === 'ml') {
    mpCommission = 17;
    mpFixed = 6.50;
  } else if (marketplacePlatform === 'tiktok') {
    mpCommission = 10;
    mpFixed = 0.00;
  }
  const mpSuggestedPrice = (baseProductionCost + numLaborCost + mpFixed) / (1 - (mpCommission / 100));
  const mpFeeAmount = (mpSuggestedPrice * (mpCommission / 100)) + mpFixed;
  const mpNetPayout = mpSuggestedPrice - mpFeeAmount;

  // Handle Quick Fill from Products
  const handleSelectProduct = (productId: string) => {
    setSelectedProductId(productId);
    if (!productId) return;
    const prod = registeredProducts.find(p => p.id === productId);
    if (prod) {
      setProductName(prod.name);
      setFilamentUsed(prod.weightGrams || '');
      const totalH = prod.timeHours || 0;
      const h = Math.floor(totalH);
      const m = Math.round((totalH - h) * 60);
      setPrintHours(h > 0 || m === 0 ? h : '');
      setPrintMinutes(m > 0 ? m : '');
      if (prod.accessoryCost) setFixedCost(prod.accessoryCost);
      if (prod.priceB2C) {
        // Estimate labor/profit from selling price
        const estimatedBase = ((prod.weightGrams || 0) * 0.09) + ((prod.timeHours || 0) * 0.12) + (prod.accessoryCost || 0);
        setLaborCost(Math.max(0, Number((prod.priceB2C - estimatedBase).toFixed(2))));
      }
      showToast(`Peça "${prod.name}" carregada!`);
    }
  };

  // Handle Quick Fill from Filaments
  const handleSelectFilament = (filId: string) => {
    setSelectedFilamentId(filId);
    if (!filId) return;
    const fil = registeredFilaments.find(f => f.id === filId);
    if (fil) {
      setFilamentPrice(fil.pricePaid);
      setSpoolWeightGrams(fil.weightTotalGrams || 1000);
      showToast(`Filamento "${fil.brand} - ${fil.colorName}" carregado!`);
    }
  };

  // Handle Quick Fill from Packaging
  const handleSelectPackaging = (pkgId: string) => {
    setSelectedPackagingId(pkgId);
    if (!pkgId) return;
    const pkg = registeredPackagings.find(p => p.id === pkgId);
    if (pkg) {
      setFixedCost(pkg.unitCost || 0);
      showToast(`Embalagem "${pkg.name}" aplicada ao custo fixo!`);
    }
  };

  const handleClearAll = () => {
    setProductName('');
    setFilamentPrice('');
    setFilamentUsed('');
    setPrintHours('');
    setPrintMinutes('');
    setFixedCost('');
    setLaborCost('');
    setSelectedProductId('');
    setSelectedFilamentId('');
    setSelectedPackagingId('');
    showToast('Calculadora reiniciada.');
  };

  const formatBRL = (val: number) => `R$ ${val.toFixed(2).replace('.', ',')}`;

  // Save as Product
  const handleSaveProduct = async () => {
    const name = productName.trim() || `Peça 3D (${numFilamentUsed}g - ${totalHours.toFixed(1)}h)`;
    const newProd: ProductItemData = {
      id: `p-${Date.now()}`,
      name,
      category: 'Geral',
      timeHours: Number(totalHours.toFixed(2)),
      weightGrams: numFilamentUsed,
      accessoryCost: numFixedCost,
      cost: Number(baseProductionCost.toFixed(2)),
      priceB2B: Number((baseProductionCost * 1.8).toFixed(2)),
      priceB2C: Number(finalSalePrice.toFixed(2)),
      stock: 1,
      filamentType: 'PLA',
    };

    try {
      await DbService.saveProduct(newProd);
      if (onSaveAsProduct) onSaveAsProduct(newProd);
      showToast(`"${name}" cadastrado com sucesso no catálogo!`);
    } catch (e) {
      showToast('Erro ao salvar produto.');
    }
  };

  return (
    <div className="p-3 sm:p-6 max-w-5xl mx-auto space-y-6 select-none font-sans">
      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed top-16 right-6 z-50 px-4 py-2.5 bg-amber-500 text-slate-950 text-xs font-bold rounded-xl shadow-2xl flex items-center gap-2 animate-in fade-in slide-in-from-top-2 no-print">
          <Check className="w-4 h-4 stroke-[3]" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* HEADER DA CALCULADORA (Estilo Inventto 3D) */}
      <header className="relative text-center py-6 sm:py-8 overflow-hidden rounded-3xl bg-gradient-to-b from-amber-500/15 via-amber-500/5 to-transparent border border-amber-500/20">
        <div className="flex items-center justify-center gap-2 mb-2">
          <span className="px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-amber-500 text-slate-950 shadow-sm">
            ✨ Controller 3D Precificação
          </span>
          <span className="text-xs text-amber-400 font-mono font-bold hidden sm:inline">
            • Precificação Exata & Lucrativa
          </span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
          Calculadora de Custos de Impressão 3D
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 max-w-xl mx-auto mt-1.5 px-4">
          Descubra o custo exato de material, energia elétrica, desgaste e sua margem de lucro por peça.
        </p>

        {/* Barra de Ações Rápidas (Puxar Cadastros Existentes) */}
        <div className="mt-4 max-w-3xl mx-auto flex flex-wrap items-center justify-center gap-2 px-4">
          {registeredProducts.length > 0 && (
            <select
              value={selectedProductId}
              onChange={(e) => handleSelectProduct(e.target.value)}
              className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-slate-900/90 border border-amber-500/40 text-amber-300 focus:outline-none cursor-pointer"
            >
              <option value="">⚡ Puxar Produto Cadastrado...</option>
              {registeredProducts.map(p => (
                <option key={p.id} value={p.id}>{p.name} ({p.weightGrams}g - {p.timeHours}h)</option>
              ))}
            </select>
          )}

          {registeredFilaments.length > 0 && (
            <select
              value={selectedFilamentId}
              onChange={(e) => handleSelectFilament(e.target.value)}
              className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-slate-900/90 border border-cyan-500/40 text-cyan-300 focus:outline-none cursor-pointer"
            >
              <option value="">🧵 Puxar Filamento do Estoque...</option>
              {registeredFilaments.map(f => (
                <option key={f.id} value={f.id}>{f.brand} - {f.colorName} ({formatBRL(f.pricePaid)}/kg)</option>
              ))}
            </select>
          )}

          <button
            type="button"
            onClick={handleClearAll}
            className="px-3 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-all cursor-pointer flex items-center gap-1 border border-slate-700"
            title="Limpar todos os campos"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Limpar</span>
          </button>
        </div>
      </header>

      {/* GRID PRINCIPAL: 3 CARDS DE ENTRADA + PAINEL DE RESULTADO */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        
        {/* =========================================================================
            CARD 1: 🧵 FILAMENTO (CUSTO DE MATERIAL)
           ========================================================================= */}
        <div className={`p-5 rounded-3xl border transition-all ${
          isDark ? 'bg-[#111827] border-slate-800' : 'bg-white border-slate-200 shadow-sm'
        }`}>
          <div className="flex items-center justify-between pb-2 mb-3 border-b border-slate-800">
            <h2 className="text-sm font-black uppercase tracking-wider text-amber-400 flex items-center gap-2">
              <span>🧵 Filamento</span>
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
              Custo de Material
            </span>
          </div>

          <p className="text-xs text-slate-400 mb-4">
            Informe o valor pago no rolo e a quantidade de filamento consumida nesta peça.
          </p>

          <div className="space-y-4">
            {/* Preço do Rolo */}
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                Preço pago pelo rolo (R$)
                <span className="block text-[10px] font-normal text-slate-500">Valor total pago no carretel</span>
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-2.5 text-xs font-mono font-bold text-slate-400">R$</span>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0,00"
                  value={filamentPrice}
                  onChange={(e) => setFilamentPrice(e.target.value)}
                  className={`w-full pl-10 pr-3 py-2.5 text-sm font-mono font-bold rounded-xl border focus:outline-none focus:border-amber-500 transition-colors ${
                    isDark ? 'bg-slate-900 border-slate-700 text-white placeholder-slate-600' : 'bg-slate-50 border-slate-200 text-slate-900'
                  }`}
                />
              </div>
            </div>

            {/* Peso Gasto e Peso do Carretel */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-xs font-bold text-slate-300">
                    Filamento usado (g)
                  </label>
                  <span className="text-[10px] text-cyan-400 font-mono font-semibold">Ex: 12.5g</span>
                </div>
                <div className="relative">
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    placeholder="0"
                    value={filamentUsed}
                    onChange={(e) => setFilamentUsed(e.target.value)}
                    className={`w-full px-3 py-2.5 text-sm font-mono font-bold rounded-xl border focus:outline-none focus:border-amber-500 transition-colors ${
                      isDark ? 'bg-slate-900 border-slate-700 text-white placeholder-slate-600' : 'bg-slate-50 border-slate-200 text-slate-900'
                    }`}
                  />
                  <span className="absolute right-3 top-2.5 text-xs font-mono font-bold text-slate-500">g</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Tamanho do Rolo
                  <span className="block text-[10px] font-normal text-slate-500">Padrão 1 kg</span>
                </label>
                <select
                  value={spoolWeightGrams}
                  onChange={(e) => setSpoolWeightGrams(parseInt(e.target.value) || 1000)}
                  className={`w-full px-3 py-2.5 text-xs font-mono font-bold rounded-xl border focus:outline-none focus:border-amber-500 ${
                    isDark ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                  }`}
                >
                  <option value={1000}>1.000 g (1 kg)</option>
                  <option value={750}>750 g</option>
                  <option value={500}>500 g (Meio kg)</option>
                  <option value={250}>250 g (Amostra)</option>
                </select>
              </div>
            </div>

            {/* Mini Nota Explicativa */}
            <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-between text-xs">
              <span className="text-slate-400">Custo calculado por grama:</span>
              <strong className="font-mono text-amber-400 font-bold">{formatBRL(costPerGram)} /g</strong>
            </div>
          </div>
        </div>

        {/* =========================================================================
            CARD 2: ⚡ IMPRESSORA & ENERGIA (COM GUIA DE WATTS)
           ========================================================================= */}
        <div className={`p-5 rounded-3xl border transition-all ${
          isDark ? 'bg-[#111827] border-slate-800' : 'bg-white border-slate-200 shadow-sm'
        }`}>
          <div className="flex items-center justify-between pb-2 mb-3 border-b border-slate-800">
            <h2 className="text-sm font-black uppercase tracking-wider text-amber-400 flex items-center gap-2">
              <span>⚡ Impressora e Energia</span>
            </h2>
            <button
              type="button"
              onClick={() => setIsWattsGuideOpen(true)}
              className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/40 flex items-center gap-1 cursor-pointer transition-all shadow-xs"
              title="Clique para ver o guia de consumo das impressoras 3D"
            >
              <HelpCircle className="w-3 h-3" />
              <span>Como saber os Watts?</span>
            </button>
          </div>

          <p className="text-xs text-slate-400 mb-4">
            Selecione o consumo da sua impressora e o tempo total de impressão da peça.
          </p>

          <div className="space-y-4">
            {/* Consumo da Impressora (Watts) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Consumo da Impressora
                  <span className="block text-[10px] font-normal text-slate-500">Potência média em Watts</span>
                </label>
                <select
                  value={printerWatts}
                  onChange={(e) => setPrinterWatts(e.target.value)}
                  className={`w-full px-3 py-2.5 text-xs font-mono font-bold rounded-xl border focus:outline-none focus:border-amber-500 ${
                    isDark ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                  }`}
                >
                  <option value="80">80 W • Bambu A1 Mini / A1</option>
                  <option value="120">120 W • Ender 3 / Kobra (Padrão)</option>
                  <option value="130">130 W • Bambu P1S / X1C / P1P</option>
                  <option value="150">150 W • Creality K1 / Sovol</option>
                  <option value="200">200 W • K1 Max / Neptune Plus</option>
                  <option value="50">50 W • Impressora de Resina</option>
                  <option value="350">350 W • Pico Máximo Aquecimento</option>
                  <option value="custom">⚙️ Outro (Digitar Watts)</option>
                </select>
              </div>

              {printerWatts === 'custom' ? (
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Potência Personalizada
                    <span className="block text-[10px] font-normal text-slate-500">Informe os Watts reais</span>
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min="1"
                      placeholder="Ex: 140"
                      value={customWatts}
                      onChange={(e) => setCustomWatts(e.target.value)}
                      className={`w-full px-3 py-2.5 text-sm font-mono font-bold rounded-xl border focus:outline-none focus:border-amber-500 ${
                        isDark ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                      }`}
                    />
                    <span className="absolute right-3 top-2.5 text-xs font-mono font-bold text-slate-500">W</span>
                  </div>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Valor do kWh (R$)
                    <span className="block text-[10px] font-normal text-slate-500">Tarifa da sua cidade</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-xs font-mono font-bold text-slate-400">R$</span>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="0,95"
                      value={kwhPrice}
                      onChange={(e) => setKwhPrice(e.target.value)}
                      className={`w-full pl-9 pr-3 py-2.5 text-sm font-mono font-bold rounded-xl border focus:outline-none focus:border-amber-500 ${
                        isDark ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                      }`}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Tempo de Impressão (Horas + Minutos como no Fatiador) */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block text-xs font-bold text-slate-300">
                  ⏱️ Tempo de Impressão (Fatiador)
                </label>
                <span className="text-[10px] text-amber-400 font-mono font-bold">
                  {numHours > 0 || numMinutes > 0 ? (
                    `${numHours}h ${numMinutes}min (${totalHours.toFixed(2).replace('.', ',')}h total)`
                  ) : (
                    'Ex: 1h 45min'
                  )}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={printHours}
                    onChange={(e) => setPrintHours(e.target.value)}
                    className={`w-full px-3 py-2.5 text-sm font-mono font-bold rounded-xl border focus:outline-none focus:border-amber-500 ${
                      isDark ? 'bg-slate-900 border-slate-700 text-amber-400' : 'bg-slate-50 border-slate-200 text-amber-800'
                    }`}
                  />
                  <span className="absolute right-3 top-2.5 text-xs font-mono font-bold text-slate-500">horas</span>
                </div>

                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    max="59"
                    placeholder="0"
                    value={printMinutes}
                    onChange={(e) => setPrintMinutes(e.target.value)}
                    className={`w-full px-3 py-2.5 text-sm font-mono font-bold rounded-xl border focus:outline-none focus:border-amber-500 ${
                      isDark ? 'bg-slate-900 border-slate-700 text-amber-400' : 'bg-slate-50 border-slate-200 text-amber-800'
                    }`}
                  />
                  <span className="absolute right-3 top-2.5 text-xs font-mono font-bold text-slate-500">minutos</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* =========================================================================
            CARD 3: 💰 CUSTO FIXO & MÃO DE OBRA / MARGEM
           ========================================================================= */}
        <div className={`p-5 rounded-3xl border transition-all ${
          isDark ? 'bg-[#111827] border-slate-800' : 'bg-white border-slate-200 shadow-sm'
        }`}>
          <div className="flex items-center justify-between pb-2 mb-3 border-b border-slate-800">
            <h2 className="text-sm font-black uppercase tracking-wider text-amber-400 flex items-center gap-2">
              <span>💰 Custo Fixo e Mão de Obra</span>
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              Precificação
            </span>
          </div>

          <p className="text-xs text-slate-400 mb-4">
            Inclua os custos adicionais e o valor do seu trabalho para fechar o preço final.
          </p>

          <div className="space-y-4">
            {/* Nome da Peça */}
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                Nome da Peça / Modelo 3D (Opcional)
              </label>
              <input
                type="text"
                placeholder="Ex: Vaso Espiral Decorativo ou Suporte Celular"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                className={`w-full px-3 py-2 text-xs font-semibold rounded-xl border focus:outline-none focus:border-amber-500 ${
                  isDark ? 'bg-slate-900 border-slate-700 text-white placeholder-slate-600' : 'bg-slate-50 border-slate-200 text-slate-900'
                }`}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              {/* Custo Fixo */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-xs font-bold text-slate-300">
                    Custo Fixo (R$)
                  </label>
                  {registeredPackagings.length > 0 && (
                    <select
                      value={selectedPackagingId}
                      onChange={(e) => handleSelectPackaging(e.target.value)}
                      className="text-[10px] bg-slate-900 text-amber-300 border border-amber-500/30 rounded px-1 cursor-pointer"
                    >
                      <option value="">📦 Embalagem...</option>
                      {registeredPackagings.map(pkg => (
                        <option key={pkg.id} value={pkg.id}>{pkg.name} ({formatBRL(pkg.unitCost)})</option>
                      ))}
                    </select>
                  )}
                </div>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-xs font-mono font-bold text-slate-400">R$</span>
                  <input
                    type="number"
                    step="0.50"
                    min="0"
                    placeholder="0,00"
                    value={fixedCost}
                    onChange={(e) => setFixedCost(e.target.value)}
                    className={`w-full pl-9 pr-3 py-2.5 text-sm font-mono font-bold rounded-xl border focus:outline-none focus:border-amber-500 ${
                      isDark ? 'bg-slate-900 border-slate-700 text-white placeholder-slate-600' : 'bg-slate-50 border-slate-200 text-slate-900'
                    }`}
                  />
                </div>
                <span className="text-[10px] text-slate-500 mt-1 block">Desgaste, fita, embalagem e falhas</span>
              </div>

              {/* Mão de Obra / Lucro */}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Mão de Obra / Lucro (R$)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-xs font-mono font-bold text-slate-400">R$</span>
                  <input
                    type="number"
                    step="0.50"
                    min="0"
                    placeholder="0,00"
                    value={laborCost}
                    onChange={(e) => setLaborCost(e.target.value)}
                    className={`w-full pl-9 pr-3 py-2.5 text-sm font-mono font-bold rounded-xl border focus:outline-none focus:border-amber-500 ${
                      isDark ? 'bg-slate-900 border-slate-700 text-emerald-400 placeholder-slate-600' : 'bg-slate-50 border-slate-200 text-emerald-800'
                    }`}
                  />
                </div>
                <span className="text-[10px] text-slate-500 mt-1 block">Valor do seu trabalho e lucro na peça</span>
              </div>
            </div>
          </div>
        </div>

        {/* =========================================================================
            CARD 4: 📊 PAINEL DE RESULTADO GRANDIOSO (ESTILO INVENTTO 3D)
           ========================================================================= */}
        <div className="p-6 rounded-3xl bg-gradient-to-br from-amber-500 via-amber-600 to-amber-700 text-slate-950 shadow-2xl flex flex-col justify-between space-y-5">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-950/20">
              <h2 className="text-base font-black uppercase tracking-wider flex items-center gap-2">
                <Sparkles className="w-5 h-5" />
                <span>Resultado do Cálculo</span>
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-slate-950 text-amber-300">
                100% Preciso
              </span>
            </div>

            {/* Discriminativo (Breakdown) */}
            <div className="space-y-2 py-3 border-b border-dashed border-slate-950/30 text-xs font-semibold">
              <div className="flex justify-between items-center opacity-90">
                <span>🧵 Custo do Filamento:</span>
                <span className="font-mono font-bold text-sm">{formatBRL(totalFilamentCost)}</span>
              </div>
              <div className="flex justify-between items-center opacity-90">
                <span>⚡ Custo de Energia Elétrica:</span>
                <span className="font-mono font-bold text-sm">{formatBRL(totalEnergyCost)}</span>
              </div>
              <div className="flex justify-between items-center opacity-90">
                <span>📦 Custo Fixo & Embalagem:</span>
                <span className="font-mono font-bold text-sm">{formatBRL(numFixedCost)}</span>
              </div>
              <div className="flex justify-between items-center opacity-90">
                <span>🛠️ Mão de Obra / Lucro:</span>
                <span className="font-mono font-bold text-sm">{formatBRL(numLaborCost)}</span>
              </div>
            </div>

            {/* PREÇO FINAL DE VENDA EM DESTAQUE GIGANTE */}
            <div className="mt-4 p-4 rounded-2xl bg-slate-950/90 text-center border-2 border-slate-950 shadow-inner">
              <span className="text-[11px] font-extrabold uppercase tracking-widest text-amber-400 block mb-1">
                PREÇO DE VENDA RECOMENDADO
              </span>
              <div className="text-3xl sm:text-4xl font-mono font-black text-amber-300 tracking-tight">
                {formatBRL(finalSalePrice)}
              </div>
              <span className="text-[10px] text-slate-400 mt-1 block">
                Custo de Produção Base: {formatBRL(baseProductionCost)}
              </span>
            </div>

            {/* Mini Estatísticas */}
            <div className="grid grid-cols-3 gap-2 mt-3">
              <div className="p-2 rounded-xl bg-slate-950/15 text-center">
                <span className="text-[9px] font-black uppercase text-slate-900 block">Custo / Grama</span>
                <strong className="text-xs font-mono font-black">{formatBRL(costPerGram)}</strong>
              </div>
              <div className="p-2 rounded-xl bg-slate-950/15 text-center">
                <span className="text-[9px] font-black uppercase text-slate-900 block">Custo / Hora</span>
                <strong className="text-xs font-mono font-black">{formatBRL(costPerHour)}</strong>
              </div>
              <div className="p-2 rounded-xl bg-slate-950/15 text-center">
                <span className="text-[9px] font-black uppercase text-slate-900 block">Margem Líquida</span>
                <strong className="text-xs font-mono font-black">{profitMarginPercent.toFixed(0)}%</strong>
              </div>
            </div>
          </div>

          {/* Botões de Ação Imediata */}
          <div className="space-y-2 pt-2">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleSaveProduct}
                className="py-2.5 px-3 rounded-xl bg-slate-950 hover:bg-slate-900 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow-md transition-all"
              >
                <Box className="w-4 h-4 text-amber-400" />
                <span>Salvar no Catálogo</span>
              </button>

              {onOpenPosWithItem && (
                <button
                  type="button"
                  onClick={() => onOpenPosWithItem({
                    name: productName.trim() || 'Peça 3D Personalizada',
                    price: finalSalePrice,
                    weightGrams: numFilamentUsed,
                    timeHours: totalHours,
                  })}
                  className="py-2.5 px-3 rounded-xl bg-emerald-950 hover:bg-emerald-900 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow-md transition-all"
                >
                  <ShoppingCart className="w-4 h-4 text-emerald-400" />
                  <span>Vender no PDV</span>
                </button>
              )}
            </div>

            {onOpenQuoteWithItem && (
              <button
                type="button"
                onClick={() => onOpenQuoteWithItem({
                  description: productName.trim() || 'Peça 3D sob medida',
                  filamentType: 'PLA',
                  unitPrice: finalSalePrice,
                  weightGrams: numFilamentUsed,
                  timeHours: totalHours,
                })}
                className="w-full py-2 px-3 rounded-xl bg-white/20 hover:bg-white/30 text-slate-950 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all border border-slate-950/20"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Gerar Orçamento / Enviar no WhatsApp</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* =========================================================================
          SIMULADOR DE MARKETPLACES (SHOPEE, MERCADO LIVRE, TIKTOK SHOP)
         ========================================================================= */}
      <div className={`p-5 rounded-3xl border transition-all ${
        isDark ? 'bg-[#111827] border-slate-800' : 'bg-white border-slate-200 shadow-sm'
      }`}>
        <div className="flex items-center justify-between cursor-pointer" onClick={() => setShowMarketplace(!showMarketplace)}>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
              <Store className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <span>Simulador de Taxas de Marketplaces (Shopee, Mercado Livre, TikTok)</span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 font-bold uppercase">Repasse Automático</span>
              </h3>
              <p className="text-xs text-slate-400">Calcule quanto cobrar para não perder lucro com taxas e frete grátis.</p>
            </div>
          </div>
          <button
            type="button"
            className="px-3 py-1.5 rounded-xl bg-slate-900 text-slate-300 hover:text-white text-xs font-bold cursor-pointer border border-slate-700"
          >
            {showMarketplace ? 'Ocultar' : 'Simular Anúncio'}
          </button>
        </div>

        {showMarketplace && (
          <div className="mt-5 pt-4 border-t border-slate-800 space-y-4 animate-in fade-in">
            {/* Escolha da Plataforma */}
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setMarketplacePlatform('shopee')}
                className={`p-3 rounded-2xl border text-center transition-all cursor-pointer ${
                  marketplacePlatform === 'shopee'
                    ? 'border-amber-500 bg-amber-500/10 text-amber-300 font-bold'
                    : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:text-white'
                }`}
              >
                <span className="text-xs font-bold block">🟠 Shopee</span>
                <span className="text-[10px] opacity-80">14% + R$ 4,00 taxa fixa</span>
              </button>

              <button
                type="button"
                onClick={() => setMarketplacePlatform('ml')}
                className={`p-3 rounded-2xl border text-center transition-all cursor-pointer ${
                  marketplacePlatform === 'ml'
                    ? 'border-yellow-500 bg-yellow-500/10 text-yellow-300 font-bold'
                    : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:text-white'
                }`}
              >
                <span className="text-xs font-bold block">🟡 Mercado Livre</span>
                <span className="text-[10px] opacity-80">17% + R$ 6,50 taxa fixa</span>
              </button>

              <button
                type="button"
                onClick={() => setMarketplacePlatform('tiktok')}
                className={`p-3 rounded-2xl border text-center transition-all cursor-pointer ${
                  marketplacePlatform === 'tiktok'
                    ? 'border-cyan-500 bg-cyan-500/10 text-cyan-300 font-bold'
                    : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:text-white'
                }`}
              >
                <span className="text-xs font-bold block">🎵 TikTok Shop</span>
                <span className="text-[10px] opacity-80">10% comissão</span>
              </button>
            </div>

            {/* Resultado do Repasse */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-slate-900/90 border border-slate-700">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Preço a Anunciar</span>
                <strong className="text-lg font-mono font-black text-amber-400">{formatBRL(mpSuggestedPrice)}</strong>
                <span className="text-[10px] text-slate-500 block">Preço que o cliente paga</span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Taxa da Plataforma</span>
                <strong className="text-lg font-mono font-black text-rose-400">-{formatBRL(mpFeeAmount)}</strong>
                <span className="text-[10px] text-slate-500 block">Comissão + Taxa fixa</span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Líquido na sua Conta</span>
                <strong className="text-lg font-mono font-black text-emerald-400">{formatBRL(mpNetPayout)}</strong>
                <span className="text-[10px] text-slate-500 block">Seu lucro líquido é mantido</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* =========================================================================
          MODAL DIDÁTICO: COMO SABER A POTÊNCIA (WATTS) DA SUA IMPRESSORA 3D?
         ========================================================================= */}
      {isWattsGuideOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white text-slate-900 rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl space-y-5 relative my-6 animate-in fade-in zoom-in-95">
            {/* Modal Header */}
            <div className="flex items-start justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-500 text-slate-950 flex items-center justify-center font-black">
                  <Zap className="w-6 h-6 stroke-[2.5]" />
                </div>
                <div>
                  <h2 className="text-lg font-black text-slate-950">
                    Como Saber a Potência (Watts) da sua Impressora?
                  </h2>
                  <p className="text-xs text-slate-600">Entenda a diferença entre Potência da Fonte e Consumo Real</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsWattsGuideOpen(false)}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Conteúdo Didático */}
            <div className="space-y-4 text-xs text-slate-700 leading-relaxed">
              {/* Ponto Chave 1 */}
              <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 space-y-1">
                <strong className="text-amber-950 font-bold flex items-center gap-1.5 text-xs">
                  <Sparkles className="w-4 h-4 text-amber-600" />
                  <span>1. A Fonte NÃO consome tudo o tempo todo!</span>
                </strong>
                <p className="text-slate-700">
                  Muitas impressoras vêm com uma fonte de <strong>350W</strong> (como a Ender 3 ou P1S). No entanto, esse pico de 350W só acontece nos <strong>primeiros 3 a 5 minutos</strong> enquanto a mesa está esquentando do zero.
                </p>
                <p className="text-slate-700 font-semibold">
                  Durante a impressão normal em PLA, a máquina fica entre <strong>80W a 130W em média</strong> porque a mesa apenas mantém a temperatura pulsando.
                </p>
              </div>

              {/* Tabela de Consumo Médio por Modelo */}
              <div>
                <span className="font-bold text-slate-900 block uppercase tracking-wider text-[11px] mb-2">
                  📊 Tabela de Consumo Médio por Impressora:
                </span>
                <table className="w-full text-left text-xs border border-slate-200 rounded-xl overflow-hidden">
                  <thead className="bg-slate-100 text-slate-800 font-bold">
                    <tr>
                      <th className="p-2.5">MODELO DA IMPRESSORA</th>
                      <th className="p-2.5">CONSUMO MÉDIO (PLA)</th>
                      <th className="p-2.5">CUSTO APROX. / HORA</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 font-mono text-[11px]">
                    <tr>
                      <td className="p-2.5 font-bold text-slate-900">Bambu Lab A1 Mini / A1</td>
                      <td className="p-2.5 text-emerald-700 font-bold">65W – 90W</td>
                      <td className="p-2.5 text-slate-600">~R$ 0,08 /h</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 font-bold text-slate-900">Creality Ender 3 / V2 / S1</td>
                      <td className="p-2.5 text-emerald-700 font-bold">110W – 130W</td>
                      <td className="p-2.5 text-slate-600">~R$ 0,11 /h</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 font-bold text-slate-900">Bambu Lab P1S / X1C / P1P</td>
                      <td className="p-2.5 text-emerald-700 font-bold">120W – 140W</td>
                      <td className="p-2.5 text-slate-600">~R$ 0,12 /h</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 font-bold text-slate-900">Creality K1 / Sovol SV06</td>
                      <td className="p-2.5 text-amber-700 font-bold">140W – 170W</td>
                      <td className="p-2.5 text-slate-600">~R$ 0,15 /h</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 font-bold text-slate-900">K1 Max / Neptune 4 Plus</td>
                      <td className="p-2.5 text-amber-700 font-bold">180W – 230W</td>
                      <td className="p-2.5 text-slate-600">~R$ 0,20 /h</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 font-bold text-slate-900">Impressora de Resina (SLA)</td>
                      <td className="p-2.5 text-emerald-700 font-bold">45W – 60W</td>
                      <td className="p-2.5 text-slate-600">~R$ 0,05 /h</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Dica de Medição */}
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600">
                💡 <strong>Dica Prática:</strong> Para saber o valor exato no seu ambiente, você pode ligar a impressora em uma <em>Tomada Inteligente com Medidor (ex: Tuya / Sonoff / Kill-A-Watt)</em>. Na grande maioria dos casos de impressão FDM com PLA, usar <strong>120W</strong> traz uma precisão de mais de 95%!
              </div>
            </div>

            {/* Botão Fechar */}
            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setIsWattsGuideOpen(false)}
                className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs cursor-pointer shadow-md"
              >
                Entendi, Fechar Guia
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
