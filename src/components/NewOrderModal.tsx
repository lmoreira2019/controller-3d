import React, { useState, useEffect } from 'react';
import { ShoppingCart, X, Check, DollarSign, Box, Users, Calendar, Search } from 'lucide-react';
import { DbService } from '../services/dbService';
import { ClientData, ProductItemData } from '../types';

interface NewOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveOrder: (order: any) => void;
  isDark: boolean;
}

export const NewOrderModal: React.FC<NewOrderModalProps> = ({
  isOpen,
  onClose,
  onSaveOrder,
  isDark,
}) => {
  const [registeredClients, setRegisteredClients] = useState<ClientData[]>([]);
  const [registeredProducts, setRegisteredProducts] = useState<ProductItemData[]>([]);

  useEffect(() => {
    if (isOpen) {
      DbService.getClients().then(setRegisteredClients).catch(console.error);
      DbService.getProducts().then(setRegisteredProducts).catch(console.error);
    }
  }, [isOpen]);

  const [selectedClientId, setSelectedClientId] = useState('');
  const [client, setClient] = useState('');
  const [selectedProductId, setSelectedProductId] = useState('');
  const [item, setItem] = useState('');
  const [priceType, setPriceType] = useState<'B2C' | 'B2B'>('B2C');
  const [quantity, setQuantity] = useState(1);
  const [unitPrice, setUnitPrice] = useState<number | string>('');
  const [status, setStatus] = useState('Imprimindo');
  const [payment, setPayment] = useState('Pix (Confirmado)');

  const numUnitPrice = typeof unitPrice === 'number' ? unitPrice : parseFloat(unitPrice) || 0;
  const totalPrice = (numUnitPrice * quantity).toFixed(2).replace('.', ',');

  const handleSelectClient = (clientId: string) => {
    setSelectedClientId(clientId);
    if (!clientId) {
      setClient('');
      return;
    }
    const found = registeredClients.find(c => c.id === clientId);
    if (found) {
      setClient(found.name);
    }
  };

  const handleSelectProduct = (productId: string) => {
    setSelectedProductId(productId);
    if (!productId) {
      setItem('');
      setUnitPrice('');
      return;
    }
    const found = registeredProducts.find(p => p.id === productId);
    if (found) {
      setItem(found.name);
      setUnitPrice(priceType === 'B2B' ? (found.priceB2B || found.cost * 3) : (found.priceB2C || found.cost * 6));
    }
  };

  const handleChangePriceType = (newType: 'B2B' | 'B2C') => {
    setPriceType(newType);
    if (selectedProductId) {
      const found = registeredProducts.find(p => p.id === selectedProductId);
      if (found) {
        setUnitPrice(newType === 'B2B' ? (found.priceB2B || found.cost * 3) : (found.priceB2C || found.cost * 6));
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!client.trim()) {
      alert('Informe o nome do cliente.');
      return;
    }
    if (!item.trim()) {
      alert('Informe o nome da peça/modelo.');
      return;
    }

    onSaveOrder({
      id: `#VND-${Math.floor(1000 + Math.random() * 9000)}`,
      client: client.trim(),
      item: `${quantity}x ${item.trim()} (${priceType})`,
      filament: 'PLA',
      grams: `${quantity * 50}g`,
      printHours: `${(quantity * 2).toFixed(1)}h`,
      value: `R$ ${totalPrice}`,
      status,
      date: 'Hoje, agora',
      payment,
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#111827] border border-slate-700 rounded-3xl max-w-lg w-full p-5 sm:p-6 text-white shadow-2xl relative max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-amber-400" />
            <h3 className="text-sm font-bold">+ Criar Novo Pedido</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          {/* Client selector / Input */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-xs font-semibold text-slate-300">
                Cliente
              </label>
              {registeredClients.length > 0 && (
                <span className="text-[10px] text-cyan-400 font-mono">
                  {registeredClients.length} cadastrados
                </span>
              )}
            </div>

            {registeredClients.length > 0 ? (
              <div className="space-y-1.5">
                <select
                  value={selectedClientId}
                  onChange={(e) => handleSelectClient(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl bg-[#1e293b] border border-slate-700 text-white focus:outline-none focus:border-amber-500"
                >
                  <option value="">Selecione um cliente cadastrado ou digite abaixo...</option>
                  {registeredClients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} {c.phone ? `(${c.phone})` : ''}
                    </option>
                  ))}
                </select>

                <input
                  type="text"
                  placeholder="Ou digite o nome do cliente avulso / balcão..."
                  value={client}
                  onChange={(e) => {
                    setClient(e.target.value);
                    if (selectedClientId) setSelectedClientId('');
                  }}
                  className="w-full px-3 py-1.5 text-xs rounded-xl bg-[#0f172a] border border-slate-700 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-500"
                />
              </div>
            ) : (
              <input
                type="text"
                placeholder="Ex: Cliente Balcão / Nome do Comprador"
                value={client}
                onChange={(e) => setClient(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl bg-[#1e293b] border border-slate-700 text-white focus:outline-none focus:border-amber-500"
              />
            )}
          </div>

          {/* Product selector / Input */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-xs font-semibold text-slate-300">
                Modelo 3D / Peça do Pedido
              </label>
              {registeredProducts.length > 0 && (
                <span className="text-[10px] text-cyan-400 font-mono">
                  {registeredProducts.length} no catálogo
                </span>
              )}
            </div>

            {registeredProducts.length > 0 ? (
              <div className="space-y-1.5">
                <select
                  value={selectedProductId}
                  onChange={(e) => handleSelectProduct(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl bg-[#1e293b] border border-slate-700 text-white focus:outline-none focus:border-amber-500"
                >
                  <option value="">Selecione do catálogo de produtos...</option>
                  {registeredProducts.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} (R$ {p.priceB2C?.toFixed(2) || '0.00'})
                    </option>
                  ))}
                </select>

                <input
                  type="text"
                  placeholder="Ou digite o nome do modelo personalizado..."
                  value={item}
                  onChange={(e) => {
                    setItem(e.target.value);
                    if (selectedProductId) setSelectedProductId('');
                  }}
                  className="w-full px-3 py-1.5 text-xs rounded-xl bg-[#0f172a] border border-slate-700 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-500"
                />
              </div>
            ) : (
              <input
                type="text"
                placeholder="Ex: Suporte Articulado / Vaso Decorativo"
                value={item}
                onChange={(e) => setItem(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl bg-[#1e293b] border border-slate-700 text-white focus:outline-none focus:border-amber-500"
              />
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Tabela de Preço
              </label>
              <div className="flex bg-[#1e293b] p-1 rounded-xl border border-slate-700">
                <button
                  type="button"
                  onClick={() => handleChangePriceType('B2B')}
                  className={`flex-1 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                    priceType === 'B2B' ? 'bg-amber-500 text-slate-950 shadow-sm' : 'text-slate-400'
                  }`}
                >
                  B2B (Atacado)
                </button>
                <button
                  type="button"
                  onClick={() => handleChangePriceType('B2C')}
                  className={`flex-1 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                    priceType === 'B2C' ? 'bg-amber-500 text-slate-950 shadow-sm' : 'text-slate-400'
                  }`}
                >
                  B2C (Varejo)
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Preço Unitário (R$)
              </label>
              <input
                type="number"
                step="0.5"
                min="0"
                placeholder="0,00"
                value={unitPrice}
                onChange={(e) => setUnitPrice(e.target.value === '' ? '' : parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 text-xs font-mono font-bold rounded-xl bg-[#1e293b] border border-slate-700 text-emerald-400 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Quantidade
              </label>
              <input
                type="number"
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                className="w-full px-3 py-2 text-xs font-mono rounded-xl bg-[#1e293b] border border-slate-700 text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Status Inicial
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl bg-[#1e293b] border border-slate-700 text-white focus:outline-none focus:border-amber-500"
              >
                <option value="Imprimindo">Imprimindo</option>
                <option value="Fatiando">Fatiando</option>
                <option value="Concluído">Concluído</option>
              </select>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-[#1e293b]/60 border border-slate-700 flex items-center justify-between">
            <span className="text-xs text-slate-400">Total do Pedido:</span>
            <span className="text-base font-bold font-mono text-emerald-400">R$ {totalPrice}</span>
          </div>

          <div className="pt-3 border-t border-slate-800 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold shadow-md shadow-amber-950/40 flex items-center gap-1.5 cursor-pointer"
            >
              <Check className="w-4 h-4 stroke-[3]" /> Salvar Pedido
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
