import React, { useState } from 'react';
import { 
  Zap, 
  DollarSign, 
  Sparkles,
  Check, 
  Store, 
  HelpCircle, 
  X, 
  Send, 
  Copy,
  RotateCcw,
  Sun,
  Moon,
  Printer
} from 'lucide-react';

interface PricingCalculatorStandaloneProps {
  isDark: boolean;
  onToggleTheme: () => void;
}

export const PricingCalculatorStandalone: React.FC<PricingCalculatorStandaloneProps> = ({
  isDark,
  onToggleTheme,
}) => {
  // Preset Filaments for Quick Fill
  const filamentPresets = [
    { name: 'PLA Standard (R$ 90/kg)', price: 90, weight: 1000 },
    { name: 'PLA Silk / Especial (R$ 130/kg)', price: 130, weight: 1000 },
    { name: 'PETG Reforçado (R$ 95/kg)', price: 95, weight: 1000 },
    { name: 'ABS / ASA (R$ 85/kg)', price: 85, weight: 1000 },
    { name: 'TPU Flexível (R$ 150/kg)', price: 150, weight: 1000 },
    { name: 'Resina Standard (R$ 140/kg)', price: 140, weight: 1000 },
  ];

  // 1. FILAMENTO / MATERIAL
  const [productName, setProductName] = useState('');
  const [filamentPrice, setFilamentPrice] = useState<number | string>('');
  const [filamentUsed, setFilamentUsed] = useState<number | string>('');
  const [spoolWeightGrams, setSpoolWeightGrams] = useState<number>(1000);

  // 2. ENERGIA & IMPRESSORA
  const [printerWatts, setPrinterWatts] = useState<string>('120');
  const [customWatts, setCustomWatts] = useState<number | string>('');
  const [printHours, setPrintHours] = useState<number | string>('');
  const [printMinutes, setPrintMinutes] = useState<number | string>('');
  const [kwhPrice, setKwhPrice] = useState<number | string>(0.95);

  // 3. CUSTO FIXO & MÃO DE OBRA / LUCRO
  const [fixedCost, setFixedCost] = useState<number | string>('');
  const [laborCost, setLaborCost] = useState<number | string>('');

  // Modals & UI States
  const [isWattsGuideOpen, setIsWattsGuideOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [copiedQuote, setCopiedQuote] = useState(false);

  // Marketplace Simulation
  const [showMarketplace, setShowMarketplace] = useState(false);
  const [marketplacePlatform, setMarketplacePlatform] = useState<'shopee' | 'ml' | 'tiktok'>('shopee');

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

  // CALCULOS EM TEMPO REAL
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

  const formatBRL = (val: number) => `R$ ${val.toFixed(2).replace('.', ',')}`;

  const handleClearAll = () => {
    setProductName('');
    setFilamentPrice('');
    setFilamentUsed('');
    setPrintHours('');
    setPrintMinutes('');
    setFixedCost('');
    setLaborCost('');
    setCustomWatts('');
    setPrinterWatts('120');
    showToast('Calculadora reiniciada.');
  };

  const getQuoteSummaryText = () => {
    const name = productName.trim() || 'Peça em Impressão 3D';
    return (
`🛍️ *ORÇAMENTO DE IMPRESSÃO 3D*
----------------------------------------
📦 *Item:* ${name}
🧵 *Peso Estimado:* ${numFilamentUsed}g
⏱️ *Tempo de Impressão:* ${numHours}h ${numMinutes > 0 ? `${numMinutes}min` : ''}

💰 *VALOR TOTAL:* ${formatBRL(finalSalePrice)}

✨ Peça produzida em alta resolução com acabamento profissional.
Dúvidas ou alterações, estamos à disposição!`
    );
  };

  const handleCopyQuote = () => {
    const text = getQuoteSummaryText();
    navigator.clipboard.writeText(text);
    setCopiedQuote(true);
    showToast('Orçamento copiado para a área de transferência!');
    setTimeout(() => setCopiedQuote(false), 3000);
  };

  const handleSendWhatsAppQuote = () => {
    const text = getQuoteSummaryText();
    const phone = window.prompt('Informe o WhatsApp do cliente com DDD (ex: 31999998888) ou deixe em branco para escolher no WhatsApp:');
    const cleanPhone = phone ? phone.replace(/\D/g, '') : '';
    const url = cleanPhone 
      ? `https://wa.me/55${cleanPhone}?text=${encodeURIComponent(text)}`
      : `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  return (
    <div className={`min-h-screen w-full transition-colors duration-200 ${
      isDark ? 'bg-[#0b0f17] text-slate-100' : 'bg-[#f8fafc] text-slate-900'
    }`}>
      {/* Top Floating Navbar */}
      <header className={`w-full border-b sticky top-0 z-40 select-none backdrop-blur-md ${
        isDark ? 'bg-[#0f172a]/90 border-slate-800' : 'bg-white/90 border-slate-200 shadow-xs'
      }`}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center font-black text-sm shadow-md shadow-amber-500/20">
              3D
            </div>
            <div>
              <span className="font-extrabold text-sm sm:text-base tracking-tight block leading-tight">
                Controller <span className="text-amber-500">3D</span>
              </span>
              <span className="text-[10px] text-slate-400 font-medium block">
                Calculadora & Precificação Maker
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleClearAll}
              className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                isDark 
                  ? 'bg-slate-900 hover:bg-slate-800 text-slate-300 border-slate-700' 
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-300'
              }`}
              title="Limpar campos"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Limpar</span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              className={`p-2 rounded-xl border transition-all cursor-pointer flex items-center justify-center ${
                isDark 
                  ? 'bg-slate-900 hover:bg-slate-800 border-slate-800 text-amber-400' 
                  : 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-amber-600'
              }`}
              title={`Alternar para ${isDark ? 'Tema Claro' : 'Tema Escuro'}`}
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="p-4 sm:p-6 max-w-5xl mx-auto space-y-6 select-none font-sans">
        {/* Toast Alert */}
        {toastMsg && (
          <div className="fixed top-16 right-6 z-50 px-4 py-2.5 bg-amber-500 text-slate-950 text-xs font-bold rounded-xl shadow-2xl flex items-center gap-2 animate-in fade-in slide-in-from-top-2 no-print">
            <Check className="w-4 h-4 stroke-[3]" />
            <span>{toastMsg}</span>
          </div>
        )}

        {/* Hero Header */}
        <div className="relative text-center py-6 sm:py-8 overflow-hidden rounded-3xl bg-gradient-to-b from-amber-500/15 via-amber-500/5 to-transparent border border-amber-500/20">
          <div className="flex items-center justify-center gap-2 mb-2">
            <span className="px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-amber-500 text-slate-950 shadow-sm">
              ✨ Precificação 100% Precisa
            </span>
            <span className="text-xs text-amber-400 font-mono font-bold hidden sm:inline">
              • Sem Login • Rápido & Gratuito
            </span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
            Calculadora de Custos de Impressão 3D
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 max-w-xl mx-auto mt-1.5 px-4">
            Calcule o custo exato de material, energia elétrica, custos fixos e sua margem de lucro por peça.
          </p>

          {/* Atalho rápido de Filamentos */}
          <div className="mt-4 max-w-3xl mx-auto flex flex-wrap items-center justify-center gap-2 px-4">
            <span className="text-[11px] font-bold text-slate-400">Preenchimento rápido:</span>
            {filamentPresets.map((preset) => (
              <button
                key={preset.name}
                type="button"
                onClick={() => {
                  setFilamentPrice(preset.price);
                  setSpoolWeightGrams(preset.weight);
                  showToast(`Filamento ${preset.name} aplicado!`);
                }}
                className={`px-2.5 py-1 text-[11px] font-semibold rounded-xl border transition-all cursor-pointer ${
                  isDark 
                    ? 'bg-slate-900/80 hover:bg-slate-800 border-slate-700 text-slate-300' 
                    : 'bg-white hover:bg-slate-100 border-slate-300 text-slate-700 shadow-2xs'
                }`}
              >
                {preset.name.split(' ')[0]} ({formatBRL(preset.price)})
              </button>
            ))}
          </div>
        </div>

        {/* Identification */}
        <div className={`p-4 rounded-2xl border ${
          isDark ? 'bg-[#111827] border-slate-800' : 'bg-white border-slate-200 shadow-sm'
        }`}>
          <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">
            Nome da Peça ou Projeto (Opcional)
          </label>
          <input
            type="text"
            placeholder="Ex: Suporte para Headset, Vaso Decorativo, Engrenagem Robótica..."
            value={productName}
            onChange={(e) => setProductName(e.target.value)}
            className={`w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border focus:outline-none focus:border-amber-500 transition-colors ${
              isDark ? 'bg-slate-900 border-slate-700 text-white placeholder-slate-600' : 'bg-slate-50 border-slate-200 text-slate-900'
            }`}
          />
        </div>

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
                <span>🧵 1. Filamento / Material</span>
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                {costPerGram > 0 ? `${formatBRL(costPerGram)} / grama` : 'Material'}
              </span>
            </div>

            <p className="text-xs text-slate-400 mb-4">
              Informe o valor pago no rolo e a quantidade de filamento consumida nesta peça.
            </p>

            <div className="space-y-4">
              {/* Preço do Rolo */}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Preço pago pelo carretel (R$)
                  <span className="block text-[10px] font-normal text-slate-500">Valor total pago no rolo de filamento</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-2.5 text-xs font-mono font-bold text-slate-400">R$</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="Ex: 90.00"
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
                    <span className="text-[10px] text-cyan-400 font-mono font-semibold">Fatiador</span>
                  </div>
                  <div className="relative">
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      placeholder="0"
                      value={filamentUsed}
                      onChange={(e) => setFilamentUsed(e.target.value)}
                      className={`w-full pr-8 pl-3 py-2.5 text-sm font-mono font-bold rounded-xl border focus:outline-none focus:border-amber-500 transition-colors ${
                        isDark ? 'bg-slate-900 border-slate-700 text-white placeholder-slate-600' : 'bg-slate-50 border-slate-200 text-slate-900'
                      }`}
                    />
                    <span className="absolute right-3 top-2.5 text-xs font-bold text-slate-400">g</span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Peso do carretel
                  </label>
                  <select
                    value={spoolWeightGrams}
                    onChange={(e) => setSpoolWeightGrams(Number(e.target.value))}
                    className={`w-full px-3 py-2.5 text-xs font-bold rounded-xl border focus:outline-none focus:border-amber-500 transition-colors ${
                      isDark ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                    }`}
                  >
                    <option value={1000}>1 kg (1000g Padrão)</option>
                    <option value={500}>500 g (Carretel Meio)</option>
                    <option value={250}>250 g (Amostra / Flex)</option>
                    <option value={2000}>2 kg (Carretel Duplo)</option>
                  </select>
                </div>
              </div>

              {/* Subtotal do Material */}
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-between">
                <span className="text-xs font-semibold text-amber-300">Custo Total de Filamento:</span>
                <span className="text-sm font-mono font-bold text-amber-400">{formatBRL(totalFilamentCost)}</span>
              </div>
            </div>
          </div>

          {/* =========================================================================
              CARD 2: ⚡ ENERGIA ELÉTRICA & TEMPO DE MÁQUINA
             ========================================================================= */}
          <div className={`p-5 rounded-3xl border transition-all ${
            isDark ? 'bg-[#111827] border-slate-800' : 'bg-white border-slate-200 shadow-sm'
          }`}>
            <div className="flex items-center justify-between pb-2 mb-3 border-b border-slate-800">
              <h2 className="text-sm font-black uppercase tracking-wider text-cyan-400 flex items-center gap-2">
                <span>⚡ 2. Energia & Impressora</span>
              </h2>
              <button
                type="button"
                onClick={() => setIsWattsGuideOpen(true)}
                className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 flex items-center gap-1 cursor-pointer hover:bg-cyan-500/20"
              >
                <HelpCircle className="w-3 h-3" />
                <span>Como saber os Watts?</span>
              </button>
            </div>

            <p className="text-xs text-slate-400 mb-4">
              Informe o modelo da sua máquina e o tempo estimado de impressão pelo fatiador.
            </p>

            <div className="space-y-4">
              {/* Modelo / Watts */}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Modelo da Impressora (Potência Média)
                </label>
                <select
                  value={printerWatts}
                  onChange={(e) => setPrinterWatts(e.target.value)}
                  className={`w-full px-3 py-2.5 text-xs font-bold rounded-xl border focus:outline-none focus:border-amber-500 transition-colors ${
                    isDark ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                  }`}
                >
                  <option value="80">Bambu Lab A1 Mini (Média 80W)</option>
                  <option value="120">Creality Ender 3 / V2 / S1 (Média 120W)</option>
                  <option value="130">Bambu Lab P1S / X1C / A1 (Média 130W)</option>
                  <option value="150">Creality K1 / Sovol SV06 (Média 150W)</option>
                  <option value="200">K1 Max / Neptune 4 Plus (Média 200W)</option>
                  <option value="50">Impressora de Resina SLA (Média 50W)</option>
                  <option value="custom">Outro valor personalizado (Watts)...</option>
                </select>
              </div>

              {printerWatts === 'custom' && (
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Potência personalizada (Watts)</label>
                  <input
                    type="number"
                    placeholder="Ex: 120"
                    value={customWatts}
                    onChange={(e) => setCustomWatts(e.target.value)}
                    className={`w-full px-3 py-2 text-xs font-mono font-bold rounded-xl border focus:outline-none focus:border-amber-500 ${
                      isDark ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                    }`}
                  />
                </div>
              )}

              {/* Tempo de Impressão */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Horas</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={printHours}
                    onChange={(e) => setPrintHours(e.target.value)}
                    className={`w-full px-3 py-2.5 text-sm font-mono font-bold rounded-xl border focus:outline-none focus:border-amber-500 ${
                      isDark ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                    }`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Minutos</label>
                  <input
                    type="number"
                    min="0"
                    max="59"
                    placeholder="0"
                    value={printMinutes}
                    onChange={(e) => setPrintMinutes(e.target.value)}
                    className={`w-full px-3 py-2.5 text-sm font-mono font-bold rounded-xl border focus:outline-none focus:border-amber-500 ${
                      isDark ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                    }`}
                  />
                </div>
              </div>

              {/* Tarifa de Energia (kWh) */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-xs font-bold text-slate-300">
                    Custo do kWh (R$/kWh)
                  </label>
                  <span className="text-[10px] text-slate-500">Média Brasil: R$ 0,95</span>
                </div>
                <div className="relative">
                  <span className="absolute left-3.5 top-2.5 text-xs font-mono font-bold text-slate-400">R$</span>
                  <input
                    type="number"
                    step="0.05"
                    value={kwhPrice}
                    onChange={(e) => setKwhPrice(e.target.value)}
                    className={`w-full pl-10 pr-3 py-2.5 text-sm font-mono font-bold rounded-xl border focus:outline-none focus:border-amber-500 ${
                      isDark ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                    }`}
                  />
                </div>
              </div>

              {/* Subtotal da Energia */}
              <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-between">
                <span className="text-xs font-semibold text-cyan-300">Custo Total de Energia:</span>
                <span className="text-sm font-mono font-bold text-cyan-400">{formatBRL(totalEnergyCost)} ({energyKwhConsumed.toFixed(2)} kWh)</span>
              </div>
            </div>
          </div>

          {/* =========================================================================
              CARD 3: 📦 CUSTO FIXO & 🛠️ MÃO DE OBRA / LUCRO
             ========================================================================= */}
          <div className={`p-5 rounded-3xl border transition-all ${
            isDark ? 'bg-[#111827] border-slate-800' : 'bg-white border-slate-200 shadow-sm'
          }`}>
            <div className="flex items-center justify-between pb-2 mb-3 border-b border-slate-800">
              <h2 className="text-sm font-black uppercase tracking-wider text-emerald-400 flex items-center gap-2">
                <span>📦 3. Custos Fixos & Lucro</span>
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                Valor Agregado
              </span>
            </div>

            <p className="text-xs text-slate-400 mb-4">
              Adicione custos de embalagem, desgaste e a margem de lucro pelo seu trabalho.
            </p>

            <div className="space-y-4">
              {/* Custo Fixo / Embalagem / Desgaste */}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Custo Fixo por Peça (R$)
                  <span className="block text-[10px] font-normal text-slate-500">Fita, cola, caixa, lixa, desgaste de bico e margem para falhas</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-2.5 text-xs font-mono font-bold text-slate-400">R$</span>
                  <input
                    type="number"
                    step="0.50"
                    min="0"
                    placeholder="Ex: 2.00"
                    value={fixedCost}
                    onChange={(e) => setFixedCost(e.target.value)}
                    className={`w-full pl-10 pr-3 py-2.5 text-sm font-mono font-bold rounded-xl border focus:outline-none focus:border-amber-500 ${
                      isDark ? 'bg-slate-900 border-slate-700 text-white placeholder-slate-600' : 'bg-slate-50 border-slate-200 text-slate-900'
                    }`}
                  />
                </div>
              </div>

              {/* Mão de Obra / Lucro */}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Mão de Obra / Lucro Desejado (R$)
                  <span className="block text-[10px] font-normal text-slate-500">O valor do seu trabalho, acabamento e lucro líquido na peça</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-2.5 text-xs font-mono font-bold text-slate-400">R$</span>
                  <input
                    type="number"
                    step="1.00"
                    min="0"
                    placeholder="Ex: 15.00"
                    value={laborCost}
                    onChange={(e) => setLaborCost(e.target.value)}
                    className={`w-full pl-10 pr-3 py-2.5 text-sm font-mono font-bold rounded-xl border focus:outline-none focus:border-emerald-500 ${
                      isDark ? 'bg-slate-900 border-slate-700 text-emerald-400 placeholder-slate-600' : 'bg-slate-50 border-slate-200 text-emerald-800'
                    }`}
                  />
                </div>
              </div>

              {/* Custo de Produção Base */}
              <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700/80 flex items-center justify-between text-xs">
                <span className="text-slate-300">Custo Total de Fabricação:</span>
                <span className="font-mono font-bold text-slate-100">{formatBRL(baseProductionCost)}</span>
              </div>
            </div>
          </div>

          {/* =========================================================================
              CARD 4: 📊 PAINEL DE RESULTADO FINAL & EXPORTAÇÃO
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

              {/* Discriminativo */}
              <div className="space-y-2 py-3 border-b border-dashed border-slate-950/30 text-xs font-semibold">
                <div className="flex justify-between items-center opacity-90">
                  <span>🧵 Custo do Filamento:</span>
                  <span className="font-mono font-bold text-sm">{formatBRL(totalFilamentCost)}</span>
                </div>
                <div className="flex justify-between items-center opacity-90">
                  <span>⚡ Custo de Energia:</span>
                  <span className="font-mono font-bold text-sm">{formatBRL(totalEnergyCost)}</span>
                </div>
                <div className="flex justify-between items-center opacity-90">
                  <span>📦 Custos Fixos & Desgaste:</span>
                  <span className="font-mono font-bold text-sm">{formatBRL(numFixedCost)}</span>
                </div>
                <div className="flex justify-between items-center opacity-90">
                  <span>🛠️ Mão de Obra & Lucro:</span>
                  <span className="font-mono font-bold text-sm">{formatBRL(numLaborCost)}</span>
                </div>
              </div>

              {/* PREÇO DE VENDA RECOMENDADO EM DESTAQUE GIGANTE */}
              <div className="mt-4 p-4 rounded-2xl bg-slate-950/90 text-center border-2 border-slate-950 shadow-inner">
                <span className="text-[11px] font-extrabold uppercase tracking-widest text-amber-400 block mb-1">
                  PREÇO DE VENDA RECOMENDADO
                </span>
                <div className="text-3xl sm:text-4xl font-mono font-black text-amber-300 tracking-tight">
                  {formatBRL(finalSalePrice)}
                </div>
                <span className="text-[10px] text-slate-400 mt-1 block">
                  Custo de Fabricação Base: {formatBRL(baseProductionCost)}
                </span>
              </div>

              {/* Mini Métricas */}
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

            {/* Ações Rápidas de Orçamento */}
            <div className="space-y-2 pt-2">
              <button
                type="button"
                onClick={handleSendWhatsAppQuote}
                className="w-full py-3 px-4 rounded-xl bg-emerald-950 hover:bg-emerald-900 text-white text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer shadow-lg transition-all"
              >
                <Send className="w-4 h-4 text-emerald-400" />
                <span>Enviar Orçamento no WhatsApp</span>
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleCopyQuote}
                  className="py-2.5 px-3 rounded-xl bg-slate-950 hover:bg-slate-900 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow-md transition-all"
                >
                  <Copy className="w-3.5 h-3.5 text-amber-400" />
                  <span>{copiedQuote ? 'Copiado!' : 'Copiar Texto'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="py-2.5 px-3 rounded-xl bg-slate-950 hover:bg-slate-900 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow-md transition-all"
                >
                  <Printer className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Imprimir / PDF</span>
                </button>
              </div>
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
                <h3 className="text-sm font-bold text-white flex items-center gap-2 flex-wrap">
                  <span>Simulador de Taxas de Marketplaces (Shopee, Mercado Livre, TikTok)</span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 font-bold uppercase">Repasse Automático</span>
                </h3>
                <p className="text-xs text-slate-400">Calcule quanto cobrar para não perder lucro com taxas e frete grátis.</p>
              </div>
            </div>
            <button
              type="button"
              className="px-3 py-1.5 rounded-xl bg-slate-900 text-slate-300 hover:text-white text-xs font-bold cursor-pointer border border-slate-700 shrink-0 ml-2"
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
                  <span className="text-[10px] text-slate-500 block">Preço final com taxas inclusas</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Taxa da Plataforma</span>
                  <strong className="text-lg font-mono font-black text-rose-400">-{formatBRL(mpFeeAmount)}</strong>
                  <span className="text-[10px] text-slate-500 block">Comissão + Taxa fixa do marketplace</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Líquido na sua Conta</span>
                  <strong className="text-lg font-mono font-black text-emerald-400">{formatBRL(mpNetPayout)}</strong>
                  <span className="text-[10px] text-slate-500 block">Seu lucro líquido é 100% preservado</span>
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
                <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 space-y-1">
                  <strong className="text-amber-950 font-bold flex items-center gap-1.5 text-xs">
                    <Sparkles className="w-4 h-4 text-amber-600" />
                    <span>1. A Fonte NÃO consome a potência máxima o tempo todo!</span>
                  </strong>
                  <p className="text-slate-700">
                    Muitas impressoras vêm com uma fonte de <strong>350W</strong> (como a Ender 3 ou Bambu Lab P1S). No entanto, esse pico só ocorre nos <strong>primeiros 3 a 5 minutos</strong> de aquecimento inicial.
                  </p>
                  <p className="text-slate-700 font-semibold">
                    Durante a impressão em PLA, a máquina consome em média apenas <strong>80W a 130W</strong> porque a mesa apenas mantém a temperatura pulsando.
                  </p>
                </div>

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

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600">
                  💡 <strong>Dica Prática:</strong> Na grande maioria das impressões FDM em PLA, utilizar <strong>120W</strong> garante mais de 95% de precisão nos seus cálculos de energia.
                </div>
              </div>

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
      </main>
    </div>
  );
};
