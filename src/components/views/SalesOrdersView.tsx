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
  Trash2,
  Send,
  X,
  Receipt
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

  // Modal para reimpressão e 2ª via
  const [receiptSale, setReceiptSale] = useState<SalesOrderItem | null>(null);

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
      date: new Date().toLocaleDateString('pt-BR'),
      payment: 'Pix (Confirmado)'
    };
    try {
      await DbService.saveSale(newSale);
      const updated = await DbService.getSales();
      setSales(updated);
      showToast('Nova venda adicionada à fila de impressão!');
    } catch (err) {
      console.error(err);
    }
  };

  const handleAdvanceStatus = async (id: string) => {
    const saleToUpdate = sales.find(s => s.id === id);
    if (!saleToUpdate) return;

    const nextStatus: SalesOrderItem['status'] = 
      saleToUpdate.status === 'Fatiando' ? 'Imprimindo' : 
      saleToUpdate.status === 'Imprimindo' ? 'Concluído' : 
      saleToUpdate.status === 'Concluído' ? 'Entregue' : 'Concluído';

    const updatedSale = { ...saleToUpdate, status: nextStatus };

    try {
      await DbService.saveSale(updatedSale);
      const updated = await DbService.getSales();
      setSales(updated);
      showToast('Status do pedido atualizado!');
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteSale = async (id: string) => {
    try {
      await DbService.deleteSale(id);
      const updated = await DbService.getSales();
      setSales(updated);
      showToast('Pedido removido da fila.');
    } catch (err) {
      console.error(err);
    }
  };

  const handleLoadDemo = async () => {
    await DbService.loadDemoData();
    await loadSales();
    showToast('Pedidos de demonstração carregados com sucesso!');
  };

  // WhatsApp sender
  const handleSendWhatsApp = (sale: SalesOrderItem) => {
    const msg = 
`🛍️ *COMPROVANTE / 2ª VIA DO PEDIDO — CONTROLLER 3D*
----------------------------------------
👤 *Cliente:* ${sale.client}
📅 *Data:* ${sale.date}
📄 *Código do Pedido:* ${sale.id}
📦 *Item:* ${sale.item}
🧵 *Material:* ${sale.filament} (${sale.grams})
⏱️ *Tempo Estimado:* ${sale.printHours}
💰 *Valor Total:* ${sale.value}
💳 *Pagamento:* ${sale.payment}
📌 *Status da Produção:* ${sale.status}

Obrigado pela preferência! ✨`;

    const promptPhone = window.prompt('Informe o número do WhatsApp do cliente com DDD (ex: 31999998888):');
    if (promptPhone) {
      const cleanPrompt = promptPhone.replace(/\D/g, '');
      const url = `https://wa.me/55${cleanPrompt}?text=${encodeURIComponent(msg)}`;
      window.open(url, '_blank');
    }
  };

  const filteredSales = sales.filter(s => {
    if (filter === 'printing' && s.status !== 'Imprimindo') return false;
    if (filter === 'completed' && s.status !== 'Concluído' && s.status !== 'Entregue') return false;
    if (filter === 'slicing' && s.status !== 'Fatiando') return false;
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      return s.client.toLowerCase().includes(term) || 
             s.item.toLowerCase().includes(term) || 
             s.id.toLowerCase().includes(term);
    }
    return true;
  });

  const totalValue = sales.reduce((acc, s) => {
    const val = parseFloat(s.value.replace('R$', '').replace(/\./g, '').replace(',', '.').trim()) || 0;
    return acc + val;
  }, 0);

  const printingCount = sales.filter(s => s.status === 'Imprimindo').length;
  const completedCount = sales.filter(s => s.status === 'Concluído' || s.status === 'Entregue').length;

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6 select-none font-sans">
      {/* Toast Alert */}
      {toastMsg && (
        <div className="fixed top-16 right-6 z-50 px-4 py-2.5 bg-amber-500 text-slate-950 text-xs font-bold rounded-xl shadow-2xl flex items-center gap-2 animate-in fade-in slide-in-from-top-2 no-print">
          <Check className="w-4 h-4 stroke-[3]" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Top Banner / Header */}
      <div className={`p-5 sm:p-6 rounded-3xl border transition-all ${
        isDark ? 'bg-[#111827] border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900 shadow-sm'
      }`}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="p-2 rounded-2xl bg-amber-500 text-slate-950 font-black shadow-md shadow-amber-500/20">
                <ShoppingCart className="w-5 h-5 stroke-[2.5]" />
              </span>
              <div>
                <h1 className="text-lg sm:text-xl font-black tracking-tight">
                  Pedidos de Venda & Fila de Produção
                </h1>
                <p className={`text-xs mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  Controle de fila de fatiamento, impressão e reimpressão de vias de venda
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleAddNewSale}
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold flex items-center gap-2 shadow-md shadow-amber-950/30 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>+ Novo Pedido</span>
            </button>
          </div>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5 pt-4 border-t border-slate-800">
          <div className={`p-3.5 rounded-2xl border ${isDark ? 'bg-slate-900/80 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
            <span className="text-[10px] font-bold uppercase text-slate-400 block">Total de Pedidos</span>
            <strong className="text-lg font-mono font-black text-amber-400">{sales.length}</strong>
          </div>

          <div className={`p-3.5 rounded-2xl border ${isDark ? 'bg-slate-900/80 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
            <span className="text-[10px] font-bold uppercase text-slate-400 block">Em Impressão</span>
            <strong className="text-lg font-mono font-black text-sky-400">{printingCount}</strong>
          </div>

          <div className={`p-3.5 rounded-2xl border ${isDark ? 'bg-slate-900/80 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
            <span className="text-[10px] font-bold uppercase text-slate-400 block">Concluídos / Entregues</span>
            <strong className="text-lg font-mono font-black text-emerald-400">{completedCount}</strong>
          </div>

          <div className={`p-3.5 rounded-2xl border ${isDark ? 'bg-slate-900/80 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
            <span className="text-[10px] font-bold uppercase text-slate-400 block">Receita Acumulada</span>
            <strong className="text-lg font-mono font-black text-emerald-400">
              R$ {totalValue.toFixed(2).replace('.', ',')}
            </strong>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className={`p-3 rounded-2xl border flex flex-wrap items-center justify-between gap-3 ${
        isDark ? 'bg-[#111827] border-slate-800' : 'bg-white border-slate-200 shadow-2xs'
      }`}>
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { key: 'all', label: 'Todos os Pedidos' },
            { key: 'printing', label: '⚡ Em Impressão' },
            { key: 'slicing', label: '📐 Fatiando' },
            { key: 'completed', label: '✅ Concluídos' },
          ].map(f => (
            <button
              key={f.key}
              type="button"
              onClick={() => setFilter(f.key as any)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                filter === f.key
                  ? 'bg-amber-500 text-slate-950 font-black shadow-2xs'
                  : isDark ? 'text-slate-400 hover:text-white bg-slate-900' : 'text-slate-600 hover:text-slate-900 bg-slate-100'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="relative min-w-[240px]">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Buscar por cliente, item ou código..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={`w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border focus:outline-none focus:border-amber-500 ${
              isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-900 shadow-2xs'
            }`}
          />
        </div>
      </div>

      {/* Orders Table */}
      <div className={`p-5 sm:p-6 rounded-3xl border transition-all ${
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
                        {/* Botão Reimprimir 2ª Via */}
                        <button
                          type="button"
                          onClick={() => setReceiptSale(s)}
                          className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-[11px] font-bold cursor-pointer inline-flex items-center gap-1 shadow-xs"
                          title="Reimprimir Comprovante / 2ª Via"
                        >
                          <Printer className="w-3 h-3" />
                          <span>2ª Via</span>
                        </button>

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

      {/* MODAL: REIMPRESSÃO E 2ª VIA DO PEDIDO */}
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
              <div className="flex justify-between text-slate-600">
                <span>Status da Produção:</span>
                <strong className="text-emerald-600 font-bold">{receiptSale.status}</strong>
              </div>

              <div className="pt-2 border-t border-slate-200 space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-500 block">Itens / Especificações</span>
                <div className="p-2 rounded-xl bg-white border border-slate-200 text-slate-800 font-medium">
                  {receiptSale.item}
                  <div className="text-[10px] text-slate-500 mt-1 flex justify-between">
                    <span>Filamento: {receiptSale.filament} ({receiptSale.grams})</span>
                    <span>Tempo: {receiptSale.printHours}</span>
                  </div>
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
