import React, { useState, useEffect } from 'react';
import { 
  ShoppingCart, 
  Search, 
  Plus, 
  Minus, 
  Trash2, 
  Check, 
  User, 
  CreditCard, 
  DollarSign, 
  QrCode, 
  Printer, 
  Send, 
  Sparkles, 
  Tag, 
  Box, 
  CheckCircle2, 
  Layers, 
  Clock, 
  Scale, 
  Percent, 
  X, 
  Receipt,
  RotateCcw,
  Store,
  History,
  Calendar,
  Wallet,
  ArrowUpRight,
  RefreshCw,
  Edit,
  Pencil
} from 'lucide-react';
import { ProductItemData, ClientData, SalesOrderItem, UserProfile } from '../../types';
import { DbService } from '../../services/dbService';

interface PosExpressViewProps {
  isDark: boolean;
  user: UserProfile;
  onNavigateToProducts?: () => void;
}

interface CartItem {
  product: ProductItemData;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export const PosExpressView: React.FC<PosExpressViewProps> = ({ isDark, user, onNavigateToProducts }) => {
  const [products, setProducts] = useState<ProductItemData[]>([]);
  const [clients, setClients] = useState<ClientData[]>([]);
  const [salesHistory, setSalesHistory] = useState<SalesOrderItem[]>([]);
  const [loading, setLoading] = useState(true);

  // PDV Sub-view: 'pos' (Nova Venda) or 'history' (Entradas do Caixa / Histórico)
  const [activeSubTab, setActiveSubTab] = useState<'pos' | 'history'>('pos');

  // Search & Filter
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  // Cart State
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedClientId, setSelectedClientId] = useState<string>('');
  const [customerName, setCustomerName] = useState<string>('Consumidor Balcão');
  const [customerPhone, setCustomerPhone] = useState<string>('');
  const [priceType, setPriceType] = useState<'b2c' | 'b2b'>('b2c');
  
  // Advanced Discount Management
  const [discountType, setDiscountType] = useState<'currency' | 'percent' | 'final'>('currency');
  const [discountInput, setDiscountInput] = useState<number | string>('');
  
  const [paymentMethod, setPaymentMethod] = useState<'Pix' | 'Dinheiro' | 'Cartão de Débito' | 'Cartão de Crédito'>('Pix');
  const [cashGiven, setCashGiven] = useState<number | string>('');

  // Receipt Modal State (For new sales or re-printing existing sales)
  const [completedSale, setCompletedSale] = useState<{
    id: string;
    items: Array<{ name: string; quantity: number; unitPrice: number; subtotal: number }>;
    total: number;
    subtotal: number;
    discount: number;
    paymentMethod: string;
    customerName: string;
    customerPhone: string;
    date: string;
    change: number;
  } | null>(null);

  // Edit Sale Modal
  const [editingSale, setEditingSale] = useState<SalesOrderItem | null>(null);
  const [editValueInput, setEditValueInput] = useState<string>('');
  const [editClientInput, setEditClientInput] = useState<string>('');
  const [editPaymentInput, setEditPaymentInput] = useState<string>('');

  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [prods, clis, sales] = await Promise.all([
        DbService.getProducts(),
        DbService.getClients(),
        DbService.getSales()
      ]);
      setProducts(prods);
      setClients(clis);
      setSalesHistory(sales);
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

  // Helper parse currency values
  const parseVal = (valStr: string | number | undefined): number => {
    if (valStr === undefined || valStr === null) return 0;
    if (typeof valStr === 'number') return valStr;
    const clean = String(valStr).replace('R$', '').replace(/\s/g, '').replace(/\./g, '').replace(',', '.');
    return parseFloat(clean) || 0;
  };

  const formatBRL = (val: number) => `R$ ${val.toFixed(2).replace('.', ',')}`;

  // Cash Register Statistics (Entradas)
  const totalRevenueAll = salesHistory.reduce((acc, s) => acc + parseVal(s.value), 0);
  const totalPixRevenue = salesHistory.filter(s => s.payment.toLowerCase().includes('pix')).reduce((acc, s) => acc + parseVal(s.value), 0);
  const totalCashRevenue = salesHistory.filter(s => s.payment.toLowerCase().includes('dinheiro')).reduce((acc, s) => acc + parseVal(s.value), 0);
  const totalCardRevenue = salesHistory.filter(s => s.payment.toLowerCase().includes('cart') || s.payment.toLowerCase().includes('debito') || s.payment.toLowerCase().includes('credito')).reduce((acc, s) => acc + parseVal(s.value), 0);

  // Categories list
  const categories = ['all', ...Array.from(new Set(products.map(p => p.category || 'Geral')))];

