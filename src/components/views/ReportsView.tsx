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
  Sparkles,
  QrCode,
  CreditCard,
  RefreshCw,
  Scale
} from 'lucide-react';
import { AppDashboardData, SalesOrderItem, ProductItemData } from '../../types';
import { DbService } from '../../services/dbService';

interface ReportsViewProps {
  data: AppDashboardData;
  isDark: boolean;
}

export const ReportsView: React.FC<ReportsViewProps> = ({ data, isDark }) => {
  const [period, setPeriod] = useState<'today' | '7days' | 'month' | 'year' | 'all'>('month');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const [sales, setSales] = useState<SalesOrderItem[]>([]);
  const [products, setProducts] = useState<ProductItemData[]>([]);
  const [loading, setLoading] = useState(true);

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

  // Helper parse currency values accurately (e.g. "R$ 1.250,50" -> 1250.50)
  const parseVal = (valStr: string | number | undefined): number => {
    if (valStr === undefined || valStr === null) return 0;
    if (typeof valStr === 'number') return valStr;
    const clean = String(valStr).replace('R$', '').replace(/\s/g, '').replace(/\./g, '').replace(',', '.');
    return parseFloat(clean) || 0;
  };

  // Helper parse grams (e.g. "45.5g" -> 45.5)
  const parseGrams = (gStr: string | number | undefined): number => {
    if (!gStr) return 0;
    if (typeof gStr === 'number') return gStr;
    const clean = String(gStr).replace('g', '').replace(/\s/g, '').replace(/\./g, '').replace(',', '.');
    return parseFloat(clean) || 0;
  };

  // Helper parse print hours (e.g. "1.5h" or "1h 30m" -> 1.5)
  const parseHours = (hStr: string | number | undefined): number => {
    if (!hStr) return 0;
    if (typeof hStr === 'number') return hStr;
    const str = String(hStr).toLowerCase();
    if (str.includes('h') && str.includes('m')) {
      const parts = str.split('h');
      const h = parseFloat(parts[0]) || 0;
      const m = parseFloat(parts[1].replace('m', '').replace('min', '')) || 0;
      return h + (m / 60);
    }
    const clean = str.replace('h', '').replace(/\s/g, '').replace(',', '.');
    return parseFloat(clean) || 0;
  };

  const formatBRL = (val: number) => `R$ ${val.toFixed(2).replace('.', ',')}`;

  // Filter sales by selected period
  const filteredSales = sales.filter((s) => {
    if (period === 'all') return true;
    const dateStr = s.date || '';
    if (dateStr.toLowerCase().includes('hoje')) {
      return true;
    }
    // If date is formatted as DD/MM/YYYY
    const parts = dateStr.split('/');
    if (parts.length === 3) {
      const saleDate = new Date(parseInt(parts[2]), parseInt(parts[1]) - 1, parseInt(parts[0]));
      const now = new Date();
      const diffDays = (now.getTime() - saleDate.getTime()) / (1000 * 3600 * 24);

      if (period === 'today') return diffDays < 1;
      if (period === '7days') return diffDays <= 7;
      if (period === 'month') return diffDays <= 31;
      if (period === 'year') return diffDays <= 365;
    }
    return true;
  });

  // Calculate Accurate Financial Totals from Real Sales
  const totalRevenue = filteredSales.reduce((acc, s) => acc + parseVal(s.value), 0);
  const totalGramsConsumed = filteredSales.reduce((acc, s) => acc + parseGrams(s.grams), 0);
  const totalHoursPrinted = filteredSales.reduce((acc, s) => acc + parseHours(s.printHours), 0);

  // Total Production Cost = Filament (R$ 0,09/g) + Energy (R$ 0,12/h) + base
  const totalCost = filteredSales.reduce((acc, s) => {
    const g = parseGrams(s.grams);
    const h = parseHours(s.printHours);
    const calculatedCost = (g * 0.09) + (h * 0.12);
    // If sale doesn't specify grams/hours, estimate standard production cost as 25% of sale value
    return acc + (calculatedCost > 0 ? calculatedCost : parseVal(s.value) * 0.25);
  }, 0);

  const totalProfit = Math.max(0, totalRevenue - totalCost);
  const overallMargin = totalRevenue > 0 ? ((totalProfit / totalRevenue) * 100).toFixed(1) : '0.0';
  const totalOrdersCount = filteredSales.length;
  const averageTicket = totalOrdersCount > 0 ? (totalRevenue / totalOrdersCount) : 0;

  // Payment Breakdown
  const pixSales = filteredSales.filter(s => s.payment.toLowerCase().includes('pix'));
  const cashSales = filteredSales.filter(s => s.payment.toLowerCase().includes('dinheiro'));
  const cardSales = filteredSales.filter(s => s.payment.toLowerCase().includes('cart') || s.payment.toLowerCase().includes('debito') || s.payment.toLowerCase().includes('credito'));

  const pixRevenue = pixSales.reduce((acc, s) => acc + parseVal(s.value), 0);
  const cashRevenue = cashSales.reduce((acc, s) => acc + parseVal(s.value), 0);
  const cardRevenue = cardSales.reduce((acc, s) => acc + parseVal(s.value), 0);

  // Build Accurate Product Performance List
  const perfMap: { [key: string]: any } = {};

  // Initialize catalog products
  products.forEach(p => {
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

  // Group real sales
  filteredSales.forEach(s => {
    const val = parseVal(s.value);
    const rawG = parseGrams(s.grams);
    const rawH = parseHours(s.printHours);
    
    // Clean item name from multipliers and discount tags
    const itemName = s.item.replace(/\(x\d+\)/g, '').replace(/\[.*\]/g, '').trim();
    const itemKey = itemName.toLowerCase();

    // Check if product exists in catalog to get updated technical specs
    const catalogProduct = products.find(p => p.name.toLowerCase() === itemKey || itemKey.includes(p.name.toLowerCase()));

    const actualGrams = catalogProduct ? (catalogProduct.weightGrams || rawG) : rawG;
    const actualHours = catalogProduct ? (catalogProduct.timeHours || rawH) : rawH;
    const category = catalogProduct?.category || perfMap[itemKey]?.category || 'Geral';

    if (!perfMap[itemKey]) {
      perfMap[itemKey] = {
        name: catalogProduct?.name || itemName,
        category,
        salesCount: 0,
        hoursTotal: 0,
        gramsTotal: 0,
        totalCost: 0,
        totalRevenue: 0,
        netProfit: 0,
        margin: 0,
        type: 'B2C'
      };
    }

    perfMap[itemKey].salesCount += 1;
    perfMap[itemKey].hoursTotal += actualHours;
    perfMap[itemKey].gramsTotal += actualGrams;
    perfMap[itemKey].totalRevenue += val;

    const estCost = (actualGrams * 0.09) + (actualHours * 0.12);
    perfMap[itemKey].totalCost += estCost > 0 ? estCost : (val * 0.25);
    perfMap[itemKey].netProfit = perfMap[itemKey].totalRevenue - perfMap[itemKey].totalCost;
  });

  const productPerformance = Object.values(perfMap).map((item: any) => ({
    ...item,
    hoursTotal: `${item.hoursTotal.toFixed(1)}h`,
    gramsTotal: `${item.gramsTotal.toFixed(0)}g`,
    margin: item.totalRevenue > 0 ? Number(((item.netProfit / item.totalRevenue) * 100).toFixed(1)) : 75.0,
  })).sort((a: any, b: any) => b.totalRevenue - a.totalRevenue);

  const filteredProducts = productPerformance.filter(p => {
    if (categoryFilter !== 'all' && p.category !== categoryFilter) return false;
    return true;
  });

  const categories = ['all', ...Array.from(new Set(productPerformance.map(p => p.category)))];

  // Export to CSV
  const handleExportCSV = () => {
    const headers = ['Produto', 'Categoria', 'Qtd Vendida', 'Horas Totais', 'Filamento (g)', 'Custo Total (R$)', 'Faturamento (R$)', 'Lucro Liquido (R$)', 'Margem (%)'];
    const rows = filteredProducts.map(p => [
      `"${p.name}"`,
      `"${p.category}"`,
      p.salesCount,
      `"${p.hoursTotal}"`,
      `"${p.gramsTotal}"`,
      p.totalCost.toFixed(2),
      p.totalRevenue.toFixed(2),
      p.netProfit.toFixed(2),
      `${p.margin}%`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(';'), ...rows.map(r => r.join(';'))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `relatorio_vendas_3d_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Planilha CSV exportada com sucesso!');
  };

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6 select-none font-sans">
      {/* Toast Alert */}
      {toastMsg && (
        <div className="fixed top-16 right-6 z-50 px-4 py-2.5 bg-amber-500 text-slate-950 text-xs font-bold rounded-xl shadow-2xl flex items-center gap-2 animate-in fade-in slide-in-from-top-2 no-print">
          <Check className="w-4 h-4 stroke-[3]" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Top Header & Export Buttons */}
      <div className={`p-5 sm:p-6 rounded-3xl border transition-all ${
        isDark ? 'bg-[#111827] border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900 shadow-sm'
      }`}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="p-2 rounded-2xl bg-amber-500 text-slate-950 font-black shadow-md shadow-amber-500/20">
                <BarChart3 className="w-5 h-5 stroke-[2.5]" />
              </span>
              <div>
                <h1 className="text-lg sm:text-xl font-black tracking-tight">
                  Relatórios Financeiros & Vendas 3D
                </h1>
                <p className={`text-xs mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  Cálculo automático de faturamento real, lucro líquido, ticket médio e produtos mais vendidos
                </p>
              </div>
            </div>
          </div>

          {/* Period Selector & Action Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <div className={`p-1 rounded-2xl flex items-center gap-1 border ${
              isDark ? 'bg-slate-900 border-slate-700' : 'bg-slate-100 border-slate-200'
            }`}>
              {[
                { key: 'today', label: 'Hoje' },
                { key: '7days', label: '7 Dias' },
                { key: 'month', label: 'Este Mês' },
                { key: 'year', label: 'Ano' },
                { key: 'all', label: 'Todos' }
              ].map(t => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setPeriod(t.key as any)}
                  className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    period === t.key
                      ? 'bg-amber-500 text-slate-950 shadow-sm font-black'
                      : isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleExportCSV}
              className="px-3.5 py-2 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm"
              title="Exportar dados para Excel / CSV"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Exportar CSV</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="px-3.5 py-2 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 border border-slate-700 transition-colors cursor-pointer shadow-sm"
              title="Imprimir Relatório Gerencial"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimir</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4 CARDS DE INDICADORES FINANCEIROS PRINCIPAIS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Faturamento Bruto */}
        <div className={`p-5 rounded-3xl border transition-all ${
          isDark ? 'bg-[#111827] border-slate-800' : 'bg-white border-slate-200 shadow-sm'
        }`}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Faturamento Total</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
              <DollarSign className="w-4 h-4 stroke-[2.5]" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl sm:text-3xl font-mono font-black text-emerald-400">
              {formatBRL(totalRevenue)}
            </div>
            <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
              <span className="text-emerald-400 font-bold">{totalOrdersCount} vendas</span>
              <span>registradas no período</span>
            </p>
          </div>
        </div>

        {/* Lucro Líquido Real */}
        <div className={`p-5 rounded-3xl border transition-all ${
          isDark ? 'bg-[#111827] border-slate-800' : 'bg-white border-slate-200 shadow-sm'
        }`}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Lucro Líquido Real</span>
            <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
              <TrendingUp className="w-4 h-4 stroke-[2.5]" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl sm:text-3xl font-mono font-black text-amber-400">
              {formatBRL(totalProfit)}
            </div>
            <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
              <span>Margem Média:</span>
              <strong className="text-amber-400 font-mono font-bold">{overallMargin}%</strong>
            </p>
          </div>
        </div>

        {/* Ticket Médio por Venda */}
        <div className={`p-5 rounded-3xl border transition-all ${
          isDark ? 'bg-[#111827] border-slate-800' : 'bg-white border-slate-200 shadow-sm'
        }`}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Ticket Médio / Venda</span>
            <div className="w-8 h-8 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center">
              <Sparkles className="w-4 h-4 stroke-[2.5]" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl sm:text-3xl font-mono font-black text-purple-400">
              {formatBRL(averageTicket)}
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              <span>Custo Total de Produção: </span>
              <strong className="font-mono text-slate-300">{formatBRL(totalCost)}</strong>
            </p>
          </div>
        </div>

        {/* Consumo de Material e Horas */}
        <div className={`p-5 rounded-3xl border transition-all ${
          isDark ? 'bg-[#111827] border-slate-800' : 'bg-white border-slate-200 shadow-sm'
        }`}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Produção Maker</span>
            <div className="w-8 h-8 rounded-xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center">
              <Clock className="w-4 h-4 stroke-[2.5]" />
            </div>
          </div>
          <div className="mt-3 space-y-1">
            <div className="flex justify-between items-center text-xs font-bold">
              <span className="text-slate-400">🧵 Filamento Gasto:</span>
              <span className="font-mono text-cyan-400 text-sm">{(totalGramsConsumed / 1000).toFixed(2)} kg ({totalGramsConsumed.toFixed(0)}g)</span>
            </div>
            <div className="flex justify-between items-center text-xs font-bold">
              <span className="text-slate-400">⏱️ Horas de Máquina:</span>
              <span className="font-mono text-cyan-400 text-sm">{totalHoursPrinted.toFixed(1)} h</span>
            </div>
          </div>
        </div>
      </div>

      {/* DIVISÃO POR FORMAS DE PAGAMENTO */}
      <div className={`p-5 rounded-3xl border ${
        isDark ? 'bg-[#111827] border-slate-800 text-white' : 'bg-white border-slate-200'
      }`}>
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
          <CreditCard className="w-4 h-4 text-amber-400" />
          <span>Faturamento por Meio de Pagamento</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 flex items-center justify-between">
            <div>
              <span className="text-[11px] font-bold text-cyan-400 flex items-center gap-1">
                <QrCode className="w-3.5 h-3.5" />
                <span>Pix Instantâneo</span>
              </span>
              <strong className="text-lg font-mono font-black text-white mt-1 block">
                {formatBRL(pixRevenue)}
              </strong>
              <span className="text-[10px] text-slate-500">{pixSales.length} transações</span>
            </div>
            <span className="font-mono font-black text-xs text-cyan-400 px-2 py-1 rounded-lg bg-cyan-500/10">
              {totalRevenue > 0 ? ((pixRevenue / totalRevenue) * 100).toFixed(0) : 0}%
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 flex items-center justify-between">
            <div>
              <span className="text-[11px] font-bold text-amber-400 flex items-center gap-1">
                <DollarSign className="w-3.5 h-3.5" />
                <span>Dinheiro / Espécie</span>
              </span>
              <strong className="text-lg font-mono font-black text-white mt-1 block">
                {formatBRL(cashRevenue)}
              </strong>
              <span className="text-[10px] text-slate-500">{cashSales.length} transações</span>
            </div>
            <span className="font-mono font-black text-xs text-amber-400 px-2 py-1 rounded-lg bg-amber-500/10">
              {totalRevenue > 0 ? ((cashRevenue / totalRevenue) * 100).toFixed(0) : 0}%
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 flex items-center justify-between">
            <div>
              <span className="text-[11px] font-bold text-purple-400 flex items-center gap-1">
                <CreditCard className="w-3.5 h-3.5" />
                <span>Cartão Débito/Crédito</span>
              </span>
              <strong className="text-lg font-mono font-black text-white mt-1 block">
                {formatBRL(cardRevenue)}
              </strong>
              <span className="text-[10px] text-slate-500">{cardSales.length} transações</span>
            </div>
            <span className="font-mono font-black text-xs text-purple-400 px-2 py-1 rounded-lg bg-purple-500/10">
              {totalRevenue > 0 ? ((cardRevenue / totalRevenue) * 100).toFixed(0) : 0}%
            </span>
          </div>
        </div>
      </div>

      {/* TABELA DE DESEMPENHO POR PRODUTO */}
      <div className={`p-5 rounded-3xl border space-y-4 ${
        isDark ? 'bg-[#111827] border-slate-800 text-white' : 'bg-white border-slate-200'
      }`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-black uppercase tracking-wider text-amber-400 flex items-center gap-2">
              <Box className="w-4 h-4" />
              <span>Desempenho por Peça / Modelo 3D</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">Ranking de vendas, custo acumulado e lucro líquido por item</p>
          </div>

          {/* Filtro de Categoria */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {categories.map(cat => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1 rounded-xl text-[11px] font-bold cursor-pointer transition-all ${
                  categoryFilter === cat
                    ? 'bg-amber-500 text-slate-950 font-black'
                    : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                {cat === 'all' ? '✨ Todas as Categorias' : cat}
              </button>
            ))}
          </div>
        </div>

        {/* Tabela Responsiva */}
        <div className="overflow-x-auto rounded-2xl border border-slate-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900/90 text-slate-400 font-bold uppercase text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="p-3">PEÇA / MODELO 3D</th>
                <th className="p-3 text-center">VENDAS</th>
                <th className="p-3 text-center">TEMPO IMPRESSÃO</th>
                <th className="p-3 text-center">FILAMENTO USADO</th>
                <th className="p-3 text-right">CUSTO TOTAL</th>
                <th className="p-3 text-right">FATURAMENTO</th>
                <th className="p-3 text-right">LUCRO LÍQUIDO</th>
                <th className="p-3 text-center">MARGEM</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-medium">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-500">
                    Nenhum dado financeiro encontrado para este período.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((p, idx) => (
                  <tr key={idx} className="hover:bg-slate-800/30 transition-colors">
                    <td className="p-3 font-bold text-slate-200">
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-md bg-amber-500/10 text-amber-400 text-[10px] font-mono font-bold flex items-center justify-center">
                          #{idx + 1}
                        </span>
                        <div>
                          <span>{p.name}</span>
                          <span className="text-[10px] text-slate-500 block">{p.category}</span>
                        </div>
                      </div>
                    </td>
                    <td className="p-3 text-center font-mono font-bold text-slate-300">
                      {p.salesCount}x
                    </td>
                    <td className="p-3 text-center font-mono text-slate-400">
                      {p.hoursTotal}
                    </td>
                    <td className="p-3 text-center font-mono text-slate-400">
                      {p.gramsTotal}
                    </td>
                    <td className="p-3 text-right font-mono text-slate-400">
                      {formatBRL(p.totalCost)}
                    </td>
                    <td className="p-3 text-right font-mono font-bold text-emerald-400">
                      {formatBRL(p.totalRevenue)}
                    </td>
                    <td className="p-3 text-right font-mono font-bold text-amber-400">
                      {formatBRL(p.netProfit)}
                    </td>
                    <td className="p-3 text-center">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                        p.margin >= 70 ? 'bg-emerald-500/15 text-emerald-400' :
                        p.margin >= 50 ? 'bg-amber-500/15 text-amber-400' : 'bg-rose-500/15 text-rose-400'
                      }`}>
                        {p.margin}%
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
