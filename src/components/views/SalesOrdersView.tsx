import React, { useState, useEffect } from 'react';
import { 
  ShoppingCart, 
  Plus, 
  Search, 
  Filter, 
  Clock, 
  Printer, 
  CheckCircle2, 
  Layers, 
  DollarSign, 
  Check,
  ArrowRight,
  Package,
  Sparkles,
  Trash2
} from 'lucide-react';
import { SalesOrderItem } from '../../types';
import { DbService } from '../../services/dbService';

interface SalesOrdersViewProps {
  isDark: boolean;
}

export const SalesOrdersView: React.FC<SalesOrdersViewProps> = ({ isDark }) => {
  const [filter, setFilter] = useState<'all' | 'printing' | 'completed' | 'slicing'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [sales, setSales] = useState<SalesOrderItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSales();
  }, []);

  const loadSales = async () => {
    setLoading(true);
    try {
      const data = await DbService.getSales();
      setSales(data);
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

  const handleAddNewSale = async () => {
    const newSale: SalesOrderItem = {
      id: `#VND-${Math.floor(1000 + Math.random() * 9000)}`,
      client: 'Cliente Balcão',
      item: '1x Modelo Impressão 3D',
      filament: 'PLA Standard',
      grams: '45g',
      printHours: '1h 30m',
      value: 'R$ 35,00',
      status: 'Imprimindo',
      date: 'Hoje',
      payment: 'Pix (Confirmado)'
    };
    const updated = [newSale, ...sales];
    setSales(updated);
    await DbService.saveSales(updated);
    showToast('Nova venda adicionada à fila de impressão!');
  };

  const handleAdvanceStatus = async (id: string) => {
    const updated = sales.map(s => {
      if (s.id === id) {
        const nextStatus: SalesOrderItem['status'] = 
          s.status === 'Fatiando' ? 'Imprimindo' : 
          s.status === 'Imprimindo' ? 'Concluído' : 
          s.status === 'Concluído' ? 'Entregue' : 'Concluído';
        return { ...s, status: nextStatus };
      }
      return s;
    });
    setSales(updated);
    await DbService.saveSales(updated);
    showToast('Status do pedido atualizado!');
  };

  const handleDeleteSale = async (id: string) => {
    const updated = sales.filter(s => s.id !== id);
    setSales(updated);
    await DbService.saveSales(updated);
    showToast('Pedido removido da fila.');
  };

  const handleLoadDemo = async () => {
    await DbService.loadDemoData();
    await loadSales();
    showToast('Pedidos de demonstração carregados com sucesso!');
  };

  const filteredSales = sales.filter(s => {
    if (filter === 'printing' && s.status !== 'Imprimindo') return false;
    if (filter === 'completed' && s.status !== 'Concluído' && s.status !== 'Entregue') return false;
    if (filter === 'slicing' && s.status !== 'Fatiando') return false;
    if (searchTerm) {
      const matchSearch = s.client.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.item.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.id.toLowerCase().includes(searchTerm.toLowerCase());
      if (!matchSearch) return false;
    }
    return true;
  });

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6 select-none font-sans">
      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed top-16 right-6 z-50 px-4 py-2.5 bg-amber-500 text-slate-950 text-xs font-bold rounded-xl shadow-2xl flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
          <Check className="w-4 h-4 stroke-[3]" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Header */}
      <div className={`p-5 rounded-2xl border flex flex-wrap items-center justify-between gap-4 ${
        isDark ? 'bg-[#111827] border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900 shadow-sm'
      }`}>
        <div>
          <div className="flex items-center gap-2.5">
            <span className="p-1.5 rounded-lg bg-amber-500/20 text-amber-400">
              <ShoppingCart className="w-5 h-5" />
            </span>
            <h1 className="text-lg sm:text-xl font-bold tracking-tight">
              Gestão de Vendas & Fila 3D
            </h1>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-mono font-bold">
              {sales.length} {sales.length === 1 ? 'PEDIDO' : 'PEDIDOS'}
            </span>
          </div>
          <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            Acompanhe o andamento da produção, status de pagamento e histórico de entregas
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleAddNewSale}
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold shadow-md shadow-amber-950/40 transition-all cursor-pointer flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>+ Registrar Venda</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(['all', 'printing', 'slicing', 'completed'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                filter === tab
                  ? 'bg-amber-500 text-slate-950 shadow-sm font-extrabold'
                  : isDark 
                  ? 'bg-[#111827] text-slate-400 hover:text-white border border-slate-800' 
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200 shadow-2xs'
              }`}
            >
              {tab === 'all' && 'Todos os Pedidos'}
              {tab === 'printing' && '🖨️ Em Impressão'}
              {tab === 'slicing' && '📐 Fatiando / Fila'}
              {tab === 'completed' && '✅ Concluídos / Entregues'}
            </button>
          ))}
        </div>

        <div className="relative min-w-[240px]">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Buscar por cliente ou código..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={`w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border focus:outline-none focus:border-amber-500 ${
              isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-900 shadow-2xs'
            }`}
          />
        </div>
      </div>

      {/* Orders Table */}
      <div className={`p-5 sm:p-6 rounded-2xl border transition-all ${
        isDark ? 'bg-[#111827] border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900 shadow-sm'
      }`}>
        {filteredSales.length === 0 ? (
          <div className="py-12 px-4 text-center flex flex-col items-center justify-center">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-3 ${
              isDark ? 'bg-slate-800 text-slate-500' : 'bg-slate-100 text-slate-400'
            }`}>
              <ShoppingCart className="w-7 h-7" />
            </div>
            <h3 className="text-sm font-bold text-slate-300 mb-1">
              {searchTerm ? 'Nenhum pedido encontrado na busca' : 'Nenhuma venda ou pedido registrado'}
            </h3>
            <p className="text-xs text-slate-500 max-w-md mb-4">
              {searchTerm 
                ? 'Tente buscar por outro termo ou limpe o filtro.' 
                : 'Registre pedidos de impressão 3D para controlar sua fila de fabricação e receitas.'}
            </p>
            {sales.length === 0 && (
              <button
                type="button"
                onClick={handleLoadDemo}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-400 text-xs font-semibold flex items-center gap-2 cursor-pointer transition-colors border border-slate-700"
              >
                <Sparkles className="w-3.5 h-3.5" /> Carregar pedidos de exemplo
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className={`border-b ${isDark ? 'border-slate-800 text-slate-400 font-bold' : 'border-slate-200 text-slate-600 font-bold'}`}>
                <tr>
                  <th className="py-3 px-3">CÓDIGO & DATA</th>
                  <th className="py-3 px-3">CLIENTE</th>
                  <th className="py-3 px-3">ITENS DO PEDIDO</th>
                  <th className="py-3 px-3 text-center">CONSUMO (G/HORAS)</th>
                  <th className="py-3 px-3 text-right">VALOR TOTAL</th>
                  <th className="py-3 px-3 text-center">STATUS</th>
                  <th className="py-3 px-3 text-center">AÇÕES</th>
                </tr>
              </thead>
              <tbody className={`divide-y ${isDark ? 'divide-slate-800/60' : 'divide-slate-200'}`}>
                {filteredSales.map((s) => (
                  <tr key={s.id} className={isDark ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50'}>
                    <td className="py-3.5 px-3">
                      <span className="font-mono font-bold text-amber-400 block">{s.id}</span>
                      <span className="text-[10px] text-slate-400">{s.date}</span>
                    </td>

                    <td className="py-3.5 px-3 font-semibold text-slate-200">
                      <div>
                        <span>{s.client}</span>
                        <span className="text-[10px] text-slate-400 block font-normal">{s.payment}</span>
                      </div>
                    </td>

                    <td className="py-3.5 px-3">
                      <span className="font-medium text-slate-200 block">{s.item}</span>
                      <span className="text-[10px] text-slate-400">{s.filament}</span>
                    </td>

                    <td className="py-3.5 px-3 text-center font-mono font-bold text-slate-300">
                      <span>{s.grams}</span>
                      <span className="text-[10px] text-slate-500 block font-normal">{s.printHours}</span>
                    </td>

                    <td className="py-3.5 px-3 text-right font-mono font-bold text-emerald-400 text-sm">
                      {s.value}
                    </td>

                    <td className="py-3.5 px-3 text-center">
                      <span className={`inline-block px-2.5 py-0.5 rounded-full font-bold text-[10px] font-mono ${
                        s.status === 'Imprimindo'
                          ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                          : s.status === 'Concluído'
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          : s.status === 'Entregue'
                          ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                          : 'bg-sky-500/20 text-sky-400 border border-sky-500/30'
                      }`}>
                        {s.status}
                      </span>
                    </td>

                    <td className="py-3.5 px-3 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleAdvanceStatus(s.id)}
                          className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 text-[11px] font-bold transition-all cursor-pointer inline-flex items-center gap-1 shadow-xs"
                          title="Avançar status da produção"
                        >
                          <span>Avançar</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteSale(s.id)}
                          className="p-1 rounded-lg text-rose-500 hover:bg-rose-950/40 cursor-pointer"
                          title="Excluir pedido"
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
    </div>
  );
};