  // Filtered products
  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (p.filamentType || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCat = selectedCategory === 'all' || p.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  // Add to cart
  const handleAddToCart = (product: ProductItemData) => {
    const existingIndex = cart.findIndex(it => it.product.id === product.id);
    const unitPrice = priceType === 'b2c' 
      ? (product.priceB2C || product.priceB2B || 10) 
      : (product.priceB2B || product.priceB2C || 10);

    if (existingIndex >= 0) {
      const updated = [...cart];
      updated[existingIndex].quantity += 1;
      updated[existingIndex].subtotal = updated[existingIndex].quantity * updated[existingIndex].unitPrice;
      setCart(updated);
    } else {
      setCart([...cart, {
        product,
        quantity: 1,
        unitPrice,
        subtotal: unitPrice,
      }]);
    }
    showToast(`"${product.name}" adicionado ao carrinho!`);
  };

  // Update quantity in cart
  const handleUpdateQty = (productId: string, delta: number) => {
    const updated = cart.map(it => {
      if (it.product.id === productId) {
        const newQty = Math.max(1, it.quantity + delta);
        return {
          ...it,
          quantity: newQty,
          subtotal: newQty * it.unitPrice,
        };
      }
      return it;
    });
    setCart(updated);
  };

  // Remove from cart
  const handleRemoveFromCart = (productId: string) => {
    setCart(cart.filter(it => it.product.id !== productId));
  };

  // Switch price type (B2C / B2B)
  const handleTogglePriceType = (type: 'b2c' | 'b2b') => {
    setPriceType(type);
    const updated = cart.map(it => {
      const unitPrice = type === 'b2c' 
        ? (it.product.priceB2C || it.product.priceB2B || 10) 
        : (it.product.priceB2B || it.product.priceB2C || 10);
      return {
        ...it,
        unitPrice,
        subtotal: it.quantity * unitPrice,
      };
    });
    setCart(updated);
  };

  // Handle Client select
  const handleSelectClient = (clientId: string) => {
    setSelectedClientId(clientId);
    if (!clientId) {
      setCustomerName('Consumidor Balcão');
      setCustomerPhone('');
      return;
    }
    const cli = clients.find(c => c.id === clientId);
    if (cli) {
      setCustomerName(cli.name);
      setCustomerPhone(cli.phone || '');
    }
  };

  // Financial calculations with robust discount handling
  const subtotalAmount = cart.reduce((acc, it) => acc + it.subtotal, 0);
  const rawDiscountNum = typeof discountInput === 'number' 
    ? discountInput 
    : parseFloat(String(discountInput).replace(',', '.')) || 0;

  let calculatedDiscount = 0;
  let finalTotalAmount = subtotalAmount;

  if (discountType === 'currency') {
    // Discount in R$ (e.g. - R$ 120,00)
    calculatedDiscount = Math.min(subtotalAmount, Math.max(0, rawDiscountNum));
    finalTotalAmount = Math.max(0, subtotalAmount - calculatedDiscount);
  } else if (discountType === 'percent') {
    // Discount in % (e.g. 10%)
    const pct = Math.min(100, Math.max(0, rawDiscountNum));
    calculatedDiscount = (subtotalAmount * pct) / 100;
    finalTotalAmount = Math.max(0, subtotalAmount - calculatedDiscount);
  } else if (discountType === 'final') {
    // Define Final Sale Price Directly (e.g. item is 160, sell for 40 or 120)
    if (rawDiscountNum > 0) {
      finalTotalAmount = Math.max(0, rawDiscountNum);
      calculatedDiscount = Math.max(0, subtotalAmount - finalTotalAmount);
    } else {
      finalTotalAmount = subtotalAmount;
      calculatedDiscount = 0;
    }
  }

  const numCashGiven = typeof cashGiven === 'number' ? cashGiven : parseFloat(String(cashGiven).replace(',', '.')) || 0;
  const cashChange = paymentMethod === 'Dinheiro' ? Math.max(0, numCashGiven - finalTotalAmount) : 0;

  // Complete Sale
  const handleCompleteSale = async () => {
    if (cart.length === 0) {
      showToast('O carrinho está vazio.');
      return;
    }

    const saleId = `#VND-${Date.now().toString().slice(-6)}`;
    const dateStr = new Date().toLocaleDateString('pt-BR');
    
    let itemsDescription = cart.map(it => `${it.product.name} (x${it.quantity})`).join(', ');
    if (calculatedDiscount > 0) {
      itemsDescription += ` [Desconto: -${formatBRL(calculatedDiscount)}]`;
    }

    const totalGrams = cart.reduce((acc, it) => acc + (it.product.weightGrams * it.quantity), 0);
    const totalHours = cart.reduce((acc, it) => acc + (it.product.timeHours * it.quantity), 0);

    const saleRecord: SalesOrderItem = {
      id: saleId,
      client: customerName,
      item: itemsDescription,
      filament: cart[0]?.product.filamentType || 'PLA',
      grams: `${totalGrams.toFixed(1)}g`,
      printHours: `${totalHours.toFixed(1)}h`,
      value: formatBRL(finalTotalAmount),
      status: 'Concluído',
      date: dateStr,
      payment: `${paymentMethod} (PDV)`,
    };

    try {
      await DbService.saveSale(saleRecord);
      const updatedSales = await DbService.getSales();
      setSalesHistory(updatedSales);
    } catch (err) {
      console.error('Erro ao salvar venda:', err);
    }

    // Set completed sale for receipt modal
    setCompletedSale({
      id: saleId,
      items: cart.map(it => ({
        name: it.product.name,
        quantity: it.quantity,
        unitPrice: it.unitPrice,
        subtotal: it.subtotal,
      })),
      total: finalTotalAmount,
      subtotal: subtotalAmount,
      discount: calculatedDiscount,
      paymentMethod,
      customerName,
      customerPhone,
      date: new Date().toLocaleString('pt-BR'),
      change: cashChange,
    });

    // Reset cart
    setCart([]);
    setDiscountInput('');
    setCashGiven('');
    setSelectedClientId('');
    setCustomerName('Consumidor Balcão');
    setCustomerPhone('');
  };

  // Open Edit Sale Modal
  const handleOpenEditSale = (sale: SalesOrderItem) => {
    setEditingSale(sale);
    setEditValueInput(sale.value.replace('R$', '').trim());
    setEditClientInput(sale.client);
    setEditPaymentInput(sale.payment);
  };

  // Save Edited Sale
  const handleSaveEditedSale = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSale) return;

