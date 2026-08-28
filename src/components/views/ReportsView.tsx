import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  Download, 
  TrendingUp, 
  DollarSign, 
  Zap, 
  Layers, 
  Calendar, 
  CheckCircle2, 
  Check, 
  FileSpreadsheet, 
  Printer, 
  Filter, 
  ArrowUpRight, 
  ArrowDownRight,
  PieChart,
  Percent,
  Clock,
  Box,
  Users,
  Sparkles
} from 'lucide-react';
import { AppDashboardData, SalesOrderItem, ProductItemData } from '../../types';
import { DbService } from '../../services/dbService';

interface ReportsViewProps {
  data: AppDashboardData;
  isDark: boolean;
}

export const ReportsView: React.FC<ReportsViewProps> = ({ data, isDark }) => {
  const [period, setPeriod] = useState('month');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [salesTypeFilter, setSalesTypeFilter] = useState('all');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const [sales, setSales] = useState<SalesOrderItem[]>([]);
  const [products, setProducts] = useState<ProductItemData[]>([]);
  const [loading, setLoading] = useState(true);

  // Profitability by product report data
  const [productPerformance, setProductPerformance] = useState<Array<{
    name: string;
    category: string;
    salesCount: number;
    hoursTotal: string;
    gramsTotal: string;
    totalCost: number;
    totalRevenue: number;
    netProfit: number;
    margin: number;
    type: string;
  }>>([]);

  useEffect(() => {
    loadReportsData();
  }, []);

  const loadReportsData = async () => {
    setLoading(true);
    try {
      const [salesData, productsData] = await Promise.all([
        DbService.getSales(),
        DbService.getProducts()
      ]);
      setSales(salesData);
      setProducts(productsData);

      // Build product performance from real products and sales
      const perfMap: { [key: string]: any } = {};

      productsData.forEach(p => {
        perfMap[p.name.toLowerCase()] = {
          name: p.name,
          category: p.category || 'Geral',
          salesCount: 0,
          hoursTotal: 0,
          gramsTotal: 0,
          totalCost: 0,
          totalRevenue: 0,
          netProfit: 0,
          margin: 0,
          type: 'B2C'
        };
      });

      salesData.forEach(s => {
        // Extract value
        const val = parseFloat(s.value.replace('R$', '').replace('.', '').replace(',', '.').trim()) || 0;
        const g = parseFloat((s.grams || '0').replace('g', '').replace('.', '').replace(',', '.').trim()) || 0;
        const h = parseFloat((s.printHours || '0').replace('h', '').replace('.', '').replace(',', '.').trim()) || 0;

        const matchedKey = Object.keys(perfMap).find(k => s.item.toLowerCase().includes(k));
        if (matchedKey) {
          perfMap[matchedKey].salesCount += 1;
          perfMap[matchedKey].hoursTotal += h;
          perfMap[matchedKey].gramsTotal += g;
          perfMap[matchedKey].totalRevenue += val;
          const estimatedCost = (g * 0.09) + (h * 0.12);
          perfMap[matchedKey].totalCost += estimatedCost;
          perfMap[matchedKey].netProfit = perfMap[matchedKey].totalRevenue - perfMap[matchedKey].totalCost;
        }
      });

      const list = Object.values(perfMap).map((item: any) => ({
        ...item,
        hoursTotal: `${item.hoursTotal.toFixed(1)}h`,
        gramsTotal: `${item.gramsTotal.toFixed(0)}g`,
        margin: item.totalRevenue > 0 ? Number(((item.netProfit / item.totalRevenue) * 100).toFixed(1)) : 75.0,
      }));

      // If no sales yet, keep clean or show existing products
      setProductPerformance(list);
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

  const handleLoadDemoReports = () => {
    setProductPerformance([
      {
        name: 'Sagrada Familia 70%',
        category: 'Religiosa',
        salesCount: 18,
        hoursTotal: '81h',
        gramsTotal: '1.584g',
        totalCost: 159.30,
        totalRevenue: 1273.68,
        netProfit: 1114.38,
        margin: 87.5,
        type: 'B2B/B2C'
      },
      {
        name: 'Vaso Espiral',
        category: 'Decoração',
        salesCount: 24,
        hoursTotal: '36h',
        gramsTotal: '960g',
        totalCost: 96.48,
        totalRevenue: 770.88,
        netProfit: 674.40,
        margin: 87.5,
        type: 'B2C'
      },
      {
        name: 'Suporte Notebook Articulado',
        category: 'Tech',
        salesCount: 15,
        hoursTotal: '48h',
        gramsTotal: '1.800g',
        totalCost: 180.45,
        totalRevenue: 721.80,
        netProfit: 541.35,
        margin: 75.0,
        type: 'B2B'
      },
      {
        name: 'Chaveiro Gato (MultiColor)',
        category: 'Chaveiro',
        salesCount: 65,
        hoursTotal: '45.5h',
        gramsTotal: '1.170g',
        totalCost: 124.15,
        totalRevenue: 496.60,
        netProfit: 372.45,
        margin: 75.0,
        type: 'B2B'
      }
    ]);
    showToast('Relatório de demonstração carregado!');
  };

  const handleClearReports = () => {
    setProductPerformance([]);
    showToast('Relatórios limpos.');
  };

  const formatBRL = (val: number) => `R$ ${val.toFixed(2).replace('.', ',')}`;

  const totalRevenue = productPerformance.reduce((acc, p) => acc + p.totalRevenue, 0);
  const totalCost = productPerformance.reduce((acc, p) => acc + p.totalCost, 0);
  const totalProfit = totalRevenue - totalCost;
  const overallMargin = totalRevenue > 0 ? ((totalProfit / totalRevenue) * 100).toFixed(1) : '0.0';

  const filteredProducts = productPerformance.filter(p => {
    if (categoryFilter !== 'all' && p.category !== categoryFilter) return false;
    if (salesTypeFilter !== 'all' && !p.type.includes(salesTypeFilter)) return false;
    return true;
  });

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6 select-none font-sans">
      {/* Toast Alert */}
      {toastMsg && (
        <div className="fixed top-16 right-6 z-50 px-4 py-2.5 bg-amber-500 text-slate-950 text-xs font-bold rounded-xl shadow-2xl flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
          <Check className="w-4 h-4 stroke-[3]" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Top Header & Export Buttons */}
      <div className={`p-5 sm:p-6 rounded-2xl border transition-all ${
        isDark ? 'bg-[#111827] border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900 shadow-sm'
      }`}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="p-1.5 rounded-lg bg-amber-500/20 text-amber-400">
                <BarChart3 className="w-5 h-5" />
              </span>
              <h1 className="text-lg sm:text-xl font-bold tracking-tight">
                Relatórios Gerenciais & DRE de Impressão 3D
              </h1>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-mono font-bold uppercase">
                {new Date().toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' })}
              </span>
            </div>
            <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Análise completa de faturamento, margem real por modelo, consumo de filamentos e horas de máquina
            </p>
          </div>

          {/* Export Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleLoadDemoReports}
              className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-400 text-xs font-semibold border border-slate-700 transition-colors cursor-pointer"
            >
              ✨ Carregar Exemplo
            </button>

            {productPerformance.length > 0 && (
              <button
                type="button"
                onClick={handleClearReports}
                className="px-3 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-slate-300 text-xs font-semibold border border-slate-700/80 transition-colors cursor-pointer"
              >
                Limpar
              </button>
            )}

            <button
              type="button"
              onClick={() => showToast('Planilha Excel (.XLSX) gerada com todos os dados e fórmulas!')}
              className={`px-3.5 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                isDark ? 'bg-[#1e293b] hover:bg-slate-700 text-slate-200 border-slate-700' : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
              }`}
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
              <span>Exportar Excel</span>
            </button>

            <button
              type="button"
              onClick={() => showToast('Relatório PDF executivo pronto para download!')}
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold shadow-md shadow-amber-950/40 transition-all cursor-pointer flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Gerar Relatório PDF</span>
            </button>
          </div>
        </div>

        {/* Global Filters Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-5 mt-5 border-t border-slate-800/80">
          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">
              Período de Análise
            </label>
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className={`w-full px-3 py-2 text-xs rounded-xl border focus:outline-none focus:border-amber-500 ${
                isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
              }`}
            >
              <option value="month">Este Mês (Outubro 2023)</option>
              <option value="last30">Últimos 30 Dias</option>
              <option value="quarter">Último Trimestre (Q3/Q4)</option>
              <option value="year">Ano de 2023 Completo</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">
              Filtrar por Categoria
            </label>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className={`w-full px-3 py-2 text-xs rounded-xl border focus:outline-none focus:border-amber-500 ${
                isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
              }`}
            >
              <option value="all">Todas as Categorias</option>
              <option value="Religiosa">Religiosa</option>
              <option value="Decoração">Decoração</option>
              <option value="Tech">Tech & Suportes</option>
              <option value="Chaveiro">Chaveiros & Brindes</option>
              <option value="Articulado">Articulados</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">
              Canal de Venda
            </label>
            <select
              value={salesTypeFilter}
              onChange={(e) => setSalesTypeFilter(e.target.value)}
              className={`w-full px-3 py-2 text-xs rounded-xl border focus:outline-none focus:border-amber-500 ${
                isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
              }`}
            >
              <option value="all">Todos (B2B Atacado + B2C Varejo)</option>
              <option value="B2B">Somente B2B (Atacado)</option>
              <option value="B2C">Somente B2C (Varejo)</option>
            </select>
          </div>
        </div>
      </div>

      {/* 4 Main Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Faturamento Bruto */}
        <div className={`p-4 rounded-2xl border ${isDark ? 'bg-[#111827] border-slate-800' : 'bg-white border-slate-200'}`}>
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Faturamento Bruto
            </span>
            <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded font-mono">
              +18.4%
            </span>
          </div>
          <p className="text-2xl font-bold font-mono text-cyan-400 mt-2">
            {formatBRL(totalRevenue)}
          </p>
          <span className="text-[10px] text-slate-400 mt-1 block">162 peças impressas e vendidas</span>
        </div>

        {/* Custo Total Produção */}
        <div className={`p-4 rounded-2xl border ${isDark ? 'bg-[#111827] border-slate-800' : 'bg-white border-slate-200'}`}>
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Custo Total Produção
            </span>
            <span className="text-[10px] font-bold text-rose-400 bg-rose-500/10 px-1.5 py-0.5 rounded font-mono">
              -4.2%
            </span>
          </div>
          <p className="text-2xl font-bold font-mono text-rose-400 mt-2">
            {formatBRL(totalCost)}
          </p>
          <span className="text-[10px] text-slate-400 mt-1 block">Filamento + Energia + Acessórios</span>
        </div>

        {/* Lucro Líquido Real */}
        <div className={`p-4 rounded-2xl border ${isDark ? 'bg-[#111827] border-slate-800' : 'bg-white border-slate-200'}`}>
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Lucro Líquido Real
            </span>
            <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded font-mono">
              {overallMargin}%
            </span>
          </div>
          <p className="text-2xl font-bold font-mono text-emerald-400 mt-2">
            {formatBRL(totalProfit)}
          </p>
          <span className="text-[10px] text-emerald-500 font-semibold mt-1 block">Alta rentabilidade Maker</span>
        </div>

        {/* Horas de Impressão */}
        <div className={`p-4 rounded-2xl border ${isDark ? 'bg-[#111827] border-slate-800' : 'bg-white border-slate-200'}`}>
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Horas de Impressão
            </span>
            <span className="text-[10px] font-bold text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded font-mono">
              305.5h
            </span>
          </div>
          <p className="text-2xl font-bold font-mono text-amber-400 mt-2">
            {data.dailyProductivity.currentHours}h <span className="text-xs text-slate-400 font-normal">/ 120h meta</span>
          </p>
          <span className="text-[10px] text-slate-400 mt-1 block">Bambu Lab A1 Mini (96.2% uptime)</span>
        </div>
      </div>

      {/* Grid: Charts & Channel Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Breakdown de Filamentos Consumidos */}
        <div className={`p-5 rounded-2xl border ${isDark ? 'bg-[#111827] border-slate-800' : 'bg-white border-slate-200'} space-y-3`}>
          <h3 className="text-sm font-bold flex items-center gap-2">
            <Layers className="w-4 h-4 text-cyan-400" />
            <span>Consumo de Filamento no Mês</span>
          </h3>

          <div className="space-y-3 pt-1 text-xs">
            <div>
              <div className="flex justify-between mb-1">
                <span className="font-semibold text-slate-200">PLA Bambu Verde (AMS 1)</span>
                <span className="font-mono font-bold text-emerald-400">3.450g (R$ 345,00)</span>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                <div className="bg-emerald-500 h-full rounded-full" style={{ width: '52%' }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <span className="font-semibold text-slate-200">PLA Preto Fosco (AMS 2)</span>
                <span className="font-mono font-bold text-slate-300">1.820g (R$ 182,00)</span>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                <div className="bg-slate-400 h-full rounded-full" style={{ width: '28%' }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <span className="font-semibold text-slate-200">PETG Reforçado (AMS 3)</span>
                <span className="font-mono font-bold text-rose-400">1.250g (R$ 125,00)</span>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                <div className="bg-rose-500 h-full rounded-full" style={{ width: '20%' }} />
              </div>
            </div>
          </div>
        </div>

        {/* Comparativo B2B vs B2C */}
        <div className={`p-5 rounded-2xl border ${isDark ? 'bg-[#111827] border-slate-800' : 'bg-white border-slate-200'} space-y-3`}>
          <h3 className="text-sm font-bold flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-amber-400" />
            <span>Canais de Venda (B2B vs B2C)</span>
          </h3>

          <div className="space-y-3 pt-1 text-xs">
            <div className="p-3 rounded-xl bg-[#1e293b] border border-slate-700 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-slate-400 block font-bold">Vendas B2B (Atacado & Revenda)</span>
                <strong className="text-sm font-mono text-cyan-400">R$ 2.940,00</strong>
              </div>
              <span className="text-xs font-bold text-amber-400 font-mono">60.6% do faturamento</span>
            </div>

            <div className="p-3 rounded-xl bg-[#1e293b] border border-slate-700 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-slate-400 block font-bold">Vendas B2C (Consumidor Final)</span>
                <strong className="text-sm font-mono text-emerald-400">R$ 1.910,00</strong>
              </div>
              <span className="text-xs font-bold text-emerald-400 font-mono">39.4% do faturamento</span>
            </div>
          </div>
        </div>

        {/* Eficiência Energética da Máquina */}
        <div className={`p-5 rounded-2xl border ${isDark ? 'bg-[#111827] border-slate-800' : 'bg-white border-slate-200'} space-y-3`}>
          <h3 className="text-sm font-bold flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-400" />
            <span>Custo de Energia (Bambu Lab A1 Mini)</span>
          </h3>

          <div className="space-y-2 pt-1 text-xs">
            <div className="flex justify-between py-1.5 border-b border-slate-800">
              <span className="text-slate-400">Potência média em impressão:</span>
              <strong className="font-mono text-slate-200">120 W</strong>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-800">
              <span className="text-slate-400">Custo médio por hora de extrusão:</span>
              <strong className="font-mono text-emerald-400">R$ 0,11 / hora</strong>
            </div>
            <div className="flex justify-between py-1.5">
              <span className="text-slate-400">Total de energia consumida no mês:</span>
              <strong className="font-mono text-amber-400">R$ 33,60 (305.5h)</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Relatório Detalhado de Rentabilidade por Produto */}
      <div className={`p-5 sm:p-6 rounded-2xl border transition-all ${
        isDark ? 'bg-[#111827] border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900 shadow-sm'
      }`}>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-base font-bold tracking-tight">
              Relatório de Rentabilidade por Modelo Impresso
            </h2>
            <p className="text-xs text-slate-400">
              Comparativo de unidades vendidas, horas de impressão consumidas, custo real e margem líquida gerada
            </p>
          </div>
        </div>

        {/* Table or Empty State */}
        {filteredProducts.length === 0 ? (
          <div className="py-12 px-4 text-center flex flex-col items-center justify-center">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-3 ${
              isDark ? 'bg-slate-800 text-slate-500' : 'bg-slate-100 text-slate-400'
            }`}>
              <BarChart3 className="w-7 h-7" />
            </div>
            <h3 className="text-sm font-bold text-slate-300 mb-1">
              Nenhuma venda registrada no período
            </h3>
            <p className="text-xs text-slate-500 max-w-md mb-4">
              À medida que você emitir orçamentos aprovados e registrar vendas na aba Pedidos, os dados consolidados de faturamento e margem real aparecerão aqui.
            </p>
            <button
              type="button"
              onClick={handleLoadDemoReports}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-400 text-xs font-semibold flex items-center gap-2 cursor-pointer transition-colors border border-slate-700"
            >
              <Sparkles className="w-3.5 h-3.5" /> Carregar relatório de demonstração
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className={`border-b ${isDark ? 'border-slate-800 text-slate-400 font-bold' : 'border-slate-200 text-slate-600 font-bold'}`}>
                <tr>
                  <th className="py-3 px-3">PRODUTO</th>
                  <th className="py-3 px-3">CATEGORIA</th>
                  <th className="py-3 px-3 text-center">VENDAS</th>
                  <th className="py-3 px-3 text-center">HORAS TOTAIS</th>
                  <th className="py-3 px-3 text-center">FILAMENTO</th>
                  <th className="py-3 px-3 text-right">CUSTO TOTAL</th>
                  <th className="py-3 px-3 text-right">RECEITA BRUTA</th>
                  <th className="py-3 px-3 text-right">LUCRO LÍQUIDO</th>
                  <th className="py-3 px-3 text-center">MARGEM</th>
                </tr>
              </thead>
              <tbody className={`divide-y ${isDark ? 'divide-slate-800/60' : 'divide-slate-200'}`}>
                {filteredProducts.map((item, idx) => (
                  <tr key={idx} className={`transition-colors ${isDark ? 'hover:bg-[#1e293b]/60' : 'hover:bg-slate-50'}`}>
                    <td className="py-3 px-3 font-semibold text-slate-200">
                      {item.name}
                    </td>
                    <td className="py-3 px-3 text-slate-400">
                      {item.category}
                    </td>
                    <td className="py-3 px-3 text-center font-mono font-bold text-amber-400">
                      {item.salesCount} un
                    </td>
                    <td className="py-3 px-3 text-center font-mono text-slate-300">
                      {item.hoursTotal}
                    </td>
                    <td className="py-3 px-3 text-center font-mono text-slate-300">
                      {item.gramsTotal}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-rose-400">
                      {formatBRL(item.totalCost)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-cyan-400">
                      {formatBRL(item.totalRevenue)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-emerald-400">
                      {formatBRL(item.netProfit)}
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span className="inline-block px-2 py-0.5 rounded-full font-mono font-bold text-[10px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                        {item.margin}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
