import React, { useState, useEffect } from 'react';
import { 
  Lock, 
  Mail, 
  Key, 
  Building2, 
  User, 
  Phone, 
  MapPin, 
  DollarSign, 
  Check, 
  Sparkles, 
  ArrowRight, 
  ShieldCheck, 
  Layers,
  HelpCircle,
  RotateCcw,
  Database,
  Cloud,
  AlertCircle,
  Eye,
  EyeOff,
  Send,
  X,
  MessageSquare,
  KeyRound
} from 'lucide-react';
import { UserProfile } from '../../types';
import { UserAuthSession, StorageService } from '../../services/storageService';
import { supabase, isSupabaseConfigured, getSupabaseConfigStatus } from '../../lib/supabase';
import { maskPhone, maskDocument, isValidEmail } from '../../utils/formatters';

interface LoginRegisterViewProps {
  onLoginSuccess: (user: UserProfile, session: UserAuthSession) => void;
  currentUser: UserProfile;
  initialErrorNotice?: string | null;
}

const translateAuthError = (err: any): string => {
  const errString = typeof err === 'string' 
    ? err 
    : `${err?.code || ''} ${err?.message || ''} ${err?.error_description || ''}`;
  const msg = errString.toLowerCase();

  if (
    msg.includes('email_not_confirmed') ||
    msg.includes('email not confirmed') ||
    msg.includes('unconfirmed')
  ) {
    return 'Seu e-mail ainda não foi confirmado! Verifique sua caixa de entrada/spam para ativar a conta pelo link do Supabase, ou desative "Confirm email" no painel do Supabase para login direto.';
  }

  if (
    msg.includes('invalid login credentials') || 
    msg.includes('invalid_grant') || 
    msg.includes('invalid credentials')
  ) {
    return 'E-mail ou senha incorretos. Clique no ícone do olho 👁️ para conferir a senha digitada.';
  }
  if (msg.includes('user not found')) {
    return 'Esta conta não foi encontrada. Crie sua conta na aba "Novo Cadastro / Iniciar Loja".';
  }
  if (msg.includes('user already registered') || msg.includes('already exists') || msg.includes('unique constraint')) {
    return 'Este e-mail já está cadastrado. Clique na aba "Já Tenho Conta (Entrar)" para fazer login.';
  }
  if (msg.includes('password should be at least') || msg.includes('password is too short')) {
    return 'A senha deve ter no mínimo 6 caracteres.';
  }
  if (msg.includes('rate limit') || msg.includes('too many requests')) {
    return 'Muitas tentativas consecutivas. Aguarde alguns instantes e tente novamente.';
  }
  if (msg.includes('network') || msg.includes('failed to fetch')) {
    return 'Falha na conexão com a internet. Verifique sua rede.';
  }
  return typeof err === 'string' ? err : err?.message || 'Ocorreu um erro ao processar. Tente novamente.';
};

