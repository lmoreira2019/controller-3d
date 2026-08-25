import React, { useState, useRef } from 'react';
import { 
  User, 
  Building2, 
  Save, 
  Check, 
  Camera, 
  Phone, 
  Mail, 
  MapPin, 
  DollarSign, 
  ShieldCheck, 
  Clock, 
  Sparkles, 
  QrCode, 
  Lock, 
  Layers,
  FileText,
  Key,
  Download,
  Upload,
  LogOut,
  RotateCcw,
  AlertTriangle,
  Database,
  Cloud,
  CheckCircle2,
  Crown
} from 'lucide-react';
import { UserProfile, AppDashboardData } from '../../types';
import { StorageService } from '../../services/storageService';
import { DbService } from '../../services/dbService';
import { getSupabaseConfigStatus } from '../../lib/supabase';
import { DemoUpgradeModal } from '../common/DemoUpgradeModal';
import { maskPhone, maskDocument } from '../../utils/formatters';

interface ProfileSettingsViewProps {
  user: UserProfile;
  fullData: AppDashboardData;
  onUpdateProfile: (updated: UserProfile) => void;
  onRestoreBackup: (restoredData: AppDashboardData) => void;
  onLogout: () => void;
  isDark: boolean;
  onNavigateToQuotes?: () => void;
}

