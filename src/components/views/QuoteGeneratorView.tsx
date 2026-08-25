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
  X,
  Package,
  Wrench,
  CheckSquare
} from 'lucide-react';
import { QuoteData, QuoteItemData, UserProfile, ProductItemData, ClientData, PackagingSupplyItem } from '../../types';
import { DbService } from '../../services/dbService';
import { StorageService } from '../../services/storageService';
import { DemoUpgradeModal } from '../common/DemoUpgradeModal';
import { maskPhone, maskDocument, formatBRL } from '../../utils/formatters';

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
  const [registeredClients, setRegisteredClients] = useState<ClientData[]>([]);
  const [registeredProducts, setRegisteredProducts] = useState<ProductItemData[]>([]);
  const [registeredPackagings, setRegisteredPackagings] = useState<PackagingSupplyItem[]>([]);

  useEffect(() => {
    DbService.getClients().then(setRegisteredClients).catch(console.error);
    DbService.getProducts().then(setRegisteredProducts).catch(console.error);
    DbService.getPackaging().then(setRegisteredPackagings).catch(console.error);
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
  const [selectedCatalogId, setSelectedCatalogId] = useState('');
  const [newItemDesc, setNewItemDesc] = useState('');
  const [newItemFilament, setNewItemFilament] = useState('PLA Basic');
  const [newItemQty, setNewItemQty] = useState(1);
  const [newItemUnitPrice, setNewItemUnitPrice] = useState<number | string>('');
  const [newItemWeight, setNewItemWeight] = useState<number>(0);
  const [newItemTimeHours, setNewItemTimeHours] = useState<number>(0);

  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [previewTab, setPreviewTab] = useState<'both' | 'client' | 'store'>('both');

  // Fechar modal de visualização ao pressionar a tecla ESC
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isPreviewOpen) {
        setIsPreviewOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPreviewOpen]);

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

  // Handle Catalog Product Selection
  const handleSelectProduct = (productId: string) => {
    setSelectedCatalogId(productId);
    if (!productId) return;
    const prod = registeredProducts.find(p => p.id === productId);
    if (prod) {
      setNewItemDesc(prod.name);
      setNewItemFilament(prod.filamentType || 'PLA');
      setNewItemUnitPrice(prod.priceB2C || prod.priceB2B || '');
      setNewItemWeight(prod.weightGrams || 0);
      setNewItemTimeHours(prod.timeHours || 0);
      setNewItemQty(1);
      showToast(`Produto "${prod.name}" carregado! O valor de venda está pronto para edição.`);
    }
  };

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
    setNewItemUnitPrice('');
    setNewItemQty(1);
    setSelectedCatalogId('');
    showToast('Peça adicionada ao orçamento!');
  };

  const handleUpdateItemPrice = (id: string, newPrice: number) => {
    setItems(items.map(it => it.id === id ? { ...it, unitPrice: Math.max(0, newPrice), totalPrice: Math.max(0, newPrice) * it.quantity } : it));
  };

  const handleUpdateItemQty = (id: string, newQty: number) => {
    if (newQty < 1) return;
    setItems(items.map(it => it.id === id ? { ...it, quantity: newQty, totalPrice: it.unitPrice * newQty } : it));
  };

  const handleRemoveItem = (id: string) => {
    setItems(items.filter(it => it.id !== id));
  };

  const handleSelectClient = (client: ClientData) => {
    setClientName(client.name || '');
    setClientDocument(client.document || '');
    setClientPhone(client.phone || '');
    setClientEmail(client.email || '');
    setClientAddress(client.address ? `${client.address} - ${client.neighborhood || ''}` : '');
    showToast(`Cliente "${client.name}" selecionado!`);
  };

  const handleSendWhatsApp = () => {
    if (items.length === 0) {
      showToast('Adicione pelo menos 1 item ao orçamento antes de enviar pelo WhatsApp.');
      return;
    }

    const message = `📋 *ORÇAMENTO DE IMPRESSÃO 3D - ${storeName}*\n` +
      `🔢 Proposta Nº: *${quoteNumber}*\n` +
      `👤 Cliente: *${clientName || 'Cliente'}*\n` +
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
      `• 🟢 *Valor da Entrada (${downPaymentPercentage}%): ${formatBRL(downPaymentAmount)}*\n` +
      `• ⏳ *Restante na Entrega: ${formatBRL(remainingAmount)}*\n` +
      (pixKey ? `• Chave Pix: *${pixKey}*\n\n` : '\n') +
      `_Qualquer dúvida estamos à disposição!_`;

    const encoded = encodeURIComponent(message);
    const cleanPhone = clientPhone.replace(/\D/g, '');
    const url = cleanPhone ? `https://wa.me/55${cleanPhone}?text=${encoded}` : `https://api.whatsapp.com/send?text=${encoded}`;
    window.open(url, '_blank');
    showToast('Proposta pronta enviada para o WhatsApp!');
  };

  const handleDirectPrint = () => {
    setIsPreviewOpen(true);
    setPreviewTab('both');
    setTimeout(() => {
      window.print();
    }, 350);
  };

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6 select-none font-sans print:p-0 print:m-0 print:space-y-0 print:max-w-none print:w-full print:static">
      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed top-16 right-6 z-50 px-4 py-2.5 bg-amber-500 text-slate-950 text-xs font-bold rounded-xl shadow-2xl flex items-center gap-2 animate-in fade-in slide-in-from-top-2 no-print">
          <Check className="w-4 h-4 stroke-[3]" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Action Header Bar */}
      <div className={`p-5 rounded-2xl border flex flex-wrap items-center justify-between gap-4 no-print ${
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
            Gere propostas comerciais com logo da loja, divisão de 50% de entrada, previsão de entrega e impressão de 2 vias (Cliente e Loja)
          </p>
        </div>

        {/* Top Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setIsPreviewOpen(true);
              setPreviewTab('both');
            }}
            className={`px-3.5 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              isDark ? 'bg-[#1e293b] hover:bg-slate-700 text-slate-200 border-slate-700' : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
            }`}
          >
            <Eye className="w-4 h-4 text-cyan-400" />
            <span>Visualizar 2 Vias</span>
          </button>

          <button
            type="button"
            onClick={handleDirectPrint}
            className={`px-3.5 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              isDark ? 'bg-[#1e293b] hover:bg-slate-700 text-slate-200 border-slate-700' : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
            }`}
          >
            <Printer className="w-4 h-4 text-emerald-400" />
            <span>Imprimir 2 Vias (PDF)</span>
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
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 no-print">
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
                  maxLength={60}
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl border ${isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1">CNPJ / CPF</label>
                <input
                  type="text"
                  maxLength={18}
                  value={storeDocument}
                  onChange={(e) => setStoreDocument(maskDocument(e.target.value))}
                  placeholder="00.000.000/0000-00"
                  className={`w-full px-3 py-2 rounded-xl border ${isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1">WhatsApp / Telefone</label>
                <input
                  type="text"
                  maxLength={15}
                  value={storePhone}
                  onChange={(e) => setStorePhone(maskPhone(e.target.value))}
                  placeholder="(11) 98765-4321"
                  className={`w-full px-3 py-2 rounded-xl border ${isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1">E-mail Comercial</label>
                <input
                  type="email"
                  maxLength={100}
                  value={storeEmail}
                  onChange={(e) => setStoreEmail(e.target.value)}
                  placeholder="contato@minhaloja.com"
                  className={`w-full px-3 py-2 rounded-xl border ${isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1">Cidade / Estado</label>
                <input
                  type="text"
                  maxLength={60}
                  value={storeCity}
                  onChange={(e) => setStoreCity(e.target.value)}
                  placeholder="Ex: Belo Horizonte - MG"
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
                  maxLength={80}
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Ex: João da Silva / Nexus Tech"
                  className={`w-full px-3 py-2 rounded-xl border ${isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1">WhatsApp / Telefone *</label>
                <input
                  type="text"
                  required
                  maxLength={15}
                  value={clientPhone}
                  onChange={(e) => setClientPhone(maskPhone(e.target.value))}
                  placeholder="(11) 98765-4321"
                  className={`w-full px-3 py-2 rounded-xl border ${isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1">E-mail</label>
                <input
                  type="email"
                  maxLength={100}
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  placeholder="cliente@email.com"
                  className={`w-full px-3 py-2 rounded-xl border ${isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1">CPF / CNPJ</label>
                <input
                  type="text"
                  maxLength={18}
                  value={clientDocument}
                  onChange={(e) => setClientDocument(maskDocument(e.target.value))}
                  placeholder="000.000.000-00"
                  className={`w-full px-3 py-2 rounded-xl border ${isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1">Endereço de Entrega</label>
                <input
                  type="text"
                  maxLength={120}
                  value={clientAddress}
                  onChange={(e) => setClientAddress(e.target.value)}
                  placeholder="Rua, Número, Bairro, Cidade"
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

            {/* Existing Items Table with Inline Editing */}
            <div className="overflow-x-auto mb-4">
              <table className="w-full text-left text-xs">
                <thead className={`border-b ${isDark ? 'border-slate-800 text-slate-400 font-bold' : 'border-slate-200 text-slate-600 font-bold'}`}>
                  <tr>
                    <th className="py-2.5 px-3">DESCRIÇÃO DA PEÇA</th>
                    <th className="py-2.5 px-3">FILAMENTO</th>
                    <th className="py-2.5 px-3 text-center w-24">QTD</th>
                    <th className="py-2.5 px-3 text-right w-32">VALOR UNIT. (R$)</th>
                    <th className="py-2.5 px-3 text-right">SUBTOTAL</th>
                    <th className="py-2.5 px-3 text-center w-12">AÇÃO</th>
                  </tr>
                </thead>
                <tbody className={`divide-y ${isDark ? 'divide-slate-800/60' : 'divide-slate-200'}`}>
                  {items.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-6 text-center text-slate-500 italic">
                        Nenhum item adicionado ainda. Busque um produto cadastrado no catálogo ou digite manualmente abaixo.
                      </td>
                    </tr>
                  ) : (
                    items.map((it) => (
                      <tr key={it.id} className={isDark ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50'}>
                        <td className="py-2.5 px-3 font-semibold text-slate-200">
                          {it.description}
                        </td>
                        <td className="py-2.5 px-3 text-slate-400">
                          {it.filamentType}
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          <input
                            type="number"
                            min="1"
                            max="1000"
                            value={it.quantity}
                            onChange={(e) => handleUpdateItemQty(it.id, parseInt(e.target.value) || 1)}
                            className="w-16 px-1.5 py-1 text-center font-mono font-bold rounded-lg border bg-slate-900 border-slate-700 text-white"
                          />
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <input
                            type="number"
                            step="0.50"
                            min="0"
                            value={it.unitPrice}
                            onChange={(e) => handleUpdateItemPrice(it.id, parseFloat(e.target.value) || 0)}
                            className="w-24 px-1.5 py-1 text-right font-mono rounded-lg border bg-slate-900 border-slate-700 text-amber-300 font-semibold"
                          />
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono font-bold text-emerald-400">
                          {formatBRL(it.unitPrice * it.quantity)}
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          <button
                            type="button"
                            onClick={() => handleRemoveItem(it.id)}
                            className="p-1 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                            title="Remover item"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Add New Item Mini-Form */}
            <form onSubmit={handleAddItem} className="p-4 rounded-xl bg-[#1e293b]/70 border border-slate-700/80 space-y-3.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-200 flex items-center gap-1.5">
                  <Plus className="w-3.5 h-3.5 text-amber-400" />
                  <span>Adicionar Nova Peça ao Orçamento</span>
                </span>
                {registeredProducts.length > 0 && (
                  <span className="text-[10px] text-amber-400 font-semibold">
                    {registeredProducts.length} produtos disponíveis no catálogo
                  </span>
                )}
              </div>

              {/* Quick Select from Registered Products */}
              {registeredProducts.length > 0 && (
                <div className="p-2.5 rounded-xl bg-slate-900/80 border border-amber-500/30">
                  <label className="block text-[10px] font-bold uppercase text-amber-400 mb-1 flex items-center gap-1">
                    <Package className="w-3 h-3" />
                    <span>Buscar Produto Já Cadastrado no Catálogo:</span>
                  </label>
                  <select
                    value={selectedCatalogId}
                    onChange={(e) => handleSelectProduct(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl bg-[#111827] border border-amber-500/40 text-amber-300 font-medium focus:outline-none focus:border-amber-400"
                  >
                    <option value="">⚡ Selecione um produto para preencher e editar o preço...</option>
                    {registeredProducts.map(p => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.category || 'Geral'}) — Preço Sugerido: {formatBRL(p.priceB2C || p.priceB2B || 0)}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Item inputs row */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 text-xs">
                <div className="sm:col-span-5">
                  <label className="block text-[10px] font-bold text-slate-400 mb-1">Descrição da Peça / Modelo STL *</label>
                  <input
                    type="text"
                    required
                    maxLength={80}
                    placeholder="Ex: Suporte Articulado de Celular"
                    value={newItemDesc}
                    onChange={(e) => setNewItemDesc(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white placeholder-slate-500"
                  />
                </div>

                <div className="sm:col-span-3">
                  <label className="block text-[10px] font-bold text-slate-400 mb-1">Material / Filamento</label>
                  <select
                    value={newItemFilament}
                    onChange={(e) => setNewItemFilament(e.target.value)}
                    className="w-full px-2 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white"
                  >
                    <option value="PLA Basic">PLA Basic (Padrão)</option>
                    <option value="PLA Silk Premium">PLA Silk Premium</option>
                    <option value="PETG Reforçado">PETG Reforçado</option>
                    <option value="ABS Técnico">ABS Técnico</option>
                    <option value="TPU Flexível">TPU Flexível</option>
                    <option value="Resina UV">Resina UV Alta Definição</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[10px] font-bold text-slate-400 mb-1">Quantidade</label>
                  <input
                    type="number"
                    min="1"
                    max="1000"
                    placeholder="Qtd"
                    value={newItemQty}
                    onChange={(e) => setNewItemQty(parseInt(e.target.value) || 1)}
                    className="w-full px-2 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono text-center"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[10px] font-bold text-slate-400 mb-1">Valor Venda (R$) *</label>
                  <input
                    type="number"
                    step="0.50"
                    min="0"
                    max="50000"
                    required
                    placeholder="0.00"
                    value={newItemUnitPrice}
                    onChange={(e) => setNewItemUnitPrice(e.target.value)}
                    className="w-full px-2 py-2 rounded-lg bg-slate-900 border border-amber-500/50 text-amber-300 font-mono font-bold text-right"
                  />
                </div>
              </div>

              <div className="pt-1 flex justify-end">
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-md shadow-amber-950/30"
                >
                  <Plus className="w-4 h-4 stroke-[3]" />
                  <span>Inserir Peça no Orçamento</span>
                </button>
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
                        ? 'bg-emerald-500 text-slate-950 border-emerald-400'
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
                        ? 'bg-sky-500 text-slate-950 border-sky-400'
                        : 'bg-slate-800 text-slate-400 border-slate-700'
                    }`}
                  >
                    Quitado
                  </button>
                </div>
              </div>

              {/* Frete e Descontos */}
              <div className="grid grid-cols-2 gap-2 pt-1">
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="block text-[10px] font-bold text-slate-400">Frete / Embalagem</label>
                    {registeredPackagings.length > 0 && (
                      <select
                        onChange={(e) => {
                          const found = registeredPackagings.find(p => p.id === e.target.value);
                          if (found) {
                            setFreightCost(found.unitCost);
                            showToast(`Embalagem "${found.name}" aplicada (+R$ ${found.unitCost.toFixed(2)})`);
                          }
                        }}
                        className={`text-[9px] px-1 py-0.5 rounded border ${isDark ? 'bg-[#0f172a] border-slate-700 text-cyan-400' : 'bg-white border-slate-200 text-slate-700'}`}
                      >
                        <option value="">+ Embalagem...</option>
                        {registeredPackagings.map(pkg => (
                          <option key={pkg.id} value={pkg.id}>
                            {pkg.name} (R$ {pkg.unitCost?.toFixed(2)})
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                  <input
                    type="number"
                    step="0.50"
                    min="0"
                    value={freightCost}
                    onChange={(e) => setFreightCost(parseFloat(e.target.value) || 0)}
                    className={`w-full px-2.5 py-1.5 rounded-lg font-mono text-xs border ${isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 mb-1">Desconto Especial (R$)</label>
                  <input
                    type="number"
                    step="0.50"
                    min="0"
                    value={discount}
                    onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)}
                    className={`w-full px-2.5 py-1.5 rounded-lg font-mono text-xs border ${isDark ? 'bg-[#1e293b] border-slate-700 text-rose-400' : 'bg-slate-50 border-slate-200'}`}
                  />
                </div>
              </div>

              {/* Summary Totals Box */}
              <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2 mt-2">
                <div className="flex justify-between text-slate-400 text-xs">
                  <span>Subtotal das Peças:</span>
                  <span className="font-mono text-slate-200">{formatBRL(subtotal)}</span>
                </div>
                {freightCost > 0 && (
                  <div className="flex justify-between text-slate-400 text-xs">
                    <span>Taxa de Entrega:</span>
                    <span className="font-mono text-slate-200">+{formatBRL(freightCost)}</span>
                  </div>
                )}
                {discount > 0 && (
                  <div className="flex justify-between text-rose-400 text-xs">
                    <span>Desconto Concedido:</span>
                    <span className="font-mono">-{formatBRL(discount)}</span>
                  </div>
                )}
                <div className="pt-2 border-t border-slate-800 flex justify-between items-center">
                  <span className="text-xs font-bold text-white uppercase">Total do Orçamento:</span>
                  <span className="text-base font-black font-mono text-amber-400">{formatBRL(totalAmount)}</span>
                </div>

                {/* 50/50 Split Boxes */}
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800/80 text-center">
                  <div className="p-2 rounded-lg bg-emerald-950/40 border border-emerald-500/30">
                    <span className="text-[9px] font-bold uppercase text-emerald-400 block">
                      Entrada ({downPaymentPercentage}%)
                    </span>
                    <span className="text-xs font-mono font-bold text-emerald-300">
                      {formatBRL(downPaymentAmount)}
                    </span>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-800/60 border border-slate-700">
                    <span className="text-[9px] font-bold uppercase text-slate-400 block">
                      Saldo na Entrega
                    </span>
                    <span className="text-xs font-mono font-bold text-slate-200">
                      {formatBRL(remainingAmount)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Chave Pix para Entrada */}
              <div className="pt-1">
                <label className="block text-[10px] font-bold text-slate-400 mb-1">Chave Pix para Cobrança</label>
                <input
                  type="text"
                  maxLength={80}
                  value={pixKey}
                  onChange={(e) => setPixKey(e.target.value)}
                  placeholder="Chave Pix (E-mail, CPF ou Telefone)"
                  className={`w-full px-3 py-1.5 rounded-lg text-xs font-mono border ${isDark ? 'bg-[#1e293b] border-slate-700 text-slate-200' : 'bg-slate-50 border-slate-200'}`}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================================
          FULL PREVIEW MODAL & PRINT VIEW (DUAS FOLHAS / 2 VIAS FORMATADAS)
         ========================================================================= */}
      {isPreviewOpen && (
        <div 
          onClick={(e) => { if (e.target === e.currentTarget) setIsPreviewOpen(false); }}
          className="fixed inset-0 z-50 flex items-start justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-sm overflow-y-auto print:static print:bg-white print:p-0 print:overflow-visible print:z-auto print:block print:w-full"
        >
          {/* Floating Close Button in corner (Always accessible regardless of scroll) */}
          <button
            type="button"
            onClick={() => setIsPreviewOpen(false)}
            title="Fechar Visualização (ESC)"
            className="fixed top-4 right-4 z-[100] px-4 py-2 rounded-full bg-slate-900/90 hover:bg-rose-600 text-white shadow-2xl transition-all border border-white/20 cursor-pointer no-print flex items-center gap-1.5"
          >
            <X className="w-4 h-4 stroke-[3]" />
            <span className="text-xs font-bold font-mono">Fechar (ESC)</span>
          </button>

          <div className="bg-white text-slate-900 rounded-3xl max-w-4xl w-full p-6 sm:p-8 shadow-2xl relative my-6 print:p-0 print:m-0 print:shadow-none print:max-w-none print:w-full print:rounded-none print:border-none">
            {/* Header Close & Print Buttons (Sticky at top of modal) */}
            <div className="sticky -top-6 sm:-top-8 z-30 bg-white/95 backdrop-blur-md pt-2 pb-4 mb-6 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 no-print rounded-t-3xl">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
                  Pré-visualização do Documento A4
                </span>
                <span className="text-xs text-slate-400">
                  Duas vias configuradas: <strong>1ª Via Cliente</strong> e <strong>2ª Via Loja</strong>
                </span>
              </div>

              {/* Toggle tabs for preview */}
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setPreviewTab('both')}
                  className={`px-3 py-1.5 rounded-lg transition-all ${
                    previewTab === 'both' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Ambas as Vias (2 Folhas)
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewTab('client')}
                  className={`px-3 py-1.5 rounded-lg transition-all ${
                    previewTab === 'client' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  1ª Via (Cliente)
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewTab('store')}
                  className={`px-3 py-1.5 rounded-lg transition-all ${
                    previewTab === 'store' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  2ª Via (Loja)
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-md"
                >
                  <Printer className="w-4 h-4" />
                  <span>Imprimir / Salvar PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsPreviewOpen(false)}
                  className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  title="Fechar (ESC)"
                >
                  <X className="w-4 h-4 stroke-[3]" />
                  <span>Fechar</span>
                </button>
              </div>
            </div>

            {/* ===================================================================
                FOLHA 1: 1ª VIA — VIA DO CLIENTE (PROPOSTA COMERCIAL)
               =================================================================== */}
            {(previewTab === 'both' || previewTab === 'client') && (
              <div className="print-page space-y-3.5 text-slate-900 pb-6 print:pb-0 print:m-0 print:block">
                {/* Header Tag / Banner da 1ª Via (Ultra Nítido para Impressão) */}
                <div className="flex items-center justify-between p-2.5 rounded-xl border-2 border-slate-950 bg-amber-400 text-slate-950 print:bg-amber-400 print:border-black print:text-black shadow-sm">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-lg text-xs font-black uppercase tracking-wider bg-slate-950 text-white shadow-sm print:bg-black print:text-white">
                      📄 1ª VIA — VIA DO CLIENTE
                    </span>
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-950 print:text-black">
                      Proposta Comercial de Impressão 3D
                    </span>
                  </div>
                  <span className="text-xs font-mono font-black text-slate-950 bg-white px-2.5 py-1 rounded-lg border-2 border-slate-950 print:border-black">
                    Proposta Nº {quoteNumber}
                  </span>
                </div>

                {/* Proposal Header */}
                <div className="flex justify-between items-start pt-1">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-10 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center font-extrabold text-lg shadow-sm">
                        3D
                      </div>
                      <div>
                        <h2 className="text-xl font-black text-slate-950">{storeName}</h2>
                        <p className="text-xs text-slate-600">Impressão 3D • Prototipagem • Peças Técnicas & Decoração</p>
                      </div>
                    </div>
                    <p className="text-xs text-slate-500 mt-2">
                      CNPJ: {storeDocument || 'Não informado'} • WhatsApp: {storePhone || 'Não informado'} • {storeCity}
                    </p>
                  </div>

                  <div className="text-right">
                    <span className="text-xs font-bold text-amber-600 uppercase tracking-wider block">ORÇAMENTO COMERCIAL</span>
                    <h3 className="text-lg font-mono font-bold text-slate-900">{quoteNumber}</h3>
                    <p className="text-xs text-slate-500">Emissão: {issueDate} • Validade: {validUntilDate}</p>
                  </div>
                </div>

                {/* Client & Delivery Info Box */}
                <div className="grid grid-cols-2 gap-4 p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                  <div>
                    <span className="font-bold text-slate-500 uppercase tracking-wider text-[10px] block mb-1">CLIENTE / DESTINATÁRIO</span>
                    <strong className="text-sm text-slate-950 block">{clientName || 'Cliente não identificado'}</strong>
                    <p className="text-slate-600">WhatsApp: {clientPhone || 'Não informado'} {clientEmail ? `• ${clientEmail}` : ''}</p>
                    <p className="text-slate-600">{clientAddress || 'Endereço a combinar'}</p>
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
                        <th className="p-2.5">ITEM / DESCRIÇÃO DA PEÇA</th>
                        <th className="p-2.5">MATERIAL / FILAMENTO</th>
                        <th className="p-2.5 text-center">QTD</th>
                        <th className="p-2.5 text-right">VALOR UNIT.</th>
                        <th className="p-2.5 text-right">TOTAL</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {items.map((it, idx) => (
                        <tr key={idx}>
                          <td className="p-2.5 font-semibold text-slate-900">{it.description}</td>
                          <td className="p-2.5 text-slate-600">{it.filamentType}</td>
                          <td className="p-2.5 text-center font-mono font-bold">{it.quantity}</td>
                          <td className="p-2.5 text-right font-mono">{formatBRL(it.unitPrice)}</td>
                          <td className="p-2.5 text-right font-mono font-bold text-slate-950">{formatBRL(it.unitPrice * it.quantity)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Financial Breakdown & 50% Down Payment */}
                <div className="flex justify-end">
                  <div className="w-80 p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs">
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
                    {discount > 0 && (
                      <div className="flex justify-between text-rose-600">
                        <span>Desconto Especial:</span>
                        <span className="font-mono">-{formatBRL(discount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-sm font-bold text-slate-950 pt-1.5 border-t border-slate-200">
                      <span>VALOR TOTAL:</span>
                      <span className="font-mono text-base text-amber-600">{formatBRL(totalAmount)}</span>
                    </div>

                    <div className="pt-2 border-t border-slate-300 grid grid-cols-2 gap-2 text-center text-xs">
                      <div className="p-2 rounded bg-emerald-50 border border-emerald-200">
                        <span className="text-[9px] text-emerald-800 font-bold block">ENTRADA ({downPaymentPercentage}%)</span>
                        <strong className="text-emerald-700 font-mono text-xs">{formatBRL(downPaymentAmount)}</strong>
                      </div>
                      <div className="p-2 rounded bg-slate-100 border border-slate-200">
                        <span className="text-[9px] text-slate-600 font-bold block">FALTA PAGAR</span>
                        <strong className="text-slate-800 font-mono text-xs">{formatBRL(remainingAmount)}</strong>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Payment Details & Terms */}
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
                  <p><strong>Forma de Pagamento:</strong> {paymentMethod} • <strong>Chave Pix:</strong> <span className="font-mono font-bold text-emerald-700">{pixKey || 'Consulte'}</span></p>
                  <p className="text-slate-600"><strong>Observações:</strong> {observations}</p>
                  <p className="text-[10px] text-slate-500 whitespace-pre-line">{terms}</p>
                </div>

                {/* Signature Row */}
                <div className="pt-6 grid grid-cols-2 gap-8 text-center text-xs text-slate-600">
                  <div className="border-t border-slate-400 pt-1.5">
                    <strong>{storeName}</strong>
                    <span className="block text-[10px] text-slate-500">Responsável pela Emissão</span>
                  </div>
                  <div className="border-t border-slate-400 pt-1.5">
                    <strong>{clientName || 'Aceite do Cliente'}</strong>
                    <span className="block text-[10px] text-slate-500">Assinatura / Aprovação do Orçamento</span>
                  </div>
                </div>
              </div>
            )}

            {/* ===================================================================
                FOLHA 2: 2ª VIA — CONTROLE DE PRODUÇÃO & OFICINA 3D (VIA DA LOJA)
               =================================================================== */}
            {(previewTab === 'both' || previewTab === 'store') && (
              <div className={`print-page space-y-3.5 text-slate-900 pt-6 print:pt-0 print:m-0 print:block ${previewTab === 'both' ? 'border-t-2 border-dashed border-slate-300 page-break' : ''}`}>
                {/* Header Tag / Banner da 2ª Via (Ultra Nítido para Impressão) */}
                <div className="flex items-center justify-between p-2.5 rounded-xl border-2 border-slate-950 bg-slate-900 text-amber-300 print:bg-slate-900 print:border-black print:text-white shadow-sm">
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 rounded-lg text-xs font-black uppercase tracking-wider bg-amber-400 text-slate-950 shadow-sm print:bg-white print:text-black font-black">
                      🛠️ 2ª VIA — VIA DA LOJA / OFICINA 3D
                    </span>
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-200 print:text-white">
                      Ordem de Produção Técnica & Checklist Maker
                    </span>
                  </div>
                  <span className="text-xs font-mono font-black text-amber-300 bg-slate-950 px-3 py-1 rounded-lg border-2 border-amber-400/60 print:border-white print:text-white">
                    OP #{quoteNumber.replace('ORC-', 'OP-')}
                  </span>
                </div>

                {/* Store Internal Order Header */}
                <div className="flex justify-between items-start pt-1">
                  <div>
                    <h2 className="text-xl font-black text-slate-950">{storeName} — Oficina Técnica 3D</h2>
                    <p className="text-xs text-slate-600">Ficha Interna de Fatiamento, Impressão e Pós-processamento</p>
                    <p className="text-xs text-slate-500 mt-1">
                      Cliente: <strong>{clientName}</strong> • Telefone: <strong>{clientPhone}</strong>
                    </p>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] font-bold uppercase text-slate-500 block">DATA PROMETIDA DE ENTREGA</span>
                    <h3 className="text-lg font-mono font-black text-amber-600">{estimatedDeliveryDate}</h3>
                    <span className="text-xs text-slate-500">Emissão: {issueDate}</span>
                  </div>
                </div>

                {/* Technical Print Table */}
                <div>
                  <table className="w-full text-left text-xs border border-slate-300 rounded-lg overflow-hidden">
                    <thead className="bg-slate-200 border-b border-slate-300 text-slate-800 font-bold">
                      <tr>
                        <th className="p-2.5">PEÇA / ARQUIVO STL</th>
                        <th className="p-2.5">FILAMENTO / COR</th>
                        <th className="p-2.5 text-center">QTD</th>
                        <th className="p-2.5 text-center">RESOLUÇÃO</th>
                        <th className="p-2.5 text-center">STATUS PRODUÇÃO</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {items.map((it, idx) => (
                        <tr key={idx} className="hover:bg-slate-50">
                          <td className="p-2.5 font-bold text-slate-950">{it.description}</td>
                          <td className="p-2.5 font-mono text-slate-700">{it.filamentType}</td>
                          <td className="p-2.5 text-center font-mono font-bold text-slate-950 text-sm">{it.quantity}</td>
                          <td className="p-2.5 text-center text-slate-600 font-mono">0.20mm</td>
                          <td className="p-2.5 text-center">
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">
                              A Imprimir
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Technical Checklist & Financial Verification */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Maker Checklist */}
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-300 text-xs space-y-2">
                    <strong className="text-xs uppercase font-bold text-slate-800 flex items-center gap-1.5">
                      <CheckSquare className="w-4 h-4 text-amber-600" />
                      <span>Checklist de Qualidade & Processo</span>
                    </strong>
                    <div className="space-y-1.5 text-[11px] text-slate-700">
                      <label className="flex items-center gap-2">
                        <input type="checkbox" className="rounded text-amber-500" />
                        <span>1. Fatiamento (G-code) configurado com suporte correto</span>
                      </label>
                      <label className="flex items-center gap-2">
                        <input type="checkbox" className="rounded text-amber-500" />
                        <span>2. Mesa nivelada e filamento calibrado</span>
                      </label>
                      <label className="flex items-center gap-2">
                        <input type="checkbox" className="rounded text-amber-500" />
                        <span>3. Impressão concluída sem delaminação ou empenamento</span>
                      </label>
                      <label className="flex items-center gap-2">
                        <input type="checkbox" className="rounded text-amber-500" />
                        <span>4. Remoção de suportes & acabamento mecânico/lixamento</span>
                      </label>
                      <label className="flex items-center gap-2">
                        <input type="checkbox" className="rounded text-amber-500" />
                        <span>5. Embalagem de envio protegida com plástico bolha</span>
                      </label>
                    </div>
                  </div>

                  {/* Financial & Delivery Control */}
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-300 text-xs space-y-2">
                    <strong className="text-xs uppercase font-bold text-slate-800 flex items-center gap-1.5">
                      <DollarSign className="w-4 h-4 text-emerald-600" />
                      <span>Controle Financeiro da Oficina</span>
                    </strong>
                    <div className="space-y-1 text-xs">
                      <div className="flex justify-between text-slate-700">
                        <span>Valor Total do Pedido:</span>
                        <strong className="font-mono">{formatBRL(totalAmount)}</strong>
                      </div>
                      <div className="flex justify-between text-emerald-700 font-semibold">
                        <span>Entrada de 50% (Sinal):</span>
                        <span className="font-mono">{formatBRL(downPaymentAmount)}</span>
                      </div>
                      <div className="flex justify-between text-amber-800 font-bold pt-1 border-t border-slate-200">
                        <span>Saldo Restante a Cobrar na Entrega:</span>
                        <span className="font-mono text-sm">{formatBRL(remainingAmount)}</span>
                      </div>
                    </div>
                    <p className="text-[10px] text-slate-500 pt-1">
                      * Não liberar a entrega sem a confirmação de recebimento do saldo restante.
                    </p>
                  </div>
                </div>

                {/* Technical Signatures */}
                <div className="pt-6 grid grid-cols-2 gap-8 text-center text-xs text-slate-600">
                  <div className="border-t border-slate-400 pt-1.5">
                    <strong>Operador Técnico / Maker</strong>
                    <span className="block text-[10px] text-slate-500">Conferência de Qualidade 3D</span>
                  </div>
                  <div className="border-t border-slate-400 pt-1.5">
                    <strong>Comprovante de Retirada do Cliente</strong>
                    <span className="block text-[10px] text-slate-500">Recebido em ____/____/2026</span>
                  </div>
                </div>
              </div>
            )}

            {/* Demo Watermark if in Demo Mode */}
            {isDemo && (
              <div className="mt-4 p-3 rounded-xl bg-amber-50 border border-amber-300 text-center text-amber-900 text-xs font-bold space-y-0.5 no-print">
                <p className="uppercase tracking-wider">⚠️ Documento Gerado em Modo de Demonstração - Controller 3D</p>
                <p className="text-[10px] font-normal text-amber-800">
                  Contrate a versão PRO para gerar orçamentos comerciais ilimitados e sem avisos.
                </p>
              </div>
            )}

            {/* Bottom Footer Bar with Print & Close Buttons */}
            <div className="mt-8 pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 no-print">
              <span className="text-xs text-slate-500">
                Dica: Pressione <kbd className="px-2 py-0.5 rounded bg-slate-100 border border-slate-300 text-[11px] font-mono font-bold text-slate-800">ESC</kbd> ou clique em Fechar para retornar.
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-2 cursor-pointer shadow-md"
                >
                  <Printer className="w-4 h-4" />
                  <span>Imprimir / Salvar PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsPreviewOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <X className="w-4 h-4 stroke-[2.5]" />
                  <span>Fechar Visualização</span>
                </button>
              </div>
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
