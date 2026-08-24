import React, { useState, useEffect } from 'react';
import { 
  Package, 
  Layers, 
  Plus, 
  Trash2, 
  Edit3, 
  Check, 
  X, 
  Search, 
  DollarSign, 
  Scale, 
  Box, 
  Tag, 
  Truck, 
  Sparkles, 
  AlertTriangle, 
  Circle, 
  HelpCircle, 
  Calculator, 
  Save,
  BellRing
} from 'lucide-react';
import { FilamentSupplyItem, PackagingSupplyItem, HardwareSupplyItem } from '../../types';
import { DbService } from '../../services/dbService';

interface SuppliesManagementViewProps {
  isDark: boolean;
}

export const SuppliesManagementView: React.FC<SuppliesManagementViewProps> = ({ isDark }) => {
  const [activeCategory, setActiveCategory] = useState<'filaments' | 'packaging' | 'hardware' | 'calculator'>('filaments');
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Loaded State
  const [filaments, setFilaments] = useState<FilamentSupplyItem[]>([]);
  const [packagings, setPackagings] = useState<PackagingSupplyItem[]>([]);
  const [hardwares, setHardwares] = useState<HardwareSupplyItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAllSupplies();
  }, []);

  const loadAllSupplies = async () => {
    setLoading(true);
    try {
      const [fils, pkgs, hdws] = await Promise.all([
        DbService.getFilaments(),
        DbService.getPackaging(),
        DbService.getHardware(),
      ]);
      setFilaments(fils);
      setPackagings(pkgs);
      setHardwares(hdws);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  // --- 1. FORM FILAMENTOS ---
  const [filBrand, setFilBrand] = useState('');
  const [filMaterial, setFilMaterial] = useState<FilamentSupplyItem['materialType']>('PLA');
  const [filColorName, setFilColorName] = useState('');
  const [filColorHex, setFilColorHex] = useState('#3B82F6');
  const [filWeightGrams, setFilWeightGrams] = useState<number | string>(1000);
  const [filMinStockGrams, setFilMinStockGrams] = useState<number | string>(200);
  const [filPricePaid, setFilPricePaid] = useState<number | string>('');
  const [filSupplier, setFilSupplier] = useState('');
  const [filAmsSlot, setFilAmsSlot] = useState<string>('none');

  const numWeight = typeof filWeightGrams === 'number' ? filWeightGrams : parseFloat(filWeightGrams) || 1000;
  const numPrice = typeof filPricePaid === 'number' ? filPricePaid : parseFloat(filPricePaid) || 0;
  const numMinStock = typeof filMinStockGrams === 'number' ? filMinStockGrams : parseFloat(filMinStockGrams) || 200;

  const calculatedCostPerGram = numWeight > 0 ? Number((numPrice / numWeight).toFixed(4)) : 0;

  const handleAddFilament = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!filBrand.trim() || !filColorName.trim()) {
      showToast('Por favor, informe a marca e o nome da cor.');
      return;
    }

    const newFil: FilamentSupplyItem = {
      id: `fil-${Date.now()}`,
      brand: filBrand.trim(),
      materialType: filMaterial,
      colorName: filColorName.trim(),
      colorHex: filColorHex,
      weightTotalGrams: numWeight,
      weightRemainingGrams: numWeight,
      minStockAlertGrams: numMinStock,
      pricePaid: numPrice,
      costPerGram: calculatedCostPerGram,
      supplier: filSupplier.trim() || 'Fornecedor Padrão',
      purchaseDate: new Date().toLocaleDateString('pt-BR'),
      amsSlot: filAmsSlot === 'none' ? null : parseInt(filAmsSlot),
      status: 'Disponível',
    };

    try {
      await DbService.saveFilament(newFil);
      await loadAllSupplies();
      showToast(`Rolo de ${filMaterial} (${filColorName}) cadastrado com sucesso!`);
      setFilBrand('');
      setFilColorName('');
      setFilPricePaid('');
      setFilSupplier('');
    } catch (err) {
      showToast('Erro ao salvar filamento.');
    }
  };

  const handleUpdateFilamentMinStock = async (id: string, newMin: number) => {
    const item = filaments.find(f => f.id === id);
    if (!item) return;
    const isLow = item.weightRemainingGrams <= newMin;
    const updated: FilamentSupplyItem = {
      ...item,
      minStockAlertGrams: newMin,
      status: isLow ? 'Acabando' : 'Disponível',
    };
    await DbService.saveFilament(updated);
    await loadAllSupplies();
    showToast('Limite mínimo de estoque atualizado!');
  };

  const handleUpdateFilamentRemaining = async (id: string, newWeight: number) => {
    const item = filaments.find(f => f.id === id);
    if (!item) return;
    const isLow = newWeight <= item.minStockAlertGrams;
    const updated: FilamentSupplyItem = {
      ...item,
      weightRemainingGrams: newWeight,
      status: isLow ? 'Acabando' : 'Disponível',
    };
    await DbService.saveFilament(updated);
    await loadAllSupplies();
  };

  const handleDeleteFilament = async (id: string, name: string) => {
    await DbService.deleteFilament(id);
    await loadAllSupplies();
    showToast(`Filamento "${name}" removido.`);
  };

  // --- 2. FORM EMBALAGENS ---
  const [pkgName, setPkgName] = useState('');
  const [pkgCategory, setPkgCategory] = useState<PackagingSupplyItem['category']>('Caixa');
  const [pkgQty, setPkgQty] = useState<number | string>(50);
  const [pkgMinAlert, setPkgMinAlert] = useState<number | string>(10);
  const [pkgPrice, setPkgPrice] = useState<number | string>('');
  const [pkgSupplier, setPkgSupplier] = useState('');

  const numPkgQty = typeof pkgQty === 'number' ? pkgQty : parseInt(pkgQty) || 1;
  const numPkgPrice = typeof pkgPrice === 'number' ? pkgPrice : parseFloat(pkgPrice) || 0;
  const numPkgMinAlert = typeof pkgMinAlert === 'number' ? pkgMinAlert : parseInt(pkgMinAlert) || 10;
  const calculatedPkgUnitCost = numPkgQty > 0 ? Number((numPkgPrice / numPkgQty).toFixed(2)) : 0;

  const handleAddPackaging = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pkgName.trim()) {
      showToast('Por favor, informe a descrição da embalagem.');
      return;
    }

    const newPkg: PackagingSupplyItem = {
      id: `pkg-${Date.now()}`,
      name: pkgName.trim(),
      category: pkgCategory,
      packageQuantity: numPkgQty,
      packagePricePaid: numPkgPrice,
      unitCost: calculatedPkgUnitCost,
      stockQuantity: numPkgQty,
      minStockAlert: numPkgMinAlert,
      supplier: pkgSupplier.trim() || 'Fornecedor',
    };

    const updated = [newPkg, ...packagings];
    setPackagings(updated);
    await DbService.savePackaging(updated);
    showToast(`Embalagem "${pkgName}" cadastrada com sucesso!`);
    setPkgName('');
    setPkgPrice('');
    setPkgSupplier('');
  };

  const handleDeletePackaging = async (id: string) => {
    const updated = packagings.filter(p => p.id !== id);
    setPackagings(updated);
    await DbService.savePackaging(updated);
    showToast('Embalagem removida.');
  };

  // --- 3. FORM ACESSÓRIOS & FERRAGENS ---
  const [hdwName, setHdwName] = useState('');
  const [hdwCategory, setHdwCategory] = useState<HardwareSupplyItem['category']>('Chaveiro');
  const [hdwQty, setHdwQty] = useState<number | string>(100);
  const [hdwMinAlert, setHdwMinAlert] = useState<number | string>(20);
  const [hdwPrice, setHdwPrice] = useState<number | string>('');
  const [hdwSupplier, setHdwSupplier] = useState('');

  const numHdwQty = typeof hdwQty === 'number' ? hdwQty : parseInt(hdwQty) || 1;
  const numHdwPrice = typeof hdwPrice === 'number' ? hdwPrice : parseFloat(hdwPrice) || 0;
  const numHdwMinAlert = typeof hdwMinAlert === 'number' ? hdwMinAlert : parseInt(hdwMinAlert) || 20;
  const calculatedHdwUnitCost = numHdwQty > 0 ? Number((numHdwPrice / numHdwQty).toFixed(2)) : 0;

  const handleAddHardware = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hdwName.trim()) {
      showToast('Por favor, informe a descrição do acessório.');
      return;
    }

    const newHdw: HardwareSupplyItem = {
      id: `hdw-${Date.now()}`,
      name: hdwName.trim(),
      category: hdwCategory,
      packageQuantity: numHdwQty,
      packagePricePaid: numHdwPrice,
      unitCost: calculatedHdwUnitCost,
      stockQuantity: numHdwQty,
      minStockAlert: numHdwMinAlert,
      supplier: hdwSupplier.trim() || 'Fornecedor',
    };

    const updated = [newHdw, ...hardwares];
    setHardwares(updated);
    await DbService.saveHardware(updated);
    showToast(`Acessório "${hdwName}" cadastrado com sucesso!`);
    setHdwName('');
    setHdwPrice('');
    setHdwSupplier('');
  };

  const handleDeleteHardware = async (id: string) => {
    const updated = hardwares.filter(h => h.id !== id);
    setHardwares(updated);
    await DbService.saveHardware(updated);
    showToast('Acessório removido.');
  };

  // --- 4. CALCULADORA DE PACOTE DE ENVIO ---
  const [calcBoxId, setCalcBoxId] = useState('none');
  const [calcBubbleMeters, setCalcBubbleMeters] = useState(1.0);
  const [calcUseZiplock, setCalcUseZiplock] = useState(true);
  const [calcUseCard, setCalcUseCard] = useState(true);
  const [calcUseTape, setCalcUseTape] = useState(true);

  const selectedBox = packagings.find(p => p.id === calcBoxId);
  const boxCost = selectedBox ? selectedBox.unitCost : 0;
  const bubbleCost = calcBubbleMeters * 0.70;
  const ziplockCost = calcUseZiplock ? 0.28 : 0;
  const cardCost = calcUseCard ? 0.30 : 0;
  const tapeCost = calcUseTape ? 0.20 : 0;

  const totalPackagingCost = Number((boxCost + bubbleCost + ziplockCost + cardCost + tapeCost).toFixed(2));

  const formatBRL = (val: number) => `R$ ${val.toFixed(2).replace('.', ',')}`;

  const handleLoadDemo = async () => {
    await DbService.loadDemoData();
    await loadAllSupplies();
    showToast('Insumos de demonstração carregados com sucesso!');
  };

  // Counts of low stock items
  const lowStockFilaments = filaments.filter(f => f.weightRemainingGrams <= f.minStockAlertGrams);
  const lowStockPackagings = packagings.filter(p => p.stockQuantity <= p.minStockAlert);
  const lowStockHardwares = hardwares.filter(h => h.stockQuantity <= h.minStockAlert);
  const totalAlertsCount = lowStockFilaments.length + lowStockPackagings.length + lowStockHardwares.length;

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6 select-none font-sans">
      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed top-16 right-6 z-50 px-4 py-2.5 bg-amber-500 text-slate-950 text-xs font-bold rounded-xl shadow-2xl flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
          <Check className="w-4 h-4 stroke-[3]" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Low Stock Warning Alert Banner */}
      {totalAlertsCount > 0 && (
        <div className="p-4 rounded-2xl bg-rose-950/80 border border-rose-600/80 text-rose-100 flex flex-wrap items-center justify-between gap-3 shadow-lg shadow-rose-950/40">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-rose-600 text-white font-bold flex-shrink-0 animate-pulse">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <strong className="text-sm block font-bold text-white">
                ⚠️ Alerta de Reposição: {totalAlertsCount} insumo(s) abaixo da quantidade mínima!
              </strong>
              <p className="text-xs text-rose-200 mt-0.5">
                {lowStockFilaments.map(f => `${f.colorName} (${f.weightRemainingGrams}g restantes)`).join(' • ')}
              </p>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full bg-rose-600 text-white text-xs font-bold font-mono">
            REPOR ESTOQUE
          </span>
        </div>
      )}

      {/* Top Header */}
      <div className={`p-5 rounded-2xl border flex flex-wrap items-center justify-between gap-4 ${
        isDark ? 'bg-[#111827] border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900 shadow-sm'
      }`}>
        <div>
          <div className="flex items-center gap-2.5">
            <span className="p-1.5 rounded-lg bg-amber-500/20 text-amber-400">
              <Package className="w-5 h-5" />
            </span>
            <h1 className="text-lg sm:text-xl font-bold tracking-tight">
              Gestão de Insumos & Alerta de Estoque Mínimo
            </h1>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-mono font-bold">
              ESTOQUE ATIVO
            </span>
          </div>
          <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            Defina o estoque mínimo desejado para cada carretel e embalagem. O sistema avisará automaticamente quando for hora de comprar!
          </p>
        </div>

        {/* Navigation Pills */}
        <div className="flex items-center flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setActiveCategory('filaments')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeCategory === 'filaments'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-950/40 font-extrabold'
                : 'bg-slate-800 text-slate-300 hover:text-white border border-slate-700'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>🧵 Filamentos ({filaments.length})</span>
            {lowStockFilaments.length > 0 && (
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveCategory('packaging')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeCategory === 'packaging'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-950/40 font-extrabold'
                : 'bg-slate-800 text-slate-300 hover:text-white border border-slate-700'
            }`}
          >
            <Box className="w-3.5 h-3.5" />
            <span>📦 Embalagens ({packagings.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveCategory('hardware')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeCategory === 'hardware'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-950/40 font-extrabold'
                : 'bg-slate-800 text-slate-300 hover:text-white border border-slate-700'
            }`}
          >
            <Tag className="w-3.5 h-3.5" />
            <span>🔩 Acessórios ({hardwares.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveCategory('calculator')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeCategory === 'calculator'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-950/40 font-extrabold'
                : 'bg-slate-800 text-slate-300 hover:text-white border border-slate-700'
            }`}
          >
            <Calculator className="w-3.5 h-3.5" />
            <span>🧮 Calculadora de Embalagem</span>
          </button>
        </div>
      </div>

      {/* TAB 1: FILAMENTOS */}
      {activeCategory === 'filaments' && (
        <div className="space-y-6">
          <div className={`p-5 sm:p-6 rounded-2xl border transition-all ${
            isDark ? 'bg-[#111827] border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900 shadow-sm'
          }`}>
            <h2 className="text-base font-bold tracking-tight mb-4 flex items-center gap-2">
              <Plus className="w-4 h-4 text-amber-400" />
              <span>Cadastrar Compra de Filamento & Limite de Alerta</span>
            </h2>

            <form onSubmit={handleAddFilament} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Marca</label>
                  <input
                    type="text"
                    required
                    value={filBrand}
                    onChange={(e) => setFilBrand(e.target.value)}
                    placeholder="Ex: Bambu Lab / Voolt3D"
                    className={`w-full px-3 py-2 text-xs rounded-xl border ${isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Material</label>
                  <select
                    value={filMaterial}
                    onChange={(e) => setFilMaterial(e.target.value as any)}
                    className={`w-full px-3 py-2 text-xs rounded-xl border ${isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
                  >
                    <option value="PLA">PLA Basic</option>
                    <option value="PLA Matte">PLA Matte (Fosco)</option>
                    <option value="PLA Silk">PLA Silk (Brilhante)</option>
                    <option value="PETG">PETG Reforçado</option>
                    <option value="ABS">ABS / ASA</option>
                    <option value="TPU">TPU Flexível</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Nome da Cor</label>
                  <input
                    type="text"
                    required
                    value={filColorName}
                    onChange={(e) => setFilColorName(e.target.value)}
                    placeholder="Ex: Verde Militar / Preto"
                    className={`w-full px-3 py-2 text-xs rounded-xl border ${isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Peso Total (g)</label>
                  <input
                    type="number"
                    min="100"
                    step="50"
                    value={filWeightGrams}
                    onChange={(e) => setFilWeightGrams(e.target.value)}
                    className={`w-full px-3 py-2 text-xs font-mono rounded-xl border ${isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-rose-400 mb-1">⚠️ Alerta Mínimo (g)</label>
                  <input
                    type="number"
                    min="50"
                    step="50"
                    value={filMinStockGrams}
                    onChange={(e) => setFilMinStockGrams(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono font-bold rounded-xl border border-rose-500/60 text-rose-400 bg-rose-950/30"
                    title="O sistema emitirá alerta quando o rolo tiver menos que este peso"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Preço Pago (R$)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={filPricePaid}
                    onChange={(e) => setFilPricePaid(e.target.value)}
                    placeholder="0.00"
                    className={`w-full px-3 py-2 text-xs font-mono rounded-xl border ${isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Slot AMS Lite</label>
                  <select
                    value={filAmsSlot}
                    onChange={(e) => setFilAmsSlot(e.target.value)}
                    className={`w-full px-3 py-2 text-xs rounded-xl border ${isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
                  >
                    <option value="none">Avulso</option>
                    <option value="1">Slot 1 (AMS)</option>
                    <option value="2">Slot 2 (AMS)</option>
                    <option value="3">Slot 3 (AMS)</option>
                    <option value="4">Slot 4 (AMS)</option>
                  </select>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[#1e293b] border border-slate-700 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                  <span className="text-slate-300">Custo por grama calculado:</span>
                  <strong className="text-base font-mono text-emerald-400">R$ {calculatedCostPerGram.toFixed(3)} / grama</strong>
                </div>

                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md shadow-amber-950/40 transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4 stroke-[3]" />
                  <span>Cadastrar Filamento</span>
                </button>
              </div>
            </form>
          </div>

          <div className={`p-5 sm:p-6 rounded-2xl border transition-all ${
            isDark ? 'bg-[#111827] border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900 shadow-sm'
          }`}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold tracking-tight">
                Carretéis & Bobinas no Estoque ({filaments.length})
              </h2>
            </div>

            {filaments.length === 0 ? (
              <div className="py-10 text-center flex flex-col items-center justify-center">
                <Layers className="w-8 h-8 text-slate-500 mb-2" />
                <p className="text-xs text-slate-400 mb-3">Nenhum filamento cadastrado no estoque.</p>
                <button
                  type="button"
                  onClick={handleLoadDemo}
                  className="px-4 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-400 text-xs font-semibold flex items-center gap-1.5 cursor-pointer border border-slate-700"
                >
                  <Sparkles className="w-3.5 h-3.5" /> Carregar filamentos de exemplo
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className={`border-b ${isDark ? 'border-slate-800 text-slate-400 font-bold' : 'border-slate-200 text-slate-600 font-bold'}`}>
                    <tr>
                      <th className="py-3 px-3">MARCA & MATERIAL</th>
                      <th className="py-3 px-3">COR</th>
                      <th className="py-3 px-3 text-center">SLOT AMS</th>
                      <th className="py-3 px-3 text-center">RESTANTE (EDITÁVEL)</th>
                      <th className="py-3 px-3 text-center">MÍNIMO ALERTA</th>
                      <th className="py-3 px-3 text-right">PREÇO PAGO</th>
                      <th className="py-3 px-3 text-right">CUSTO / G</th>
                      <th className="py-3 px-3 text-center">STATUS</th>
                      <th className="py-3 px-3 text-center">AÇÃO</th>
                    </tr>
                  </thead>
                  <tbody className={`divide-y ${isDark ? 'divide-slate-800/60' : 'divide-slate-200'}`}>
                    {filaments.map((f) => {
                      const isLow = f.weightRemainingGrams <= f.minStockAlertGrams;
                      return (
                        <tr 
                          key={f.id} 
                          className={`transition-colors ${
                            isLow 
                              ? 'bg-rose-950/30 hover:bg-rose-950/50' 
                              : isDark 
                              ? 'hover:bg-slate-800/40' 
                              : 'hover:bg-slate-50'
                          }`}
                        >
                          <td className="py-3 px-3 font-semibold text-slate-200">
                            <div>
                              <span>{f.brand}</span>
                              <span className="text-[10px] text-slate-400 block font-normal">{f.materialType} • {f.supplier}</span>
                            </div>
                          </td>
                          <td className="py-3 px-3 text-slate-300">
                            <div className="flex items-center gap-2">
                              <span 
                                className="w-3.5 h-3.5 rounded-full border border-slate-600 shadow-xs flex-shrink-0"
                                style={{ backgroundColor: f.colorHex }} 
                              />
                              <span>{f.colorName}</span>
                            </div>
                          </td>
                          <td className="py-3 px-3 text-center">
                            {f.amsSlot ? (
                              <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-400 font-mono font-bold text-[10px]">
                                AMS {f.amsSlot}
                              </span>
                            ) : (
                              <span className="text-slate-500 text-[11px]">-</span>
                            )}
                          </td>
                          <td className="py-3 px-3 text-center">
                            <div className="inline-flex items-center gap-1 font-mono">
                              <input
                                type="number"
                                step="50"
                                min="0"
                                max={f.weightTotalGrams}
                                value={f.weightRemainingGrams}
                                onChange={(e) => handleUpdateFilamentRemaining(f.id, parseInt(e.target.value) || 0)}
                                className={`w-16 px-1.5 py-0.5 text-center font-bold rounded-lg border text-xs ${
                                  isLow ? 'bg-rose-900/60 border-rose-500 text-rose-200' : 'bg-slate-900 border-slate-700 text-white'
                                }`}
                              />
                              <span className="text-[10px] text-slate-500">/ {f.weightTotalGrams}g</span>
                            </div>
                          </td>
                          <td className="py-3 px-3 text-center">
                            <input
                              type="number"
                              step="50"
                              min="50"
                              value={f.minStockAlertGrams}
                              onChange={(e) => handleUpdateFilamentMinStock(f.id, parseInt(e.target.value) || 200)}
                              className="w-16 px-1.5 py-0.5 text-center font-mono font-bold rounded-lg bg-slate-900 border border-slate-700 text-rose-400 text-xs"
                              title="Alterar limite mínimo de alerta"
                            />
                            <span className="text-[10px] text-slate-500 ml-1">g</span>
                          </td>
                          <td className="py-3 px-3 text-right font-mono font-semibold text-slate-200">
                            {formatBRL(f.pricePaid)}
                          </td>
                          <td className="py-3 px-3 text-right font-mono font-bold text-emerald-400">
                            R$ {f.costPerGram.toFixed(3)}
                          </td>
                          <td className="py-3 px-3 text-center">
                            {isLow ? (
                              <span className="px-2.5 py-0.5 rounded-full font-extrabold text-[10px] bg-rose-600 text-white animate-pulse shadow-sm">
                                ⚠️ ESTOQUE BAIXO
                              </span>
                            ) : (
                              <span className="px-2.5 py-0.5 rounded-full font-bold text-[10px] bg-emerald-500/20 text-emerald-400">
                                Disponível
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-3 text-center">
                            <button
                              type="button"
                              onClick={() => handleDeleteFilament(f.id, f.colorName)}
                              className="p-1 rounded-lg text-rose-500 hover:bg-rose-950/40 cursor-pointer"
                              title="Excluir filamento"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: EMBALAGENS */}
      {activeCategory === 'packaging' && (
        <div className="space-y-6">
          <div className={`p-5 sm:p-6 rounded-2xl border transition-all ${
            isDark ? 'bg-[#111827] border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900 shadow-sm'
          }`}>
            <h2 className="text-base font-bold tracking-tight mb-4 flex items-center gap-2">
              <Plus className="w-4 h-4 text-amber-400" />
              <span>Cadastrar Embalagem (Caixas, Sacos, Proteção)</span>
            </h2>

            <form onSubmit={handleAddPackaging} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                <div className="lg:col-span-2">
                  <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Descrição</label>
                  <input
                    type="text"
                    required
                    value={pkgName}
                    onChange={(e) => setPkgName(e.target.value)}
                    placeholder="Ex: Caixa de Papelão P (16x11x6 cm)"
                    className={`w-full px-3 py-2 text-xs rounded-xl border ${isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Categoria</label>
                  <select
                    value={pkgCategory}
                    onChange={(e) => setPkgCategory(e.target.value as any)}
                    className={`w-full px-3 py-2 text-xs rounded-xl border ${isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
                  >
                    <option value="Caixa">Caixa</option>
                    <option value="Saco">Saco / Ziplock</option>
                    <option value="Proteção">Proteção / Bolha</option>
                    <option value="Brinde">Cartão / Brinde</option>
                    <option value="Fita">Fita / Lacre</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Qtd Comprada</label>
                  <input
                    type="number"
                    min="1"
                    value={pkgQty}
                    onChange={(e) => setPkgQty(e.target.value)}
                    className={`w-full px-3 py-2 text-xs font-mono rounded-xl border ${isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Valor Total Pago (R$)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={pkgPrice}
                    onChange={(e) => setPkgPrice(e.target.value)}
                    placeholder="0.00"
                    className={`w-full px-3 py-2 text-xs font-mono rounded-xl border ${isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md shadow-amber-950/40 transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4 stroke-[3]" />
                  <span>Cadastrar Embalagem</span>
                </button>
              </div>
            </form>
          </div>

          <div className={`p-5 sm:p-6 rounded-2xl border transition-all ${
            isDark ? 'bg-[#111827] border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900 shadow-sm'
          }`}>
            <h2 className="text-base font-bold tracking-tight mb-4">
              Embalagens Cadastradas ({packagings.length})
            </h2>

            {packagings.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-6">Nenhuma embalagem cadastrada.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className={`border-b ${isDark ? 'border-slate-800 text-slate-400 font-bold' : 'border-slate-200 text-slate-600 font-bold'}`}>
                    <tr>
                      <th className="py-3 px-3">DESCRIÇÃO</th>
                      <th className="py-3 px-3">CATEGORIA</th>
                      <th className="py-3 px-3 text-center">ESTOQUE DISPONÍVEL</th>
                      <th className="py-3 px-3 text-center">ALERTA MÍNIMO</th>
                      <th className="py-3 px-3 text-right">VALOR PAGO</th>
                      <th className="py-3 px-3 text-right">CUSTO UNITÁRIO</th>
                      <th className="py-3 px-3 text-center">AÇÃO</th>
                    </tr>
                  </thead>
                  <tbody className={`divide-y ${isDark ? 'divide-slate-800/60' : 'divide-slate-200'}`}>
                    {packagings.map((p) => (
                      <tr key={p.id} className={isDark ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50'}>
                        <td className="py-3 px-3 font-semibold text-slate-200">{p.name}</td>
                        <td className="py-3 px-3 text-slate-400">{p.category}</td>
                        <td className="py-3 px-3 text-center font-mono font-bold text-amber-400">{p.stockQuantity} un</td>
                        <td className="py-3 px-3 text-center font-mono font-bold text-rose-400">{p.minStockAlert} un</td>
                        <td className="py-3 px-3 text-right font-mono text-slate-300">{formatBRL(p.packagePricePaid)}</td>
                        <td className="py-3 px-3 text-right font-mono font-bold text-emerald-400">{formatBRL(p.unitCost)}</td>
                        <td className="py-3 px-3 text-center">
                          <button
                            type="button"
                            onClick={() => handleDeletePackaging(p.id)}
                            className="p-1 rounded-lg text-rose-500 hover:bg-rose-950/40 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: ACESSÓRIOS & FERRAGENS */}
      {activeCategory === 'hardware' && (
        <div className="space-y-6">
          <div className={`p-5 sm:p-6 rounded-2xl border transition-all ${
            isDark ? 'bg-[#111827] border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900 shadow-sm'
          }`}>
            <h2 className="text-base font-bold tracking-tight mb-4 flex items-center gap-2">
              <Plus className="w-4 h-4 text-amber-400" />
              <span>Cadastrar Acessório / Ferragem</span>
            </h2>

            <form onSubmit={handleAddHardware} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                <div className="lg:col-span-2">
                  <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Descrição</label>
                  <input
                    type="text"
                    required
                    value={hdwName}
                    onChange={(e) => setHdwName(e.target.value)}
                    placeholder="Ex: Argola para Chaveiro 25mm"
                    className={`w-full px-3 py-2 text-xs rounded-xl border ${isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Categoria</label>
                  <select
                    value={hdwCategory}
                    onChange={(e) => setHdwCategory(e.target.value as any)}
                    className={`w-full px-3 py-2 text-xs rounded-xl border ${isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
                  >
                    <option value="Chaveiro">Chaveiro</option>
                    <option value="Fixação">Fixação / Parafuso</option>
                    <option value="Ímã">Ímã</option>
                    <option value="Mecânico">Mecânico / Rolamento</option>
                    <option value="Outro">Outro</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Qtd Comprada</label>
                  <input
                    type="number"
                    min="1"
                    value={hdwQty}
                    onChange={(e) => setHdwQty(e.target.value)}
                    className={`w-full px-3 py-2 text-xs font-mono rounded-xl border ${isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Valor Total Pago (R$)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={hdwPrice}
                    onChange={(e) => setHdwPrice(e.target.value)}
                    placeholder="0.00"
                    className={`w-full px-3 py-2 text-xs font-mono rounded-xl border ${isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md shadow-amber-950/40 transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4 stroke-[3]" />
                  <span>Cadastrar Acessório</span>
                </button>
              </div>
            </form>
          </div>

          <div className={`p-5 sm:p-6 rounded-2xl border transition-all ${
            isDark ? 'bg-[#111827] border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900 shadow-sm'
          }`}>
            <h2 className="text-base font-bold tracking-tight mb-4">
              Acessórios em Estoque ({hardwares.length})
            </h2>

            {hardwares.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-6">Nenhum acessório cadastrado.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className={`border-b ${isDark ? 'border-slate-800 text-slate-400 font-bold' : 'border-slate-200 text-slate-600 font-bold'}`}>
                    <tr>
                      <th className="py-3 px-3">DESCRIÇÃO</th>
                      <th className="py-3 px-3">CATEGORIA</th>
                      <th className="py-3 px-3 text-center">ESTOQUE DISPONÍVEL</th>
                      <th className="py-3 px-3 text-center">ALERTA MÍNIMO</th>
                      <th className="py-3 px-3 text-right">VALOR PAGO</th>
                      <th className="py-3 px-3 text-right">CUSTO POR PEÇA</th>
                      <th className="py-3 px-3 text-center">AÇÃO</th>
                    </tr>
                  </thead>
                  <tbody className={`divide-y ${isDark ? 'divide-slate-800/60' : 'divide-slate-200'}`}>
                    {hardwares.map((h) => (
                      <tr key={h.id} className={isDark ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50'}>
                        <td className="py-3 px-3 font-semibold text-slate-200">{h.name}</td>
                        <td className="py-3 px-3 text-slate-400">{h.category}</td>
                        <td className="py-3 px-3 text-center font-mono font-bold text-cyan-400">{h.stockQuantity} un</td>
                        <td className="py-3 px-3 text-center font-mono font-bold text-rose-400">{h.minStockAlert} un</td>
                        <td className="py-3 px-3 text-right font-mono text-slate-300">{formatBRL(h.packagePricePaid)}</td>
                        <td className="py-3 px-3 text-right font-mono font-bold text-emerald-400">{formatBRL(h.unitCost)}</td>
                        <td className="py-3 px-3 text-center">
                          <button
                            type="button"
                            onClick={() => handleDeleteHardware(h.id)}
                            className="p-1 rounded-lg text-rose-500 hover:bg-rose-950/40 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: CALCULADORA DE EMBALAGEM */}
      {activeCategory === 'calculator' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className={`lg:col-span-7 p-5 sm:p-6 rounded-2xl border ${
            isDark ? 'bg-[#111827] border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
          } space-y-4`}>
            <h2 className="text-base font-bold tracking-tight flex items-center gap-2">
              <Calculator className="w-5 h-5 text-amber-400" />
              <span>Calculadora de Custo de Embalagem por Pedido</span>
            </h2>
            <p className="text-xs text-slate-400">
              Selecione o que você inclui em cada envio para saber exatamente quanto cobrar ou embutir na precificação
            </p>

            <div className="space-y-3 pt-2 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1">Caixa de Papelão</label>
                <select
                  value={calcBoxId}
                  onChange={(e) => setCalcBoxId(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl border ${isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
                >
                  <option value="none">Nenhuma Caixa (Apenas Saquinho)</option>
                  {packagings.filter(p => p.category === 'Caixa').map(p => (
                    <option key={p.id} value={p.id}>
                      {p.name} — {formatBRL(p.unitCost)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1">
                  Plástico Bolha (Metros por caixa)
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="0"
                    max="3"
                    step="0.5"
                    value={calcBubbleMeters}
                    onChange={(e) => setCalcBubbleMeters(parseFloat(e.target.value))}
                    className="flex-1 accent-amber-500"
                  />
                  <span className="font-mono font-bold text-slate-200 w-16 text-right">
                    {calcBubbleMeters} m ({formatBRL(calcBubbleMeters * 0.70)})
                  </span>
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-800">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={calcUseZiplock}
                    onChange={(e) => setCalcUseZiplock(e.target.checked)}
                    className="rounded accent-amber-500 w-4 h-4"
                  />
                  <span>Saquinho Ziplock de Proteção (+R$ 0,28)</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={calcUseCard}
                    onChange={(e) => setCalcUseCard(e.target.checked)}
                    className="rounded accent-amber-500 w-4 h-4"
                  />
                  <span>Cartão de Agradecimento + Cuidados (+R$ 0,30)</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={calcUseTape}
                    onChange={(e) => setCalcUseTape(e.target.checked)}
                    className="rounded accent-amber-500 w-4 h-4"
                  />
                  <span>Fita Adesiva / Lacre Frágil (+R$ 0,20)</span>
                </label>
              </div>
            </div>
          </div>

          <div className={`lg:col-span-5 p-5 sm:p-6 rounded-2xl border flex flex-col justify-between ${
            isDark ? 'bg-[#111827] border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
          }`}>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-amber-500 mb-3">
                Resumo do Custo de Embalagem
              </h3>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between text-slate-300">
                  <span>Caixa:</span>
                  <strong className="font-mono">{formatBRL(boxCost)}</strong>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Plástico Bolha ({calcBubbleMeters}m):</span>
                  <strong className="font-mono">{formatBRL(bubbleCost)}</strong>
                </div>
                {calcUseZiplock && (
                  <div className="flex justify-between text-slate-300">
                    <span>Saquinho Ziplock:</span>
                    <strong className="font-mono">R$ 0,28</strong>
                  </div>
                )}
                {calcUseCard && (
                  <div className="flex justify-between text-slate-300">
                    <span>Cartão de Agradecimento:</span>
                    <strong className="font-mono">R$ 0,30</strong>
                  </div>
                )}
                {calcUseTape && (
                  <div className="flex justify-between text-slate-300">
                    <span>Fita & Lacre:</span>
                    <strong className="font-mono">R$ 0,20</strong>
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-gradient-to-r from-emerald-950/80 to-slate-900 border border-emerald-500/40 mt-4">
              <span className="text-[10px] font-bold uppercase text-emerald-400 block">
                CUSTO TOTAL DE EMBALAGEM / ENVIO:
              </span>
              <p className="text-2xl font-extrabold font-mono text-white mt-1">
                {formatBRL(totalPackagingCost)}
              </p>
              <span className="text-[10px] text-slate-400 block mt-1">
                Valor a ser inserido no campo "Embalagem" da Calculadora de Precificação
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