export const ProfileSettingsView: React.FC<ProfileSettingsViewProps> = ({
  user,
  fullData,
  onUpdateProfile,
  onRestoreBackup,
  onLogout,
  isDark,
  onNavigateToQuotes,
}) => {
  const isDemo = StorageService.isDemoMode();
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);
  const [licenseKeyInput, setLicenseKeyInput] = useState('');
  const [licenseMsg, setLicenseMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const supabaseStatus = getSupabaseConfigStatus();

  // Store Data State
  const [storeName, setStoreName] = useState(user.storeName || 'Minha Loja 3D');
  const [storeSlogan, setStoreSlogan] = useState(user.storeSlogan || 'Impressão 3D, Decoração & Prototipagem Maker Ágil');
  const [storePhone, setStorePhone] = useState(user.storePhone || '');
  const [storeEmail, setStoreEmail] = useState(user.storeEmail || '');
  const [storeDocument, setStoreDocument] = useState(user.storeDocument || '');
  const [storeCity, setStoreCity] = useState(user.storeCity || '');
  const [storeAddress, setStoreAddress] = useState(user.storeAddress || '');
  const [defaultPixKey, setDefaultPixKey] = useState(user.defaultPixKey || '');
  const [defaultDeliveryDays, setDefaultDeliveryDays] = useState(user.defaultDeliveryDays || 5);
  const [defaultWarrantyTerms, setDefaultWarrantyTerms] = useState(
    user.defaultWarrantyTerms || 'Garantia de 30 dias contra delaminação de camadas ou defeitos de fabricação na extrusão.'
  );
  const [defaultCareInstructions, setDefaultCareInstructions] = useState(
    user.defaultCareInstructions || 'Peças em PLA não devem ser expostas a temperaturas superiores a 60°C ou luz solar direta contínua no interior de veículos.'
  );

  // User Profile State
  const [userName, setUserName] = useState(user.name || 'Operador Maker');
  const [userEmail, setUserEmail] = useState(user.email || '');
  const [avatarInitial, setAvatarInitial] = useState(user.avatarInitial || 'M');
  const [avatarColor, setAvatarColor] = useState(user.avatarColor || '#F59E0B');

  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleSaveAll = (e: React.FormEvent) => {
    e.preventDefault();

    const updatedUser: UserProfile = {
      ...user,
      name: userName,
      email: userEmail,
      avatarInitial: avatarInitial.toUpperCase() || userName.charAt(0).toUpperCase() || 'M',
      avatarColor,
      storeName,
      storeSlogan,
      storePhone,
      storeEmail,
      storeDocument,
      storeCity,
      storeAddress,
      defaultPixKey,
      defaultDeliveryDays,
      defaultWarrantyTerms,
      defaultCareInstructions,
    };

    onUpdateProfile(updatedUser);
    showToast('Dados salvos com sucesso!');
  };

  const handleExportBackup = () => {
    if (isDemo) {
      setIsUpgradeModalOpen(true);
      return;
    }
    StorageService.exportBackupFile(fullData);
    showToast('Backup exportado com sucesso!');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isDemo) {
      setIsUpgradeModalOpen(true);
      return;
    }
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        const restored = StorageService.importBackupData(content);
        if (restored) {
          onRestoreBackup(restored);
          showToast('Backup restaurado com sucesso!');
        } else {
          showToast('Arquivo de backup inválido.');
        }
      } catch (err) {
        showToast('Erro ao ler arquivo de backup.');
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleActivateLicense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!licenseKeyInput.trim()) {
      setLicenseMsg({ type: 'error', text: 'Digite uma chave de licença válida.' });
      return;
    }

    const result = StorageService.activateLicenseKey(licenseKeyInput);
    if (result.success) {
      setLicenseMsg({ type: 'success', text: result.message });
      const session = StorageService.getAuthSession();
      if (session) {
        session.isDemo = false;
        session.licenseType = result.record?.planType || 'Vitalícia Pro';
        session.licenseKey = licenseKeyInput.trim().toUpperCase();
        StorageService.saveAuthSession(session);
      }
      showToast('Licença ativada! Atualizando sistema...');
      setTimeout(() => window.location.reload(), 1200);
    } else {
      setLicenseMsg({ type: 'error', text: result.message });
    }
  };

  const handleResetSystem = async () => {
    if (window.confirm('Tem certeza que deseja apagar todos os dados locais e resetar o sistema?')) {
      await DbService.clearAllData();
      StorageService.resetAllData();
      window.location.reload();
    }
  };

  const handleLoadDemoData = async () => {
    await DbService.loadDemoData();
    showToast('Dados de demonstração carregados!');
    setTimeout(() => window.location.reload(), 1000);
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

      {/* Hidden File Input for Backup Restore */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept=".json,application/json"
        className="hidden"
      />

      {/* Top Header Card */}
      <div className={`p-5 rounded-2xl border flex flex-wrap items-center justify-between gap-4 ${
        isDark ? 'bg-[#111827] border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900 shadow-sm'
      }`}>
        <div className="flex items-center gap-3">
          <div 
            className="w-12 h-12 rounded-2xl flex items-center justify-center font-extrabold text-lg text-slate-950 shadow-md"
            style={{ backgroundColor: avatarColor }}
          >
            {avatarInitial}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg sm:text-xl font-bold tracking-tight">
                {storeName}
              </h1>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-mono font-bold">
                PRO MAKER
              </span>
            </div>
            <p className={`text-xs mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Configurações da loja, cabeçalho de orçamentos, nuvem Supabase e backup de dados
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportBackup}
            className={`px-3.5 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              isDark ? 'bg-[#1e293b] hover:bg-slate-700 text-slate-200 border-slate-700' : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
            }`}
            title="Baixar cópia de segurança em formato JSON"
          >
            <Download className="w-3.5 h-3.5 text-amber-400" />
            <span>Exportar Backup</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className={`px-3.5 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              isDark ? 'bg-[#1e293b] hover:bg-slate-700 text-slate-200 border-slate-700' : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
            }`}
            title="Importar dados de arquivo JSON"
          >
            <Upload className="w-3.5 h-3.5 text-cyan-400" />
            <span>Restaurar Backup</span>
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="px-3.5 py-2 rounded-xl bg-rose-950/60 hover:bg-rose-900/80 text-rose-300 border border-rose-800/80 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
            title="Sair da sessão atual"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sair / Logout</span>
          </button>
        </div>
      </div>

      {/* License & Activation Card */}
      <div className={`p-5 rounded-2xl border space-y-4 ${
        isDark ? 'bg-[#111827] border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900 shadow-sm'
      }`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Key className="w-4 h-4 text-amber-500" />
            <h2 className="text-sm font-bold">Licença & Acesso ao Sistema</h2>
          </div>
          <div className="flex items-center gap-2">
            <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold font-mono ${
              isDemo 
                ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' 
                : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
            }`}>
              {isDemo ? 'MODO DEMONSTRAÇÃO (LIMITADO)' : (user.licenseType || 'PLANO PRO ATIVO')}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="space-y-1.5 p-3.5 rounded-xl bg-slate-900/60 border border-slate-800">
            <span className="font-bold text-slate-400 block uppercase text-[10px] tracking-wider">Status da Assinatura</span>
            <p className="text-slate-200">
              {isDemo 
                ? 'Você está no modo de testes com limites de 3 produtos, 2 clientes e marca d’água.' 
                : `Licença Pro Ativada (${user.licenseKey || 'CTR-3D-PRO-ATIVADA'}) com acesso a todos os recursos.`
              }
            </p>
            {isDemo && (
              <button
                type="button"
                onClick={() => setIsUpgradeModalOpen(true)}
                className="mt-2 text-amber-400 hover:text-amber-300 font-bold flex items-center gap-1 cursor-pointer text-xs"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Ver planos disponíveis e fazer upgrade</span>
              </button>
            )}
          </div>

          <form onSubmit={handleActivateLicense} className="space-y-2 p-3.5 rounded-xl bg-slate-900/60 border border-slate-800">
            <span className="font-bold text-slate-400 block uppercase text-[10px] tracking-wider">Ativar Nova Chave de Licença</span>
            <div className="flex gap-2">
              <input
                type="text"
                value={licenseKeyInput}
                onChange={(e) => setLicenseKeyInput(e.target.value.toUpperCase())}
                placeholder="CTR-3D-2026-PRO-XXXX"
                className="flex-1 px-3 py-1.5 text-xs font-mono font-bold uppercase rounded-lg bg-slate-800 border border-slate-700 text-amber-400 focus:outline-none focus:border-amber-500"
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow transition-colors cursor-pointer"
              >
                Ativar
              </button>
            </div>
            {licenseMsg && (
              <p className={`text-[11px] font-medium ${licenseMsg.type === 'success' ? 'text-emerald-400' : 'text-rose-400'}`}>
                {licenseMsg.text}
              </p>
            )}
          </form>
        </div>
      </div>

      <form onSubmit={handleSaveAll} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left Column: Dados Comerciais da Loja (8 Cols) */}
          <div className={`lg:col-span-8 p-5 sm:p-6 rounded-2xl border space-y-4 ${
            isDark ? 'bg-[#111827] border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900 shadow-sm'
          }`}>
            <div className="border-b border-slate-800 pb-3 flex items-center justify-between">
              <h2 className="text-sm font-bold flex items-center gap-2 text-amber-500">
                <Building2 className="w-4 h-4" />
                <span>1. Dados da Sua Loja / Emissor de Orçamentos</span>
              </h2>
              <span className="text-[10px] text-slate-400 font-mono">Persistido e Sincronizado</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-bold text-slate-400 mb-1">Nome Comercial da Loja / Marca 3D *</label>
                <input
                  type="text"
                  required
                  maxLength={80}
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  placeholder="Ex: Minha Loja 3D"
                  className={`w-full px-3 py-2 rounded-xl border ${isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] font-bold text-slate-400 mb-1">Slogan / Especialidade</label>
                <input
                  type="text"
                  maxLength={120}
                  value={storeSlogan}
                  onChange={(e) => setStoreSlogan(e.target.value)}
                  placeholder="Ex: Peças Técnicas, Decoração & Prototipagem Maker Ágil"
                  className={`w-full px-3 py-2 rounded-xl border ${isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1">CNPJ / CPF do Emissor</label>
                <input
                  type="text"
                  maxLength={18}
                  value={storeDocument}
                  onChange={(e) => setStoreDocument(maskDocument(e.target.value))}
                  placeholder="Ex: 00.000.000/0001-00"
                  className={`w-full px-3 py-2 rounded-xl border ${isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1">WhatsApp Comercial</label>
                <input
                  type="text"
                  maxLength={15}
                  value={storePhone}
                  onChange={(e) => setStorePhone(maskPhone(e.target.value))}
                  placeholder="Ex: (11) 98765-4321"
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
                  placeholder="Ex: comercial@minhaloja.com.br"
                  className={`w-full px-3 py-2 rounded-xl border ${isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1">Cidade / UF</label>
                <input
                  type="text"
                  maxLength={60}
                  value={storeCity}
                  onChange={(e) => setStoreCity(e.target.value)}
                  placeholder="Ex: São Paulo - SP"
                  className={`w-full px-3 py-2 rounded-xl border ${isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] font-bold text-slate-400 mb-1">Endereço de Retirada / Envio</label>
                <input
                  type="text"
                  maxLength={120}
                  value={storeAddress}
                  onChange={(e) => setStoreAddress(e.target.value)}
                  placeholder="Ex: Rua das Flores, 100"
                  className={`w-full px-3 py-2 rounded-xl border ${isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
                />
              </div>
            </div>

            {/* Chave Pix & Regras Financeiras */}
            <div className="pt-3 border-t border-slate-800 space-y-3 text-xs">
              <h3 className="font-bold text-slate-300 flex items-center gap-1.5">
                <DollarSign className="w-4 h-4 text-emerald-400" />
                <span>Dados de Cobrança & Prazos Padrão</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold text-slate-400 mb-1">Chave Pix Padrão (para 50% de entrada)</label>
                  <input
                    type="text"
                    value={defaultPixKey}
                    onChange={(e) => setDefaultPixKey(e.target.value)}
                    placeholder="Ex: pix@minhaloja.com.br ou CNPJ"
                    className={`w-full px-3 py-2 rounded-xl font-mono border ${isDark ? 'bg-[#1e293b] border-slate-700 text-emerald-400' : 'bg-slate-50 border-slate-200'}`}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-400 mb-1">Prazo Padrão (Dias Úteis)</label>
                  <input
                    type="number"
                    min="1"
                    value={defaultDeliveryDays}
                    onChange={(e) => setDefaultDeliveryDays(parseInt(e.target.value) || 5)}
                    className={`w-full px-3 py-2 rounded-xl font-mono text-center border ${isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1">Termos de Garantia Padrão</label>
                <textarea
                  rows={2}
                  value={defaultWarrantyTerms}
                  onChange={(e) => setDefaultWarrantyTerms(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl border ${isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1">Cuidados com Peças 3D (PLA / PETG)</label>
                <textarea
                  rows={2}
                  value={defaultCareInstructions}
                  onChange={(e) => setDefaultCareInstructions(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl border ${isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
                />
              </div>
            </div>
          </div>

          {/* Right Column: Supabase Status & Conta (4 Cols) */}
          <div className="lg:col-span-4 space-y-5">
            {/* Supabase Connection Status Card */}
            <div className={`p-5 rounded-2xl border space-y-3 ${
              isDark ? 'bg-[#111827] border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900 shadow-sm'
            }`}>
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-500 flex items-center gap-1.5">
                  <Database className="w-4 h-4" /> Banco Supabase
                </span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                  supabaseStatus.isConfigured
                    ? 'bg-emerald-500/20 text-emerald-400'
                    : 'bg-amber-500/20 text-amber-400'
                }`}>
                  {supabaseStatus.isConfigured ? '🟢 NUVEM CONECTADA' : '🟡 MODO LOCAL / OFFLINE'}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-[#1e293b] border border-slate-700 font-mono text-xs space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 font-bold">STATUS DO PROJETO:</span>
                  <span className={`text-[10px] font-bold ${supabaseStatus.isConfigured ? 'text-emerald-400' : 'text-amber-400'}`}>
                    {supabaseStatus.isConfigured ? 'Sincronização Ativa' : 'LocalStorage Offline'}
                  </span>
                </div>
                {supabaseStatus.url && (
                  <div>
                    <span className="text-[10px] text-slate-500 block">URL SUPABASE:</span>
                    <span className="text-[11px] text-slate-300 truncate block">{supabaseStatus.url}</span>
                  </div>
                )}
              </div>

              <p className="text-[11px] text-slate-400">
                {supabaseStatus.isConfigured 
                  ? 'Todos os produtos, clientes, orçamentos e insumos são sincronizados na nuvem PostgreSQL.'
                  : 'Para ativar o banco na nuvem e deploy no Vercel, defina VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY no arquivo .env.'}
              </p>
            </div>

            {/* User Account Details */}
            <div className={`p-5 rounded-2xl border space-y-4 ${
              isDark ? 'bg-[#111827] border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900 shadow-sm'
            }`}>
              <h2 className="text-sm font-bold flex items-center gap-2 text-amber-500 border-b border-slate-800 pb-3">
                <User className="w-4 h-4" />
                <span>2. Operador & Acesso</span>
              </h2>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 mb-1">Seu Nome / Operador</label>
                  <input
                    type="text"
                    required
                    value={userName}
                    onChange={(e) => {
                      setUserName(e.target.value);
                      if (e.target.value) setAvatarInitial(e.target.value.charAt(0).toUpperCase());
                    }}
                    placeholder="Ex: Lucas Gabriel"
                    className={`w-full px-3 py-2 rounded-xl border ${isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-400 mb-1">E-mail</label>
                  <input
                    type="email"
                    value={userEmail}
                    onChange={(e) => setUserEmail(e.target.value)}
                    placeholder="Ex: seu-email@exemplo.com"
                    className={`w-full px-3 py-2 rounded-xl border ${isDark ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}
                  />
                </div>
              </div>
            </div>

            {/* Save All Button & Factory Reset */}
            <div className={`p-5 rounded-2xl border space-y-3 ${
              isDark ? 'bg-[#111827] border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900 shadow-sm'
            }`}>
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md shadow-amber-950/40 transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <Save className="w-4 h-4 stroke-[2.5]" />
                <span>Salvar Todas as Configurações</span>
              </button>

              <button
                type="button"
                onClick={handleLoadDemoData}
                className="w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-400 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer border border-slate-700"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Carregar Dados de Exemplo (Demo)</span>
              </button>

              <button
                type="button"
                onClick={handleResetSystem}
                className="w-full py-2 rounded-xl text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 text-xs font-semibold transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Limpar / Resetar Todos os Dados</span>
              </button>
            </div>
          </div>
        </div>
      </form>

      <DemoUpgradeModal
        isOpen={isUpgradeModalOpen}
        onClose={() => setIsUpgradeModalOpen(false)}
        title="Recurso Exclusivo do Plano PRO"
        reason="A exportação e restauração de backups em nuvem são recursos exclusivos para assinantes PRO."
      />
    </div>
  );
};
