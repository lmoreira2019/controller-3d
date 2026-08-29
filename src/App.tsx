import React, { useState, useEffect } from 'react';
import { initialDashboardData } from './data/initialData';
import { AppDashboardData, TabKey, TopProductItem, UserProfile } from './types';
import { StorageService, UserAuthSession } from './services/storageService';
import { DbService } from './services/dbService';
import { supabase, isSupabaseConfigured } from './lib/supabase';
import { TopNavbar } from './components/TopNavbar';
import { DashboardView } from './components/DashboardView';
import { PricingCalculatorView } from './components/views/PricingCalculatorView';
import { PosExpressView } from './components/views/PosExpressView';
import { ProductCatalogView } from './components/views/ProductCatalogView';
import { ClientsManagementView } from './components/views/ClientsManagementView';
import { SalesOrdersView } from './components/views/SalesOrdersView';
import { DowntimeMaintenanceView } from './components/views/DowntimeMaintenanceView';
import { ReportsView } from './components/views/ReportsView';
import { QuoteGeneratorView } from './components/views/QuoteGeneratorView';
import { ProfileSettingsView } from './components/views/ProfileSettingsView';
import { CapacitySimulatorView } from './components/views/CapacitySimulatorView';
import { AdminLicenseManagerView } from './components/admin/AdminLicenseManagerView';
import { LoginRegisterView } from './components/auth/LoginRegisterView';
import { NotificationsModal } from './components/NotificationsModal';
import { PrinterModal } from './components/PrinterModal';
import { DataCustomizerModal } from './components/DataCustomizerModal';
import { ProductDetailModal } from './components/ProductDetailModal';
import { NewOrderModal } from './components/NewOrderModal';
import { BottomTabBar } from './components/BottomTabBar';

