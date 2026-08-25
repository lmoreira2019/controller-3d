import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Plus, 
  Search, 
  Phone, 
  ExternalLink, 
  Edit3, 
  Trash2, 
  Check, 
  X, 
  Save, 
  Calendar,
  MessageSquare,
  Clock,
  Sparkles
} from 'lucide-react';
import { ClientData } from '../../types';
import { DbService } from '../../services/dbService';
import { StorageService } from '../../services/storageService';
import { DemoUpgradeModal } from '../common/DemoUpgradeModal';

interface ClientsManagementViewProps {
  isDark: boolean;
}

export const ClientsManagementView: React.FC<ClientsManagementViewProps> = ({ isDark }) => {
  const isDemo = StorageService.isDemoMode();
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);
  const todayStr = new Date().toISOString().slice(0, 10);

  // Form State - Clean neutral inputs
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [address, setAddress] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [storeLink, setStoreLink] = useState('');
  const [status, setStatus] = useState<ClientData['status']>('Oportunidade');
  const [contactDate, setContactDate] = useState(todayStr);
  const [contactNote, setContactNote] = useState('');
  const [generalNotes, setGeneralNotes] = useState('');

  // Editing state
  const [editingId, setEditingId] = useState<string | null>(null);

  // Quick contact modal state
  const [selectedClientForContact, setSelectedClientForContact] = useState<ClientData | null>(null);
  const [quickContactDate, setQuickContactDate] = useState(todayStr);
  const [quickContactNote, setQuickContactNote] = useState('');

  // Search & Toast
  const [searchTerm, setSearchTerm] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [clients, setClients] = useState<ClientData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadClients();
  }, []);

  const loadClients = async () => {
    setLoading(true);
    try {
      const data = await DbService.getClients();
      setClients(data);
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

  const formatDateBr = (dStr: string) => {
    if (!dStr) return '';
    try {
      const parts = dStr.split('-');
      if (parts.length === 3) {
        return `${parts[2]}/${parts[1]}/${parts[0]}`;
      }
    } catch (e) {}
    return dStr;
  };

  const handleAddOrUpdateClient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('Por favor, preencha o nome do cliente.');
      return;
    }

    if (!editingId && isDemo && clients.length >= 2) {
      setIsUpgradeModalOpen(true);
      return;
    }

    const formattedContactDate = contactDate ? formatDateBr(contactDate) : 'Hoje';

    if (editingId) {
      const existing = clients.find(c => c.id === editingId);
      const updatedHistory = contactNote.trim()
        ? [{ date: formattedContactDate, note: contactNote }, ...(existing?.contactHistory || [])]
        : (existing?.contactHistory || []);

      const updatedClient: ClientData = {
        ...(existing || { id: editingId, ordersCount: 0, totalSpent: 0 }),
        id: editingId,
        name: name.trim(),
        category: category.trim() || 'Geral',
        address: address.trim() || '',
        neighborhood: neighborhood.trim() || '',
        storeLink: storeLink.trim() || '',
        status,
        lastContactDate: formattedContactDate,
        lastContactDaysAgo: '0d',
        generalNotes: generalNotes.trim(),
        ordersCount: existing?.ordersCount || 0,
        contactHistory: updatedHistory,
      };

      try {
        await DbService.saveClient(updatedClient);
        await loadClients();
        setEditingId(null);
        showToast(`Cliente "${name}" atualizado com sucesso!`);
      } catch (err) {
        showToast('Erro ao atualizar cliente.');
      }
    } else {
      const newClient: ClientData = {
        id: `c-${Date.now()}`,
        name: name.trim(),
        category: category.trim() || 'Geral',
        address: address.trim() || '',
        neighborhood: neighborhood.trim() || '',
        storeLink: storeLink.trim() || '',
        status,
        lastContactDate: formattedContactDate,
        lastContactDaysAgo: '0d',
        generalNotes: generalNotes.trim(),
        ordersCount: 0,
        contactHistory: contactNote.trim()
          ? [{ date: formattedContactDate, note: contactNote.trim() }]
          : [],
      };

      try {
        await DbService.saveClient(newClient);
        await loadClients();
        showToast(`Cliente "${name}" cadastrado com sucesso!`);
      } catch (err) {
        showToast('Erro ao cadastrar cliente.');
      }
    }

    // Reset Form
    setName('');
    setCategory('');
    setAddress('');
    setNeighborhood('');
    setStoreLink('');
    setStatus('Oportunidade');
    setContactDate(todayStr);
    setContactNote('');
    setGeneralNotes('');
  };

  const handleStartEdit = (client: ClientData) => {
    setEditingId(client.id);
    setName(client.name);
    setCategory(client.category);
    setAddress(client.address);
    setNeighborhood(client.neighborhood);
    setStoreLink(client.storeLink);
    setStatus(client.status);
    setGeneralNotes(client.generalNotes);
    setContactNote('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setName('');
    setCategory('');
    setAddress('');
    setNeighborhood('');
    setStoreLink('');
    setStatus('Oportunidade');
    setContactDate(todayStr);
    setContactNote('');
    setGeneralNotes('');
  };

  const handleDelete = async (id: string, clientName: string) => {
    try {
      await DbService.deleteClient(id);
      await loadClients();
      showToast(`Cliente "${clientName}" removido.`);
    } catch (err) {
      showToast('Erro ao remover cliente.');
    }
  };

  const handleAddQuickContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClientForContact || !quickContactNote.trim()) return;

    const formattedDate = quickContactDate ? formatDateBr(quickContactDate) : 'Hoje';
    const updatedHistory = [
      { date: formattedDate, note: quickContactNote.trim() },
      ...selectedClientForContact.contactHistory
    ];

    const updatedClient: ClientData = {
      ...selectedClientForContact,
      lastContactDate: formattedDate,
      lastContactDaysAgo: '0d',
      contactHistory: updatedHistory
    };

    try {
      await DbService.saveClient(updatedClient);
      await loadClients();
      showToast(`Contato registrado para ${selectedClientForContact.name}!`);
      setSelectedClientForContact(null);
      setQuickContactNote('');
    } catch (err) {
      showToast('Erro ao salvar contato.');
    }
  };

  const handleLoadDemo = async () => {
    await DbService.loadDemoData();
    await loadClients();
    showToast('Clientes de demonstração carregados com sucesso!');
  };

  const getStatusBadgeClass = (s: ClientData['status']) => {
    switch (s) {
      case 'Cliente Ativo':
        return 'bg-emerald-950/80 text-emerald-400 border-emerald-800';
      case 'Relacionamento':
        return 'bg-amber-950/80 text-amber-400 border-amber-800';
      case 'Negociação':
        return 'bg-sky-950/80 text-sky-400 border-sky-800';
      case 'Oportunidade':
        return 'bg-purple-950/80 text-purple-400 border-purple-800';
      case 'Inativo':
        return 'bg-slate-800 text-slate-400 border-slate-700';
      default:
        return 'bg-slate-800 text-slate-300 border-slate-700';
    }
  };

  const filteredClients = clients.filter(c =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.neighborhood.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.status.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6 select-none font-sans">
      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed top-16 right-6 z-50 px-4 py-2.5 bg-amber-500 text-slate-950 text-xs font-bold rounded-xl shadow-2xl flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
          <Check className="w-4 h-4 stroke-[3]" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* CARD 1: Cadastrar / Editar Cliente */}
      <div className={`p-5 sm:p-6 rounded-2xl border transition-all ${
        isDark ? 'bg-[#111827] border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900 shadow-sm'
      }`}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-amber-500" />
            <h2 className="text-base font-bold tracking-tight">
              {editingId ? 'Editar cliente' : 'Cadastrar novo cliente (CRM Maker)'}
            </h2>
          </div>
          {editingId && (
            <button
              type="button"
              onClick={handleCancelEdit}
              className="text-xs text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" /> Cancelar edição
            </button>
          )}
        </div>

        <form onSubmit={handleAddOrUpdateClient} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {/* NOME DO CLIENTE / LOJA */}
            <div>
              <label className="block text-[11px] font-bold tracking-wider uppercase text-slate-400 mb-1">
                NOME DO CLIENTE / LOJA *
              </label>
              <input
                type="text"
                required
                maxLength={80}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Padaria Central / João"
                className={`w-full px-3 py-2 text-xs rounded-xl border focus:outline-none focus:border-amber-500 transition-colors ${
                  isDark ? 'bg-[#1e293b] border-slate-700 text-white placeholder-slate-500' : 'bg-slate-50 border-slate-200 text-slate-900'
                }`}
              />
            </div>

            {/* CATEGORIA */}
            <div>
              <label className="block text-[11px] font-bold tracking-wider uppercase text-slate-400 mb-1">
                CATEGORIA / NICHO
              </label>
              <input
                type="text"
                maxLength={40}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Ex: Alimentação / Pet / Tech"
                className={`w-full px-3 py-2 text-xs rounded-xl border focus:outline-none focus:border-amber-500 transition-colors ${
                  isDark ? 'bg-[#1e293b] border-slate-700 text-white placeholder-slate-500' : 'bg-slate-50 border-slate-200 text-slate-900'
                }`}
              />
            </div>

            {/* ENDEREÇO */}
            <div>
              <label className="block text-[11px] font-bold tracking-wider uppercase text-slate-400 mb-1">
                ENDEREÇO
              </label>
              <input
                type="text"
                maxLength={120}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Ex: Rua das Flores, 142"
                className={`w-full px-3 py-2 text-xs rounded-xl border focus:outline-none focus:border-amber-500 transition-colors ${
                  isDark ? 'bg-[#1e293b] border-slate-700 text-white placeholder-slate-500' : 'bg-slate-50 border-slate-200 text-slate-900'
                }`}
              />
            </div>

            {/* BAIRRO */}
            <div>
              <label className="block text-[11px] font-bold tracking-wider uppercase text-slate-400 mb-1">
                BAIRRO / CIDADE
              </label>
              <input
                type="text"
                maxLength={60}
                value={neighborhood}
                onChange={(e) => setNeighborhood(e.target.value)}
                placeholder="Ex: Centro"
                className={`w-full px-3 py-2 text-xs rounded-xl border focus:outline-none focus:border-amber-500 transition-colors ${
                  isDark ? 'bg-[#1e293b] border-slate-700 text-white placeholder-slate-500' : 'bg-slate-50 border-slate-200 text-slate-900'
                }`}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            {/* LINK DA LOJA / INSTAGRAM / WHATSAPP */}
            <div>
              <label className="block text-[11px] font-bold tracking-wider uppercase text-slate-400 mb-1">
                LINK / INSTAGRAM / WHATSAPP
              </label>
              <input
                type="text"
                maxLength={120}
                value={storeLink}
                onChange={(e) => setStoreLink(e.target.value)}
                placeholder="https://instagram.com/perfil ou (11) 98765-4321"
                className={`w-full px-3 py-2 text-xs rounded-xl border focus:outline-none focus:border-amber-500 transition-colors ${
                  isDark ? 'bg-[#1e293b] border-slate-700 text-white placeholder-slate-500' : 'bg-slate-50 border-slate-200 text-slate-900'
                }`}
              />
            </div>

            {/* STATUS DO RELACIONAMENTO */}
            <div>
              <label className="block text-[11px] font-bold tracking-wider uppercase text-slate-400 mb-1">
                STATUS DO RELACIONAMENTO
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ClientData['status'])}
                className={`w-full px-3 py-2 text-xs rounded-xl border focus:outline-none focus:border-amber-500 transition-colors ${
                  isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                }`}
              >
                <option value="Oportunidade">Oportunidade (Primeiro Contato)</option>
                <option value="Relacionamento">Relacionamento (Proposta Enviada)</option>
                <option value="Negociação">Negociação (Ajustando Orçamento)</option>
                <option value="Cliente Ativo">Cliente Ativo (Comprando Recorrente)</option>
                <option value="Inativo">Inativo</option>
              </select>
            </div>

            {/* DATA DO ÚLTIMO CONTATO */}
            <div>
              <label className="block text-[11px] font-bold tracking-wider uppercase text-slate-400 mb-1">
                DATA DO CONTATO
              </label>
              <input
                type="date"
                value={contactDate}
                onChange={(e) => setContactDate(e.target.value)}
                className={`w-full px-3 py-2 text-xs font-mono rounded-xl border focus:outline-none focus:border-amber-500 transition-colors ${
                  isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                }`}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {/* NOTA DO CONTATO */}
            <div>
              <label className="block text-[11px] font-bold tracking-wider uppercase text-slate-400 mb-1">
                NOTA DO CONTATO ATUAL
              </label>
              <input
                type="text"
                maxLength={300}
                value={contactNote}
                onChange={(e) => setContactNote(e.target.value)}
                placeholder="Ex: Apresentei catálogo de suportes..."
                className={`w-full px-3 py-2 text-xs rounded-xl border focus:outline-none focus:border-amber-500 transition-colors ${
                  isDark ? 'bg-[#1e293b] border-slate-700 text-white placeholder-slate-500' : 'bg-slate-50 border-slate-200 text-slate-900'
                }`}
              />
            </div>

            {/* OBSERVAÇÕES GERAIS */}
            <div>
              <label className="block text-[11px] font-bold tracking-wider uppercase text-slate-400 mb-1">
                OBSERVAÇÕES GERAIS / PREFERÊNCIAS
              </label>
              <input
                type="text"
                maxLength={400}
                value={generalNotes}
                onChange={(e) => setGeneralNotes(e.target.value)}
                placeholder="Ex: Prefere pagar no Pix, só atende de manhã..."
                className={`w-full px-3 py-2 text-xs rounded-xl border focus:outline-none focus:border-amber-500 transition-colors ${
                  isDark ? 'bg-[#1e293b] border-slate-700 text-white placeholder-slate-500' : 'bg-slate-50 border-slate-200 text-slate-900'
                }`}
              />
            </div>
          </div>

          {/* Action Button */}
          <div className="pt-2 flex items-center justify-between">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md shadow-amber-950/40 transition-all cursor-pointer flex items-center gap-2"
            >
              {editingId ? (
                <>
                  <Save className="w-4 h-4" />
                  <span>Salvar alterações</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4 stroke-[3]" />
                  <span>Adicionar cliente</span>
                </>
              )}
            </button>

            {clients.length === 0 && (
              <button
                type="button"
                onClick={handleLoadDemo}
                className="text-xs text-amber-500/80 hover:text-amber-400 flex items-center gap-1.5 cursor-pointer underline underline-offset-4"
              >
                <Sparkles className="w-3.5 h-3.5" /> Carregar clientes de exemplo (Demo)
              </button>
            )}
          </div>
        </form>
      </div>

      {/* CARD 2: Lista de Clientes Registrados */}
      <div className={`p-5 sm:p-6 rounded-2xl border transition-all ${
        isDark ? 'bg-[#111827] border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900 shadow-sm'
      }`}>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-base font-bold tracking-tight">
              Clientes cadastrados
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {clients.length} {clients.length === 1 ? 'cliente no CRM' : 'clientes no CRM'}
            </p>
          </div>

          <div className="relative min-w-[220px]">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Buscar por cliente, bairro, status..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={`w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border focus:outline-none focus:border-amber-500 ${
                isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
              }`}
            />
          </div>
        </div>

        {/* Table or Empty State */}
        {filteredClients.length === 0 ? (
          <div className="py-12 px-4 text-center flex flex-col items-center justify-center">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-3 ${
              isDark ? 'bg-slate-800 text-slate-500' : 'bg-slate-100 text-slate-400'
            }`}>
              <Users className="w-7 h-7" />
            </div>
            <h3 className="text-sm font-bold text-slate-300 mb-1">
              {searchTerm ? 'Nenhum cliente encontrado na busca' : 'Nenhum cliente cadastrado'}
            </h3>
            <p className="text-xs text-slate-500 max-w-md mb-4">
              {searchTerm 
                ? 'Tente buscar com outro nome, categoria ou bairro.' 
                : 'Cadastre seus clientes, lojas parceiras e empresas no CRM para registrar contatos e fechar mais pedidos.'}
            </p>
            {clients.length === 0 && (
              <button
                type="button"
                onClick={handleLoadDemo}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-400 text-xs font-semibold flex items-center gap-2 cursor-pointer transition-colors border border-slate-700"
              >
                <Sparkles className="w-3.5 h-3.5" /> Carregar clientes de exemplo
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className={`border-b ${isDark ? 'border-slate-800 text-slate-400 font-bold' : 'border-slate-200 text-slate-600 font-bold'}`}>
                <tr>
                  <th className="py-3 px-3">CLIENTE / LOJA</th>
                  <th className="py-3 px-3">CATEGORIA</th>
                  <th className="py-3 px-3">LOCALIZAÇÃO</th>
                  <th className="py-3 px-3">STATUS</th>
                  <th className="py-3 px-3 text-center">ÚLTIMO CONTATO</th>
                  <th className="py-3 px-3">HISTÓRICO / NOTA</th>
                  <th className="py-3 px-3 text-center">AÇÕES</th>
                </tr>
              </thead>
              <tbody className={`divide-y ${isDark ? 'divide-slate-800/60' : 'divide-slate-200'}`}>
                {filteredClients.map((c) => (
                  <tr 
                    key={c.id} 
                    className={`transition-colors ${
                      isDark ? 'hover:bg-[#1e293b]/60' : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="py-3 px-3 font-semibold text-slate-200">
                      <div className="flex items-center gap-1.5">
                        <span>{c.name}</span>
                        {c.storeLink && (
                          <a
                            href={c.storeLink.startsWith('http') ? c.storeLink : `https://${c.storeLink}`}
                            target="_blank"
                            rel="noreferrer"
                            className="text-slate-400 hover:text-amber-400"
                            title="Abrir link / rede social"
                          >
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-3 text-slate-400">
                      {c.category}
                    </td>
                    <td className="py-3 px-3 text-slate-300">
                      {c.neighborhood || c.address || '—'}
                    </td>
                    <td className="py-3 px-3">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadgeClass(c.status)}`}>
                        {c.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-center font-mono text-slate-300">
                      {c.lastContactDate || '—'}
                    </td>
                    <td className="py-3 px-3 text-slate-400 max-w-xs truncate">
                      {c.contactHistory.length > 0 ? (
                        <span title={c.contactHistory[0].note}>{c.contactHistory[0].note}</span>
                      ) : (
                        <span className="text-slate-600 italic">Sem notas</span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedClientForContact(c);
                            setQuickContactDate(todayStr);
                            setQuickContactNote('');
                          }}
                          className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[11px] transition-colors cursor-pointer"
                          title="Registrar novo contato com cliente"
                        >
                          + contato
                        </button>

                        <button
                          type="button"
                          onClick={() => handleStartEdit(c)}
                          className="p-1.5 rounded-lg bg-sky-950 hover:bg-sky-900 text-sky-400 border border-sky-800/80 transition-colors cursor-pointer"
                          title="Editar cliente"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(c.id, c.name)}
                          className="p-1.5 rounded-lg bg-rose-950 hover:bg-rose-900 text-rose-400 border border-rose-800/80 transition-colors cursor-pointer"
                          title="Excluir cliente"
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

      {/* Modal: + Contato Rápido */}
      {selectedClientForContact && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-[#111827] border border-slate-700 rounded-2xl max-w-md w-full p-5 text-white shadow-2xl relative">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-amber-400" />
                <h3 className="text-sm font-bold">
                  Registrar Contato com {selectedClientForContact.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedClientForContact(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddQuickContact} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Data do Contato
                </label>
                <input
                  type="date"
                  required
                  value={quickContactDate}
                  onChange={(e) => setQuickContactDate(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono rounded-xl bg-[#1e293b] border border-slate-700 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Nota / Assunto do Contato
                </label>
                <textarea
                  rows={3}
                  required
                  value={quickContactNote}
                  onChange={(e) => setQuickContactNote(e.target.value)}
                  placeholder="Ex: Liguei para confirmar se recebeu as fotos dos chaveiros..."
                  className="w-full px-3 py-2 text-xs rounded-xl bg-[#1e293b] border border-slate-700 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              {selectedClientForContact.contactHistory.length > 0 && (
                <div>
                  <h4 className="text-[11px] font-bold uppercase text-slate-400 mb-1.5">
                    Histórico Anterior:
                  </h4>
                  <div className="space-y-1.5 max-h-32 overflow-y-auto">
                    {selectedClientForContact.contactHistory.map((item, idx) => (
                      <div key={idx} className="p-2 rounded-lg bg-slate-900 text-xs border border-slate-800">
                        <span className="font-mono text-[10px] text-amber-400 font-bold block">{item.date}</span>
                        <p className="text-slate-300 text-[11px]">{item.note}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-3 border-t border-slate-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedClientForContact(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold shadow-md shadow-amber-950/40 flex items-center gap-1.5 cursor-pointer"
                >
                  <Check className="w-4 h-4 stroke-[3]" /> Salvar Contato
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <DemoUpgradeModal
        isOpen={isUpgradeModalOpen}
        onClose={() => setIsUpgradeModalOpen(false)}
        title="Limite do CRM de Clientes no Modo Demonstração"
        reason="No modo de demonstração, você pode cadastrar até 2 clientes. Desbloqueie a versão PRO para ter CRM e histórico ilimitado."
      />
    </div>
  );
};
