import React, { useState } from 'react';
import { Crown, Sparkles, CheckCircle2, ShieldCheck, Key, X, ArrowRight, MessageSquare } from 'lucide-react';
import { StorageService } from '../../services/storageService';

interface DemoUpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  reason?: string;
  onLicenseActivated?: () => void;
}

export const DemoUpgradeModal: React.FC<DemoUpgradeModalProps> = ({
  isOpen,
  onClose,
  title = 'Desbloqueie o Controller 3D PRO',
  reason = 'Você atingiu o limite de demonstração de itens cadastrados.',
  onLicenseActivated,
}) => {
  const [licenseKeyInput, setLicenseKeyInput] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isActivating, setIsActivating] = useState(false);

  if (!isOpen) return null;

  const handleActivate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!licenseKeyInput.trim()) {
      setErrorMsg('Digite uma chave de licença válida.');
      return;
    }

    setIsActivating(true);
    setErrorMsg(null);

    const result = StorageService.activateLicenseKey(licenseKeyInput);

    if (result.success) {
      setSuccessMsg(result.message);
      // Update session to PRO
      const session = StorageService.getAuthSession();
      if (session) {
        session.isDemo = false;
        session.licenseType = result.record?.planType || 'Vitalícia Pro';
        session.licenseKey = licenseKeyInput.trim().toUpperCase();
        StorageService.saveAuthSession(session);
      }
      setTimeout(() => {
        if (onLicenseActivated) onLicenseActivated();
        onClose();
        window.location.reload();
      }, 1500);
    } else {
      setErrorMsg(result.message);
      setIsActivating(false);
    }
  };

  const handleWhatsAppContact = () => {
    const text = encodeURIComponent('Olá! Gostaria de contratar a licença do Controller 3D PRO para a minha loja de impressão 3D.');
    window.open(`https://wa.me/5511999999999?text=${text}`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-lg bg-[#111827] border border-amber-500/30 rounded-3xl p-6 sm:p-8 shadow-2xl shadow-amber-500/10 text-slate-100 relative space-y-5">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header Badge */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-gradient-to-br from-amber-500/20 to-amber-600/10 border border-amber-500/30 text-amber-400 mb-1 shadow-inner">
            <Crown className="w-8 h-8 stroke-[2.5]" />
          </div>
          <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
            {title}
          </h2>
          <p className="text-xs text-amber-300/90 font-medium bg-amber-500/10 py-1.5 px-3 rounded-xl border border-amber-500/20 inline-block">
            {reason}
          </p>
        </div>

        {/* PRO Benefits List */}
        <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2.5 text-xs">
          <p className="font-bold text-slate-300 uppercase tracking-wider text-[11px]">
            Vantagens do Plano Controller 3D PRO:
          </p>
          <ul className="space-y-2 text-slate-300">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span><strong>Cadastros Ilimitados</strong>: Produtos, Clientes, Insumos e Vendas</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span><strong>Orçamentos Profissionais em PDF</strong> sem marca d'água</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span><strong>Nuvem Supabase</strong>: Sincronização no celular, tablet e PC em tempo real</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span><strong>Simulador de Fábrica 3D</strong> & Relatórios Financeiros Avançados</span>
            </li>
          </ul>
        </div>

        {/* License Key Activation Form */}
        <form onSubmit={handleActivate} className="space-y-3">
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Já possui uma chave de ativação?
          </label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Key className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
              <input
                type="text"
                value={licenseKeyInput}
                onChange={(e) => setLicenseKeyInput(e.target.value.toUpperCase())}
                placeholder="Ex: CTR-3D-2026-PRO-9842"
                className="w-full pl-9 pr-3 py-2.5 text-xs font-mono font-bold rounded-xl bg-slate-900 border border-slate-700 text-amber-400 focus:outline-none focus:border-amber-500 uppercase placeholder:normal-case placeholder:font-normal placeholder:text-slate-500"
              />
            </div>
            <button
              type="submit"
              disabled={isActivating}
              className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-md transition-all cursor-pointer flex items-center gap-1.5 shrink-0 disabled:opacity-50"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Ativar</span>
            </button>
          </div>

          {errorMsg && (
            <p className="text-[11px] font-semibold text-rose-400 bg-rose-500/10 px-3 py-1.5 rounded-lg border border-rose-500/20">
              {errorMsg}
            </p>
          )}

          {successMsg && (
            <p className="text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 px-3 py-1.5 rounded-lg border border-emerald-500/20">
              {successMsg}
            </p>
          )}
        </form>

        {/* Upgrade / Contact Actions */}
        <div className="pt-1 space-y-2">
          <button
            type="button"
            onClick={handleWhatsAppContact}
            className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-xs shadow-lg shadow-amber-500/20 transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            <span>Fazer Upgrade / Contratar Plano PRO</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onClose}
            className="w-full py-2 text-center text-xs text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
          >
            Continuar testando no modo limitado
          </button>
        </div>
      </div>
    </div>
  );
};