export const App: React.FC = () => {
  // Authentication & Local Storage State
  const [authSession, setAuthSession] = useState<UserAuthSession | null>(() => StorageService.getAuthSession());
  const [dashboardData, setDashboardData] = useState<AppDashboardData>(() => StorageService.getDashboardData());
  const [activeTab, setActiveTab] = useState<TabKey>('home');
  const [isDark, setIsDark] = useState<boolean>(true);
  const [isPrinterModalOpen, setIsPrinterModalOpen] = useState(false);
  const [isCustomizerOpen, setIsCustomizerOpen] = useState(false);
  const [isNewOrderModalOpen, setIsNewOrderModalOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<TopProductItem | null>(null);
  const [authErrorNotice, setAuthErrorNotice] = useState<string | null>(null);

  // Sync dark class on document element
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  const handleForcedLogout = async (reason: string) => {
    if (isSupabaseConfigured()) {
      try {
        await supabase.auth.signOut();
      } catch (e) {
        console.error(e);
      }
    }
    StorageService.resetAllData();
    setAuthSession(null);
    setDashboardData(initialDashboardData);
    setAuthErrorNotice(reason);
  };

  // Actively validate and sync Supabase Auth state if configured
  useEffect(() => {
    if (!isSupabaseConfigured()) return;

    // 1. Initial active verification on mount
    const verifyInitialSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session?.user) {
          // If local storage thought user was authenticated but Supabase has no session
          if (StorageService.getAuthSession() && !StorageService.getAuthSession()?.isDemo) {
            handleForcedLogout('Sessão encerrada. Faça login novamente.');
          }
          return;
        }

        const { data: profile, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();

        if (error || !profile) {
          await handleForcedLogout('Seu usuário foi excluído do sistema pelo administrador.');
          return;
        }

        if (profile.is_blocked || profile.status === 'blocked' || profile.status === 'suspended' || profile.status === 'deleted') {
          const reason = profile.blocked_reason ? `: ${profile.blocked_reason}` : '';
          await handleForcedLogout(`Acesso Bloqueado: Este perfil foi suspenso ou bloqueado pelo administrador${reason}.`);
          return;
        }

        // User is active and valid: sync clean profile data
        const isMaster = profile.role === 'master_admin' || 
                         session.user.email === 'lucas.ramos.moreira@gmail.com' || 
                         session.user.email === 'lmoreira2019@gmail.com';

        setDashboardData(prev => ({
          ...prev,
          user: {
            ...prev.user,
            id: profile.id,
            name: profile.name || prev.user.name,
            email: session.user.email || prev.user.email,
            role: profile.role || 'user',
            status: profile.status || 'active',
            isBlocked: Boolean(profile.is_blocked),
            blockedReason: profile.blocked_reason || '',
            isAdmin: isMaster,
            storeName: profile.store_name || prev.user.storeName,
            storePhone: profile.store_phone || prev.user.storePhone,
            storeEmail: profile.store_email || prev.user.storeEmail,
            storeDocument: profile.store_document || prev.user.storeDocument,
            storeCity: profile.store_city || prev.user.storeCity,
            defaultPixKey: profile.default_pix_key || prev.user.defaultPixKey,
          }
        }));
      } catch (err) {
        console.warn('Erro ao verificar sessão inicial:', err);
      }
    };

    verifyInitialSession();

    // 2. Real-time subscription listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_OUT' || !session?.user) {
        if (StorageService.getAuthSession() && !StorageService.getAuthSession()?.isDemo) {
          handleForcedLogout('Sessão encerrada.');
        }
        return;
      }

      if (session?.user) {
        const { data: profile, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();

        if (error || !profile) {
          await handleForcedLogout('Seu usuário foi excluído do sistema pelo administrador.');
          return;
        }

        if (profile.is_blocked || profile.status === 'blocked' || profile.status === 'suspended' || profile.status === 'deleted') {
          await handleForcedLogout('Acesso Bloqueado: Este perfil foi suspenso ou bloqueado pelo administrador.');
          return;
        }

        const isMaster = profile.role === 'master_admin' || 
                         session.user.email === 'lucas.ramos.moreira@gmail.com' || 
                         session.user.email === 'lmoreira2019@gmail.com';

        setDashboardData(prev => ({
          ...prev,
          user: {
            ...prev.user,
            id: profile.id,
            name: profile.name || prev.user.name,
            email: session.user.email || prev.user.email,
            role: profile.role || 'user',
            status: profile.status || 'active',
            isBlocked: Boolean(profile.is_blocked),
            isAdmin: isMaster,
            storeName: profile.store_name || prev.user.storeName,
            storePhone: profile.store_phone || prev.user.storePhone,
            storeEmail: profile.store_email || prev.user.storeEmail,
            storeDocument: profile.store_document || prev.user.storeDocument,
            storeCity: profile.store_city || prev.user.storeCity,
            defaultPixKey: profile.default_pix_key || prev.user.defaultPixKey,
          }
        }));
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Automatically sync dashboard data to localStorage whenever it changes
  useEffect(() => {
    if (authSession?.isAuthenticated) {
      StorageService.saveDashboardData(dashboardData);
    }
  }, [dashboardData, authSession]);

  const handleToggleTheme = () => {
    setIsDark(!isDark);
  };

  const handleResetData = () => {
    setDashboardData(initialDashboardData);
    StorageService.saveDashboardData(initialDashboardData);
  };

  const handleSelectProduct = (product: TopProductItem) => {
    setSelectedProduct(product);
  };

  const handleSaveNewOrder = (order: any) => {
    setActiveTab('sales');
  };

  const handleUpdateProfile = async (updatedUser: UserProfile) => {
    setDashboardData(prev => {
      const updated = {
        ...prev,
        user: updatedUser,
      };
      StorageService.saveDashboardData(updated);
      return updated;
    });

    if (isSupabaseConfigured()) {
      try {
        await DbService.syncUserProfile(updatedUser);
      } catch (err) {
        console.warn('Erro ao atualizar perfil:', err);
      }
    }
  };

  const handleRestoreBackup = (restoredData: AppDashboardData) => {
    setDashboardData(restoredData);
    StorageService.saveDashboardData(restoredData);
  };

  const handleLoginSuccess = (user: UserProfile, session: UserAuthSession) => {
    setDashboardData(prev => ({
      ...prev,
      user,
    }));
    setAuthSession(session);
    setAuthErrorNotice(null);
    setActiveTab('home');
  };

  const handleLogout = async () => {
    if (isSupabaseConfigured()) {
      try {
        await supabase.auth.signOut();
      } catch (err) {
        console.error(err);
      }
    }
    StorageService.resetAllData();
    setAuthSession(null);
    setDashboardData(initialDashboardData);
  };

  const handleMarkAllNotificationsRead = () => {
    setDashboardData(prev => ({
      ...prev,
      notifications: prev.notifications.map(n => ({ ...n, isRead: true })),
    }));
  };

  // If user is not authenticated, show the Login / Onboarding screen
  if (!authSession || !authSession.isAuthenticated) {
    return (
      <LoginRegisterView
        currentUser={dashboardData.user}
        initialErrorNotice={authErrorNotice}
        onLoginSuccess={handleLoginSuccess}
      />
    );
  }

  return (
    <div className={`app-container min-h-screen w-full flex flex-col font-sans transition-colors duration-200 print:bg-white print:p-0 print:m-0 print:min-h-0 print:h-auto print:block ${
      isDark ? 'bg-[#0b0f17] text-slate-100' : 'bg-[#f4f6f9] text-slate-900'
    }`}>
      {/* Top Navbar */}
      <TopNavbar
        user={dashboardData.user}
        activeTab={activeTab}
        notifications={dashboardData.notifications}
        isDark={isDark}
        onSelectTab={(tab) => setActiveTab(tab)}
        onToggleTheme={handleToggleTheme}
        onOpenNotifications={() => setIsNotificationsOpen(true)}
        onOpenNewOrderModal={() => setIsNewOrderModalOpen(true)}
      />

      {/* Main Full-Width Content View */}
      <main className="flex-1 w-full pb-16 md:pb-6 overflow-y-auto print:p-0 print:m-0 print:overflow-visible print:h-auto print:block">
        {activeTab === 'products' && (
          <ProductCatalogView
            isDark={isDark}
            onSelectProduct={handleSelectProduct}
          />
        )}

        {activeTab === 'capacity' && (
          <CapacitySimulatorView
            isDark={isDark}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileSettingsView
            user={dashboardData.user}
            fullData={dashboardData}
            onUpdateProfile={handleUpdateProfile}
            onRestoreBackup={handleRestoreBackup}
            onLogout={handleLogout}
            isDark={isDark}
            onNavigateToQuotes={() => setActiveTab('quotes')}
          />
        )}

        {activeTab === 'quotes' && (
          <QuoteGeneratorView
            user={dashboardData.user}
            isDark={isDark}
            onConvertOrder={() => setActiveTab('sales')}
          />
        )}

        {activeTab === 'calculator' && (
          <PricingCalculatorView
            isDark={isDark}
            user={dashboardData.user}
            onSaveAsProduct={() => setActiveTab('products')}
            onOpenPosWithItem={() => setActiveTab('pos')}
            onOpenQuoteWithItem={() => setActiveTab('quotes')}
          />
        )}

        {activeTab === 'pos' && (
          <PosExpressView
            isDark={isDark}
            user={dashboardData.user}
            onNavigateToProducts={() => setActiveTab('products')}
          />
        )}

        {activeTab === 'sales' && (
          <SalesOrdersView
            isDark={isDark}
          />
        )}

        {activeTab === 'home' && (
          <DashboardView
            isDark={isDark}
            user={dashboardData.user}
            onNavigateTab={(t) => setActiveTab(t)}
          />
        )}

        {activeTab === 'clients' && (
          <ClientsManagementView
            isDark={isDark}
          />
        )}

        {activeTab === 'downtime' && (
          <DowntimeMaintenanceView
            data={dashboardData.downtimeMaintenance}
            printer={dashboardData.printer}
            isDark={isDark}
          />
        )}

        {activeTab === 'reports' && (
          <ReportsView
            data={dashboardData}
            isDark={isDark}
          />
        )}

        {activeTab === 'admin' && (
          <AdminLicenseManagerView
            isDark={isDark}
          />
        )}
      </main>

      {/* Fixed Bottom Tab Bar for Mobile viewports */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 no-print print:hidden">
        <BottomTabBar
          activeTab={activeTab}
          onSelectTab={(tab) => setActiveTab(tab)}
          theme={isDark ? 'dark' : 'light'}
        />
      </div>

      {/* Modals */}
      <NotificationsModal
        isOpen={isNotificationsOpen}
        onClose={() => setIsNotificationsOpen(false)}
        notifications={dashboardData.notifications}
        onMarkAllAsRead={handleMarkAllNotificationsRead}
        onNavigateToTab={(tab) => setActiveTab(tab)}
        isDark={isDark}
      />

      <PrinterModal
        printer={dashboardData.printer}
        isOpen={isPrinterModalOpen}
        onClose={() => setIsPrinterModalOpen(false)}
        theme={isDark ? 'dark' : 'light'}
      />

      <DataCustomizerModal
        data={dashboardData}
        isOpen={isCustomizerOpen}
        onClose={() => setIsCustomizerOpen(false)}
        onUpdateData={setDashboardData}
        onResetData={handleResetData}
      />

      <ProductDetailModal
        product={selectedProduct}
        isOpen={!!selectedProduct}
        onClose={() => setSelectedProduct(null)}
        theme={isDark ? 'dark' : 'light'}
      />

      <NewOrderModal
        isOpen={isNewOrderModalOpen}
        onClose={() => setIsNewOrderModalOpen(false)}
        onSaveOrder={handleSaveNewOrder}
        isDark={isDark}
      />
    </div>
  );
};
