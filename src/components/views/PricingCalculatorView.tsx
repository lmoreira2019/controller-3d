import React, { useState, useEffect } from 'react';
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
  FileText,
  Store,
  Tag,
  Sliders,
  Search,
  Package
} from 'lucide-react';
import { PricingCalculatorForm, PricingCalculationResult, ProductItemData, FilamentSupplyItem, PackagingSupplyItem } from '../../types';
import { DbService } from '../../services/dbService';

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
  // Registered Resources from Database / Storage
  const [registeredProducts, setRegisteredProducts] = useState<ProductItemData[]>([]);
  const [registeredFilaments, setRegisteredFilaments] = useState<FilamentSupplyItem[]>([]);
  const [registeredPackagings, setRegisteredPackagings] = useState<PackagingSupplyItem[]>([]);

  useEffect(() => {
    DbService.getProducts().then(setRegisteredProducts).catch(console.error);
    DbService.getFilaments().then(setRegisteredFilaments).catch(console.error);
    DbService.getPackaging().then(setRegisteredPackagings).catch(console.error);
  }, []);

  // Input Form State (100% Limpo por Padrão)
  const [selectedProductId, setSelectedProductId] = useState('');
  const [selectedFilamentId, setSelectedFilamentId] = useState('');
  const [selectedPackagingId, setSelectedPackagingId] = useState('');

  const [itemName, setItemName] = useState('');
  const [filamentType, setFilamentType] = useState('PLA');
  const [filamentPriceKg, setFilamentPriceKg] = useState<number | string>(90.00); // R$ 90,00 por kg (R$ 0,09/g)
  const [printWeightGrams, setPrintWeightGrams] = useState<number | string>('');
  const [printTimeHours, setPrintTimeHours] = useState<number | string>('');
  const [printTimeMinutes, setPrintTimeMinutes] = useState<number | string>('');
  const [energyCostKwh, setEnergyCostKwh] = useState<number | string>(0.95); // R$ 0,95 por kWh
  const [printerPowerWatts, setPrinterPowerWatts] = useState<number | string>(120); // 120W FDM Maker
  const [failureRatePercentage, setFailureRatePercentage] = useState<number | string>(5); // 5%
  const [packagingCost, setPackagingCost] = useState<number | string>(0);
  const [quantity, setQuantity] = useState<number | string>(1);

  // Pricing Strategy (Simple, Clear & Direct)
  const [strategy, setStrategy] = useState<'b2b' | 'b2c' | 'premium' | 'custom'>('b2c');
  const [customMultiplier, setCustomMultiplier] = useState(5.0);

  // Marketplace & E-commerce Simulation State
  const [selectedChannel, setSelectedChannel] = useState<'shopee' | 'ml' | 'tiktok' | 'direct' | 'custom'>('shopee');
  const [marketplaceFeePercent, setMarketplaceFeePercent] = useState<number | string>(14); // Shopee: 14% padrão
  const [marketplaceFixedFee, setMarketplaceFixedFee] = useState<number | string>(4.00); // Shopee: R$ 4,00 taxa fixa
  const [marketplaceCustomPrice, setMarketplaceCustomPrice] = useState<number | string>(''); // Preço personalizado de anúncio

  const handleSelectProduct = (productId: string) => {
    setSelectedProductId(productId);
    if (!productId) return;
    const prod = registeredProducts.find(p => p.id === productId);
    if (prod) {
      setItemName(prod.name);
      setPrintWeightGrams(prod.weightGrams || '');
      const totalH = prod.timeHours || 0;
      const h = Math.floor(totalH);
      const m = Math.round((totalH - h) * 60);
      setPrintTimeHours(h > 0 || m === 0 ? h : '');
      setPrintTimeMinutes(m > 0 ? m : '');
      setFilamentType(prod.filamentType || 'PLA');
      setPackagingCost(prod.accessoryCost || 0);
      triggerToast(`Peça "${prod.name}" carregada do Catálogo!`);
    }
  };

  const handleSelectFilament = (filId: string) => {
    setSelectedFilamentId(filId);
    if (!filId) return;
    const fil = registeredFilaments.find(f => f.id === filId);
    if (fil) {
      setFilamentType(`${fil.brand} ${fil.materialType} (${fil.colorName})`);
      const priceKg = fil.costPerGram ? fil.costPerGram * 1000 : (fil.pricePaid || 90);
      setFilamentPriceKg(priceKg);
      triggerToast(`Filamento "${fil.materialType} - ${fil.brand}" carregado! (R$ ${priceKg.toFixed(2)}/kg)`);
    }
  };

  const handleSelectPackaging = (pkgId: string) => {
    setSelectedPackagingId(pkgId);
    if (!pkgId) return;
    const pkg = registeredPackagings.find(p => p.id === pkgId);
    if (pkg) {
      setPackagingCost(pkg.unitCost || 0);
      triggerToast(`Embalagem "${pkg.name}" carregada! (R$ ${pkg.unitCost.toFixed(2)})`);
    }
  };

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const numWeight = typeof printWeightGrams === 'number' ? printWeightGrams : parseFloat(String(printWeightGrams).replace(',', '.')) || 0;
  const numHours = typeof printTimeHours === 'number' ? printTimeHours : parseFloat(String(printTimeHours).replace(',', '.')) || 0;
  const numMinutes = typeof printTimeMinutes === 'number' ? printTimeMinutes : parseFloat(String(printTimeMinutes).replace(',', '.')) || 0;
  const numTime = numHours + (numMinutes / 60);

  const numFilamentKg = typeof filamentPriceKg === 'number' ? filamentPriceKg : parseFloat(filamentPriceKg) || 90;
  const numEnergy = typeof energyCostKwh === 'number' ? energyCostKwh : parseFloat(energyCostKwh) || 0.95;
  const numWatts = typeof printerPowerWatts === 'number' ? printerPowerWatts : parseFloat(printerPowerWatts) || 120;
  const numFailure = typeof failureRatePercentage === 'number' ? failureRatePercentage : parseFloat(failureRatePercentage) || 0;
  const numPkg = typeof packagingCost === 'number' ? packagingCost : parseFloat(packagingCost) || 0;
  const numQty = typeof quantity === 'number' ? quantity : parseInt(quantity) || 1;

  const numMktPercent = typeof marketplaceFeePercent === 'number' ? marketplaceFeePercent : parseFloat(marketplaceFeePercent) || 0;
  const numMktFixed = typeof marketplaceFixedFee === 'number' ? marketplaceFixedFee : parseFloat(marketplaceFixedFee) || 0;

  const handleSelectChannel = (channel: 'shopee' | 'ml' | 'tiktok' | 'direct' | 'custom') => {
    setSelectedChannel(channel);
    setMarketplaceCustomPrice('');
    if (channel === 'direct') {
      setMarketplaceFeePercent(0);
      setMarketplaceFixedFee(0);
    } else if (channel === 'shopee') {
      setMarketplaceFeePercent(14);
      setMarketplaceFixedFee(4.00);
    } else if (channel === 'ml') {
      setMarketplaceFeePercent(17);
      setMarketplaceFixedFee(6.50);
    } else if (channel === 'tiktok') {
      setMarketplaceFeePercent(10);
      setMarketplaceFixedFee(0);
    }
  };

  const handleLoadSample = () => {
    setItemName('Vaso Espiral Decorativo');
    setPrintWeightGrams(42.5);
    setPrintTimeHours(1);
    setPrintTimeMinutes(45);
    setPackagingCost(1.50);
    setQuantity(1);
    triggerToast('Exemplo com 42,5g e 1h 45min carregado!');
  };

  const handleClear = () => {
    setItemName('');
    setPrintWeightGrams('');
    setPrintTimeHours('');
    setPrintTimeMinutes('');
    setPackagingCost(0);
    setQuantity(1);
    setSelectedProductId('');
    setSelectedFilamentId('');
    setSelectedPackagingId('');
    triggerToast('Campos limpos!');
  };

  // 1. CÁLCULO DE CUSTO REAL DIRETO (Sem confusão!)
  // Custo Filamento = (Peso em gramas / 1000) * Preço do Kg
  const filamentCost = (numWeight / 1000) * numFilamentKg;
  // Custo Energia = (Watts / 1000) * Horas * Preço do kWh
  const energyCost = (numWatts / 1000) * numTime * numEnergy;
  // Custo Perda / Desgaste = (Filamento + Energia) * (taxa / 100)
  const failureCost = (filamentCost + energyCost) * (numFailure / 100);
  // Custo Unitário Total
  const unitCost = filamentCost + energyCost + failureCost + numPkg;
  const totalCost = unitCost * numQty;

  // 2. MULTIPLICADOR DE PREÇO (Estratégia Clara)
  let activeMultiplier = 4.0;
  if (strategy === 'b2b') activeMultiplier = 3.0; // Atacado / Lojas
  if (strategy === 'b2c') activeMultiplier = 6.0; // Consumidor Final Padrão
  if (strategy === 'premium') activeMultiplier = 8.0; // Peça Complexa / Alta Definição
  if (strategy === 'custom') activeMultiplier = customMultiplier;

  // 3. PREÇOS E LUCRO
  const suggestedUnitPrice = Number((unitCost * activeMultiplier).toFixed(2));
  const suggestedTotalPrice = Number((suggestedUnitPrice * numQty).toFixed(2));
  const unitProfit = Number((suggestedUnitPrice - unitCost).toFixed(2));
  const totalProfit = Number((unitProfit * numQty).toFixed(2));
  const netMargin = suggestedUnitPrice > 0 ? Number(((unitProfit / suggestedUnitPrice) * 100).toFixed(1)) : 0;

  // Preço B2B e B2C fixos para comparação
  const priceB2B = Number((unitCost * 3.0).toFixed(2));
  const priceB2C = Number((unitCost * 6.0).toFixed(2));

  // 4. PRECIFICAÇÃO E TAXAS DE MARKETPLACES (Shopee, Mercado Livre, TikTok Shop)
  const baseTargetPrice = suggestedUnitPrice > 0 ? suggestedUnitPrice : (unitCost > 0 ? unitCost * 4 : 0);
  const desiredProfit = Math.max(0, baseTargetPrice - unitCost);

  // Preço Sugerido para o Anúncio no Marketplace (repassa taxas sem perder seu lucro líquido)
  // Fórmula: Preço = (Custo + LucroDesejado + TaxaFixa) / (1 - Taxa%)
  const suggestedMarketplacePrice = (numMktPercent < 100 && (unitCost > 0 || desiredProfit > 0))
    ? Number(((unitCost + desiredProfit + numMktFixed) / (1 - (numMktPercent / 100))).toFixed(2))
    : baseTargetPrice;

  // Preço de anúncio ativo (personalizado pelo usuário ou sugerido)
  const activeListingPrice = marketplaceCustomPrice !== ''
    ? (typeof marketplaceCustomPrice === 'number' ? marketplaceCustomPrice : parseFloat(marketplaceCustomPrice) || 0)
    : suggestedMarketplacePrice;

  // Taxa total retida pelo Marketplace (R$)
  const totalMarketplaceCut = Number(((activeListingPrice * (numMktPercent / 100)) + numMktFixed).toFixed(2));
  // Valor Líquido Repassado para você (R$)
  const netPayout = Number((activeListingPrice - totalMarketplaceCut).toFixed(2));
  // Lucro Líquido Real que entra no seu bolso
  const netMarketplaceProfit = Number((netPayout - unitCost).toFixed(2));
  // Margem Líquida Real do Anúncio (%)
  const netMarketplaceMargin = activeListingPrice > 0 ? Number(((netMarketplaceProfit / activeListingPrice) * 100).toFixed(1)) : 0;

  // Helpers para Comparativo Multi-Canal
  const getChannelData = (percent: number, fixed: number) => {
    const listing = (unitCost > 0 || desiredProfit > 0)
      ? Number(((unitCost + desiredProfit + fixed) / (1 - (percent / 100))).toFixed(2))
      : 0;
    const cut = Number(((listing * (percent / 100)) + fixed).toFixed(2));
    const payout = Number((listing - cut).toFixed(2));
    const profit = Number((payout - unitCost).toFixed(2));
    const margin = listing > 0 ? Number(((profit / listing) * 100).toFixed(1)) : 0;
    return { listing, cut, payout, profit, margin };
  };

  const directData = {
    listing: baseTargetPrice,
    cut: 0,
    payout: baseTargetPrice,
    profit: Number((baseTargetPrice - unitCost).toFixed(2)),
    margin: baseTargetPrice > 0 ? Number((((baseTargetPrice - unitCost) / baseTargetPrice) * 100).toFixed(1)) : 0,
  };
  const shopeeData = getChannelData(14, 4.00);
  const mlData = getChannelData(17, 6.50);
  const tiktokData = getChannelData(10, 0);

  const formatBRL = (val: number) => `R$ ${val.toFixed(2).replace('.', ',')}`;

  const handleSaveItem = () => {
    if (!itemName.trim() || numWeight <= 0) {
      triggerToast('Informe o nome e peso da peça antes de salvar.');
      return;
    }
    onSaveAsItem?.({
      name: itemName.trim(),
      category: 'Geral',
      timeHours: numTime,
      weightGrams: numWeight,
      accessoryCost: numPkg,
      cost: unitCost,
      priceB2B: priceB2B,
      priceB2C: priceB2C,
    });
    triggerToast(`"${itemName}" adicionado ao Catálogo de Produtos!`);
  };

  const handleRegisterSale = () => {
    if (!itemName.trim()) {
      triggerToast('Informe o nome da peça para registrar a venda.');
      return;
    }
    onRegisterSale?.({
      id: `#VND-${Math.floor(1000 + Math.random() * 9000)}`,
      client: 'Cliente Balcão',
      item: `${numQty}x ${itemName}`,
      value: formatBRL(suggestedTotalPrice),
      profit: formatBRL(totalProfit),
      status: 'Imprimindo',
    });
    triggerToast(`Venda de ${formatBRL(suggestedTotalPrice)} enviada para a fila de impressão!`);
  };

  const handleOpenQuote = () => {
    onOpenQuoteWithItem?.({
      description: itemName.trim() || 'Impressão 3D Personalizada',
      filamentType,
      quantity: numQty,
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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-500">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight">Calculadora de Custos & Precificação 3D</h1>
            <p className="text-xs text-slate-400">
              Calcule custos de filamento, energia e margem real de venda da peça.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleLoadSample}
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-400 text-xs font-semibold flex items-center gap-1.5 cursor-pointer border border-slate-700 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Exemplo</span>
          </button>

          <button
            type="button"
            onClick={handleClear}
            className="px-3 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-slate-300 text-xs font-semibold flex items-center gap-1.5 cursor-pointer border border-slate-700/80 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Limpar</span>
          </button>

          <button
            type="button"
            onClick={handleOpenQuote}
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold shadow-md shadow-amber-950/40 transition-all cursor-pointer flex items-center gap-2"
          >
            <FileText className="w-4 h-4 stroke-[2.5]" />
            <span>Gerar Orçamento</span>
          </button>
        </div>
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
            <span className="text-[10px] text-slate-400 font-mono">Impressora FDM 3D</span>
          </div>

          {/* Quick Resource Pickers from Registered Catalog / Supplies */}
          {(registeredProducts.length > 0 || registeredFilaments.length > 0 || registeredPackagings.length > 0) && (
            <div className="p-3 rounded-xl bg-[#1e293b]/70 border border-slate-700/80 space-y-2 text-xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400 block flex items-center gap-1">
                <Search className="w-3 h-3" />
                <span>Puxar de Itens Cadastrados (Opcional)</span>
              </span>

              {registeredProducts.length > 0 && (
                <div>
                  <label className="block text-[10px] text-slate-400 mb-0.5">📦 Produto do Catálogo:</label>
                  <select
                    value={selectedProductId}
                    onChange={(e) => handleSelectProduct(e.target.value)}
                    className={`w-full px-2.5 py-1.5 rounded-lg border text-xs ${isDark ? 'bg-[#0f172a] border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-900'}`}
                  >
                    <option value="">Selecione um produto cadastrado...</option>
                    {registeredProducts.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.weightGrams}g • {p.timeHours}h • R$ {p.priceB2C?.toFixed(2) || '0.00'})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2">
                {registeredFilaments.length > 0 && (
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-0.5">🧵 Filamento:</label>
                    <select
                      value={selectedFilamentId}
                      onChange={(e) => handleSelectFilament(e.target.value)}
                      className={`w-full px-2 py-1.5 rounded-lg border text-[11px] ${isDark ? 'bg-[#0f172a] border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-900'}`}
                    >
                      <option value="">Filamento do Estoque...</option>
                      {registeredFilaments.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.materialType} - {f.brand} ({f.colorName}) (R$ {(f.costPerGram ? f.costPerGram * 1000 : f.pricePaid).toFixed(2)}/kg)
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {registeredPackagings.length > 0 && (
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-0.5">📦 Embalagem:</label>
                    <select
                      value={selectedPackagingId}
                      onChange={(e) => handleSelectPackaging(e.target.value)}
                      className={`w-full px-2 py-1.5 rounded-lg border text-[11px] ${isDark ? 'bg-[#0f172a] border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-900'}`}
                    >
                      <option value="">Embalagem cadastrada...</option>
                      {registeredPackagings.map((pkg) => (
                        <option key={pkg.id} value={pkg.id}>
                          {pkg.name} (R$ {pkg.unitCost?.toFixed(2)})
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Inputs */}
          <div className="space-y-3 text-xs">
            <div>
              <label className="block text-[11px] font-bold text-slate-400 mb-1">Nome da Peça / Modelo</label>
              <input
                type="text"
                placeholder="Ex: Suporte Articulado / Vaso Decorativo"
                value={itemName}
                onChange={(e) => setItemName(e.target.value)}
                className={`w-full px-3 py-2 rounded-xl border ${isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
              />
            </div>

            {/* Peso da Peça (Gramas - Aceita Decimais Ex: 12.5g) */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block text-[11px] font-bold text-slate-400">
                  ⚖️ Peso da Peça (Gramas)
                </label>
                <span className="text-[10px] text-cyan-400 font-mono">Aceita decimais (ex: 12.5g)</span>
              </div>
              <div className="relative">
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  value={printWeightGrams}
                  onChange={(e) => setPrintWeightGrams(e.target.value)}
                  className={`w-full px-3 py-2 font-mono font-bold rounded-xl border text-sm ${isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
                />
                <span className="absolute right-3 top-2.5 text-xs text-slate-400 font-bold font-mono">g</span>
              </div>
            </div>

            {/* Tempo de Impressão (Horas + Minutos como no Fatiador Bambu/Cura/Orca) */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block text-[11px] font-bold text-slate-400">
                  ⏱️ Tempo de Impressão (Fatiador)
                </label>
                <span className="text-[10px] text-amber-400 font-mono font-bold">
                  {numHours > 0 || numMinutes > 0 ? (
                    `${numHours}h ${numMinutes}min (${numTime.toFixed(2).replace('.', ',')}h de máquina)`
                  ) : (
                    'Ex: 1h 45min'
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
                    className={`w-full px-3 py-2 font-mono font-bold rounded-xl border text-sm ${isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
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
                    className={`w-full px-3 py-2 font-mono font-bold rounded-xl border text-sm ${isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
                  />
                  <span className="absolute right-3 top-2.5 text-xs text-slate-400 font-bold font-mono">minutos</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1">Preço do Rolo (R$/Kg)</label>
                <input
                  type="number"
                  step="5"
                  value={filamentPriceKg}
                  onChange={(e) => setFilamentPriceKg(e.target.value === '' ? '' : parseFloat(e.target.value) || 0)}
                  className={`w-full px-3 py-2 font-mono rounded-xl border ${isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1">Embalagem / Caixa (R$)</label>
                <input
                  type="number"
                  step="0.5"
                  value={packagingCost}
                  onChange={(e) => setPackagingCost(e.target.value === '' ? '' : parseFloat(e.target.value) || 0)}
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
                onChange={(e) => setQuantity(e.target.value === '' ? 1 : parseInt(e.target.value) || 1)}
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
              <span>Filamento ({numWeight}g):</span>
              <strong className="font-mono">{formatBRL(filamentCost)}</strong>
            </div>
            <div className="flex justify-between text-slate-300">
              <span>Energia Elétrica ({numTime}h):</span>
              <strong className="font-mono">{formatBRL(energyCost)}</strong>
            </div>
            <div className="flex justify-between text-slate-300">
              <span>Desgaste & Risco de Falha (5%):</span>
              <strong className="font-mono">{formatBRL(failureCost)}</strong>
            </div>
            <div className="flex justify-between text-slate-300">
              <span>Embalagem / Saquinho:</span>
              <strong className="font-mono">{formatBRL(numPkg)}</strong>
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

      {/* 3. SIMULADOR DE TAXAS DE MARKETPLACES (Shopee, Mercado Livre, TikTok Shop) */}
      <div className={`p-5 sm:p-6 rounded-2xl border space-y-5 transition-all ${
        isDark ? 'bg-[#111827] border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900 shadow-sm'
      }`}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-amber-500/20 text-amber-400">
                <Store className="w-5 h-5" />
              </span>
              <h2 className="text-base sm:text-lg font-bold tracking-tight">
                Simulador de Taxas de Marketplaces & E-commerce
              </h2>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 font-mono font-bold">
                SHOPEE / MERCADO LIVRE / TIKTOK
              </span>
            </div>
            <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Descubra exatamente quanto cobrar nos marketplaces para cobrir as comissões e saber quanto realmente vai cair na sua conta.
            </p>
          </div>
        </div>

        {/* Channel Selection Buttons */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          <button
            type="button"
            onClick={() => handleSelectChannel('shopee')}
            className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
              selectedChannel === 'shopee'
                ? 'bg-orange-950/50 border-orange-500 ring-2 ring-orange-500/30'
                : isDark ? 'bg-[#1e293b]/60 border-slate-700 hover:border-slate-600' : 'bg-slate-50 border-slate-200'
            }`}
          >
            <span className="text-[10px] font-bold uppercase text-orange-400 block">Shopee Brasil</span>
            <strong className="text-xs text-white block mt-0.5">14% + R$ 4,00</strong>
            <span className="text-[9px] text-slate-400 block mt-0.5">Taxa padrão de venda</span>
          </button>

          <button
            type="button"
            onClick={() => handleSelectChannel('ml')}
            className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
              selectedChannel === 'ml'
                ? 'bg-yellow-950/50 border-yellow-500 ring-2 ring-yellow-500/30'
                : isDark ? 'bg-[#1e293b]/60 border-slate-700 hover:border-slate-600' : 'bg-slate-50 border-slate-200'
            }`}
          >
            <span className="text-[10px] font-bold uppercase text-yellow-400 block">Mercado Livre</span>
            <strong className="text-xs text-white block mt-0.5">17% + R$ 6,50</strong>
            <span className="text-[9px] text-slate-400 block mt-0.5">Anúncio Premium (&lt; R$79)</span>
          </button>

          <button
            type="button"
            onClick={() => handleSelectChannel('tiktok')}
            className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
              selectedChannel === 'tiktok'
                ? 'bg-purple-950/50 border-purple-500 ring-2 ring-purple-500/30'
                : isDark ? 'bg-[#1e293b]/60 border-slate-700 hover:border-slate-600' : 'bg-slate-50 border-slate-200'
            }`}
          >
            <span className="text-[10px] font-bold uppercase text-purple-400 block">TikTok Shop</span>
            <strong className="text-xs text-white block mt-0.5">10% comissão</strong>
            <span className="text-[9px] text-slate-400 block mt-0.5">Taxa de plataforma</span>
          </button>

          <button
            type="button"
            onClick={() => handleSelectChannel('direct')}
            className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
              selectedChannel === 'direct'
                ? 'bg-emerald-950/50 border-emerald-500 ring-2 ring-emerald-500/30'
                : isDark ? 'bg-[#1e293b]/60 border-slate-700 hover:border-slate-600' : 'bg-slate-50 border-slate-200'
            }`}
          >
            <span className="text-[10px] font-bold uppercase text-emerald-400 block">Venda Direta / Pix</span>
            <strong className="text-xs text-white block mt-0.5">0% (Sem Taxas)</strong>
            <span className="text-[9px] text-slate-400 block mt-0.5">100% no seu bolso</span>
          </button>

          <button
            type="button"
            onClick={() => handleSelectChannel('custom')}
            className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
              selectedChannel === 'custom'
                ? 'bg-cyan-950/50 border-cyan-500 ring-2 ring-cyan-500/30'
                : isDark ? 'bg-[#1e293b]/60 border-slate-700 hover:border-slate-600' : 'bg-slate-50 border-slate-200'
            }`}
          >
            <span className="text-[10px] font-bold uppercase text-cyan-400 block">Personalizado</span>
            <strong className="text-xs text-white block mt-0.5">Definir Taxa</strong>
            <span className="text-[9px] text-slate-400 block mt-0.5">Outro marketplace</span>
          </button>
        </div>

        {/* Inputs & Calculation Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-1">
          {/* Left: Interactive Fee Inputs (5 Cols) */}
          <div className="lg:col-span-5 p-4 rounded-xl bg-[#1e293b]/60 border border-slate-700 space-y-3 text-xs">
            <h3 className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-amber-400" />
              <span>Ajustar Parâmetros do Marketplace</span>
            </h3>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1">
                  % Comissão do Canal
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    max="99"
                    value={marketplaceFeePercent}
                    onChange={(e) => setMarketplaceFeePercent(e.target.value === '' ? '' : parseFloat(e.target.value) || 0)}
                    className={`w-full px-3 py-2 font-mono font-bold rounded-xl border pr-7 ${isDark ? 'bg-[#0f172a] border-slate-700 text-white' : 'bg-white border-slate-200'}`}
                  />
                  <span className="absolute right-2.5 top-2 text-slate-500 font-bold">%</span>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1">
                  Taxa Fixa por Item
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    value={marketplaceFixedFee}
                    onChange={(e) => setMarketplaceFixedFee(e.target.value === '' ? '' : parseFloat(e.target.value) || 0)}
                    className={`w-full px-3 py-2 font-mono font-bold rounded-xl border pl-8 ${isDark ? 'bg-[#0f172a] border-slate-700 text-white' : 'bg-white border-slate-200'}`}
                  />
                  <span className="absolute left-2.5 top-2 text-slate-500 font-bold text-[10px]">R$</span>
                </div>
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block text-[11px] font-bold text-slate-400">
                  Preço a Anunciar no Marketplace
                </label>
                {marketplaceCustomPrice !== '' && (
                  <button
                    type="button"
                    onClick={() => setMarketplaceCustomPrice('')}
                    className="text-[10px] text-amber-400 hover:underline cursor-pointer"
                  >
                    Usar Preço Sugerido
                  </button>
                )}
              </div>
              <div className="relative">
                <input
                  type="number"
                  step="1"
                  min="0"
                  placeholder={suggestedMarketplacePrice > 0 ? `Sugerido: R$ ${suggestedMarketplacePrice.toFixed(2)}` : 'R$ 0,00'}
                  value={marketplaceCustomPrice}
                  onChange={(e) => setMarketplaceCustomPrice(e.target.value === '' ? '' : parseFloat(e.target.value) || 0)}
                  className={`w-full px-3 py-2 font-mono font-bold rounded-xl border pl-8 ${isDark ? 'bg-[#0f172a] border-slate-700 text-amber-400 text-sm' : 'bg-white border-slate-200 text-amber-700'}`}
                />
                <span className="absolute left-2.5 top-2.5 text-slate-500 font-bold text-[10px]">R$</span>
              </div>
              <p className="text-[10px] text-slate-400 mt-1">
                💡 Preço sugerido para repassar 100% da taxa e manter o mesmo lucro: <strong className="text-emerald-400 font-mono">{formatBRL(suggestedMarketplacePrice)}</strong>
              </p>
            </div>
          </div>

          {/* Right: Live Diagnostics Breakdown Cards (7 Cols) */}
          <div className="lg:col-span-7 space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {/* Preço de Anúncio */}
              <div className={`p-3 rounded-xl border ${isDark ? 'bg-[#1e293b]/60 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
                <span className="text-[10px] font-bold uppercase text-slate-400 block">Preço de Anúncio</span>
                <strong className="text-base font-mono font-bold text-white block mt-1">
                  {formatBRL(activeListingPrice)}
                </strong>
                <span className="text-[9px] text-slate-400">Cliente paga</span>
              </div>

              {/* Taxa do Marketplace */}
              <div className={`p-3 rounded-xl border ${isDark ? 'bg-rose-950/20 border-rose-500/30' : 'bg-rose-50 border-rose-200'}`}>
                <span className="text-[10px] font-bold uppercase text-rose-400 block">Taxa Retida</span>
                <strong className="text-base font-mono font-bold text-rose-400 block mt-1">
                  - {formatBRL(totalMarketplaceCut)}
                </strong>
                <span className="text-[9px] text-slate-400">{numMktPercent}% + R$ {numMktFixed.toFixed(2)}</span>
              </div>

              {/* Repasse Líquido no Banco */}
              <div className={`p-3 rounded-xl border ${isDark ? 'bg-cyan-950/20 border-cyan-500/30' : 'bg-cyan-50 border-cyan-200'}`}>
                <span className="text-[10px] font-bold uppercase text-cyan-400 block">Cai na Conta</span>
                <strong className="text-base font-mono font-bold text-cyan-400 block mt-1">
                  {formatBRL(netPayout)}
                </strong>
                <span className="text-[9px] text-slate-400">Repasse líquido</span>
              </div>

              {/* Lucro Líquido Real no Bolso */}
              <div className={`p-3 rounded-xl border ${isDark ? 'bg-emerald-950/30 border-emerald-500/40' : 'bg-emerald-50 border-emerald-200'}`}>
                <span className="text-[10px] font-bold uppercase text-emerald-400 block">Lucro Real</span>
                <strong className="text-base font-mono font-bold text-emerald-400 block mt-1">
                  +{formatBRL(netMarketplaceProfit)}
                </strong>
                <span className="text-[9px] font-mono text-emerald-400 font-bold">{netMarketplaceMargin}% margem</span>
              </div>
            </div>

            {/* Diagnostic Summary Message */}
            <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-700 text-xs text-slate-200 flex items-center gap-3">
              <Tag className="w-4 h-4 text-amber-400 flex-shrink-0" />
              <div className="text-[11px] leading-relaxed">
                Vendendo a <strong className="text-white">{formatBRL(activeListingPrice)}</strong>, o marketplace retém <strong className="text-rose-400">{formatBRL(totalMarketplaceCut)}</strong>. Você recebe <strong className="text-cyan-400">{formatBRL(netPayout)}</strong>, paga <strong className="text-slate-300">{formatBRL(unitCost)}</strong> do custo de impressão e lucra <strong className="text-emerald-400">{formatBRL(netMarketplaceProfit)} limpo</strong> no bolso ({netMarketplaceMargin}%).
              </div>
            </div>
          </div>
        </div>

        {/* Multi-Channel Comparison Table */}
        <div className="pt-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5 flex items-center gap-1.5">
            <TrendingUp className="w-3.5 h-3.5 text-cyan-400" />
            <span>Comparativo de Lucro Entre Todos os Canais de Venda:</span>
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className={`border-b ${isDark ? 'border-slate-800 text-slate-400 font-bold' : 'border-slate-200 text-slate-600 font-bold'}`}>
                <tr>
                  <th className="py-2.5 px-3">CANAL DE VENDA</th>
                  <th className="py-2.5 px-3">TAXA COBRADA</th>
                  <th className="py-2.5 px-3 text-right">PREÇO SUGERIDO</th>
                  <th className="py-2.5 px-3 text-right">TAXA RETIDA</th>
                  <th className="py-2.5 px-3 text-right">REPASSE NA CONTA</th>
                  <th className="py-2.5 px-3 text-right">SEU LUCRO REAL</th>
                  <th className="py-2.5 px-3 text-center">MARGEM</th>
                </tr>
              </thead>
              <tbody className={`divide-y ${isDark ? 'divide-slate-800/60' : 'divide-slate-200'}`}>
                {/* Venda Direta */}
                <tr className={isDark ? 'hover:bg-[#1e293b]/40' : 'hover:bg-slate-50'}>
                  <td className="py-2.5 px-3 font-semibold text-emerald-400 flex items-center gap-1.5">
                    <span>🟢</span>
                    <span>Venda Direta / Pix (WhatsApp)</span>
                  </td>
                  <td className="py-2.5 px-3 text-slate-400">0% (Sem taxas)</td>
                  <td className="py-2.5 px-3 text-right font-mono font-bold text-white">{formatBRL(directData.listing)}</td>
                  <td className="py-2.5 px-3 text-right font-mono text-emerald-400">R$ 0,00</td>
                  <td className="py-2.5 px-3 text-right font-mono text-cyan-400">{formatBRL(directData.payout)}</td>
                  <td className="py-2.5 px-3 text-right font-mono font-bold text-emerald-400">+{formatBRL(directData.profit)}</td>
                  <td className="py-2.5 px-3 text-center font-mono font-bold text-emerald-400">{directData.margin}%</td>
                </tr>

                {/* Shopee */}
                <tr className={isDark ? 'hover:bg-[#1e293b]/40' : 'hover:bg-slate-50'}>
                  <td className="py-2.5 px-3 font-semibold text-orange-400 flex items-center gap-1.5">
                    <span>🟠</span>
                    <span>Shopee Brasil</span>
                  </td>
                  <td className="py-2.5 px-3 text-slate-400">14% + R$ 4,00</td>
                  <td className="py-2.5 px-3 text-right font-mono font-bold text-white">{formatBRL(shopeeData.listing)}</td>
                  <td className="py-2.5 px-3 text-right font-mono text-rose-400">- {formatBRL(shopeeData.cut)}</td>
                  <td className="py-2.5 px-3 text-right font-mono text-cyan-400">{formatBRL(shopeeData.payout)}</td>
                  <td className="py-2.5 px-3 text-right font-mono font-bold text-emerald-400">+{formatBRL(shopeeData.profit)}</td>
                  <td className="py-2.5 px-3 text-center font-mono font-bold text-amber-400">{shopeeData.margin}%</td>
                </tr>

                {/* Mercado Livre */}
                <tr className={isDark ? 'hover:bg-[#1e293b]/40' : 'hover:bg-slate-50'}>
                  <td className="py-2.5 px-3 font-semibold text-yellow-400 flex items-center gap-1.5">
                    <span>🟡</span>
                    <span>Mercado Livre (Premium)</span>
                  </td>
                  <td className="py-2.5 px-3 text-slate-400">17% + R$ 6,50</td>
                  <td className="py-2.5 px-3 text-right font-mono font-bold text-white">{formatBRL(mlData.listing)}</td>
                  <td className="py-2.5 px-3 text-right font-mono text-rose-400">- {formatBRL(mlData.cut)}</td>
                  <td className="py-2.5 px-3 text-right font-mono text-cyan-400">{formatBRL(mlData.payout)}</td>
                  <td className="py-2.5 px-3 text-right font-mono font-bold text-emerald-400">+{formatBRL(mlData.profit)}</td>
                  <td className="py-2.5 px-3 text-center font-mono font-bold text-yellow-400">{mlData.margin}%</td>
                </tr>

                {/* TikTok Shop */}
                <tr className={isDark ? 'hover:bg-[#1e293b]/40' : 'hover:bg-slate-50'}>
                  <td className="py-2.5 px-3 font-semibold text-purple-400 flex items-center gap-1.5">
                    <span>🎵</span>
                    <span>TikTok Shop</span>
                  </td>
                  <td className="py-2.5 px-3 text-slate-400">10% comissão</td>
                  <td className="py-2.5 px-3 text-right font-mono font-bold text-white">{formatBRL(tiktokData.listing)}</td>
                  <td className="py-2.5 px-3 text-right font-mono text-rose-400">- {formatBRL(tiktokData.cut)}</td>
                  <td className="py-2.5 px-3 text-right font-mono text-cyan-400">{formatBRL(tiktokData.payout)}</td>
                  <td className="py-2.5 px-3 text-right font-mono font-bold text-emerald-400">+{formatBRL(tiktokData.profit)}</td>
                  <td className="py-2.5 px-3 text-center font-mono font-bold text-purple-400">{tiktokData.margin}%</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
