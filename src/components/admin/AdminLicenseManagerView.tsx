import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Key, 
  Plus, 
  Copy, 
  Check, 
  Users, 
  DollarSign, 
  Clock, 
  Crown, 
  Search, 
  Trash2, 
  Calendar, 
  Store, 
  Mail, 
  Sparkles,
  AlertCircle,
  RefreshCw,
  Power
} from 'lucide-react';
import { LicenseRecord } from '../../types';
import { StorageService } from '../../services/storageService';

interface AdminLicenseManagerViewProps {
  isDark?: boolean;
}

export const AdminLicenseManagerView: React.FC<AdminLicenseManagerViewProps> = ({ isDark = true }) => {
  const [licenses, setLicenses] = useState<LicenseRecord[]>(() => StorageService.getLicenses());
  const [searchTerm, setSearchTerm] = useState('');
  const [filterPlan, setFilterPlan] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  // Generator form
  const [newClientName, setNewClientName] = useState('');
  const [newClientEmail, setNewClientEmail] = useState('');
  const [newStoreName, setNewStoreName] = useState('');
  const [newPlanType, setNewPlanType] = useState<LicenseRecord['planType']>('Vitalícia Pro');
  const [newPricePaid, setNewPricePaid] = useState<number>(497);
  const [newNotes, setNewNotes] = useState('');
  const [generatedKeyResult, setGeneratedKeyResult] = useState<string | null>(null);

  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    StorageService.saveLicenses(licenses);
  }, [licenses]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleCopyKey = (key: string) => {
    navigator.clipboard.writeText(key);
    setCopiedKey(key);
    showToast(`Chave ${key} copiada!`);
    setTimeout(() => setCopiedKey(null), 2500);
  };

  const handleGenerateLicense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClientName.trim() || !newStoreName.trim()) {
      showToast('Preencha o nome do cliente e da loja.');
      return;
    }

    const key = StorageService.generateLicenseKey(newPlanType as any);
    const expiresAt = 
      newPlanType === 'Vitalícia Pro' 
        ? 'Ilimitado (Vitalício)' 
        : newPlanType === 'Anual Pro' 
        ? new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toLocaleDateString('pt-BR')
        : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString('pt-BR');

    const newRecord: LicenseRecord = {
      id: `lic-${Date.now()}`,
      key,
      clientName: newClientName.trim(),
      clientEmail: newClientEmail.trim() || 'cliente@controller3d.com',
      storeName: newStoreName.trim(),
      planType: newPlanType,
      status: 'Ativa',
      createdAt: new Date().toLocaleDateString('pt-BR'),
      expiresAt,
      pricePaid: Number(newPricePaid) || 0,
      notes: newNotes.trim(),
    };

    setLicenses(prev => [newRecord, ...prev]);
    setGeneratedKeyResult(key);
    showToast(`Chave de licença ${key} gerada com sucesso!`);

    // Reset form
    setNewClientName('');
    setNewClientEmail('');
    setNewStoreName('');
    setNewNotes('');
  };

  const handleToggleStatus = (id: string) => {
    setLicenses(prev => prev.map(l => {
      if (l.id === id) {
        const nextStatus = l.status === 'Ativa' ? 'Suspensa' : 'Ativa';
        showToast(`Status da licença alterado para ${nextStatus}`);
        return { ...l, status: nextStatus };
      }
      return l;
    }));
  };

  const handleExtend30Days = (id: string) => {
    setLicenses(prev => prev.map(l => {
      if (l.id === id) {
        const newExpiry = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString('pt-BR');
        showToast(`Licença estendida por +30 dias!`);
        return { ...l, expiresAt: newExpiry, status: 'Ativa' };
      }
      return l;
    }));
  };

  const handleMakeLifetime = (id: string) => {
    setLicenses(prev => prev.map(l => {
      if (l.id === id) {
        showToast(`Licença convertida para Vitalícia Pro!`);
        return { ...l, planType: 'Vitalícia Pro', expiresAt: 'Ilimitado (Vitalício)', status: 'Ativa' };
      }
      return l;
    }));
  };

  const handleDeleteLicense = (id: string) => {
    if (confirm('Tem certeza que deseja remover esta licença?')) {
      setLicenses(prev => prev.filter(l => l.id !== id));
      showToast('Licença removida.');
    }
  };

  // Metrics Calculation
  const totalUsers = licenses.length;
  const activeLicenses = licenses.filter(l => l.status === 'Ativa').length;
  const demoUsers = licenses.filter(l => l.planType === 'Demonstração').length;
  const totalRevenue = licenses.reduce((sum, l) => sum + (l.pricePaid || 0), 0);

  // Filtered List
  const filteredLicenses = licenses.filter(l => {
    const matchesSearch = 
      l.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.storeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.clientEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.key.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesPlan = filterPlan === 'all' || l.planType === filterPlan;
    const matchesStatus = filterStatus === 'all' || l.status === filterStatus;

    return matchesSearch && matchesPlan && matchesStatus;
  });

  return (
    <div className={`p-4 sm:p-6 space-y-6 max-w-7xl mx-auto font-sans ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>
      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed top-6 right-6 z-50 px-4 py-2.5 bg-amber-500 text-slate-950 text-xs font-bold rounded-xl shadow-2xl flex items-center gap-2 animate-in fade-in">
          <Check className="w-4 h-4 stroke-[3]" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className={`p-6 rounded-3xl border flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl ${
        isDark ? 'bg-gradient-to-r from-[#111827] via-[#1e293b] to-[#0f172a] border-slate-800' : 'bg-white border-slate-200'
      }`}>
        <div className="flex items-center gap-3.5">
          <div className="p-3.5 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
            <Crown className="w-8 h-8 stroke-[2.5]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-black tracking-tight">
                Painel Master do Criador
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-500 text-slate-950">
                ADMIN MASTER
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Gerencie licenças de clientes, gere chaves de ativação e controle o acesso ao Controller 3D.
            </p>
          </div>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className={`p-4 sm:p-5 rounded-2xl border ${isDark ? 'bg-[#111827] border-slate-800' : 'bg-white border-slate-200'}`}>
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Total de Lojas</span>
            <Users className="w-4 h-4 text-sky-400" />
          </div>
          <p className="text-2xl font-black">{totalUsers}</p>
          <span className="text-[11px] text-slate-400 mt-1 block">Lojas cadastradas</span>
        </div>

        <div className={`p-4 sm:p-5 rounded-2xl border ${isDark ? 'bg-[#111827] border-slate-800' : 'bg-white border-slate-200'}`}>
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Licenças Ativas</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-2xl font-black text-emerald-400">{activeLicenses}</p>
          <span className="text-[11px] text-emerald-500/80 mt-1 block">Clientes pagantes ativos</span>
        </div>

        <div className={`p-4 sm:p-5 rounded-2xl border ${isDark ? 'bg-[#111827] border-slate-800' : 'bg-white border-slate-200'}`}>
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Em Demonstração</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-2xl font-black text-amber-400">{demoUsers}</p>
          <span className="text-[11px] text-amber-400/80 mt-1 block">Testes com travas ativas</span>
        </div>

        <div className={`p-4 sm:p-5 rounded-2xl border ${isDark ? 'bg-[#111827] border-slate-800' : 'bg-white border-slate-200'}`}>
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Receita Gerada</span>
            <DollarSign className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-2xl font-black text-emerald-400">
            R$ {totalRevenue.toFixed(2).replace('.', ',')}
          </p>
          <span className="text-[11px] text-slate-400 mt-1 block">Acumulado em licenças</span>
        </div>
      </div>

      {/* Main Content Layout: Generator Form + Table */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Generate License Form */}
        <div className={`lg:col-span-1 p-5 rounded-3xl border space-y-4 shadow-lg ${
          isDark ? 'bg-[#111827] border-slate-800' : 'bg-white border-slate-200'
        }`}>
          <div className="flex items-center gap-2">
            <Key className="w-5 h-5 text-amber-400" />
            <h2 className="text-base font-bold">Gerar Nova Licença PRO</h2>
          </div>

          <form onSubmit={handleGenerateLicense} className="space-y-3 text-xs">
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Nome do Cliente / Operador *</label>
              <input
                type="text"
                required
                value={newClientName}
                onChange={(e) => setNewClientName(e.target.value)}
                placeholder="Ex: Carlos Eduardo"
                className={`w-full px-3 py-2 rounded-xl border text-xs ${
                  isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-300'
                }`}
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Nome da Loja 3D *</label>
              <input
                type="text"
                required
                value={newStoreName}
                onChange={(e) => setNewStoreName(e.target.value)}
                placeholder="Ex: NeoMaker Impressões"
                className={`w-full px-3 py-2 rounded-xl border text-xs ${
                  isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-300'
                }`}
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">E-mail do Cliente</label>
              <input
                type="email"
                value={newClientEmail}
                onChange={(e) => setNewClientEmail(e.target.value)}
                placeholder="cliente@email.com"
                className={`w-full px-3 py-2 rounded-xl border text-xs ${
                  isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-300'
                }`}
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Plano</label>
                <select
                  value={newPlanType}
                  onChange={(e) => {
                    const val = e.target.value as LicenseRecord['planType'];
                    setNewPlanType(val);
                    if (val === 'Vitalícia Pro') setNewPricePaid(790);
                    else if (val === 'Anual Pro') setNewPricePaid(497);
                    else if (val === 'Mensal Pro') setNewPricePaid(49.90);
                  }}
                  className={`w-full px-3 py-2 rounded-xl border text-xs ${
                    isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-300'
                  }`}
                >
                  <option value="Vitalícia Pro">Vitalícia Pro</option>
                  <option value="Anual Pro">Anual Pro (365d)</option>
                  <option value="Mensal Pro">Mensal Pro (30d)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Valor Cobrado (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  value={newPricePaid}
                  onChange={(e) => setNewPricePaid(Number(e.target.value))}
                  className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${
                    isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-300'
                  }`}
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Observações Internas</label>
              <input
                type="text"
                value={newNotes}
                onChange={(e) => setNewNotes(e.target.value)}
                placeholder="Ex: Pago via Pix com 10% desconto"
                className={`w-full px-3 py-2 rounded-xl border text-xs ${
                  isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-300'
                }`}
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md transition-all cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Sparkles className="w-4 h-4" />
              <span>Gerar e Ativar Chave</span>
            </button>
          </form>

          {/* Result card if newly generated */}
          {generatedKeyResult && (
            <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-amber-300">Chave Pronta para Enviar:</span>
                <button
                  onClick={() => handleCopyKey(generatedKeyResult)}
                  className="px-2.5 py-1 rounded-lg bg-amber-500 text-slate-950 font-bold text-[10px] flex items-center gap-1 cursor-pointer"
                >
                  {copiedKey === generatedKeyResult ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedKey === generatedKeyResult ? 'Copiado!' : 'Copiar'}</span>
                </button>
              </div>
              <p className="font-mono text-xs font-bold text-amber-400 break-all select-all">
                {generatedKeyResult}
              </p>
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    const text = encodeURIComponent(`🚀 Olá! Aqui está a sua chave de ativação do Controller 3D PRO:\n\n🔑 *${generatedKeyResult}*\n\nPara ativar, basta acessar o sistema e colar a chave na tela de Perfil / Configurações.`);
                    window.open(`https://wa.me/?text=${text}`, '_blank');
                  }}
                  className="flex-1 py-1.5 px-3 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-[11px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span>Enviar para Cliente no WhatsApp</span>
                </button>
              </div>
              <p className="text-[10px] text-amber-200/70">
                Envie este código para o cliente inserir no campo de ativação.
              </p>
            </div>
          )}
        </div>

        {/* Right Column: Licenses Table */}
        <div className={`lg:col-span-2 p-5 rounded-3xl border space-y-4 shadow-lg ${
          isDark ? 'bg-[#111827] border-slate-800' : 'bg-white border-slate-200'
        }`}>
          {/* Table Header & Filters */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <h2 className="text-base font-bold flex items-center gap-2">
              <Users className="w-5 h-5 text-sky-400" />
              <span>Lojas & Licenças Cadastradas ({filteredLicenses.length})</span>
            </h2>

            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-48">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Buscar loja, email, chave..."
                  className={`w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border ${
                    isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-300'
                  }`}
                />
              </div>

              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className={`px-2.5 py-1.5 text-xs rounded-xl border ${
                  isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-300'
                }`}
              >
                <option value="all">Todos os Status</option>
                <option value="Ativa">Ativas</option>
                <option value="Pendente">Pendentes</option>
                <option value="Suspensa">Suspensas</option>
              </select>
            </div>
          </div>

          {/* Licenses List */}
          <div className="space-y-2.5 max-h-[600px] overflow-y-auto pr-1">
            {filteredLicenses.length === 0 ? (
              <div className="text-center py-12 text-slate-400 text-xs">
                Nenhuma licença encontrada com os filtros selecionados.
              </div>
            ) : (
              filteredLicenses.map((lic) => (
                <div
                  key={lic.id}
                  className={`p-4 rounded-2xl border transition-all ${
                    lic.status === 'Suspensa'
                      ? 'border-rose-900/50 bg-rose-950/10 opacity-75'
                      : isDark
                      ? 'bg-[#1e293b]/70 border-slate-800 hover:border-slate-700'
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
                    {/* Store Info */}
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-sm text-white">{lic.storeName}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          lic.planType === 'Vitalícia Pro'
                            ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                            : lic.planType === 'Anual Pro'
                            ? 'bg-sky-500/20 text-sky-400 border border-sky-500/30'
                            : lic.planType === 'Mensal Pro'
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : 'bg-slate-700 text-slate-300'
                        }`}>
                          {lic.planType}
                        </span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          lic.status === 'Ativa'
                            ? 'bg-emerald-950 border border-emerald-800 text-emerald-400'
                            : lic.status === 'Suspensa'
                            ? 'bg-rose-950 border border-rose-800 text-rose-400'
                            : 'bg-amber-950 border border-amber-800 text-amber-400'
                        }`}>
                          {lic.status}
                        </span>
                      </div>

                      <div className="flex items-center gap-3 text-[11px] text-slate-400">
                        <span>👤 {lic.clientName}</span>
                        <span>✉️ {lic.clientEmail}</span>
                        <span>📅 Vence: {lic.expiresAt}</span>
                      </div>

                      <div className="flex items-center gap-2 pt-1">
                        <span className="text-[11px] font-mono text-amber-400 bg-slate-900/80 px-2 py-0.5 rounded-lg border border-slate-800">
                          {lic.key}
                        </span>
                        <button
                          onClick={() => handleCopyKey(lic.key)}
                          className="p-1 text-slate-400 hover:text-white transition-colors cursor-pointer"
                          title="Copiar Chave"
                        >
                          {copiedKey === lic.key ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                        {lic.notes && (
                          <span className="text-[10px] text-slate-400 italic">
                            • {lic.notes}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => handleExtend30Days(lic.id)}
                        className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-semibold transition-colors cursor-pointer"
                        title="Adicionar 30 dias de acesso"
                      >
                        +30 Dias
                      </button>

                      {lic.planType !== 'Vitalícia Pro' && (
                        <button
                          onClick={() => handleMakeLifetime(lic.id)}
                          className="px-2.5 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 text-[11px] font-semibold transition-colors cursor-pointer"
                          title="Tornar Vitalício"
                        >
                          🌟 Vitalício
                        </button>
                      )}

                      <button
                        onClick={() => handleToggleStatus(lic.id)}
                        className={`p-1.5 rounded-xl border text-xs cursor-pointer transition-colors ${
                          lic.status === 'Ativa'
                            ? 'bg-rose-500/10 border-rose-500/30 text-rose-400 hover:bg-rose-500/20'
                            : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20'
                        }`}
                        title={lic.status === 'Ativa' ? 'Suspender Acesso' : 'Reativar Acesso'}
                      >
                        <Power className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => handleDeleteLicense(lic.id)}
                        className="p-1.5 rounded-xl bg-slate-800 hover:bg-rose-900/40 text-slate-400 hover:text-rose-400 transition-colors cursor-pointer"
                        title="Excluir Licença"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
