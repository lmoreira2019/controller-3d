import React, { useState, useEffect } from 'react';
import { 
  Package, 
  Plus, 
  Search, 
  Edit3, 
  Trash2, 
  Check, 
  X, 
  Save, 
  Layers, 
  Calculator,
  Tag,
  Sparkles,
  RefreshCw,
  Crown
} from 'lucide-react';
import { ProductItemData, TopProductItem } from '../../types';
import { DbService } from '../../services/dbService';
import { StorageService } from '../../services/storageService';
import { DemoUpgradeModal } from '../common/DemoUpgradeModal';

interface ProductCatalogViewProps {
  isDark: boolean;
  onSelectProduct?: (p: TopProductItem) => void;
}

export const ProductCatalogView: React.FC<ProductCatalogViewProps> = ({
  isDark,
  onSelectProduct,
}) => {
  const isDemo = StorageService.isDemoMode();
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);

  // Form State - Start with clean/neutral inputs
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [timeHours, setTimeHours] = useState<number | string>('');
  const [timeMinutes, setTimeMinutes] = useState<number | string>('');
  const [weightGrams, setWeightGrams] = useState<number | string>('');
  const [accessoryCost, setAccessoryCost] = useState<number | string>('');

  // Edit mode state
  const [editingId, setEditingId] = useState<string | null>(null);

  // Search & Toast
  const [searchTerm, setSearchTerm] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [products, setProducts] = useState<ProductItemData[]>([]);
  const [loading, setLoading] = useState(true);

  // Load products on mount
  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    setLoading(true);
    try {
      const data = await DbService.getProducts();
      setProducts(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  // Auto-calculated fields
  const numHours = typeof timeHours === 'number' ? timeHours : parseFloat(String(timeHours).replace(',', '.')) || 0;
  const numMinutes = typeof timeMinutes === 'number' ? timeMinutes : parseFloat(String(timeMinutes).replace(',', '.')) || 0;
  const numTime = numHours + (numMinutes / 60);
  const numWeight = typeof weightGrams === 'number' ? weightGrams : parseFloat(String(weightGrams).replace(',', '.')) || 0;
  const numAccessory = typeof accessoryCost === 'number' ? accessoryCost : parseFloat(String(accessoryCost).replace(',', '.')) || 0;

  // Formula: Custo = Peso * 0.10 + Tempo * 0.01 + Acessório (R$ 0,10/g = R$ 100/kg)
  const autoCost = Number(((numWeight * 0.10) + (numTime * 0.01) + numAccessory).toFixed(2));
  // B2B = Custo * 4
  const autoB2B = Number((autoCost * 4).toFixed(2));
  // B2C = B2B * 2
  const autoB2C = Number((autoB2B * 2).toFixed(2));

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleAddOrUpdateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('Por favor, informe o nome do produto.');
      return;
    }

    if (!editingId && isDemo && products.length >= 3) {
      setIsUpgradeModalOpen(true);
      return;
    }

    const prodToSave: ProductItemData = {
      id: editingId || `p-${Date.now()}`,
      name: name.trim(),
      category: category.trim() || 'Geral',
      timeHours: numTime,
      weightGrams: numWeight,
      accessoryCost: numAccessory,
      cost: autoCost,
      priceB2B: autoB2B,
      priceB2C: autoB2C,
      stock: 0,
      filamentType: 'PLA',
    };

    try {
      await DbService.saveProduct(prodToSave);
      await loadProducts();
      
      if (editingId) {
        setEditingId(null);
        showToast(`Produto "${name}" atualizado com sucesso!`);
      } else {
        showToast(`Produto "${name}" cadastrado com sucesso!`);
      }

      // Reset form
      setName('');
      setCategory('');
      setTimeHours('');
      setTimeMinutes('');
      setWeightGrams('');
      setAccessoryCost('');
    } catch (err) {
      showToast('Erro ao salvar produto.');
    }
  };

  const handleStartEdit = (product: ProductItemData) => {
    setEditingId(product.id);
    setName(product.name);
    setCategory(product.category);
    const totalH = product.timeHours || 0;
    const h = Math.floor(totalH);
    const m = Math.round((totalH - h) * 60);
    setTimeHours(h > 0 || m === 0 ? h : '');
    setTimeMinutes(m > 0 ? m : '');
    setWeightGrams(product.weightGrams || '');
    setAccessoryCost(product.accessoryCost || '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setName('');
    setCategory('');
    setTimeHours('');
    setTimeMinutes('');
    setWeightGrams('');
    setAccessoryCost('');
  };;

  const handleDelete = async (id: string, prodName: string) => {
    try {
      await DbService.deleteProduct(id);
      await loadProducts();
      showToast(`Produto "${prodName}" removido.`);
    } catch (err) {
      showToast('Erro ao remover produto.');
    }
  };

  const handleLoadDemo = async () => {
    await DbService.loadDemoData();
    await loadProducts();
    showToast('Dados de demonstração carregados com sucesso!');
  };

  const formatBRL = (val: number) => `R$ ${val.toFixed(2).replace('.', ',')}`;

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6 select-none font-sans">
      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed top-16 right-6 z-50 px-4 py-2.5 bg-amber-500 text-slate-950 text-xs font-bold rounded-xl shadow-2xl flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
          <Check className="w-4 h-4 stroke-[3]" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* CARD 1: Cadastrar produto */}
      <div className={`p-5 sm:p-6 rounded-2xl border transition-all ${
        isDark ? 'bg-[#111827] border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900 shadow-sm'
      }`}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Package className="w-5 h-5 text-amber-500" />
            <h2 className="text-base font-bold tracking-tight">
              {editingId ? 'Editar produto' : 'Cadastrar produto no catálogo'}
            </h2>
          </div>
          {editingId && (
            <button
              type="button"
              onClick={handleCancelEdit}
              className="text-xs text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" /> Cancelar edição
            </button>
          )}
        </div>

        <form onSubmit={handleAddOrUpdateProduct} className="space-y-4">
          {/* Top Form Inputs Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
            {/* NOME */}
            <div className="lg:col-span-1">
              <label className="block text-[11px] font-bold tracking-wider uppercase text-slate-400 mb-1">
                NOME DO MODELO *
              </label>
              <input
                type="text"
                required
                maxLength={80}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Suporte Notebook"
                className={`w-full px-3 py-2 text-xs rounded-xl border focus:outline-none focus:border-amber-500 transition-colors ${
                  isDark ? 'bg-[#1e293b] border-slate-700 text-white placeholder-slate-500' : 'bg-slate-50 border-slate-200 text-slate-900'
                }`}
              />
            </div>

            {/* CATEGORIA */}
            <div className="lg:col-span-1">
              <label className="block text-[11px] font-bold tracking-wider uppercase text-slate-400 mb-1">
                CATEGORIA
              </label>
              <input
                type="text"
                maxLength={40}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Ex: Decoração / Tech"
                className={`w-full px-3 py-2 text-xs rounded-xl border focus:outline-none focus:border-amber-500 transition-colors ${
                  isDark ? 'bg-[#1e293b] border-slate-700 text-white placeholder-slate-500' : 'bg-slate-50 border-slate-200 text-slate-900'
                }`}
              />
            </div>

            {/* TEMPO DE IMPRESSÃO (HORAS & MINUTOS) */}
            <div className="lg:col-span-1">
              <div className="flex justify-between items-center mb-1">
                <label className="block text-[11px] font-bold tracking-wider uppercase text-slate-400">
                  TEMPO
                </label>
                <span className="text-[9px] text-amber-400 font-mono font-bold">
                  {numHours > 0 || numMinutes > 0 ? `${numHours}h ${numMinutes}m` : '0h 0m'}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    max="999"
                    value={timeHours}
                    onChange={(e) => setTimeHours(e.target.value)}
                    placeholder="0"
                    className={`w-full px-2.5 py-2 text-xs font-mono rounded-xl border focus:outline-none focus:border-amber-500 transition-colors ${
                      isDark ? 'bg-[#1e293b] border-slate-700 text-white placeholder-slate-500' : 'bg-slate-50 border-slate-200 text-slate-900'
                    }`}
                  />
                  <span className="absolute right-2 top-2.5 text-[10px] text-slate-400 font-mono font-bold">h</span>
                </div>
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    max="59"
                    value={timeMinutes}
                    onChange={(e) => setTimeMinutes(e.target.value)}
                    placeholder="0"
                    className={`w-full px-2.5 py-2 text-xs font-mono rounded-xl border focus:outline-none focus:border-amber-500 transition-colors ${
                      isDark ? 'bg-[#1e293b] border-slate-700 text-white placeholder-slate-500' : 'bg-slate-50 border-slate-200 text-slate-900'
                    }`}
                  />
                  <span className="absolute right-2 top-2.5 text-[10px] text-slate-400 font-mono font-bold">m</span>
                </div>
              </div>
            </div>

            {/* PESO (G) COM DECIMAIS */}
            <div className="lg:col-span-1">
              <div className="flex justify-between items-center mb-1">
                <label className="block text-[11px] font-bold tracking-wider uppercase text-slate-400">
                  PESO (G)
                </label>
                <span className="text-[9px] text-cyan-400 font-mono">Decimais</span>
              </div>
              <div className="relative">
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="50000"
                  value={weightGrams}
                  onChange={(e) => setWeightGrams(e.target.value)}
                  placeholder="0.00"
                  className={`w-full px-3 py-2 text-xs font-mono rounded-xl border focus:outline-none focus:border-amber-500 transition-colors ${
                    isDark ? 'bg-[#1e293b] border-slate-700 text-white placeholder-slate-500' : 'bg-slate-50 border-slate-200 text-slate-900'
                  }`}
                />
                <span className="absolute right-3 top-2.5 text-xs text-slate-400 font-mono font-bold">g</span>
              </div>
            </div>

            {/* ACESSÓRIO (R$) */}
            <div className="lg:col-span-1">
              <label className="block text-[11px] font-bold tracking-wider uppercase text-slate-400 mb-1">
                ACESSÓRIO / FERRAGEM (R$)
              </label>
              <input
                type="number"
                step="0.05"
                min="0"
                max="10000"
                value={accessoryCost}
                onChange={(e) => setAccessoryCost(e.target.value)}
                placeholder="0.00"
                className={`w-full px-3 py-2 text-xs font-mono rounded-xl border focus:outline-none focus:border-amber-500 transition-colors ${
                  isDark ? 'bg-[#1e293b] border-slate-700 text-white placeholder-slate-500' : 'bg-slate-50 border-slate-200 text-slate-900'
                }`}
              />
            </div>
          </div>

          {/* Auto-Calculated Output Boxes */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-1">
            {/* CUSTO (AUTO) */}
            <div>
              <label className="block text-[11px] font-bold tracking-wider uppercase text-slate-400 mb-1">
                CUSTO CALCULADO (AUTO)
              </label>
              <div className={`px-4 py-2.5 rounded-xl border font-mono font-bold text-base ${
                isDark 
                  ? 'bg-[#1e293b] border-slate-700 text-slate-200' 
                  : 'bg-slate-100 border-slate-200 text-slate-800'
              }`}>
                {formatBRL(autoCost)}
              </div>
            </div>

            {/* VENDA B2B (AUTO) */}
            <div>
              <label className="block text-[11px] font-bold tracking-wider uppercase text-slate-400 mb-1">
                PREÇO B2B / ATACADO (4X)
              </label>
              <div className={`px-4 py-2.5 rounded-xl border font-mono font-bold text-base ${
                isDark 
                  ? 'bg-[#1e293b] border-slate-700 text-sky-400' 
                  : 'bg-sky-50 border-sky-200 text-sky-700'
              }`}>
                {formatBRL(autoB2B)}
              </div>
            </div>

            {/* VENDA B2C (AUTO) */}
            <div>
              <label className="block text-[11px] font-bold tracking-wider uppercase text-slate-400 mb-1">
                PREÇO B2C / VAREJO (8X)
              </label>
              <div className={`px-4 py-2.5 rounded-xl border font-mono font-bold text-base ${
                isDark 
                  ? 'bg-[#1e293b] border-slate-700 text-emerald-400' 
                  : 'bg-emerald-50 border-emerald-200 text-emerald-700'
              }`}>
                {formatBRL(autoB2C)}
              </div>
            </div>
          </div>

          {/* Formula Explanatory Note */}
          <p className="text-[11px] text-slate-500 font-mono">
            Fórmula Maker: Custo = Peso × 0,10 + Tempo × 0,01 + Acessório · B2B = Custo × 4 · B2C = B2B × 2
          </p>

          {/* Action Buttons */}
          <div className="pt-2 flex items-center justify-between">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md shadow-amber-950/40 transition-all cursor-pointer flex items-center gap-2"
            >
              {editingId ? (
                <>
                  <Save className="w-4 h-4" />
                  <span>Salvar alterações</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4 stroke-[3]" />
                  <span>Cadastrar produto</span>
                </>
              )}
            </button>

            {products.length === 0 && (
              <button
                type="button"
                onClick={handleLoadDemo}
                className="text-xs text-amber-500/80 hover:text-amber-400 flex items-center gap-1.5 cursor-pointer underline underline-offset-4"
              >
                <Sparkles className="w-3.5 h-3.5" /> Carregar catálogo de exemplo (Demo)
              </button>
            )}
          </div>
        </form>
      </div>

      {/* CARD 2: Produtos cadastrados */}
      <div className={`p-5 sm:p-6 rounded-2xl border transition-all ${
        isDark ? 'bg-[#111827] border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900 shadow-sm'
      }`}>
        {/* Table Header with Search */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-base font-bold tracking-tight">
              Produtos cadastrados
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {products.length} {products.length === 1 ? 'modelo registrado' : 'modelos registrados'}
            </p>
          </div>

          <div className="relative min-w-[220px]">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Filtrar por nome ou categoria..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={`w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border focus:outline-none focus:border-amber-500 ${
                isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
              }`}
            />
          </div>
        </div>

        {/* Table or Empty State */}
        {filteredProducts.length === 0 ? (
          <div className="py-12 px-4 text-center flex flex-col items-center justify-center">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-3 ${
              isDark ? 'bg-slate-800 text-slate-500' : 'bg-slate-100 text-slate-400'
            }`}>
              <Package className="w-7 h-7" />
            </div>
            <h3 className="text-sm font-bold text-slate-300 mb-1">
              {searchTerm ? 'Nenhum produto encontrado na busca' : 'Nenhum produto cadastrado no catálogo'}
            </h3>
            <p className="text-xs text-slate-500 max-w-md mb-4">
              {searchTerm 
                ? 'Tente buscar com outro termo ou limpe o campo de pesquisa.' 
                : 'Utilize o formulário acima para cadastrar seus modelos 3D com custos e margens automáticas.'}
            </p>
            {products.length === 0 && (
              <button
                type="button"
                onClick={handleLoadDemo}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-400 text-xs font-semibold flex items-center gap-2 cursor-pointer transition-colors border border-slate-700"
              >
                <Sparkles className="w-3.5 h-3.5" /> Carregar produtos de exemplo
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className={`border-b ${isDark ? 'border-slate-800 text-slate-400 font-bold' : 'border-slate-200 text-slate-600 font-bold'}`}>
                <tr>
                  <th className="py-3 px-3">NOME</th>
                  <th className="py-3 px-3">CATEGORIA</th>
                  <th className="py-3 px-3 text-center">TEMPO (H)</th>
                  <th className="py-3 px-3 text-center">PESO (G)</th>
                  <th className="py-3 px-3 text-right">ACESSÓRIO</th>
                  <th className="py-3 px-3 text-right">CUSTO</th>
                  <th className="py-3 px-3 text-right">B2B</th>
                  <th className="py-3 px-3 text-right">B2C</th>
                  <th className="py-3 px-3 text-center">AÇÕES</th>
                </tr>
              </thead>
              <tbody className={`divide-y ${isDark ? 'divide-slate-800/60' : 'divide-slate-200'}`}>
                {filteredProducts.map((p) => (
                  <tr 
                    key={p.id} 
                    className={`transition-colors ${
                      isDark ? 'hover:bg-[#1e293b]/60' : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="py-3 px-3 font-semibold text-slate-200">
                      {p.name}
                    </td>
                    <td className="py-3 px-3 text-slate-400">
                      {p.category}
                    </td>
                    <td className="py-3 px-3 text-center font-mono text-slate-300">
                      {p.timeHours}h
                    </td>
                    <td className="py-3 px-3 text-center font-mono text-slate-300">
                      {p.weightGrams}g
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-slate-400">
                      {formatBRL(p.accessoryCost)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-slate-200">
                      {formatBRL(p.cost)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-sky-400">
                      {formatBRL(p.priceB2B)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-emerald-400">
                      {formatBRL(p.priceB2C)}
                    </td>
                    <td className="py-3 px-3 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleStartEdit(p)}
                          className="p-1.5 rounded-lg bg-sky-950 hover:bg-sky-900 text-sky-400 border border-sky-800/80 transition-colors cursor-pointer"
                          title="Editar produto"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(p.id, p.name)}
                          className="p-1.5 rounded-lg bg-rose-950 hover:bg-rose-900 text-rose-400 border border-rose-800/80 transition-colors cursor-pointer"
                          title="Excluir produto"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <DemoUpgradeModal
        isOpen={isUpgradeModalOpen}
        onClose={() => setIsUpgradeModalOpen(false)}
        title="Limite do Catálogo no Modo Demonstração"
        reason="No modo de teste/degustação, você pode cadastrar até 3 produtos. Desbloqueie a versão PRO para ter catálogo ilimitado."
      />
    </div>
  );
};