    const numericVal = parseVal(editValueInput);
    const updatedSale: SalesOrderItem = {
      ...editingSale,
      client: editClientInput.trim() || editingSale.client,
      value: formatBRL(numericVal),
      payment: editPaymentInput.trim() || editingSale.payment,
    };

    try {
      await DbService.saveSale(updatedSale);
      const updated = await DbService.getSales();
      setSalesHistory(updated);
      setEditingSale(null);
      showToast('Venda atualizada com sucesso!');
    } catch (err) {
      console.error(err);
      showToast('Erro ao atualizar venda.');
    }
  };

  // Re-print existing sale from history
  const handleReprintExistingSale = (sale: SalesOrderItem) => {
    const numericTotal = parseVal(sale.value);
    setCompletedSale({
      id: sale.id,
      items: [
        {
          name: sale.item,
          quantity: 1,
          unitPrice: numericTotal,
          subtotal: numericTotal,
        }
      ],
      total: numericTotal,
      subtotal: numericTotal,
      discount: 0,
      paymentMethod: sale.payment,
      customerName: sale.client,
      customerPhone: '',
      date: sale.date,
      change: 0,
    });
  };

  // Delete sale from history
  const handleDeleteSale = async (id: string) => {
    try {
      await DbService.deleteSale(id);
      const updated = await DbService.getSales();
      setSalesHistory(updated);
      showToast('Venda removida do caixa com sucesso.');
    } catch (e) {
      console.error(e);
      showToast('Erro ao remover venda.');
    }
  };

  // WhatsApp receipt sender
  const handleSendWhatsAppReceipt = (customPhone?: string) => {
    if (!completedSale) return;
    const phoneToUse = customPhone || completedSale.customerPhone;
    const phoneClean = phoneToUse.replace(/\D/g, '');

    const itemsText = completedSale.items
      .map(it => `• *${it.name}* (x${it.quantity}) — ${formatBRL(it.subtotal)}`)
      .join('\n');

    const msg = 
`🛍️ *COMPROVANTE DE COMPRA — ${user.storeName || 'Controller 3D'}*
----------------------------------------
👤 *Cliente:* ${completedSale.customerName}
📅 *Data:* ${completedSale.date}
📄 *Comprovante Nº:* ${completedSale.id}

📦 *ITENS:*
${itemsText}

----------------------------------------
💰 *Subtotal:* ${formatBRL(completedSale.subtotal)}
${completedSale.discount > 0 ? `🏷️ *Desconto:* -${formatBRL(completedSale.discount)}\n` : ''}✅ *TOTAL PAGO:* ${formatBRL(completedSale.total)}
💳 *Forma de Pagamento:* ${completedSale.paymentMethod}

Obrigado pela preferência e boas impressões! ✨
_${user.storeName || 'Impressões 3D Profissionais'}_`;

    if (phoneClean) {
      const url = `https://wa.me/55${phoneClean}?text=${encodeURIComponent(msg)}`;
      window.open(url, '_blank');
    } else {
      const promptPhone = window.prompt('Informe o número do WhatsApp do cliente com DDD (ex: 31999998888):');
      if (promptPhone) {
        const cleanPrompt = promptPhone.replace(/\D/g, '');
        const url = `https://wa.me/55${cleanPrompt}?text=${encodeURIComponent(msg)}`;
        window.open(url, '_blank');
      }
    }
  };

  return (
    <div className="p-3 sm:p-6 max-w-[1600px] mx-auto space-y-5 select-none font-sans">
      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed top-16 right-6 z-50 px-4 py-2.5 bg-emerald-500 text-slate-950 text-xs font-bold rounded-xl shadow-2xl flex items-center gap-2 animate-in fade-in slide-in-from-top-2 no-print">
          <Check className="w-4 h-4 stroke-[3]" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* HEADER DO PDV COM RESUMO DE ENTRADAS DO CAIXA */}
      <div className={`p-4 sm:p-5 rounded-3xl border space-y-4 ${
        isDark ? 'bg-[#111827] border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900 shadow-sm'
      }`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 text-slate-950 flex items-center justify-center font-black shadow-md shadow-amber-500/20">
              <ShoppingCart className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-black tracking-tight">PDV Express • Balcão 3D</h1>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                  Caixa Aberto
                </span>
              </div>
              <p className="text-xs text-slate-400">Venda expressa com controle de descontos, entradas e comprovantes</p>
            </div>
          </div>

          {/* Alternador de Sub-Abas: Nova Venda vs Histórico de Entradas */}
          <div className="flex items-center gap-2">
            <div className={`p-1 rounded-2xl flex items-center gap-1 border ${
              isDark ? 'bg-slate-900 border-slate-700' : 'bg-slate-100 border-slate-200'
            }`}>
              <button
                type="button"
                onClick={() => setActiveSubTab('pos')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  activeSubTab === 'pos' 
                    ? 'bg-amber-500 text-slate-950 shadow-sm' 
                    : isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <ShoppingCart className="w-3.5 h-3.5" />
                <span>Nova Venda</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveSubTab('history')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  activeSubTab === 'history' 
                    ? 'bg-amber-500 text-slate-950 shadow-sm' 
                    : isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <History className="w-3.5 h-3.5" />
                <span>Entradas do Caixa ({salesHistory.length})</span>
              </button>
            </div>
          </div>
        </div>

        {/* BARRA DE ENTRADAS / RESUMO FINANCEIRO DO CAIXA */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-800">
          <div className="p-3 rounded-2xl bg-slate-900/90 border border-slate-800">
            <span className="text-[10px] font-bold uppercase text-slate-400 block">Total de Entradas</span>
            <strong className="text-base sm:text-lg font-mono font-black text-emerald-400">
              {formatBRL(totalRevenueAll)}
            </strong>
            <span className="text-[10px] text-slate-500 block">{salesHistory.length} vendas registradas</span>
          </div>

          <div className="p-3 rounded-2xl bg-slate-900/90 border border-slate-800">
            <span className="text-[10px] font-bold uppercase text-slate-400 block">Entradas em Pix</span>
            <strong className="text-base sm:text-lg font-mono font-black text-cyan-400">
              {formatBRL(totalPixRevenue)}
            </strong>
            <span className="text-[10px] text-slate-500 block">Transferências instantâneas</span>
          </div>

          <div className="p-3 rounded-2xl bg-slate-900/90 border border-slate-800">
            <span className="text-[10px] font-bold uppercase text-slate-400 block">Entradas em Dinheiro</span>
            <strong className="text-base sm:text-lg font-mono font-black text-amber-400">
              {formatBRL(totalCashRevenue)}
            </strong>
            <span className="text-[10px] text-slate-500 block">Gaveta do caixa</span>
          </div>

          <div className="p-3 rounded-2xl bg-slate-900/90 border border-slate-800">
            <span className="text-[10px] font-bold uppercase text-slate-400 block">Entradas em Cartão</span>
            <strong className="text-base sm:text-lg font-mono font-black text-purple-400">
              {formatBRL(totalCardRevenue)}
            </strong>
            <span className="text-[10px] text-slate-500 block">Débito & Crédito</span>
          </div>
        </div>
      </div>

      {/* =========================================================================
          ABA 1: BALCÃO / NOVA VENDA EXPRESS
         ========================================================================= */}
      {activeSubTab === 'pos' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          
          {/* COLUNA ESQUERDA: CATÁLOGO DE PRODUTOS PARA VENDA */}
          <div className="lg:col-span-7 xl:col-span-8 space-y-4">
            <div className={`p-3 rounded-2xl border space-y-3 ${
              isDark ? 'bg-[#111827] border-slate-800' : 'bg-white border-slate-200'
            }`}>
              <div className="flex items-center justify-between gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Buscar peça por nome, categoria ou filamento..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className={`w-full pl-10 pr-4 py-2 text-xs rounded-xl border focus:outline-none focus:border-amber-500 transition-colors ${
                      isDark ? 'bg-slate-900 border-slate-700 text-white placeholder-slate-500' : 'bg-slate-50 border-slate-200 text-slate-900'
                    }`}
                  />
                </div>

                {/* Alternador Varejo / Atacado */}
                <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-700">
                  <button
                    type="button"
                    onClick={() => handleTogglePriceType('b2c')}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition-all ${
                      priceType === 'b2c' ? 'bg-amber-500 text-slate-950' : 'text-slate-400'
                    }`}
                  >
                    Varejo
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTogglePriceType('b2b')}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition-all ${
                      priceType === 'b2b' ? 'bg-amber-500 text-slate-950' : 'text-slate-400'
                    }`}
                  >
                    Atacado
                  </button>
                </div>
              </div>

              {/* Categorias */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1 rounded-xl text-[11px] font-bold whitespace-nowrap transition-all cursor-pointer ${
                      selectedCategory === cat
                        ? 'bg-amber-500 text-slate-950 font-extrabold shadow-sm'
                        : isDark
                        ? 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                        : 'bg-slate-100 text-slate-600 hover:text-slate-900 border border-slate-200'
                    }`}
                  >
                    {cat === 'all' ? '✨ Todas as Peças' : cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Grid de Produtos */}
            {loading ? (
              <div className="p-12 text-center text-slate-500">Carregando catálogo de produtos...</div>
            ) : filteredProducts.length === 0 ? (
              <div className={`p-10 rounded-2xl border text-center space-y-3 ${
                isDark ? 'bg-[#111827] border-slate-800 text-slate-400' : 'bg-white border-slate-200 text-slate-600'
              }`}>
                <Box className="w-10 h-10 mx-auto text-slate-500 opacity-60" />
                <p className="text-sm font-semibold">Nenhum produto cadastrado.</p>
                {onNavigateToProducts && (
                  <button
                    type="button"
                    onClick={onNavigateToProducts}
                    className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-bold hover:bg-amber-400 cursor-pointer shadow-md"
                  >
                    + Cadastrar Produto no Catálogo
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">
                {filteredProducts.map((product) => {
                  const currentPrice = priceType === 'b2c' 
                    ? (product.priceB2C || product.priceB2B || 10) 
                    : (product.priceB2B || product.priceB2C || 10);
                  
                  const inCartQty = cart.find(it => it.product.id === product.id)?.quantity || 0;

                  return (
                    <div
                      key={product.id}
                      onClick={() => handleAddToCart(product)}
                      className={`p-3.5 rounded-2xl border transition-all cursor-pointer group hover:scale-[1.02] flex flex-col justify-between relative ${
                        inCartQty > 0
                          ? 'border-amber-500 bg-amber-500/5 shadow-md shadow-amber-500/10'
                          : isDark
                          ? 'bg-[#111827] border-slate-800 hover:border-slate-700'
                          : 'bg-white border-slate-200 hover:border-slate-300 shadow-xs'
                      }`}
                    >
                      {inCartQty > 0 && (
                        <span className="absolute top-2 right-2 w-6 h-6 rounded-full bg-amber-500 text-slate-950 font-black text-xs flex items-center justify-center shadow-md">
                          {inCartQty}
                        </span>
                      )}

                      <div className="space-y-1.5">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-amber-500">
                          {product.category || 'Geral'}
                        </span>
                        <h3 className="text-xs font-bold text-slate-200 line-clamp-2 leading-snug group-hover:text-amber-400 transition-colors">
                          {product.name}
                        </h3>
                        
                        <div className="flex items-center gap-2 text-[10px] text-slate-400 font-mono pt-1">
                          <span>⚖️ {product.weightGrams}g</span>
                          <span>⏱️ {product.timeHours}h</span>
                        </div>
                      </div>

                      <div className="mt-3 pt-2 border-t border-slate-800/60 flex items-center justify-between">
                        <div>
                          <span className="text-[9px] text-slate-400 block">Preço Unit.</span>
                          <strong className="text-sm font-mono font-black text-emerald-400">
                            {formatBRL(currentPrice)}
                          </strong>
                        </div>
                        <div className="w-7 h-7 rounded-lg bg-amber-500 text-slate-950 flex items-center justify-center group-hover:scale-110 transition-transform shadow-xs">
                          <Plus className="w-4 h-4 stroke-[3]" />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* COLUNA DIREITA: CARRINHO DO CAIXA & FINALIZAÇÃO */}
          <div className="lg:col-span-5 xl:col-span-4 space-y-4">
            <div className={`p-5 rounded-3xl border space-y-4 sticky top-16 ${
              isDark ? 'bg-[#111827] border-slate-800' : 'bg-white border-slate-200 shadow-lg'
            }`}>
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <ShoppingCart className="w-4 h-4 text-amber-400" />
                  <h2 className="text-sm font-black uppercase tracking-wider text-white">Carrinho da Venda</h2>
                </div>
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                  {cart.reduce((acc, it) => acc + it.quantity, 0)} itens
                </span>
              </div>

              {/* Seleção de Cliente */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-amber-400" />
                  <span>Cliente / Comprador:</span>
                </label>
                <select
                  value={selectedClientId}
                  onChange={(e) => handleSelectClient(e.target.value)}
                  className={`w-full px-3 py-2 text-xs rounded-xl border focus:outline-none focus:border-amber-500 font-medium ${
                    isDark ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                  }`}
                >
                  <option value="">👤 Consumidor Balcão (Não Identificado)</option>
                  {clients.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.name} {c.phone ? `(${c.phone})` : ''}
                    </option>
                  ))}
                </select>
              </div>

              {/* Itens do Carrinho */}
              <div className="max-h-60 overflow-y-auto space-y-2 pr-1 divide-y divide-slate-800/40">
                {cart.length === 0 ? (
                  <div className="py-8 text-center text-slate-500 space-y-1">
                    <ShoppingCart className="w-8 h-8 mx-auto opacity-30" />
                    <p className="text-xs">Nenhuma peça adicionada ainda.</p>
                    <p className="text-[10px] text-slate-600">Clique nos produtos ao lado para incluir na venda.</p>
                  </div>
                ) : (
                  cart.map((item) => (
                    <div key={item.product.id} className="pt-2 flex items-center justify-between gap-2 text-xs">
                      <div className="flex-1 min-w-0">
                        <strong className="block truncate text-slate-200">{item.product.name}</strong>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {formatBRL(item.unitPrice)} un.
                        </span>
                      </div>

                      <div className="flex items-center gap-1 bg-slate-900 rounded-lg p-1 border border-slate-700">
                        <button
                          type="button"
                          onClick={() => handleUpdateQty(item.product.id, -1)}
                          className="p-1 rounded text-slate-400 hover:text-white cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-6 text-center font-mono font-bold text-white text-xs">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleUpdateQty(item.product.id, 1)}
                          className="p-1 rounded text-slate-400 hover:text-white cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <strong className="w-20 text-right font-mono text-emerald-400">
                        {formatBRL(item.subtotal)}
                      </strong>

                      <button
                        type="button"
                        onClick={() => handleRemoveFromCart(item.product.id)}
                        className="p-1 text-slate-500 hover:text-rose-400 cursor-pointer"
                        title="Remover"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>

              {/* CONTROLE AVANÇADO DE DESCONTO E VALOR FINAL */}
              {cart.length > 0 && (
                <div className="space-y-3 pt-3 border-t border-slate-800">
                  <div className="p-3 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-[11px] font-bold uppercase text-slate-300 flex items-center gap-1">
                        <Tag className="w-3.5 h-3.5 text-rose-400" />
                        <span>Desconto / Valor Negociado:</span>
                      </label>

                      {/* Alternador de Tipo de Desconto */}
                      <div className="flex items-center gap-1 bg-slate-950 p-0.5 rounded-lg border border-slate-800">
                        <button
                          type="button"
                          onClick={() => setDiscountType('currency')}
                          className={`px-2 py-0.5 rounded text-[10px] font-bold transition-all cursor-pointer ${
                            discountType === 'currency' ? 'bg-amber-500 text-slate-950' : 'text-slate-400'
                          }`}
                        >
                          R$ Desconto
                        </button>
                        <button
                          type="button"
                          onClick={() => setDiscountType('percent')}
                          className={`px-2 py-0.5 rounded text-[10px] font-bold transition-all cursor-pointer ${
                            discountType === 'percent' ? 'bg-amber-500 text-slate-950' : 'text-slate-400'
                          }`}
                        >
                          % Desconto
                        </button>
                        <button
                          type="button"
                          onClick={() => setDiscountType('final')}
                          className={`px-2 py-0.5 rounded text-[10px] font-bold transition-all cursor-pointer ${
                            discountType === 'final' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400'
                          }`}
                        >
                          R$ Preço Final
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <span className="text-[11px] text-slate-400">
                        {discountType === 'currency' && 'Valor a abater (R$):'}
                        {discountType === 'percent' && 'Porcentagem a abater (%):'}
                        {discountType === 'final' && 'Cobrar diretamente por (R$):'}
                      </span>
                      <input
                        type="number"
                        step="1.00"
                        min="0"
                        placeholder="0,00"
                        value={discountInput}
                        onChange={(e) => setDiscountInput(e.target.value)}
                        className="w-32 px-2.5 py-1.5 text-right text-xs font-mono font-bold rounded-xl border bg-slate-950 border-slate-700 text-amber-400 focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Forma de Pagamento:
                    </label>
                    <div className="grid grid-cols-2 gap-1.5">
                      {(['Pix', 'Dinheiro', 'Cartão de Débito', 'Cartão de Crédito'] as const).map((method) => (
                        <button
                          key={method}
                          type="button"
                          onClick={() => setPaymentMethod(method)}
                          className={`p-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border transition-all cursor-pointer ${
                            paymentMethod === method
                              ? 'bg-amber-500 text-slate-950 border-amber-500 shadow-xs font-black'
                              : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                          }`}
                        >
                          {method === 'Pix' && <QrCode className="w-3.5 h-3.5" />}
                          {method === 'Dinheiro' && <DollarSign className="w-3.5 h-3.5" />}
                          {method.includes('Cartão') && <CreditCard className="w-3.5 h-3.5" />}
                          <span>{method}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {paymentMethod === 'Dinheiro' && (
                    <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-700 space-y-2 text-xs">
                      <div className="flex justify-between items-center">
                        <span className="text-slate-400">Valor Recebido:</span>
                        <input
                          type="number"
                          step="1.00"
                          min="0"
                          placeholder="R$ 0,00"
                          value={cashGiven}
                          onChange={(e) => setCashGiven(e.target.value)}
                          className="w-28 px-2 py-1 text-right font-mono font-bold rounded-lg border bg-slate-950 border-slate-700 text-white"
                        />
                      </div>
                      {numCashGiven > finalTotalAmount && (
                        <div className="flex justify-between items-center pt-1 border-t border-slate-800 text-emerald-400 font-bold">
                          <span>Troco a Devolver:</span>
                          <span className="font-mono text-sm">{formatBRL(cashChange)}</span>
                        </div>
                      )}
                    </div>
                  )}

                  {paymentMethod === 'Pix' && user.defaultPixKey && (
                    <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-emerald-400 font-bold uppercase block">Chave Pix da Loja:</span>
                        <strong className="font-mono text-emerald-300 text-xs">{user.defaultPixKey}</strong>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(user.defaultPixKey);
                          showToast('Chave Pix copiada para a área de transferência!');
                        }}
                        className="px-2 py-1 rounded bg-emerald-500 text-slate-950 text-[10px] font-bold cursor-pointer"
                      >
                        Copiar
                      </button>
                    </div>
                  )}

                  <div className="pt-3 border-t border-slate-800 space-y-2">
                    <div className="flex justify-between text-xs text-slate-400">
                      <span>Subtotal Bruto:</span>
                      <span className="font-mono">{formatBRL(subtotalAmount)}</span>
                    </div>
                    {calculatedDiscount > 0 && (
                      <div className="flex justify-between text-xs text-rose-400 font-bold">
                        <span>Desconto Concedido:</span>
                        <span className="font-mono">-{formatBRL(calculatedDiscount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between items-center text-sm font-bold text-white pt-1 border-t border-slate-800">
                      <span>TOTAL LÍQUIDO:</span>
                      <span className="font-mono text-xl font-black text-amber-400">
                        {formatBRL(finalTotalAmount)}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={handleCompleteSale}
                      className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-400 hover:from-emerald-400 hover:to-emerald-300 text-slate-950 font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-emerald-950/40 transition-all hover:scale-[1.01]"
                    >
                      <CheckCircle2 className="w-5 h-5 stroke-[2.5]" />
                      <span>Finalizar Venda ({formatBRL(finalTotalAmount)})</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          ABA 2: ENTRADAS DO CAIXA / HISTÓRICO DE VENDAS & REIMPRESSÃO
         ========================================================================= */}
      {activeSubTab === 'history' && (
        <div className="space-y-4">
          <div className={`p-4 rounded-3xl border flex items-center justify-between gap-3 ${
            isDark ? 'bg-[#111827] border-slate-800' : 'bg-white border-slate-200'
          }`}>
            <div className="flex items-center gap-2">
              <History className="w-5 h-5 text-amber-400" />
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                Todas as Entradas Registradas ({salesHistory.length})
              </h2>
            </div>
            <button
              type="button"
              onClick={loadData}
              className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white text-xs font-bold cursor-pointer border border-slate-700 flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Atualizar Entradas</span>
            </button>
          </div>

          {salesHistory.length === 0 ? (
            <div className={`p-12 rounded-3xl border text-center space-y-2 ${
              isDark ? 'bg-[#111827] border-slate-800 text-slate-400' : 'bg-white border-slate-200'
            }`}>
              <Receipt className="w-12 h-12 mx-auto text-slate-500 opacity-40" />
              <h3 className="text-sm font-bold text-slate-200">Nenhuma entrada no caixa ainda</h3>
              <p className="text-xs text-slate-500">Realize vendas na aba "Nova Venda" para que fiquem registradas aqui.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
              {salesHistory.map((sale) => (
                <div
                  key={sale.id}
                  className={`p-4 rounded-3xl border transition-all space-y-3 ${
                    isDark ? 'bg-[#111827] border-slate-800 hover:border-slate-700' : 'bg-white border-slate-200 shadow-sm'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 pb-2 border-b border-slate-800">
                    <div>
                      <span className="font-mono text-[11px] font-black text-amber-400 block">{sale.id}</span>
                      <strong className="text-xs text-slate-200 block">{sale.client}</strong>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                      {sale.status}
                    </span>
                  </div>

                  <div className="space-y-1 text-xs">
                    <p className="text-slate-300 line-clamp-2 font-medium">📦 {sale.item}</p>
                    <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                      <span>💳 {sale.payment}</span>
                      <span>📅 {sale.date}</span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-slate-500 block uppercase">Valor Cobrado</span>
                      <strong className="text-base font-mono font-black text-emerald-400">{sale.value}</strong>
                    </div>

                    {/* Botões de Ação: Editar, Reimprimir e Excluir */}
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleOpenEditSale(sale)}
                        className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-bold flex items-center gap-1 cursor-pointer border border-slate-700 shadow-sm"
                        title="Editar / Corrigir Valor da Venda"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleReprintExistingSale(sale)}
                        className="px-2.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1 cursor-pointer shadow-sm"
                        title="Reimprimir Comprovante da Venda"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>Reimprimir</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteSale(sale.id)}
                        className="p-1.5 rounded-xl text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                        title="Excluir Venda"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* =========================================================================
          MODAL: EDITAR / CORRIGIR VALOR DE UMA VENDA REALIZADA
         ========================================================================= */}
      {editingSale && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-in fade-in">
          <div className="bg-[#111827] border border-slate-800 text-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
                  <Pencil className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-black text-white">Editar Venda</h2>
                  <p className="text-xs text-slate-400">{editingSale.id}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingSale(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEditedSale} className="space-y-4 text-xs">
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">
                  Valor Final Cobrado (R$)
                </label>
                <input
                  type="text"
                  required
                  value={editValueInput}
                  onChange={(e) => setEditValueInput(e.target.value)}
                  placeholder="Ex: 40,00 ou 120,00"
                  className="w-full px-3 py-2 text-sm font-mono font-bold rounded-xl bg-slate-900 border border-slate-700 text-emerald-400 focus:outline-none focus:border-amber-500"
                />
                <span className="text-[10px] text-slate-500 mt-1 block">
                  Informe o valor líquido real após descontos.
                </span>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">
                  Nome do Cliente
                </label>
                <input
                  type="text"
                  value={editClientInput}
                  onChange={(e) => setEditClientInput(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">
                  Forma de Pagamento
                </label>
                <input
                  type="text"
                  value={editPaymentInput}
                  onChange={(e) => setEditPaymentInput(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingSale(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black uppercase cursor-pointer shadow-md"
                >
                  Salvar Alterações
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL DE RECIBO / COMPROVANTE DE VENDA & REIMPRESSÃO (TÉRMICA / A4)
         ========================================================================= */}
      {completedSale && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm">
          <div className="bg-white text-slate-900 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            {/* Recibo Header */}
            <div className="text-center space-y-1 pb-3 border-b border-slate-200">
              <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-2">
                <Check className="w-6 h-6 stroke-[3]" />
              </div>
              <h2 className="text-lg font-black text-slate-900">Comprovante de Compra</h2>
              <p className="text-xs text-slate-600 font-bold">{user.storeName || 'Controller 3D'} • Recibo {completedSale.id}</p>
              <p className="text-[11px] text-slate-400">{completedSale.date}</p>
            </div>

            {/* Recibo Dados */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs font-sans">
              <div className="flex justify-between text-slate-600">
                <span>Cliente:</span>
                <strong className="text-slate-900 font-bold">{completedSale.customerName}</strong>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Pagamento:</span>
                <strong className="text-slate-900 font-bold">{completedSale.paymentMethod}</strong>
              </div>

              {/* Itens */}
              <div className="pt-2 border-t border-slate-200 space-y-1.5">
                {completedSale.items.map((it, idx) => (
                  <div key={idx} className="flex justify-between text-[11px]">
                    <span className="text-slate-700 font-medium">{it.name} (x{it.quantity})</span>
                    <span className="font-mono font-bold text-slate-900">{formatBRL(it.subtotal)}</span>
                  </div>
                ))}
              </div>

              {/* Subtotal & Desconto */}
              <div className="pt-2 border-t border-slate-200 space-y-1 text-xs text-slate-600">
                <div className="flex justify-between">
                  <span>Subtotal Bruto:</span>
                  <span className="font-mono">{formatBRL(completedSale.subtotal)}</span>
                </div>
                {completedSale.discount > 0 && (
                  <div className="flex justify-between text-rose-600 font-bold">
                    <span>Desconto Concedido:</span>
                    <span className="font-mono">-{formatBRL(completedSale.discount)}</span>
                  </div>
                )}
              </div>

              {/* Total */}
              <div className="pt-2 border-t border-slate-200 flex justify-between items-center text-sm font-bold">
                <span>TOTAL PAGO:</span>
                <span className="font-mono text-lg text-emerald-600 font-black">
                  {formatBRL(completedSale.total)}
                </span>
              </div>
              {completedSale.change > 0 && (
                <div className="flex justify-between text-xs text-slate-600 pt-1">
                  <span>Troco Devolvido:</span>
                  <span className="font-mono font-bold text-slate-800">{formatBRL(completedSale.change)}</span>
                </div>
              )}
            </div>

            {/* Ações do Recibo: Envio no WhatsApp e Impressão Direta */}
            <div className="space-y-2 pt-2">
              <button
                type="button"
                onClick={() => handleSendWhatsAppReceipt()}
                className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer shadow-md"
              >
                <Send className="w-4 h-4" />
                <span>Enviar Comprovante no WhatsApp</span>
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
                  onClick={() => setCompletedSale(null)}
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
