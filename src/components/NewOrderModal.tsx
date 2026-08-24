import React, { useState } from 'react';
import { ShoppingCart, X, Check, DollarSign, Box, Users, Calendar } from 'lucide-react';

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
  if (!isOpen) return null;

  const [client, setClient] = useState('Studio Criativo Tech');
  const [item, setItem] = useState('Vaso Espiral');
  const [priceType, setPriceType] = useState<'B2C' | 'B2B'>('B2B');
  const [quantity, setQuantity] = useState(5);
  const [unitPrice, setUnitPrice] = useState(16.06);
  const [status, setStatus] = useState('Imprimindo');
  const [payment, setPayment] = useState('Pix (Confirmado)');

  const totalPrice = (unitPrice * quantity).toFixed(2).replace('.', ',');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveOrder({
      id: `#VND-${Math.floor(1000 + Math.random() * 9000)}`,
      client,
      item: `${quantity}x ${item} (${priceType})`,
      filament: 'PLA Bambu Verde',
      grams: `${quantity * 40}g`,
      printHours: `${(quantity * 1.5).toFixed(1)}h`,
      value: `R$ ${totalPrice}`,
      status,
      date: 'Hoje, agora',
      payment,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#111827] border border-slate-700 rounded-2xl max-w-lg w-full p-5 text-white shadow-2xl relative">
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
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Cliente
            </label>
            <select
              value={client}
              onChange={(e) => setClient(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl bg-[#1e293b] border border-slate-700 text-white focus:outline-none focus:border-amber-500"
            >
              <option value="Studio Criativo Tech">Studio Criativo Tech (PJ)</option>
              <option value="Padaria Central">Padaria Central (PJ)</option>
              <option value="Engenharia Prototipagem">Engenharia Prototipagem (PJ)</option>
              <option value="Mariana Presentes 3D">Mariana Presentes 3D (PF)</option>
              <option value="Lucas Gabriel">Lucas Gabriel (PF)</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Modelo 3D / Item
              </label>
              <select
                value={item}
                onChange={(e) => {
                  setItem(e.target.value);
                  if (e.target.value === 'Vaso Espiral') setUnitPrice(priceType === 'B2B' ? 16.06 : 32.12);
                  if (e.target.value === 'Sagrada Familia 70%') setUnitPrice(priceType === 'B2B' ? 35.38 : 70.76);
                  if (e.target.value === 'Copo café Personalizavel') setUnitPrice(priceType === 'B2B' ? 8.66 : 17.32);
                  if (e.target.value === 'Chaveiro Gato') setUnitPrice(priceType === 'B2B' ? 7.64 : 15.28);
                }}
                className="w-full px-3 py-2 text-xs rounded-xl bg-[#1e293b] border border-slate-700 text-white focus:outline-none focus:border-amber-500"
              >
                <option value="Vaso Espiral">Vaso Espiral</option>
                <option value="Sagrada Familia 70%">Sagrada Família 70%</option>
                <option value="Copo café Personalizavel">Copo café Personalizável</option>
                <option value="Chaveiro Gato">Chaveiro Gato (MultiColor)</option>
                <option value="Suporte Notebook Articulado">Suporte Notebook</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Tabela de Preço
              </label>
              <div className="flex bg-[#1e293b] p-1 rounded-xl border border-slate-700">
                <button
                  type="button"
                  onClick={() => {
                    setPriceType('B2B');
                    setUnitPrice(16.06);
                  }}
                  className={`flex-1 py-1 text-xs font-bold rounded-lg transition-all ${
                    priceType === 'B2B' ? 'bg-amber-500 text-slate-950 shadow-sm' : 'text-slate-400'
                  }`}
                >
                  B2B (Atacado)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPriceType('B2C');
                    setUnitPrice(32.12);
                  }}
                  className={`flex-1 py-1 text-xs font-bold rounded-lg transition-all ${
                    priceType === 'B2C' ? 'bg-amber-500 text-slate-950 shadow-sm' : 'text-slate-400'
                  }`}
                >
                  B2C (Varejo)
                </button>
              </div>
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
