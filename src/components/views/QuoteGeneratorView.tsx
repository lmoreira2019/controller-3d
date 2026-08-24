import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Plus, 
  Printer, 
  Send, 
  Check, 
  Trash2, 
  Calendar, 
  Clock, 
  DollarSign, 
  Layers, 
  Building2, 
  User, 
  Phone, 
  Mail, 
  MapPin, 
  Share2, 
  ShieldCheck, 
  Sparkles,
  ArrowRight,
  Eye,
  X
} from 'lucide-react';
import { QuoteData, QuoteItemData, UserProfile } from '../../types';
import { DbService } from '../../services/dbService';
import { StorageService } from '../../services/storageService';
import { DemoUpgradeModal } from '../common/DemoUpgradeModal';

interface QuoteGeneratorViewProps {
  user: UserProfile;
  isDark: boolean;
  onConvertOrder?: (quote: QuoteData) => void;
}

export const QuoteGeneratorView: React.FC<QuoteGeneratorViewProps> = ({
  user,
  isDark,
  onConvertOrder,
}) => {
  const isDemo = StorageService.isDemoMode();
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);
  const [registeredClients, setRegisteredClients] = useState<any[]>([]);

  useEffect(() => {
    DbService.getClients().then(setRegisteredClients).catch(console.error);
  }, []);

  // Store Settings (Editable in header)
  const [storeName, setStoreName] = useState(user.storeName || 'Minha Loja 3D');
  const [storePhone, setStorePhone] = useState(user.storePhone || '');
  const [storeEmail, setStoreEmail] = useState(user.storeEmail || '');
  const [storeDocument, setStoreDocument] = useState(user.storeDocument || '');
  const [storeCity, setStoreCity] = useState(user.storeCity || '');

  // Client Selection & Info
  const [clientName, setClientName] = useState('');
  const [clientDocument, setClientDocument] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientAddress, setClientAddress] = useState('');

  // Dynamic Dates
  const today = new Date();
  const deliveryDateObj = new Date(today.getTime() + (user.defaultDeliveryDays || 5) * 24 * 60 * 60 * 1000);
  const validDateObj = new Date(today.getTime() + 15 * 24 * 60 * 60 * 1000);

  const [quoteNumber, setQuoteNumber] = useState(`ORC-${today.getFullYear()}-${Math.floor(100 + Math.random() * 900)}`);
  const [issueDate, setIssueDate] = useState(today.toISOString().slice(0, 10));
  const [validUntilDate, setValidUntilDate] = useState(validDateObj.toISOString().slice(0, 10));
  const [estimatedDeliveryDate, setEstimatedDeliveryDate] = useState(deliveryDateObj.toISOString().slice(0, 10));

  // Items List
  const [items, setItems] = useState<QuoteItemData[]>([]);

  // Financial & Payment Conditions
  const [freightCost, setFreightCost] = useState(0.00);
  const [discount, setDiscount] = useState(0.00);
  const [paymentType, setPaymentType] = useState<'entry_50_50' | 'full_advance' | 'entry_30_70' | 'on_delivery'>('entry_50_50');
  const [paymentStatus, setPaymentStatus] = useState<'pending' | 'entry_paid' | 'fully_paid'>('pending');
  const [paymentMethod, setPaymentMethod] = useState<'Pix' | 'Cartão de Crédito' | 'Boleto' | 'Dinheiro'>('Pix');
  const [pixKey, setPixKey] = useState(user.defaultPixKey || '');

  // Notes
  const [observations, setObservations] = useState(
    'Peças produzidas em tecnologia FDM com precisão dimensional e acabamento limpo. Prazo de produção iniciado após a confirmação do pagamento de entrada.'
  );
  const [terms, setTerms] = useState(
    user.defaultWarrantyTerms || '1. Evitar exposição solar direta prolongada acima de 60°C para peças em PLA.\n2. Garantia de 30 dias contra defeitos de fabricação ou delaminação de camadas.'
  );

  // New item draft state
  const [newItemDesc, setNewItemDesc] = useState('');
  const [newItemFilament, setNewItemFilament] = useState('PLA Basic');
  const [newItemQty, setNewItemQty] = useState(1);
  const [newItemUnitPrice, setNewItemUnitPrice] = useState<number | string>('');

  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  // Calculations
  const subtotal = items.reduce((acc, it) => acc + (it.unitPrice * it.quantity), 0);
  const totalAmount = Math.max(0, subtotal - discount + freightCost);

  // Down payment calculation
  let downPaymentPercentage = 50;
  if (paymentType === 'full_advance') downPaymentPercentage = 100;
  if (paymentType === 'entry_30_70') downPaymentPercentage = 30;
  if (paymentType === 'on_delivery') downPaymentPercentage = 0;

  const downPaymentAmount = Number((totalAmount * (downPaymentPercentage / 100)).toFixed(2));
  const remainingAmount = Number((totalAmount - downPaymentAmount).toFixed(2));

  const formatBRL = (val: number) => `R$ ${val.toFixed(2).replace('.', ',')}`;

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemDesc.trim()) {
      showToast('Informe a descrição do item.');
      return;
    }

    const itemPrice = Number(newItemUnitPrice) || 0;
    const itemQty = Number(newItemQty) || 1;

    const newItem: QuoteItemData = {
      id: `it-${Date.now()}`,
      description: newItemDesc,
      filamentType: newItemFilament,
      color: 'Conforme especificação',
      resolution: '0.20mm (Padrão)',
      quantity: itemQty,
      unitPrice: itemPrice,
      totalPrice: itemPrice * itemQty,
    };

    setItems([...items, newItem]);
    setNewItemDesc('');
    setNewItemQty(1);
    setNewItemUnitPrice('');
    showToast('Item adicionado ao orçamento!');
  };

  const handleRemoveItem = (id: string) => {
    setItems(items.filter(it => it.id !== id));
  };

  const handleSelectClient = (client: any) => {
    setClientName(client.name || '');
    setClientDocument(client.document || '');
    setClientPhone(client.phone || '');
    setClientEmail(client.email || '');
    setClientAddress(client.address ? `${client.address} - ${client.neighborhood || ''}` : '');
    showToast(`Cliente "${client.name}" selecionado!`);
  };

  const handleSendWhatsApp = () => {
    const message = `📋 *ORÇAMENTO DE IMPRESSÃO 3D - ${storeName}*\n` +
      `🔢 Proposta Nº: *${quoteNumber}*\n` +
      `👤 Cliente: *${clientName}*\n` +
      `📅 Previsão de Entrega: *${estimatedDeliveryDate}*\n\n` +
      `📦 *ITENS DO PEDIDO:*\n` +
      items.map((it, idx) => `${idx + 1}. ${it.quantity}x ${it.description} (${it.filamentType}) - ${formatBRL(it.totalPrice)}`).join('\n') +
      `\n\n💰 *RESUMO FINANCEIRO:*\n` +
      `• Subtotal: ${formatBRL(subtotal)}\n` +
      (freightCost > 0 ? `• Frete/Entrega: ${formatBRL(freightCost)}\n` : '') +
      (discount > 0 ? `• Desconto: -${formatBRL(discount)}\n` : '') +
      `⭐ *TOTAL: ${formatBRL(totalAmount)}*\n\n` +
      `💳 *CONDIÇÃO DE PAGAMENTO:*\n` +
      `• Opção: ${paymentType === 'entry_50_50' ? '50% de Entrada + 50% na Entrega' : paymentType === 'full_advance' ? '100% Antecipado' : 'A Combinar'}\n` +
      `• 🟢 *Valor da Entrada (50%): ${formatBRL(downPaymentAmount)}*\n` +
      `• ⏳ *Restante na Entrega: ${formatBRL(remainingAmount)}*\n` +
      `• Chave Pix: ${pixKey}\n\n` +
      `_Qualquer dúvida estamos à disposição!_`;

    const encoded = encodeURIComponent(message);
    const cleanPhone = clientPhone.replace(/\D/g, '');
    const url = cleanPhone ? `https://wa.me/55${cleanPhone}?text=${encoded}` : `https://api.whatsapp.com/send?text=${encoded}`;
    window.open(url, '_blank');
    showToast('Proposta pronta enviada para o WhatsApp!');
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6 select-none font-sans">
      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed top-16 right-6 z-50 px-4 py-2.5 bg-amber-500 text-slate-950 text-xs font-bold rounded-xl shadow-2xl flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
          <Check className="w-4 h-4 stroke-[3]" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Action Header Bar */}
      <div className={`p-5 rounded-2xl border flex flex-wrap items-center justify-between gap-4 ${
        isDark ? 'bg-[#111827] border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900 shadow-sm'
      }`}>
        <div>
          <div className="flex items-center gap-2.5">
            <span className="p-1.5 rounded-lg bg-amber-500/20 text-amber-400">
              <FileText className="w-5 h-5" />
            </span>
            <h1 className="text-lg sm:text-xl font-bold tracking-tight">
              Emissor de Orçamentos & Propostas 3D
            </h1>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500 text-slate-950 font-mono font-extrabold">
              {quoteNumber}
            </span>
          </div>
          <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            Gere propostas comerciais com logo da loja, divisão de 50% de entrada, previsão de entrega e envio no WhatsApp
          </p>
        </div>

        {/* Top Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setIsPreviewOpen(true)}
            className={`px-3.5 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              isDark ? 'bg-[#1e293b] hover:bg-slate-700 text-slate-200 border-slate-700' : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
            }`}
          >
            <Eye className="w-4 h-4 text-cyan-400" />
            <span>Visualizar Proposta</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className={`px-3.5 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              isDark ? 'bg-[#1e293b] hover:bg-slate-700 text-slate-200 border-slate-700' : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
            }`}
          >
            <Printer className="w-4 h-4 text-emerald-400" />
            <span>Imprimir / PDF</span>
          </button>

          <button
            type="button"
            onClick={handleSendWhatsApp}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-950/40 transition-all cursor-pointer flex items-center gap-2"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Enviar no WhatsApp</span>
          </button>
        </div>
      </div>

      {/* Main Proposal Editor Form */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left 2 Columns: Store Info, Client Info, Items */}
        <div className="lg:col-span-2 space-y-5">
          {/* Card: Dados da Loja & Cabeçalho do Orçamento */}
          <div className={`p-5 rounded-2xl border ${isDark ? 'bg-[#111827] border-slate-800' : 'bg-white border-slate-200'}`}>
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-500 mb-3 flex items-center gap-2">
              <Building2 className="w-4 h-4" />
              <span>1. Dados da Sua Loja / Emissor (Cabeçalho da Proposta)</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-bold text-slate-400 mb-1">Nome da Empresa / Loja 3D</label>
                <input
                  type="text"
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl border ${isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1">CNPJ / CPF</label>
                <input
                  type="text"
                  value={storeDocument}
                  onChange={(e) => setStoreDocument(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl border ${isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1">WhatsApp / Telefone</label>
                <input
                  type="text"
                  value={storePhone}
                  onChange={(e) => setStorePhone(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl border ${isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1">E-mail Comercial</label>
                <input
                  type="text"
                  value={storeEmail}
                  onChange={(e) => setStoreEmail(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl border ${isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1">Cidade / Estado</label>
                <input
                  type="text"
                  value={storeCity}
                  onChange={(e) => setStoreCity(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl border ${isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
                />
              </div>
            </div>
          </div>

          {/* Card: Dados do Cliente */}
          <div className={`p-5 rounded-2xl border ${isDark ? 'bg-[#111827] border-slate-800' : 'bg-white border-slate-200'}`}>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-amber-500 flex items-center gap-2">
                <User className="w-4 h-4" />
                <span>2. Dados do Cliente / Destinatário</span>
              </h3>

              {/* Quick client select shortcuts */}
              <div className="flex items-center gap-1.5 text-[11px] overflow-x-auto">
                <span className="text-slate-400 flex-shrink-0">Clientes salvos:</span>
                {registeredClients.length === 0 ? (
                  <span className="text-slate-500 italic text-[10px]">Cadastre clientes no CRM para listá-los aqui</span>
                ) : (
                  registeredClients.slice(0, 4).map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => handleSelectClient(c)}
                      className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-amber-400 text-[10px] font-bold flex-shrink-0 cursor-pointer"
                    >
                      {c.name.split(' ')[0]}
                    </button>
                  ))
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-bold text-slate-400 mb-1">Nome Completo / Empresa *</label>
                <input
                  type="text"
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl border ${isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1">WhatsApp / Telefone *</label>
                <input
                  type="text"
                  required
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl border ${isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1">E-mail</label>
                <input
                  type="email"
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl border ${isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1">CPF / CNPJ</label>
                <input
                  type="text"
                  value={clientDocument}
                  onChange={(e) => setClientDocument(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl border ${isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1">Endereço de Entrega</label>
                <input
                  type="text"
                  value={clientAddress}
                  onChange={(e) => setClientAddress(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl border ${isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
                />
              </div>
            </div>
          </div>

          {/* Card: Itens do Pedido & Adicionar Nova Peça 3D */}
          <div className={`p-5 rounded-2xl border ${isDark ? 'bg-[#111827] border-slate-800' : 'bg-white border-slate-200'}`}>
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-500 mb-3 flex items-center gap-2">
              <Layers className="w-4 h-4" />
              <span>3. Peças & Itens de Impressão 3D</span>
            </h3>

            {/* Existing Items Table */}
            <div className="overflow-x-auto mb-4">
              <table className="w-full text-left text-xs">
                <thead className={`border-b ${isDark ? 'border-slate-800 text-slate-400 font-bold' : 'border-slate-200 text-slate-600 font-bold'}`}>
                  <tr>
                    <th className="py-2.5 px-3">DESCRIÇÃO DA PEÇA</th>
                    <th className="py-2.5 px-3">FILAMENTO</th>
                    <th className="py-2.5 px-3 text-center">QTD</th>
                    <th className="py-2.5 px-3 text-right">VALOR UNIT.</th>
                    <th className="py-2.5 px-3 text-right">SUBTOTAL</th>
                    <th className="py-2.5 px-3 text-center">AÇÃO</th>
                  </tr>
                </thead>
                <tbody className={`divide-y ${isDark ? 'divide-slate-800/60' : 'divide-slate-200'}`}>
                  {items.map((it) => (
                    <tr key={it.id} className={isDark ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50'}>
                      <td className="py-2.5 px-3 font-semibold text-slate-200">
                        {it.description}
                      </td>
                      <td className="py-2.5 px-3 text-slate-400">
                        {it.filamentType}
                      </td>
                      <td className="py-2.5 px-3 text-center font-mono font-bold">
                        {it.quantity}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono">
                        {formatBRL(it.unitPrice)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-emerald-400">
                        {formatBRL(it.unitPrice * it.quantity)}
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(it.id)}
                          className="p-1 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Add New Item Mini-Form */}
            <form onSubmit={handleAddItem} className="p-3.5 rounded-xl bg-[#1e293b]/60 border border-slate-700/80 space-y-3">
              <span className="text-[11px] font-bold text-slate-300 block">+ Adicionar Nova Peça ao Orçamento</span>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
                <div className="sm:col-span-2">
                  <input
                    type="text"
                    placeholder="Descrição da Peça (Ex: Suporte Notebook, Vaso...)"
                    value={newItemDesc}
                    onChange={(e) => setNewItemDesc(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white placeholder-slate-500"
                  />
                </div>
                <div>
                  <select
                    value={newItemFilament}
                    onChange={(e) => setNewItemFilament(e.target.value)}
                    className="w-full px-2 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white"
                  >
                    <option value="PLA Bambu Verde">PLA Bambu Verde</option>
                    <option value="PLA Preto Fosco">PLA Preto Fosco</option>
                    <option value="PETG Reforçado">PETG Reforçado</option>
                    <option value="PLA Silk Dourado">PLA Silk Dourado</option>
                    <option value="TPU Flexível">TPU Flexível</option>
                  </select>
                </div>
                <div className="flex gap-2">
                  <input
                    type="number"
                    min="1"
                    placeholder="Qtd"
                    value={newItemQty}
                    onChange={(e) => setNewItemQty(parseInt(e.target.value) || 1)}
                    className="w-16 px-2 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono text-center"
                  />
                  <input
                    type="number"
                    step="0.5"
                    placeholder="Preço (R$)"
                    value={newItemUnitPrice}
                    onChange={(e) => setNewItemUnitPrice(parseFloat(e.target.value) || 0)}
                    className="w-24 px-2 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono text-right"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center justify-center cursor-pointer shadow-sm"
                  >
                    <Plus className="w-4 h-4 stroke-[3]" />
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>

        {/* Right Column: Financial Breakdown, 50% Down Payment, Dates & Actions */}
        <div className="space-y-5">
          {/* Card: Prazos e Previsão de Entrega */}
          <div className={`p-5 rounded-2xl border ${isDark ? 'bg-[#111827] border-slate-800' : 'bg-white border-slate-200'}`}>
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-500 mb-3 flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              <span>4. Prazos & Validade</span>
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1">
                  📅 Previsão de Entrega Prometida *
                </label>
                <input
                  type="date"
                  value={estimatedDeliveryDate}
                  onChange={(e) => setEstimatedDeliveryDate(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl font-mono font-bold border ${isDark ? 'bg-[#1e293b] border-slate-700 text-amber-400' : 'bg-slate-50 border-slate-200'}`}
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 mb-1">Data de Emissão</label>
                  <input
                    type="date"
                    value={issueDate}
                    onChange={(e) => setIssueDate(e.target.value)}
                    className={`w-full px-2.5 py-1.5 rounded-lg font-mono text-[11px] border ${isDark ? 'bg-[#1e293b] border-slate-700 text-slate-300' : 'bg-slate-50 border-slate-200'}`}
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 mb-1">Validade Proposta</label>
                  <input
                    type="date"
                    value={validUntilDate}
                    onChange={(e) => setValidUntilDate(e.target.value)}
                    className={`w-full px-2.5 py-1.5 rounded-lg font-mono text-[11px] border ${isDark ? 'bg-[#1e293b] border-slate-700 text-slate-300' : 'bg-slate-50 border-slate-200'}`}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Card: Condições de Pagamento & Cálculo 50% Entrada / Falta Pagar */}
          <div className={`p-5 rounded-2xl border ${isDark ? 'bg-[#111827] border-slate-800' : 'bg-white border-slate-200'}`}>
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-500 mb-3 flex items-center gap-2">
              <DollarSign className="w-4 h-4" />
              <span>5. Divisão & Condição de Pagamento</span>
            </h3>

            {/* Payment Type Selector */}
            <div className="space-y-2.5 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1">Regra de Pagamento</label>
                <select
                  value={paymentType}
                  onChange={(e) => setPaymentType(e.target.value as any)}
                  className={`w-full px-3 py-2 rounded-xl font-semibold border ${isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
                >
                  <option value="entry_50_50">🟡 50% de Entrada + 50% na Entrega (Recomendado)</option>
                  <option value="entry_30_70">🟡 30% de Entrada + 70% na Entrega</option>
                  <option value="full_advance">🟢 100% Pago Antecipado</option>
                  <option value="on_delivery">⚪ 100% Pago na Retirada/Entrega</option>
                </select>
              </div>

              {/* Status do Pagamento */}
              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1">Status Atual do Pagamento</label>
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setPaymentStatus('pending')}
                    className={`py-1.5 px-2 rounded-lg text-[10px] font-bold border transition-all ${
                      paymentStatus === 'pending'
                        ? 'bg-amber-500 text-slate-950 border-amber-400'
                        : 'bg-slate-800 text-slate-400 border-slate-700'
                    }`}
                  >
                    Pendente
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentStatus('entry_paid')}
                    className={`py-1.5 px-2 rounded-lg text-[10px] font-bold border transition-all ${
                      paymentStatus === 'entry_paid'
                        ? 'bg-cyan-500 text-slate-950 border-cyan-400'
                        : 'bg-slate-800 text-slate-400 border-slate-700'
                    }`}
                  >
                    Entrada Paga
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentStatus('fully_paid')}
                    className={`py-1.5 px-2 rounded-lg text-[10px] font-bold border transition-all ${
                      paymentStatus === 'fully_paid'
                        ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                        : 'bg-slate-800 text-slate-400 border-slate-700'
                    }`}
                  >
                    100% Pago
                  </button>
                </div>
              </div>

              {/* Summary Breakdown Box (50% Down Payment Highlight) */}
              <div className="p-4 rounded-xl bg-[#1e293b] border border-slate-700 space-y-2 mt-3">
                <div className="flex justify-between text-xs text-slate-300">
                  <span>Subtotal das Peças:</span>
                  <span className="font-mono font-bold">{formatBRL(subtotal)}</span>
                </div>

                <div className="flex justify-between text-xs text-slate-300 items-center">
                  <span>Taxa de Entrega / Frete:</span>
                  <input
                    type="number"
                    step="5"
                    value={freightCost}
                    onChange={(e) => setFreightCost(parseFloat(e.target.value) || 0)}
                    className="w-20 px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-right font-mono text-xs"
                  />
                </div>

                <div className="pt-2 border-t border-slate-700 flex justify-between items-baseline">
                  <span className="text-sm font-bold text-white">VALOR TOTAL:</span>
                  <span className="text-lg font-bold font-mono text-amber-400">{formatBRL(totalAmount)}</span>
                </div>

                {/* The 50% split boxes requested by user */}
                <div className="pt-2 border-t border-slate-700/80 grid grid-cols-2 gap-2 text-center">
                  <div className="p-2 rounded-lg bg-emerald-950/60 border border-emerald-500/30">
                    <span className="text-[10px] uppercase font-bold text-emerald-400 block">
                      Entrada ({downPaymentPercentage}%)
                    </span>
                    <strong className="text-sm font-mono text-emerald-400">
                      {formatBRL(downPaymentAmount)}
                    </strong>
                    <span className="text-[9px] text-slate-400 block mt-0.5">
                      {paymentStatus === 'entry_paid' || paymentStatus === 'fully_paid' ? '✅ Confirmado' : '⏳ Aguardando'}
                    </span>
                  </div>

                  <div className="p-2 rounded-lg bg-amber-950/60 border border-amber-500/30">
                    <span className="text-[10px] uppercase font-bold text-amber-400 block">
                      Falta Pagar
                    </span>
                    <strong className="text-sm font-mono text-amber-400">
                      {paymentStatus === 'fully_paid' ? 'R$ 0,00' : formatBRL(remainingAmount)}
                    </strong>
                    <span className="text-[9px] text-slate-400 block mt-0.5">
                      {paymentStatus === 'fully_paid' ? '✅ Quitado' : 'Na entrega'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Chave Pix */}
              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1">Chave Pix para Depósito</label>
                <input
                  type="text"
                  value={pixKey}
                  onChange={(e) => setPixKey(e.target.value)}
                  className={`w-full px-3 py-1.5 rounded-lg text-xs font-mono border ${isDark ? 'bg-[#1e293b] border-slate-700 text-slate-200' : 'bg-slate-50 border-slate-200'}`}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* FULL PREVIEW MODAL / PRINT VIEW */}
      {isPreviewOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white text-slate-900 rounded-2xl max-w-3xl w-full p-8 shadow-2xl relative my-8 print:p-0 print:m-0 print:shadow-none">
            {/* Header Close & Print Buttons */}
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-slate-200 print:hidden">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Visualização de Impressão / Folha A4
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrint}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5"
                >
                  <Printer className="w-4 h-4" />
                  <span>Imprimir / Salvar PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsPreviewOpen(false)}
                  className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Document Body (Clean White A4 Layout) */}
            <div className="space-y-6 text-slate-800">
              {/* Proposal Header */}
              <div className="flex justify-between items-start border-b border-slate-200 pb-5">
                <div>
                  <div className="flex items-center gap-2">
                    <div className="w-10 h-10 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center font-extrabold text-lg shadow-sm">
                      3D
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-slate-950">{storeName}</h2>
                      <p className="text-xs text-slate-600">Impressão 3D • Prototipagem • Peças Técnicas & Decoração</p>
                    </div>
                  </div>
                  <p className="text-xs text-slate-500 mt-2">
                    CNPJ: {storeDocument} • WhatsApp: {storePhone} • {storeCity}
                  </p>
                </div>

                <div className="text-right">
                  <span className="text-xs font-bold text-amber-600 uppercase tracking-wider block">Proposta Comercial</span>
                  <h3 className="text-lg font-mono font-bold text-slate-900">{quoteNumber}</h3>
                  <p className="text-xs text-slate-500">Emissão: {issueDate} • Validade: {validUntilDate}</p>
                </div>
              </div>

              {/* Client & Delivery Info Box */}
              <div className="grid grid-cols-2 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                <div>
                  <span className="font-bold text-slate-500 uppercase tracking-wider text-[10px] block mb-1">CLIENTE / DESTINATÁRIO</span>
                  <strong className="text-sm text-slate-950 block">{clientName}</strong>
                  <p className="text-slate-600">WhatsApp: {clientPhone} • {clientEmail}</p>
                  <p className="text-slate-600">{clientAddress}</p>
                </div>

                <div className="text-right">
                  <span className="font-bold text-slate-500 uppercase tracking-wider text-[10px] block mb-1">PREVISÃO DE ENTREGA</span>
                  <strong className="text-base text-amber-600 font-mono font-bold block">{estimatedDeliveryDate}</strong>
                  <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full font-bold text-[10px] bg-emerald-100 text-emerald-800">
                    {paymentStatus === 'entry_paid' ? 'Entrada 50% Confirmada' : paymentStatus === 'fully_paid' ? '100% Quitado' : 'Aguardando Entrada'}
                  </span>
                </div>
              </div>

              {/* Items Table */}
              <div>
                <table className="w-full text-left text-xs border border-slate-200 rounded-lg overflow-hidden">
                  <thead className="bg-slate-100 border-b border-slate-200 text-slate-700 font-bold">
                    <tr>
                      <th className="p-3">ITEM / DESCRIÇÃO</th>
                      <th className="p-3">MATERIAL / FILAMENTO</th>
                      <th className="p-3 text-center">QTD</th>
                      <th className="p-3 text-right">VALOR UNIT.</th>
                      <th className="p-3 text-right">TOTAL</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {items.map((it, idx) => (
                      <tr key={idx}>
                        <td className="p-3 font-semibold text-slate-900">{it.description}</td>
                        <td className="p-3 text-slate-600">{it.filamentType}</td>
                        <td className="p-3 text-center font-mono font-bold">{it.quantity}</td>
                        <td className="p-3 text-right font-mono">{formatBRL(it.unitPrice)}</td>
                        <td className="p-3 text-right font-mono font-bold text-slate-950">{formatBRL(it.unitPrice * it.quantity)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Financial Breakdown & 50% Down Payment */}
              <div className="flex justify-end">
                <div className="w-72 p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Subtotal:</span>
                    <span className="font-mono">{formatBRL(subtotal)}</span>
                  </div>
                  {freightCost > 0 && (
                    <div className="flex justify-between text-slate-600">
                      <span>Frete / Entrega:</span>
                      <span className="font-mono">{formatBRL(freightCost)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm font-bold text-slate-950 pt-2 border-t border-slate-200">
                    <span>VALOR TOTAL:</span>
                    <span className="font-mono text-base text-amber-600">{formatBRL(totalAmount)}</span>
                  </div>

                  <div className="pt-2 border-t border-slate-300 grid grid-cols-2 gap-2 text-center text-xs">
                    <div className="p-2 rounded bg-emerald-50 border border-emerald-200">
                      <span className="text-[10px] text-emerald-800 font-bold block">ENTRADA (50%)</span>
                      <strong className="text-emerald-700 font-mono">{formatBRL(downPaymentAmount)}</strong>
                    </div>
                    <div className="p-2 rounded bg-slate-100 border border-slate-200">
                      <span className="text-[10px] text-slate-600 font-bold block">FALTA PAGAR</span>
                      <strong className="text-slate-800 font-mono">{formatBRL(remainingAmount)}</strong>
                    </div>
                  </div>
                </div>
              </div>

              {/* Payment Details & Terms */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-2">
                <p><strong>Forma de Pagamento:</strong> {paymentMethod} • <strong>Chave Pix:</strong> {pixKey}</p>
                <p className="text-slate-600"><strong>Observações:</strong> {observations}</p>
                <p className="text-[11px] text-slate-500 whitespace-pre-line">{terms}</p>
              </div>

              {/* Demo Watermark if in Demo Mode */}
              {isDemo && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-center text-amber-900 text-xs font-bold space-y-0.5">
                  <p className="uppercase tracking-wider">⚠️ Documento Gerado em Modo de Demonstração - Controller 3D</p>
                  <p className="text-[10px] font-normal text-amber-800">
                    Contrate a versão PRO para gerar orçamentos comerciais ilimitados e sem avisos.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <DemoUpgradeModal
        isOpen={isUpgradeModalOpen}
        onClose={() => setIsUpgradeModalOpen(false)}
        title="Orçamentos no Modo Demonstração"
        reason="Desbloqueie o plano PRO para gerar e exportar propostas ilimitadas sem marca d'água."
      />
    </div>
  );
};