export const LoginRegisterView: React.FC<LoginRegisterViewProps> = ({
  onLoginSuccess,
  currentUser,
  initialErrorNotice,
}) => {
  const supabaseStatus = getSupabaseConfigStatus();

  // 'login' or 'onboarding'
  const [authMode, setAuthMode] = useState<'login' | 'onboarding'>(initialErrorNotice ? 'login' : 'onboarding');
  const [step, setStep] = useState<number>(1);
  const [loading, setLoading] = useState(false);

  // Login Form
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // Onboarding Form
  const [licenseKey, setLicenseKey] = useState(`CTR-3D-${new Date().getFullYear()}-PRO-${Math.floor(1000 + Math.random() * 9000)}`);
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [userPassword, setUserPassword] = useState('');
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);

  // Store data for onboarding
  const [storeName, setStoreName] = useState('');
  const [storeDocument, setStoreDocument] = useState('');
  const [storePhone, setStorePhone] = useState('');
  const [storeCity, setStoreCity] = useState('');
  const [defaultPixKey, setDefaultPixKey] = useState('');
  const [userLicenseInput, setUserLicenseInput] = useState('');

  // Recovery / Forgot Password State
  const [isRecoveryModalOpen, setIsRecoveryModalOpen] = useState(false);
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [isSettingNewPasswordModalOpen, setIsSettingNewPasswordModalOpen] = useState(false);
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [confirmNewPasswordInput, setConfirmNewPasswordInput] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);

  // Check if user came from a password recovery link
  // Check if user came from a valid password recovery link with authentic token
  useEffect(() => {
    const checkRecoverySession = async () => {
      const hash = window.location.hash || '';
      const search = window.location.search || '';

      const hasRecoveryIndicator = 
        hash.includes('type=recovery') || 
        hash.includes('access_token=') || 
        search.includes('code=');

      if (!hasRecoveryIndicator) return;

      if (isSupabaseConfigured()) {
        try {
          if (search.includes('code=')) {
            const params = new URLSearchParams(search);
            const code = params.get('code');
            if (code) {
              await supabase.auth.exchangeCodeForSession(code);
            }
          } else if (hash.includes('access_token=')) {
            const cleanHash = hash.startsWith('#') ? hash.substring(1) : hash;
            const params = new URLSearchParams(cleanHash);
            const accessToken = params.get('access_token');
            const refreshToken = params.get('refresh_token');
            if (accessToken && refreshToken) {
              await supabase.auth.setSession({
                access_token: accessToken,
                refresh_token: refreshToken,
              });
            }
          }

          // Strictly verify that an authenticated user session was established by the link
          const { data: userData, error: userError } = await supabase.auth.getUser();

          if (!userError && userData?.user) {
            // Valid recovery session established!
            setIsSettingNewPasswordModalOpen(true);
            showToast('🔐 Link verificado com sucesso! Digite sua nova senha.', 'success');
          } else {
            // Invalid/fake hash or expired token
            if (window.history && window.history.replaceState) {
              window.history.replaceState(null, '', window.location.pathname);
            }
            showToast('Link de recuperação inválido ou expirado. Solicite um novo link.', 'error');
          }
        } catch (err) {
          console.warn('Erro ao processar sessão de recuperação:', err);
          if (window.history && window.history.replaceState) {
            window.history.replaceState(null, '', window.location.pathname);
          }
          showToast('Link de recuperação inválido ou expirado.', 'error');
        }
      }
    };

    checkRecoverySession();
  }, []);

  const [toastMsg, setToastMsg] = useState<string | null>(initialErrorNotice || null);
  const [toastType, setToastType] = useState<'success' | 'error' | 'warning'>(initialErrorNotice ? 'error' : 'success');

  const showToast = (msg: string, type: 'success' | 'error' | 'warning' = 'success') => {
    setToastMsg(msg);
    setToastType(type);
    setTimeout(() => setToastMsg(null), 4500);
  };

  const handleStep1Submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userName.trim()) {
      showToast('Por favor, informe seu nome de operador.', 'warning');
      return;
    }
    if (!userEmail.trim() || !isValidEmail(userEmail)) {
      showToast('Por favor, informe um e-mail válido (ex: seu-nome@exemplo.com).', 'warning');
      return;
    }
    if (!userPassword || userPassword.length < 6) {
      showToast('A senha deve conter no mínimo 6 caracteres.', 'warning');
      return;
    }
    setStep(2);
  };

  const resolveLicenseSession = (
    email: string, 
    name: string, 
    inputLicenseKey?: string, 
    role?: string,
    remember = true
  ): { session: UserAuthSession; isDemoUser: boolean } => {
    const cleanEmail = email.toLowerCase().trim();
    const isMasterAdmin = cleanEmail === 'lucas.ramos.moreira@gmail.com' || 
                          cleanEmail === 'lmoreira2019@gmail.com' || 
                          role === 'master_admin' || 
                          role === 'Criador & Administrador Master';

    // 1. Creator / Master Admin gets full unrestricted Lifetime PRO
    if (isMasterAdmin) {
      return {
        session: {
          isAuthenticated: true,
          email: cleanEmail,
          name,
          licenseKey: 'CTR-3D-CREATOR-MASTER',
          licenseType: 'Vitalícia Pro',
          licenseActivatedAt: new Date().toLocaleDateString('pt-BR'),
          licenseExpiresAt: 'Ilimitado (Criador Master)',
          rememberMe: remember,
          isDemo: false,
          isAdmin: true,
        },
        isDemoUser: false,
      };
    }

    // 2. Check if a provided license key is valid
    if (inputLicenseKey && inputLicenseKey.trim()) {
      const actResult = StorageService.activateLicenseKey(inputLicenseKey.trim());
      if (actResult.success && actResult.record) {
        return {
          session: {
            isAuthenticated: true,
            email: cleanEmail,
            name,
            licenseKey: actResult.record.key,
            licenseType: actResult.record.planType,
            licenseActivatedAt: new Date().toLocaleDateString('pt-BR'),
            licenseExpiresAt: actResult.record.expiresAt,
            rememberMe: remember,
            isDemo: false,
            isAdmin: false,
          },
          isDemoUser: false,
        };
      }
    }

    // 3. Regular users without a paid key start in DEMO MODE (Degustação)
    return {
      session: {
        isAuthenticated: true,
        email: cleanEmail,
        name,
        licenseKey: 'CTR-3D-DEMO-TEST',
        licenseType: 'Demonstração',
        licenseActivatedAt: new Date().toLocaleDateString('pt-BR'),
        licenseExpiresAt: 'Modo Degustação (Limites Ativos)',
        rememberMe: remember,
        isDemo: true,
        isAdmin: false,
      },
      isDemoUser: true,
    };
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail.trim() || !loginPassword.trim()) {
      showToast('Preencha o e-mail e a senha para entrar.', 'warning');
      return;
    }

    setLoading(true);

    if (isSupabaseConfigured()) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: loginEmail.trim(),
          password: loginPassword,
        });

        if (error) {
          const friendlyMessage = translateAuthError(error);
          showToast(friendlyMessage, 'error');
          setLoading(false);
          return;
        }

        if (data.user) {
          // Fetch profile from supabase
          const { data: profileData, error: profileError } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', data.user.id)
            .single();

          // 1. Check if profile was deleted or doesn't exist
          if (profileError || !profileData) {
            await supabase.auth.signOut();
            StorageService.resetAllData();
            showToast('Sua conta não possui um perfil ativo ou foi excluída pelo administrador.', 'error');
            setLoading(false);
            return;
          }

          // 2. Check if user profile is blocked or suspended
          if (profileData.is_blocked || profileData.status === 'blocked' || profileData.status === 'suspended' || profileData.status === 'deleted') {
            await supabase.auth.signOut();
            StorageService.resetAllData();
            const reason = profileData.blocked_reason ? `: ${profileData.blocked_reason}` : '';
            showToast(`⛔ Acesso Bloqueado: Seu perfil foi bloqueado ou suspenso pelo administrador${reason}.`, 'error');
            setLoading(false);
            return;
          }

          const loadedUser: UserProfile = {
            id: profileData.id,
            name: profileData.name || data.user.email?.split('@')[0] || 'Operador 3D',
            email: data.user.email || loginEmail.trim(),
            avatarInitial: (profileData.name || 'M').charAt(0).toUpperCase(),
            avatarColor: profileData.avatar_color || '#F59E0B',
            role: profileData.role || 'user',
            status: profileData.status || 'active',
            isBlocked: Boolean(profileData.is_blocked),
            blockedReason: profileData.blocked_reason || '',
            storeName: profileData.store_name || 'Minha Loja 3D',
            storeSlogan: profileData.store_slogan || '',
            storePhone: profileData.store_phone || '',
            storeEmail: profileData.store_email || '',
            storeDocument: profileData.store_document || '',
            storeCity: profileData.store_city || '',
            storeAddress: profileData.store_address || '',
            storeLogoUrl: profileData.store_logo_url || '',
            defaultPixKey: profileData.default_pix_key || '',
            defaultWarrantyTerms: profileData.default_warranty_terms || currentUser.defaultWarrantyTerms,
            defaultCareInstructions: profileData.default_care_instructions || currentUser.defaultCareInstructions,
            defaultDeliveryDays: profileData.default_delivery_days || 5,
          };

          const { session, isDemoUser } = resolveLicenseSession(
            loginEmail.trim(),
            loadedUser.name,
            profileData.license_key,
            loadedUser.role,
            rememberMe
          );

          loadedUser.isDemo = isDemoUser;
          loadedUser.isAdmin = session.isAdmin;
          loadedUser.licenseType = session.licenseType;
          loadedUser.licenseKey = session.licenseKey;

          StorageService.saveAuthSession(session);
          showToast(isDemoUser ? 'Bem-vindo! Entrando em Modo Demonstração.' : 'Login realizado com sucesso!', 'success');
          onLoginSuccess(loadedUser, session);
          return;
        }
      } catch (err: any) {
        console.warn('Supabase auth error:', err);
        showToast('Falha na comunicação com o servidor de login. Tente novamente.', 'error');
        setLoading(false);
        return;
      } finally {
        setLoading(false);
      }
    } else {
      // Local / Offline Mode Login
      const { session, isDemoUser } = resolveLicenseSession(
        loginEmail.trim(),
        userName || loginEmail.split('@')[0] || 'Operador Maker',
        undefined,
        currentUser.role,
        rememberMe
      );

      const loggedUser: UserProfile = {
        ...currentUser,
        email: loginEmail.trim(),
        name: session.name,
        isDemo: isDemoUser,
        isAdmin: session.isAdmin,
        licenseType: session.licenseType,
        licenseKey: session.licenseKey,
      };

      StorageService.saveAuthSession(session);
      onLoginSuccess(loggedUser, session);
    }
  };

  // Password Reset: Send Email Link
  const handleSendPasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    const emailToReset = (recoveryEmail || loginEmail).trim();
    if (!emailToReset || !isValidEmail(emailToReset)) {
      showToast('Por favor, informe um e-mail válido.', 'warning');
      return;
    }

    setLoading(true);
    if (isSupabaseConfigured()) {
      try {
        const { error } = await supabase.auth.resetPasswordForEmail(emailToReset, {
          redirectTo: `${window.location.origin}/#type=recovery`,
        });
        if (error) {
          showToast(translateAuthError(error), 'error');
        } else {
          showToast('E-mail de recuperação enviado! Verifique sua caixa de entrada e spam para redefinir.', 'success');
          setIsRecoveryModalOpen(false);
        }
      } catch (err: any) {
        showToast('Falha ao solicitar redefinição. Tente novamente.', 'error');
      } finally {
        setLoading(false);
      }
    } else {
      showToast('O serviço de autenticação na nuvem não está conectado no momento.', 'warning');
      setLoading(false);
    }
  };

  // Password Reset: WhatsApp Direct Support
  const handleWhatsAppSupportRecovery = () => {
    const emailToReset = (recoveryEmail || loginEmail).trim() || 'meu-email@exemplo.com';
    const msg = `Olá! Sou usuário do *Controller 3D* e preciso de suporte para recuperar/redefinir a senha da minha conta vinculada ao e-mail: *${emailToReset}*.`;
    const url = `https://wa.me/5531994961568?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank');
  };

  // Save New Password after opening recovery link
  const handleSaveNewPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPasswordInput || newPasswordInput.length < 6) {
      showToast('A nova senha deve ter no mínimo 6 caracteres.', 'warning');
      return;
    }
    if (newPasswordInput !== confirmNewPasswordInput) {
      showToast('As senhas digitadas não coincidem. Verifique a digitação.', 'warning');
      return;
    }

    setLoading(true);
    if (isSupabaseConfigured()) {
      try {
        // 1. Ensure recovery session is active
        const { data: sessionData } = await supabase.auth.getSession();
        if (!sessionData?.session) {
          const hash = window.location.hash || '';
          if (hash.includes('access_token=')) {
            const cleanHash = hash.startsWith('#') ? hash.substring(1) : hash;
            const params = new URLSearchParams(cleanHash);
            const accessToken = params.get('access_token');
            const refreshToken = params.get('refresh_token');
            if (accessToken && refreshToken) {
              await supabase.auth.setSession({
                access_token: accessToken,
                refresh_token: refreshToken,
              });
            }
          }
        }

        // 2. Update user password in Supabase
        const { data, error } = await supabase.auth.updateUser({
          password: newPasswordInput,
        });

        if (error) {
          console.warn('Supabase updateUser error:', error);
          showToast(translateAuthError(error), 'error');
          setLoading(false);
          return;
        }

        // 3. Password successfully updated!
        showToast('🎉 Sua nova senha foi redefinida com sucesso! Entrando...', 'success');
        setIsSettingNewPasswordModalOpen(false);

        // Clean up hash from URL
        if (window.history && window.history.replaceState) {
          window.history.replaceState(null, '', window.location.pathname);
        }

        const userObj = data.user;
        const finalEmail = userObj?.email || loginEmail.trim();
        const finalName = userObj?.user_metadata?.name || finalEmail.split('@')[0] || 'Operador 3D';

        let profileData: any = null;
        if (userObj?.id) {
          const { data: prof } = await supabase.from('profiles').select('*').eq('id', userObj.id).single();
          profileData = prof;
        }

        if (profileData && (profileData.is_blocked || profileData.status === 'blocked')) {
          await supabase.auth.signOut();
          StorageService.resetAllData();
          showToast('⛔ Esta conta está bloqueada pelo administrador.', 'error');
          setLoading(false);
          return;
        }

        const { session } = resolveLicenseSession(
          finalEmail,
          finalName,
          profileData?.license_key,
          profileData?.role,
          true
        );

        const loadedUser: UserProfile = {
          ...currentUser,
          email: finalEmail,
          name: finalName,
          storeName: profileData?.store_name || currentUser.storeName || 'Minha Loja 3D',
          licenseType: session.licenseType,
          licenseKey: session.licenseKey,
          isAdmin: session.isAdmin,
        };

        StorageService.saveAuthSession(session);
        onLoginSuccess(loadedUser, session);
      } catch (err: any) {
        console.error('Erro ao atualizar nova senha:', err);
        showToast('Erro ao redefinir a senha. O link pode ter expirado.', 'error');
      } finally {
        setLoading(false);
      }
    } else {
      showToast('Senha redefinida com sucesso!', 'success');
      setIsSettingNewPasswordModalOpen(false);
    }
  };

  const handleOnboardingComplete = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userName.trim() || !userEmail.trim() || !storeName.trim()) {
      showToast('Por favor, preencha todos os campos obrigatórios.', 'warning');
      return;
    }

    if (userPassword && userPassword.length < 6) {
      showToast('A senha deve conter no mínimo 6 caracteres.', 'warning');
      return;
    }

    setLoading(true);

    const { session, isDemoUser } = resolveLicenseSession(
      userEmail.trim(),
      userName.trim(),
      userLicenseInput.trim(),
      currentUser.role,
      true
    );

    const updatedUser: UserProfile = {
      ...currentUser,
      name: userName.trim(),
      email: userEmail.trim(),
      avatarInitial: userName.trim().charAt(0).toUpperCase() || 'M',
      storeName: storeName.trim(),
      storeDocument: storeDocument.trim(),
      storePhone: storePhone.trim(),
      storeCity: storeCity.trim(),
      defaultPixKey: defaultPixKey.trim(),
      isDemo: isDemoUser,
      licenseType: session.licenseType,
      licenseKey: session.licenseKey,
      licenseExpiresAt: session.licenseExpiresAt,
    };

    if (isSupabaseConfigured() && userPassword) {
      try {
        const { data, error } = await supabase.auth.signUp({
          email: userEmail.trim(),
          password: userPassword,
          options: {
            data: {
              name: userName.trim(),
              store_name: storeName.trim(),
            }
          }
        });

        if (error) {
          const friendlyMessage = translateAuthError(error);
          showToast(friendlyMessage, 'error');
          setLoading(false);
          return;
        }

        // Supabase behavior: when user already exists, identities is returned as empty array []
        if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
          showToast('Este e-mail já está cadastrado no sistema! Acesse a aba "Já Tenho Conta (Entrar)" para fazer login.', 'warning');
          setAuthMode('login');
          setLoginEmail(userEmail.trim());
          setLoading(false);
          return;
        }

        if (data.user) {
          // Upsert profile in Supabase
          await supabase.from('profiles').upsert({
            id: data.user.id,
            name: userName.trim(),
            email: userEmail.trim(),
            store_name: storeName.trim(),
            store_document: storeDocument.trim(),
            store_phone: storePhone.trim(),
            store_city: storeCity.trim(),
            default_pix_key: defaultPixKey.trim(),
            license_key: session.licenseKey,
            updated_at: new Date().toISOString(),
          });
        }
      } catch (err: any) {
        console.warn('Supabase sign up error:', err);
        showToast('Erro ao registrar conta no servidor. Tente novamente.', 'error');
        setLoading(false);
        return;
      } finally {
        setLoading(false);
      }
    }

    showToast(isDemoUser ? 'Conta criada! Entrando em Modo Demonstração (Degustação).' : 'Conta e plano PRO ativados com sucesso!', 'success');
    StorageService.saveAuthSession(session);
    onLoginSuccess(updatedUser, session);
  };

  const handleQuickLocalAccess = () => {
    const defaultLocalUser: UserProfile = {
      ...currentUser,
      name: 'Visitante (Degustação)',
      storeName: 'Loja 3D (Modo Demonstração)',
      isDemo: true,
      licenseType: 'Demonstração',
    };

    const session: UserAuthSession = {
      isAuthenticated: true,
      email: 'convidado@controller3d.com',
      name: 'Visitante (Demonstração)',
      licenseKey: 'CTR-3D-DEMO-TEST-0001',
      licenseType: 'Demonstração',
      licenseActivatedAt: new Date().toLocaleDateString('pt-BR'),
      rememberMe: false,
      isDemo: true,
    };

    StorageService.saveAuthSession(session);
    onLoginSuccess(defaultLocalUser, session);
  };

  return (
    <div className="min-h-screen w-full bg-[#0b0f17] text-slate-100 flex items-center justify-center p-4 font-sans select-none relative overflow-hidden">
      {/* Background ambient lighting */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Toast Alert */}
      {toastMsg && (
        <div className={`fixed top-6 right-6 z-50 px-4 py-3 text-xs font-bold rounded-2xl shadow-2xl flex items-center gap-2.5 animate-in fade-in slide-in-from-top-2 border ${
          toastType === 'error'
            ? 'bg-rose-600 text-white border-rose-400 shadow-rose-950/50'
            : toastType === 'warning'
            ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-amber-950/50'
            : 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-emerald-950/50'
        }`}>
          {toastType === 'error' ? (
            <AlertCircle className="w-4 h-4 shrink-0 stroke-[2.5]" />
          ) : (
            <Check className="w-4 h-4 shrink-0 stroke-[3]" />
          )}
          <span>{toastMsg}</span>
        </div>
      )}

      <div className="w-full max-w-xl bg-[#111827] border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl relative z-10 space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-amber-500/20 text-amber-400 mb-1 border border-amber-500/30">
            <Layers className="w-7 h-7 stroke-[2.5]" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Controller <span className="text-amber-500">3D</span>
          </h1>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Sistema Completo de Gestão, Precificação Maker, CRM & Orçamentos 3D
          </p>

          {/* Database / Cloud Status Badge */}
          <div className="pt-1 flex items-center justify-center gap-2">
            <span className={`inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[10px] font-mono font-bold border ${
              supabaseStatus.isConfigured
                ? 'bg-emerald-950/80 border-emerald-800 text-emerald-400'
                : 'bg-slate-800/80 border-slate-700 text-amber-400'
            }`}>
              <Database className="w-3 h-3" />
              <span>{supabaseStatus.isConfigured ? 'Nuvem Supabase Ativa' : 'Modo Local / Offline'}</span>
            </span>
          </div>
        </div>

        {/* Mode Switcher Pills */}
        <div className="flex p-1 bg-[#1e293b] rounded-xl border border-slate-700/80 text-xs font-bold">
          <button
            type="button"
            onClick={() => setAuthMode('onboarding')}
            className={`flex-1 py-2 rounded-lg transition-all cursor-pointer ${
              authMode === 'onboarding'
                ? 'bg-amber-500 text-slate-950 shadow-md font-extrabold'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Novo Cadastro / Iniciar Loja
          </button>
          <button
            type="button"
            onClick={() => setAuthMode('login')}
            className={`flex-1 py-2 rounded-lg transition-all cursor-pointer ${
              authMode === 'login'
                ? 'bg-amber-500 text-slate-950 shadow-md font-extrabold'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Já Tenho Conta (Entrar)
          </button>
        </div>

        {/* --- 1. ONBOARDING / CADASTRO DA LOJA --- */}
        {authMode === 'onboarding' && (
          <div>
            {step === 1 && (
              <form onSubmit={handleStep1Submit} className="space-y-4">
                <div className="space-y-3 text-xs">
                  <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs space-y-1">
                    <strong className="block font-bold">Passo 1 de 2: Seus Dados de Acesso</strong>
                    <p className="text-[11px] text-amber-200/80">
                      Crie o seu perfil de gestor/operador 3D para acessar o painel.
                    </p>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Seu Nome / Operador *</label>
                    <input
                      type="text"
                      required
                      maxLength={60}
                      value={userName}
                      onChange={(e) => setUserName(e.target.value)}
                      placeholder="Ex: Lucas Gabriel"
                      className="w-full px-3 py-2.5 text-xs rounded-xl bg-[#1e293b] border border-slate-700 text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">E-mail de Acesso *</label>
                    <input
                      type="email"
                      required
                      maxLength={100}
                      value={userEmail}
                      onChange={(e) => setUserEmail(e.target.value)}
                      placeholder="seu-email@exemplo.com"
                      className="w-full px-3 py-2.5 text-xs rounded-xl bg-[#1e293b] border border-slate-700 text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Senha * (mínimo 6 caracteres)</label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        type={showRegisterPassword ? "text" : "password"}
                        required
                        minLength={6}
                        maxLength={50}
                        value={userPassword}
                        onChange={(e) => setUserPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-9 pr-10 py-2.5 text-xs rounded-xl bg-[#1e293b] border border-slate-700 text-white focus:outline-none focus:border-amber-500"
                      />
                      <button
                        type="button"
                        onClick={() => setShowRegisterPassword(!showRegisterPassword)}
                        className="absolute right-3 top-2.5 text-slate-400 hover:text-white p-0.5 rounded cursor-pointer"
                        title={showRegisterPassword ? "Ocultar senha" : "Ver senha"}
                      >
                        {showRegisterPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={handleQuickLocalAccess}
                    className="text-xs text-slate-400 hover:text-amber-400 transition-colors cursor-pointer"
                  >
                    ⚡ Entrar como convidado
                  </button>

                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md shadow-amber-950/40 transition-all cursor-pointer flex items-center gap-1.5"
                  >
                    <span>Próximo Passo</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </form>
            )}

            {step === 2 && (
              <form onSubmit={handleOnboardingComplete} className="space-y-4">
                <div className="space-y-3 text-xs">
                  <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs space-y-1">
                    <strong className="block font-bold">Passo 2 de 2: Dados da Sua Loja 3D</strong>
                    <p className="text-[11px] text-emerald-200/80">
                      Estes dados aparecerão no cabeçalho das suas propostas comerciais e orçamentos.
                    </p>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Nome da Loja / Marca 3D *</label>
                    <input
                      type="text"
                      required
                      maxLength={60}
                      value={storeName}
                      onChange={(e) => setStoreName(e.target.value)}
                      placeholder="Ex: Nexus 3D Studio"
                      className="w-full px-3 py-2.5 text-xs rounded-xl bg-[#1e293b] border border-slate-700 text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">WhatsApp Comercial</label>
                      <input
                        type="text"
                        maxLength={15}
                        value={storePhone}
                        onChange={(e) => setStorePhone(maskPhone(e.target.value))}
                        placeholder="(11) 98765-4321"
                        className="w-full px-3 py-2 text-xs rounded-xl bg-[#1e293b] border border-slate-700 text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Cidade / UF</label>
                      <input
                        type="text"
                        maxLength={60}
                        value={storeCity}
                        onChange={(e) => setStoreCity(e.target.value)}
                        placeholder="Ex: Curitiba - PR"
                        className="w-full px-3 py-2 text-xs rounded-xl bg-[#1e293b] border border-slate-700 text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Chave Pix Padrão</label>
                    <input
                      type="text"
                      maxLength={80}
                      value={defaultPixKey}
                      onChange={(e) => setDefaultPixKey(e.target.value)}
                      placeholder="Chave Pix para cobrança de 50% de entrada"
                      className="w-full px-3 py-2 text-xs font-mono rounded-xl bg-[#1e293b] border border-slate-700 text-emerald-400 focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  {/* Optional License Key */}
                  <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-1.5">
                    <label className="block text-[11px] font-bold uppercase text-amber-300 flex items-center gap-1.5">
                      <Key className="w-3.5 h-3.5" />
                      <span>Possui Chave de Licença PRO? (Opcional)</span>
                    </label>
                    <input
                      type="text"
                      maxLength={30}
                      value={userLicenseInput}
                      onChange={(e) => setUserLicenseInput(e.target.value.toUpperCase())}
                      placeholder="Ex: CTR-3D-2026-PRO-9842"
                      className="w-full px-3 py-2 text-xs font-mono rounded-xl bg-[#111827] border border-amber-500/40 text-amber-300 focus:outline-none focus:border-amber-400 placeholder-amber-500/40"
                    />
                    <p className="text-[10px] text-slate-400 leading-relaxed">
                      Se você já comprou sua licença, insira o código acima para desbloquear o sistema sem limites. Se não tiver, você entrará no <strong>Modo Demonstração Gratuita</strong>.
                    </p>
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 cursor-pointer"
                  >
                    Voltar
                  </button>

                  <button
                    type="submit"
                    disabled={loading}
                    className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md shadow-amber-950/40 transition-all cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>{loading ? 'Salvando...' : 'Concluir & Acessar Sistema'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* --- 2. LOGIN FORM --- */}
        {authMode === 'login' && (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">E-mail</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="email"
                    required
                    maxLength={100}
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="seu-email@exemplo.com"
                    className="w-full pl-9 pr-3 py-2.5 text-xs rounded-xl bg-[#1e293b] border border-slate-700 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Senha</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type={showLoginPassword ? "text" : "password"}
                    required
                    maxLength={50}
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-10 py-2.5 text-xs rounded-xl bg-[#1e293b] border border-slate-700 text-white focus:outline-none focus:border-amber-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword(!showLoginPassword)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-white p-0.5 rounded cursor-pointer"
                    title={showLoginPassword ? "Ocultar senha" : "Ver senha"}
                  >
                    {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs pt-1">
                <label className="flex items-center gap-2 cursor-pointer text-slate-400">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded accent-amber-500 w-4 h-4"
                  />
                  <span>Lembrar meus dados</span>
                </label>

                <button
                  type="button"
                  onClick={() => {
                    setRecoveryEmail(loginEmail);
                    setIsRecoveryModalOpen(true);
                  }}
                  className="text-[11px] text-amber-400 hover:text-amber-300 font-bold underline underline-offset-2 cursor-pointer flex items-center gap-1"
                >
                  <HelpCircle className="w-3 h-3" />
                  <span>Esqueci minha senha</span>
                </button>
              </div>
            </div>

            <div className="pt-2 space-y-3">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md shadow-amber-950/40 transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Lock className="w-4 h-4" />
                <span>{loading ? 'Autenticando...' : 'Entrar no Sistema'}</span>
              </button>

              <button
                type="button"
                onClick={handleQuickLocalAccess}
                className="w-full py-2.5 rounded-xl bg-slate-800/60 hover:bg-slate-800 text-slate-300 text-xs font-semibold transition-all cursor-pointer flex items-center justify-center gap-2 border border-slate-700/60"
              >
                <span>⚡ Acessar Modo Convidado / Offline</span>
              </button>
            </div>
          </form>
        )}
      </div>

      {/* =========================================================================
          MODAL: RECUPERAÇÃO DE SENHA / ESQUECI MINHA SENHA
         ========================================================================= */}
      {isRecoveryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-in fade-in">
          <div className="bg-[#111827] border border-slate-800 text-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/30">
                  <KeyRound className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-black text-white">Recuperação de Senha</h2>
                  <p className="text-xs text-slate-400">Escolha como deseja recuperar seu acesso</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsRecoveryModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white bg-slate-800/80 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSendPasswordReset} className="space-y-4 text-xs">
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">
                  E-mail da sua conta
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="email"
                    required
                    value={recoveryEmail}
                    onChange={(e) => setRecoveryEmail(e.target.value)}
                    placeholder="seu-email@exemplo.com"
                    className="w-full pl-9 pr-3 py-2.5 text-xs rounded-xl bg-[#1e293b] border border-slate-700 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
                <span className="text-[10px] text-slate-400 mt-1 block">
                  Enviaremos um link de segurança para você cadastrar uma nova senha.
                </span>
              </div>

              <div className="pt-2 space-y-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md shadow-amber-950/40 transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  <span>{loading ? 'Enviando link...' : 'Enviar Link de Redefinição'}</span>
                </button>

                <div className="relative py-1 text-center">
                  <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-800" /></div>
                  <span className="relative px-2 bg-[#111827] text-[10px] text-slate-500 uppercase">ou suporte direto</span>
                </div>

                <button
                  type="button"
                  onClick={handleWhatsAppSupportRecovery}
                  className="w-full py-2.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 font-bold text-xs transition-all cursor-pointer flex items-center justify-center gap-2 border border-emerald-500/30"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Recuperar via WhatsApp com Suporte</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL: DEFINIR NOVA SENHA (APÓS CLICAR NO LINK DE RECUPERAÇÃO)
         ========================================================================= */}
      {isSettingNewPasswordModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm animate-in fade-in">
          <div className="bg-[#111827] border border-amber-500/40 text-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="text-center space-y-1.5 pb-3 border-b border-slate-800">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto border border-amber-500/30">
                <Lock className="w-6 h-6" />
              </div>
              <div className="flex items-start justify-between">
                <div className="flex-1 text-center">
                  <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto mb-2 border border-amber-500/30">
                    <Lock className="w-6 h-6" />
                  </div>
                  <h2 className="text-lg font-black text-white">Criar Nova Senha</h2>
                  <p className="text-xs text-slate-400">Digite sua nova senha para recuperar o acesso à sua conta.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsSettingNewPasswordModalOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white bg-slate-800/80 cursor-pointer -mt-1 -mr-1"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <form onSubmit={handleSaveNewPassword} className="space-y-4 text-xs">
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Nova Senha</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type={showNewPassword ? "text" : "password"}
                    required
                    minLength={6}
                    value={newPasswordInput}
                    onChange={(e) => setNewPasswordInput(e.target.value)}
                    placeholder="Mínimo 6 caracteres"
                    className="w-full pl-9 pr-10 py-2.5 text-xs rounded-xl bg-[#1e293b] border border-slate-700 text-white focus:outline-none focus:border-amber-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-white p-0.5 rounded cursor-pointer"
                  >
                    {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Confirmar Nova Senha</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type={showNewPassword ? "text" : "password"}
                    required
                    minLength={6}
                    value={confirmNewPasswordInput}
                    onChange={(e) => setConfirmNewPasswordInput(e.target.value)}
                    placeholder="Repita a nova senha"
                    className="w-full pl-9 pr-3 py-2.5 text-xs rounded-xl bg-[#1e293b] border border-slate-700 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="pt-2 space-y-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-400 hover:from-emerald-400 hover:to-emerald-300 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-emerald-950/40"
                >
                  <Check className="w-4 h-4 stroke-[3]" />
                  <span>{loading ? 'Salvando...' : 'Salvar Nova Senha & Entrar'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsSettingNewPasswordModalOpen(false)}
                  className="w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 text-xs font-semibold cursor-pointer"
                >
                  Voltar ao Login
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
