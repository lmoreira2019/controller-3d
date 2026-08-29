import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  DollarSign, 
  ShoppingCart, 
  Package, 
  Users, 
  Clock, 
  Scale, 
  Sparkles, 
  ArrowUpRight, 
  ArrowRight, 
  CheckCircle2, 
  QrCode, 
  CreditCard, 
  Printer, 
  Layers, 
  Plus, 
  RefreshCw, 
  Calculator,
  Send,
  X,
  Receipt,
  Store,
  Zap,
  Activity
} from 'lucide-react';
import { UserProfile, SalesOrderItem, ProductItemData, ClientData, TabKey } from '../types';
import { DbService } from '../services/dbService';

interface DashboardViewProps {
  isDark: boolean;
  user: UserProfile;
  onNavigateTab: (tab: TabKey) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  isDark,
  user,
  onNavigateTab,
}) => {
  const [sales, setSales] = useState<SalesOrderItem[]>([]);
  const [products, setProducts] = useState<ProductItemData[]>([]);
  const [clients, setClients] = useState<ClientData[]>([]);
  const [loading, setLoading] = useState(true);

  // Quick Receipt Modal for re-printing from dashboard
  const [receiptSale, setReceiptSale] = useState<SalesOrderItem | null>(null);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [salesData, prodsData, clisData] = await Promise.all([
        DbService.getSales(),
        DbService.getProducts(),
        DbService.getClients()
      ]);
      setSales(salesData);
      setProducts(prodsData);
      setClients(clisData);
    } catch (e) {
      console.error('Erro ao carregar dados do dashboard:', e);
    } finally {
      setLoading(false);
    }
  };

  // Helper parse currency values
  const parseVal = (valStr: string | number | undefined): number => {
    if (valStr === undefined || valStr === null) return 0;
    if (typeof valStr === 'number') return valStr;
    const clean = String(valStr).replace('R$', '').replace(/\s/g, '').replace(/\./g, '').replace(',', '.');
    return parseFloat(clean) || 0;
  };

  // Helper parse grams
  const parseGrams = (gStr: string | number | undefined): number => {
    if (!gStr) return 0;
    if (typeof gStr === 'number') return gStr;
    const clean = String(gStr).replace('g', '').replace(/\s/g, '').replace(/\./g, '').replace(',', '.');
    return parseFloat(clean) || 0;
  };

  // Helper parse hours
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

  // Real-time Dynamic Metrics Calculations
  const totalRevenue = sales.reduce((acc, s) => acc + parseVal(s.value), 0);
  const totalGramsConsumed = sales.reduce((acc, s) => acc + parseGrams(s.grams), 0);
  const totalHoursPrinted = sales.reduce((acc, s) => acc + parseHours(s.printHours), 0);

  const totalCost = sales.reduce((acc, s) => {
    const g = parseGrams(s.grams);
    const h = parseHours(s.printHours);
    const directCost = (g * 0.09) + (h * 0.12);
    return acc + (directCost > 0 ? directCost : parseVal(s.value) * 0.25);
  }, 0);

  const totalProfit = Math.max(0, totalRevenue - totalCost);
  const overallMargin = totalRevenue > 0 ? ((totalProfit / totalRevenue) * 100).toFixed(1) : '0.0';
  const totalOrdersCount = sales.length;
  const averageTicket = totalOrdersCount > 0 ? (totalRevenue / totalOrdersCount) : 0;

  // Status counts
  const printingCount = sales.filter(s => s.status === 'Imprimindo').length;
  const completedCount = sales.filter(s => s.status === 'Concluído' || s.status === 'Entregue').length;

  // Payment Breakdown
  const pixRevenue = sales.filter(s => s.payment.toLowerCase().includes('pix')).reduce((acc, s) => acc + parseVal(s.value), 0);
  const cashRevenue = sales.filter(s => s.payment.toLowerCase().includes('dinheiro')).reduce((acc, s) => acc + parseVal(s.value), 0);
  const cardRevenue = sales.filter(s => s.payment.toLowerCase().includes('cart') || s.payment.toLowerCase().includes('debito') || s.payment.toLowerCase().includes('credito')).reduce((acc, s) => acc + parseVal(s.value), 0);

  // Top 5 Products Ranking
  const perfMap: { [key: string]: { name: string; salesCount: number; revenue: number; profit: number } } = {};
  
  sales.forEach(s => {
    const val = parseVal(s.value);
    const g = parseGrams(s.grams);
    const h = parseHours(s.printHours);
    const itemName = s.item.replace(/\(x\d+\)/g, '').replace(/\[.*\]/g, '').trim();
    const itemKey = itemName.toLowerCase();

    if (!perfMap[itemKey]) {
      perfMap[itemKey] = {
        name: itemName,
        salesCount: 0,
        revenue: 0,
        profit: 0
      };
    }
    perfMap[itemKey].salesCount += 1;
    perfMap[itemKey].revenue += val;
    const estCost = (g * 0.09) + (h * 0.12);
    perfMap[itemKey].profit += (val - (estCost > 0 ? estCost : val * 0.25));
  });

  const topProductsList = Object.values(perfMap)
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  // Recent 5 Sales
  const recentSalesList = sales.slice(0, 5);

  const handleSendWhatsApp = (sale: SalesOrderItem) => {
    const msg = 
`🛍️ *COMPROVANTE / 2ª VIA DO PEDIDO — ${user.storeName || 'Controller 3D'}*
----------------------------------------
👤 *Cliente:* ${sale.client}
📅 *Data:* ${sale.date}
📄 *Código do Pedido:* ${sale.id}
📦 *Item:* ${sale.item}
💰 *Valor Total:* ${sale.value}
💳 *Pagamento:* ${sale.payment}
📌 *Status:* ${sale.status}

Obrigado pela preferência e ótimas impressões! ✨`;

    const promptPhone = window.prompt('Informe o WhatsApp do cliente com DDD (ex: 31999998888):');
    if (promptPhone) {
      const cleanPrompt = promptPhone.replace(/\D/g, '');
      const url = `https://wa.me/55${cleanPrompt}?text=${encodeURIComponent(msg)}`;
      window.open(url, '_blank');
    }
  };

  return (
    <div className="p-3 sm:p-6 max-w-7xl mx-auto space-y-6 select-none font-sans">
      
      {/* =========================================================================
          BANNER PRINCIPAL DO DASHBOARD • BOAS VINDAS & STATUS
         ========================================================================= */}
      <div className={`p-5 sm:p-6 rounded-3xl border transition-all relative overflow-hidden ${
        isDark ? 'bg-gradient-to-br from-[#111827] via-[#0f172a] to-[#1e1b4b] border-slate-800 text-white' : 'bg-gradient-to-br from-white via-slate-50 to-amber-50/40 border-slate-200 text-slate-900 shadow-sm'
      }`}>
        <div className="flex flex-wrap items-center justify-between gap-4 relative z-10">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>Sistema Online & Sincronizado</span>
              </span>
              <span className="text-xs text-slate-400 font-mono">
                {new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl font-black tracking-tight flex items-center gap-2">
              <span>Olá, {user.name || 'Lucas'}!</span>
              <span className="text-amber-400">✨</span>
            </h1>

            <p className={`text-xs ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
              Painel gerencial em tempo real da loja <strong className="text-amber-400">{user.storeName || 'Controller 3D'}</strong>
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadDashboardData}
              className={`p-2.5 rounded-2xl border text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                isDark ? 'bg-slate-900/80 hover:bg-slate-800 text-slate-300 border-slate-700' : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-300 shadow-xs'
              }`}
              title="Atualizar dados do painel"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-amber-400' : ''}`} />
              <span className="hidden sm:inline">Atualizar</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigateTab('pos')}
              className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-amber-950/40 cursor-pointer transition-all hover:scale-105"
            >
              <ShoppingCart className="w-4 h-4 stroke-[2.5]" />
              <span>Abrir PDV Express</span>
            </button>
          </div>
        </div>

        {/* ATALHOS RÁPIDOS DE NAVEGAÇÃO EM 1 CLIQUE */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 mt-5 pt-4 border-t border-slate-800/80">
          <button
            type="button"
            onClick={() => onNavigateTab('calculator')}
            className={`p-2.5 rounded-2xl border text-left transition-all cursor-pointer group hover:scale-[1.02] ${
              isDark ? 'bg-slate-900/90 border-slate-800 hover:border-amber-500/50' : 'bg-white border-slate-200 hover:border-amber-400'
            }`}
          >
            <Calculator className="w-4 h-4 text-amber-400 mb-1 group-hover:scale-110 transition-transform" />
            <strong className="text-xs font-bold block text-slate-200">Calculadora 3D</strong>
            <span className="text-[10px] text-slate-500">Precificação exata</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('pos')}
            className={`p-2.5 rounded-2xl border text-left transition-all cursor-pointer group hover:scale-[1.02] ${
              isDark ? 'bg-slate-900/90 border-slate-800 hover:border-emerald-500/50' : 'bg-white border-slate-200 hover:border-emerald-400'
            }`}
          >
            <ShoppingCart className="w-4 h-4 text-emerald-400 mb-1 group-hover:scale-110 transition-transform" />
            <strong className="text-xs font-bold block text-slate-200">PDV Balcão</strong>
            <span className="text-[10px] text-slate-500">Venda expressa</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('products')}
            className={`p-2.5 rounded-2xl border text-left transition-all cursor-pointer group hover:scale-[1.02] ${
              isDark ? 'bg-slate-900/90 border-slate-800 hover:border-cyan-500/50' : 'bg-white border-slate-200 hover:border-cyan-400'
            }`}
          >
            <Package className="w-4 h-4 text-cyan-400 mb-1 group-hover:scale-110 transition-transform" />
            <strong className="text-xs font-bold block text-slate-200">Catálogo ({products.length})</strong>
            <span className="text-[10px] text-slate-500">Peças cadastradas</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('clients')}
            className={`p-2.5 rounded-2xl border text-left transition-all cursor-pointer group hover:scale-[1.02] ${
              isDark ? 'bg-slate-900/90 border-slate-800 hover:border-purple-500/50' : 'bg-white border-slate-200 hover:border-purple-400'
            }`}
          >
            <Users className="w-4 h-4 text-purple-400 mb-1 group-hover:scale-110 transition-transform" />
            <strong className="text-xs font-bold block text-slate-200">Clientes ({clients.length})</strong>
            <span className="text-[10px] text-slate-500">Base de contatos</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('sales')}
            className={`p-2.5 rounded-2xl border text-left transition-all cursor-pointer group hover:scale-[1.02] ${
              isDark ? 'bg-slate-900/90 border-slate-800 hover:border-amber-500/50' : 'bg-white border-slate-200 hover:border-amber-400'
            }`}
          >
            <Activity className="w-4 h-4 text-amber-400 mb-1 group-hover:scale-110 transition-transform" />
            <strong className="text-xs font-bold block text-slate-200">Pedidos ({sales.length})</strong>
            <span className="text-[10px] text-slate-500">Fila de impressão</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('reports')}
            className={`p-2.5 rounded-2xl border text-left transition-all cursor-pointer group hover:scale-[1.02] ${
              isDark ? 'bg-slate-900/90 border-slate-800 hover:border-blue-500/50' : 'bg-white border-slate-200 hover:border-blue-400'
            }`}
          >
            <BarChart3 className="w-4 h-4 text-blue-400 mb-1 group-hover:scale-110 transition-transform" />
            <strong className="text-xs font-bold block text-slate-200">Relatórios DRE</strong>
            <span className="text-[10px] text-slate-500">Lucro & Análises</span>
          </button>
        </div>
      </div>

      {/* =========================================================================
          4 CARDS DE INDICADORES PRINCIPAIS (100% DINÂMICOS DO BANCO)
         ========================================================================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Faturamento Total */}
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
              <span>acumuladas no sistema</span>
            </p>
          </div>
        </div>

        {/* Card 2: Lucro Líquido Real */}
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

        {/* Card 3: Produção Maker (Filamento & Horas) */}
        <div className={`p-5 rounded-3xl border transition-all ${
          isDark ? 'bg-[#111827] border-slate-800' : 'bg-white border-slate-200 shadow-sm'
        }`}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Produção 3D</span>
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
              <span className="text-slate-400">⏱️ Horas de Impressão:</span>
              <span className="font-mono text-cyan-400 text-sm">{totalHoursPrinted.toFixed(1)} h</span>
            </div>
          </div>
        </div>

        {/* Card 4: Fila de Produção & Ticket Médio */}
        <div className={`p-5 rounded-3xl border transition-all ${
          isDark ? 'bg-[#111827] border-slate-800' : 'bg-white border-slate-200 shadow-sm'
        }`}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Fila & Ticket Médio</span>
            <div className="w-8 h-8 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center">
              <Zap className="w-4 h-4 stroke-[2.5]" />
            </div>
          </div>
          <div className="mt-3 space-y-1">
            <div className="flex justify-between items-center text-xs font-bold">
              <span className="text-slate-400">⚡ Em Impressão:</span>
              <span className="font-mono text-sky-400 text-sm">{printingCount} pedidos</span>
            </div>
            <div className="flex justify-between items-center text-xs font-bold">
              <span className="text-slate-400">🎯 Ticket Médio:</span>
              <span className="font-mono text-purple-400 text-sm">{formatBRL(averageTicket)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================================
          SEÇÃO DE MEIOS DE PAGAMENTO & TOP PRODUTOS
         ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* COLUNA ESQUERDA: FORMAS DE PAGAMENTO & METRICAS (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className={`p-5 rounded-3xl border space-y-4 ${
            isDark ? 'bg-[#111827] border-slate-800 text-white' : 'bg-white border-slate-200'
          }`}>
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <CreditCard className="w-4 h-4 text-amber-400" />
                <span>Entradas por Forma de Pagamento</span>
              </h2>
            </div>

            <div className="space-y-3 text-xs">
              {/* Pix */}
              <div className="space-y-1">
                <div className="flex justify-between items-center font-bold">
                  <span className="text-cyan-400 flex items-center gap-1">
                    <QrCode className="w-3.5 h-3.5" />
                    <span>Pix Instantâneo</span>
                  </span>
                  <span className="font-mono">{formatBRL(pixRevenue)}</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-900 overflow-hidden">
                  <div 
                    className="h-full bg-cyan-400 rounded-full transition-all duration-500" 
                    style={{ width: `${totalRevenue > 0 ? (pixRevenue / totalRevenue) * 100 : 0}%` }}
                  />
                </div>
              </div>

              {/* Dinheiro */}
              <div className="space-y-1">
                <div className="flex justify-between items-center font-bold">
                  <span className="text-amber-400 flex items-center gap-1">
                    <DollarSign className="w-3.5 h-3.5" />
                    <span>Dinheiro / Balcão</span>
                  </span>
                  <span className="font-mono">{formatBRL(cashRevenue)}</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-900 overflow-hidden">
                  <div 
                    className="h-full bg-amber-400 rounded-full transition-all duration-500" 
                    style={{ width: `${totalRevenue > 0 ? (cashRevenue / totalRevenue) * 100 : 0}%` }}
                  />
                </div>
              </div>

              {/* Cartão */}
              <div className="space-y-1">
                <div className="flex justify-between items-center font-bold">
                  <span className="text-purple-400 flex items-center gap-1">
                    <CreditCard className="w-3.5 h-3.5" />
                    <span>Cartão Débito / Crédito</span>
                  </span>
                  <span className="font-mono">{formatBRL(cardRevenue)}</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-900 overflow-hidden">
                  <div 
                    className="h-full bg-purple-400 rounded-full transition-all duration-500" 
                    style={{ width: `${totalRevenue > 0 ? (cardRevenue / totalRevenue) * 100 : 0}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800 flex justify-between items-center text-xs">
              <span className="text-slate-400">Total do Caixa Aberto:</span>
              <strong className="text-base font-mono font-black text-emerald-400">{formatBRL(totalRevenue)}</strong>
            </div>
          </div>
        </div>

        {/* COLUNA DIREITA: TOP 5 PRODUTOS MAIS VENDIDOS (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className={`p-5 rounded-3xl border space-y-4 ${
            isDark ? 'bg-[#111827] border-slate-800 text-white' : 'bg-white border-slate-200'
          }`}>
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-black uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                <Package className="w-4 h-4" />
                <span>Top Peças Mais Vendidas</span>
              </h2>
              <button
                type="button"
                onClick={() => onNavigateTab('reports')}
                className="text-xs text-amber-400 hover:text-amber-300 font-bold flex items-center gap-1 cursor-pointer"
              >
                <span>Ver ranking completo</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            {topProductsList.length === 0 ? (
              <div className="py-8 text-center text-slate-500 text-xs">
                Nenhuma venda registrada ainda para calcular o ranking.
              </div>
            ) : (
              <div className="space-y-2.5">
                {topProductsList.map((prod, idx) => (
                  <div 
                    key={idx}
                    className="p-3 rounded-2xl bg-slate-900/90 border border-slate-800 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-6 h-6 rounded-lg bg-amber-500/10 text-amber-400 font-mono font-bold flex items-center justify-center text-xs flex-shrink-0">
                        #{idx + 1}
                      </span>
                      <div className="min-w-0">
                        <strong className="block truncate text-slate-200">{prod.name}</strong>
                        <span className="text-[10px] text-slate-500">{prod.salesCount} vendas realizadas</span>
                      </div>
                    </div>

                    <div className="text-right flex-shrink-0">
                      <strong className="font-mono text-emerald-400 block font-bold">
                        {formatBRL(prod.revenue)}
                      </strong>
                      <span className="text-[10px] text-amber-400 font-mono">
                        Lucro: {formatBRL(prod.profit)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* =========================================================================
          ÚLTIMAS TRANSAÇÕES & PEDIDOS RECENTES COM BOTÃO DE 2ª VIA
         ========================================================================= */}
      <div className={`p-5 sm:p-6 rounded-3xl border space-y-4 ${
        isDark ? 'bg-[#111827] border-slate-800 text-white' : 'bg-white border-slate-200'
      }`}>
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-black uppercase tracking-wider text-white flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-400" />
              <span>Últimas Vendas & Pedidos Recentes</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">Histórico das últimas movimentações com opção de reimpressão</p>
          </div>

          <button
            type="button"
            onClick={() => onNavigateTab('sales')}
            className="text-xs text-amber-400 hover:text-amber-300 font-bold flex items-center gap-1 cursor-pointer"
          >
            <span>Ver todos os pedidos ({sales.length})</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        {recentSalesList.length === 0 ? (
          <div className="py-8 text-center text-slate-500 text-xs">
            Nenhuma venda registrada até o momento.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900 text-slate-400 font-bold uppercase text-[10px] tracking-wider border-b border-slate-800">
                <tr>
                  <th className="p-3">CÓDIGO & DATA</th>
                  <th className="p-3">CLIENTE</th>
                  <th className="p-3">ITENS</th>
                  <th className="p-3 text-right">VALOR</th>
                  <th className="p-3 text-center">PAGAMENTO</th>
                  <th className="p-3 text-center">STATUS</th>
                  <th className="p-3 text-center">2ª VIA</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 font-medium">
                {recentSalesList.map((sale) => (
                  <tr key={sale.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="p-3">
                      <span className="font-mono font-bold text-amber-400 block">{sale.id}</span>
                      <span className="text-[10px] text-slate-500">{sale.date}</span>
                    </td>
                    <td className="p-3 font-semibold text-slate-200">
                      {sale.client}
                    </td>
                    <td className="p-3 text-slate-300 max-w-xs truncate">
                      {sale.item}
                    </td>
                    <td className="p-3 text-right font-mono font-bold text-emerald-400">
                      {sale.value}
                    </td>
                    <td className="p-3 text-center text-[11px] text-slate-400">
                      {sale.payment}
                    </td>
                    <td className="p-3 text-center">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                        {sale.status}
                      </span>
                    </td>
                    <td className="p-3 text-center">
                      <button
                        type="button"
                        onClick={() => setReceiptSale(sale)}
                        className="px-2.5 py-1 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-[11px] font-bold cursor-pointer inline-flex items-center gap-1 shadow-xs"
                      >
                        <Printer className="w-3 h-3" />
                        <span>2ª Via</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* =========================================================================
          MODAL: REIMPRESSÃO E 2ª VIA DO PEDIDO
         ========================================================================= */}
      {receiptSale && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm">
          <div className="bg-white text-slate-900 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-start justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center font-bold">
                  <Receipt className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-black text-slate-900">Comprovante do Pedido</h2>
                  <p className="text-xs text-slate-500">2ª Via • {receiptSale.id}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setReceiptSale(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs font-sans">
              <div className="flex justify-between text-slate-600">
                <span>Cliente:</span>
                <strong className="text-slate-900 font-bold">{receiptSale.client}</strong>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Data:</span>
                <strong className="text-slate-900 font-bold">{receiptSale.date}</strong>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Forma de Pagamento:</span>
                <strong className="text-slate-900 font-bold">{receiptSale.payment}</strong>
              </div>

              <div className="pt-2 border-t border-slate-200 space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-500 block">Itens / Especificações</span>
                <div className="p-2 rounded-xl bg-white border border-slate-200 text-slate-800 font-medium">
                  {receiptSale.item}
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200 flex justify-between items-center text-sm font-bold">
                <span>VALOR TOTAL:</span>
                <span className="font-mono text-lg text-emerald-600 font-black">
                  {receiptSale.value}
                </span>
              </div>
            </div>

            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={() => handleSendWhatsApp(receiptSale)}
                className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer shadow-md"
              >
                <Send className="w-4 h-4" />
                <span>Enviar 2ª Via no WhatsApp</span>
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <Printer className="w-4 h-4" />
                  <span>Imprimir Via</span>
                </button>
                <button
                  type="button"
                  onClick={() => setReceiptSale(null)}
                  className="py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer"
                >
                  Fechar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
