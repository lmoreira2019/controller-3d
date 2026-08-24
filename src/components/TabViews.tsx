import React, { useState } from 'react';
import { 
  Package, 
  Users, 
  ShoppingCart, 
  BarChart3, 
  Plus, 
  ArrowLeft, 
  Download, 
  Search, 
  CheckCircle2, 
  Clock, 
  Layers, 
  Printer, 
  Phone, 
  FileText,
  DollarSign,
  TrendingUp,
  Sliders,
  Check
} from 'lucide-react';
import { AppDashboardData, TabKey, TopProductItem } from '../types';

interface TabViewsProps {
  activeTab: TabKey;
  data: AppDashboardData;
  theme: 'dark' | 'light';
  onBackToHome: () => void;
  onSelectProduct?: (product: TopProductItem) => void;
}

export const TabViews: React.FC<TabViewsProps> = ({
  activeTab,
  data,
  theme,
  onBackToHome,
  onSelectProduct,
}) => {
  const isDark = theme === 'dark';

  // Products state with interactive stock adjustment
  const [productList, setProductList] = useState([
    { id: 'p1', name: 'Chaveiro Gato (MultiColor)', stock: 14, price: 'R$ 18,90', filament: 'PLA Dual Color', printTime: '42m', icon: 'cat' as const },
    { id: 'p2', name: 'Suporte Notebook Articulado', stock: 8, price: 'R$ 49,90', filament: 'PETG Reforçado', printTime: '3h 15m', icon: 'laptop' as const },
    { id: 'p3', name: 'Robô Articulado Flex', stock: 5, price: 'R$ 35,00', filament: 'PLA Silk Dourado', printTime: '1h 50m', icon: 'robot' as const },
    { id: 'p4', name: 'Vaso Geométrico Espiral', stock: 11, price: 'R$ 42,00', filament: 'PLA Matte Verde', printTime: '2h 10m', icon: 'cube' as const },
  ]);

  // Clients state
  const [clientList, setClientList] = useState([
    { id: 'c1', name: 'Studio Criativo Tech', contact: '(11) 98765-4321', orders: 18, total: 'R$ 1.840,00', tag: 'B2B Recorrente' },
    { id: 'c2', name: 'Engenharia Prototipagem', contact: '(11) 97654-3210', orders: 7, total: 'R$ 960,00', tag: 'Protótipos Rápidos' },
    { id: 'c3', name: 'Presentes & Decoração 3D', contact: '(21) 99887-7665', orders: 24, total: 'R$ 2.450,00', tag: 'Cliente VIP' },
    { id: 'c4', name: 'Lucas Gabriel', contact: '(19) 98123-4567', orders: 3, total: 'R$ 178,00', tag: 'Consumidor Final' },
  ]);

  // Sales state with interactive filter
  const [salesFilter, setSalesFilter] = useState<'all' | 'printing' | 'completed'>('all');
  const [salesList, setSalesList] = useState([
    { id: '#VND-1082', client: 'Studio Criativo Tech', item: '10x Chaveiro Gato', value: 'R$ 189,00', status: 'Imprimindo', date: 'Hoje, 09:15' },
    { id: '#VND-1081', client: 'Lucas Gabriel', item: '2x Suporte Notebook', value: 'R$ 99,80', status: 'Concluído', date: 'Hoje, 08:30' },
    { id: '#VND-1080', client: 'Presentes & Decoração 3D', item: '1x Robô Articulado', value: 'R$ 35,00', status: 'Concluído', date: 'Ontem, 19:40' },
    { id: '#VND-1079', client: 'Engenharia Prototipagem', item: '4x Vaso Geométrico', value: 'R$ 168,00', status: 'Fatiando', date: 'Ontem, 15:20' },
  ]);

  const [searchTerm, setSearchTerm] = useState('');
  const [showNotification, setShowNotification] = useState<string | null>(null);

  const triggerAlert = (msg: string) => {
    setShowNotification(msg);
    setTimeout(() => setShowNotification(null), 3000);
  };

  const handleAdjustStock = (id: string, delta: number) => {
    setProductList(prev => prev.map(p => {
      if (p.id === id) {
        return { ...p, stock: Math.max(0, p.stock + delta) };
      }
      return p;
    }));
  };

  const handleAddNewProduct = () => {
    const newId = `p${Date.now()}`;
    const newProd = {
      id: newId,
      name: 'Novo Modelo 3D (STL)',
      stock: 1,
      price: 'R$ 29,90',
      filament: 'PLA Bambu Verde',
      printTime: '1h 00m',
      icon: 'cube' as const
    };
    setProductList([newProd, ...productList]);
    triggerAlert('Novo modelo 3D adicionado ao catálogo!');
  };

  const handleAddNewClient = () => {
    const newClient = {
      id: `c${Date.now()}`,
      name: 'Novo Cliente Maker',
      contact: '(11) 99999-0000',
      orders: 1,
      total: 'R$ 89,00',
      tag: 'Novo Cliente'
    };
    setClientList([newClient, ...clientList]);
    triggerAlert('Novo cliente cadastrado com sucesso!');
  };

  const handleAddNewSale = () => {
    const newSale = {
      id: `#VND-${Math.floor(1000 + Math.random() * 9000)}`,
      client: 'Studio Criativo Tech',
      item: '1x Modelo Personalizado 3D',
      value: 'R$ 65,00',
      status: 'Imprimindo',
      date: 'Agora mesmo'
    };
    setSalesList([newSale, ...salesList]);
    triggerAlert('Nova venda registrada na fila de impressão!');
  };

  if (activeTab === 'home') return null;

  return (
    <div className={`p-3 sm:p-4 h-full flex flex-col overflow-y-auto select-none transition-colors ${
      isDark ? 'bg-[#0d1117] text-white' : 'bg-[#f4f6f9] text-slate-900'
    }`}>
      {/* Dynamic Floating Toast Notification */}
      {showNotification && (
        <div className="fixed top-12 left-1/2 -translate-x-1/2 z-50 px-4 py-2 bg-emerald-600 text-white text-xs font-bold rounded-xl shadow-2xl flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
          <Check className="w-4 h-4" />
          <span>{showNotification}</span>
        </div>
      )}

      {/* Top Bar with Back Button & Tab Title */}
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-700/40">
        <button
          type="button"
          onClick={onBackToHome}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer ${
            isDark 
              ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700' 
              : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
          }`}
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Voltar ao Início
        </button>

        <span className="text-xs font-bold uppercase tracking-wider text-emerald-500 font-mono">
          {activeTab === 'products' && 'Catálogo 3D'}
          {activeTab === 'clients' && 'Clientes Maker'}
          {activeTab === 'sales' && 'Gestão de Vendas'}
          {activeTab === 'reports' && 'Relatórios e BI'}
        </span>
      </div>

      {/* TAB 1: PRODUTOS */}
      {activeTab === 'products' && (
        <div className="space-y-3 flex-1">
          {/* Header & Add Button */}
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm sm:text-base font-bold">Catálogo de Modelos</h2>
              <p className="text-[11px] text-slate-400">Gerencie estoque de impressões prontas e modelos STL</p>
            </div>
            <button
              type="button"
              onClick={handleAddNewProduct}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-900/30 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Novo STL</span>
            </button>
          </div>

          {/* Search Box */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Buscar por produto ou filamento..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={`w-full pl-9 pr-3 py-2 text-xs rounded-xl border focus:outline-none focus:border-emerald-500 ${
                isDark ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
              }`}
            />
          </div>

          {/* Product Items */}
          <div className="space-y-2">
            {productList
              .filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.filament.toLowerCase().includes(searchTerm.toLowerCase()))
              .map((prod) => (
                <div
                  key={prod.id}
                  className={`p-3 rounded-xl border transition-all flex items-center justify-between ${
                    isDark 
                      ? 'bg-slate-900/80 border-slate-800 hover:border-slate-700' 
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="text-xl flex-shrink-0">
                      {prod.icon === 'cat' ? '🐱' : prod.icon === 'laptop' ? '💻' : prod.icon === 'robot' ? '🤖' : '📦'}
                    </div>
                    <div className="truncate">
                      <h4 className="text-xs font-bold truncate">{prod.name}</h4>
                      <p className="text-[10px] text-slate-400">{prod.filament} • {prod.printTime}</p>
                      <span className="text-xs font-bold text-emerald-500 font-mono">{prod.price}</span>
                    </div>
                  </div>

                  {/* Stock adjuster controls */}
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="text-[10px] text-slate-400">Estoque:</span>
                    <div className="flex items-center bg-slate-800 rounded-lg p-0.5 border border-slate-700">
                      <button
                        type="button"
                        onClick={() => handleAdjustStock(prod.id, -1)}
                        className="w-6 h-6 flex items-center justify-center rounded text-xs font-bold text-slate-300 hover:bg-slate-700 hover:text-white"
                      >
                        -
                      </button>
                      <span className="w-6 text-center text-xs font-mono font-bold text-emerald-400">
                        {prod.stock}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleAdjustStock(prod.id, 1)}
                        className="w-6 h-6 flex items-center justify-center rounded text-xs font-bold text-slate-300 hover:bg-slate-700 hover:text-white"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* TAB 2: CLIENTES */}
      {activeTab === 'clients' && (
        <div className="space-y-3 flex-1">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm sm:text-base font-bold">Clientes Cadastrados</h2>
              <p className="text-[11px] text-slate-400">Histórico de pedidos e contatos</p>
            </div>
            <button
              type="button"
              onClick={handleAddNewClient}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-900/30 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Novo Cliente</span>
            </button>
          </div>

          <div className="space-y-2">
            {clientList.map((client) => (
              <div
                key={client.id}
                className={`p-3 rounded-xl border flex items-center justify-between ${
                  isDark ? 'bg-slate-900/80 border-slate-800' : 'bg-white border-slate-200'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-xs font-bold">{client.name}</h4>
                    <span className="text-[9px] px-1.5 py-0.2 rounded bg-emerald-500/15 text-emerald-400 font-medium">
                      {client.tag}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                    <Phone className="w-3 h-3 text-slate-500" /> {client.contact} • {client.orders} pedidos
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold text-emerald-500 font-mono block">{client.total}</span>
                  <button
                    type="button"
                    onClick={() => triggerAlert(`Orçamento enviado para ${client.name}`)}
                    className="text-[10px] text-emerald-400 hover:underline mt-1 font-semibold"
                  >
                    Enviar WhatsApp
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: VENDAS */}
      {activeTab === 'sales' && (
        <div className="space-y-3 flex-1">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm sm:text-base font-bold">Pedidos e Vendas</h2>
              <p className="text-[11px] text-slate-400">Acompanhamento da fila de impressão</p>
            </div>
            <button
              type="button"
              onClick={handleAddNewSale}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-900/30 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Nova Venda</span>
            </button>
          </div>

          {/* Filter Pills */}
          <div className="flex gap-1.5 text-xs">
            {(['all', 'printing', 'completed'] as const).map(f => (
              <button
                key={f}
                type="button"
                onClick={() => setSalesFilter(f)}
                className={`px-3 py-1 rounded-lg font-semibold transition-all ${
                  salesFilter === f
                    ? 'bg-emerald-600 text-white'
                    : isDark ? 'bg-slate-800 text-slate-400 hover:text-white' : 'bg-slate-200 text-slate-700'
                }`}
              >
                {f === 'all' ? 'Todas' : f === 'printing' ? 'Imprimindo' : 'Concluídas'}
              </button>
            ))}
          </div>

          <div className="space-y-2">
            {salesList
              .filter(s => salesFilter === 'all' || (salesFilter === 'printing' ? s.status === 'Imprimindo' : s.status === 'Concluído'))
              .map((sale) => (
                <div
                  key={sale.id}
                  className={`p-3 rounded-xl border flex items-center justify-between ${
                    isDark ? 'bg-slate-900/80 border-slate-800' : 'bg-white border-slate-200'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono font-bold text-slate-400">{sale.id}</span>
                      <span className={`text-[10px] px-2 py-0.2 rounded-full font-bold ${
                        sale.status === 'Imprimindo' 
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 animate-pulse' 
                          : 'bg-slate-800 text-slate-300'
                      }`}>
                        {sale.status}
                      </span>
                    </div>
                    <h4 className="text-xs font-bold mt-0.5">{sale.item}</h4>
                    <p className="text-[10px] text-slate-400">{sale.client} • {sale.date}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold text-emerald-500 font-mono block">{sale.value}</span>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* TAB 4: RELATÓRIOS */}
      {activeTab === 'reports' && (
        <div className="space-y-3 flex-1">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm sm:text-base font-bold">Relatórios Gerenciais</h2>
              <p className="text-[11px] text-slate-400">Consumo de filamento e lucratividade</p>
            </div>
            <button
              type="button"
              onClick={() => triggerAlert('Relatório PDF exportado com sucesso!')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 transition-all cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Exportar PDF</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className={`p-3 rounded-xl border ${isDark ? 'bg-slate-900/80 border-slate-800' : 'bg-white border-slate-200'}`}>
              <span className="text-[10px] text-slate-400">Custo por Grama</span>
              <p className="text-sm font-bold text-emerald-500 font-mono mt-0.5">R$ 0,12 / g</p>
              <p className="text-[9px] text-slate-500 mt-1">Média de PLA e PETG</p>
            </div>
            <div className={`p-3 rounded-xl border ${isDark ? 'bg-slate-900/80 border-slate-800' : 'bg-white border-slate-200'}`}>
              <span className="text-[10px] text-slate-400">Custo de Energia</span>
              <p className="text-sm font-bold text-amber-500 font-mono mt-0.5">R$ 0,18 / hora</p>
              <p className="text-[9px] text-slate-500 mt-1">Consumo Bambu A1 Mini</p>
            </div>
          </div>

          <div className={`p-3.5 rounded-xl border ${isDark ? 'bg-slate-900/80 border-slate-800' : 'bg-white border-slate-200'}`}>
            <h4 className="text-xs font-bold mb-2">Filamentos Consumidos no Mês</h4>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">PLA Bambu Verde (Slots 1)</span>
                <span className="font-mono font-bold text-emerald-500">1.450g (R$ 174,00)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">PLA Preto Fosco (Slot 2)</span>
                <span className="font-mono font-bold text-slate-300">920g (R$ 110,40)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">PETG Reforçado (Slot 3)</span>
                <span className="font-mono font-bold text-rose-400">680g (R$ 95,20)</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
