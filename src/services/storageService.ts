import { AppDashboardData, UserProfile, LicenseRecord } from '../types';
import { initialDashboardData } from '../data/initialData';

const STORAGE_KEY_DATA = 'controller_3d_app_data_v1';
const STORAGE_KEY_AUTH = 'controller_3d_auth_session_v1';
const STORAGE_KEY_PRODUCTS = 'controller_3d_products_v1';
const STORAGE_KEY_CLIENTS = 'controller_3d_clients_v1';
const STORAGE_KEY_SUPPLIES = 'controller_3d_supplies_v1';
const STORAGE_KEY_ORDERS = 'controller_3d_orders_v1';
const STORAGE_KEY_QUOTES = 'controller_3d_quotes_v1';
const STORAGE_KEY_LICENSES = 'controller_3d_licenses_v1';

export interface UserAuthSession {
  isAuthenticated: boolean;
  email: string;
  name: string;
  licenseKey: string;
  licenseType: 'Vitalícia Pro' | 'Anual Pro' | 'Mensal Pro' | 'Demonstração';
  licenseActivatedAt: string;
  licenseExpiresAt?: string;
  rememberMe: boolean;
  isDemo?: boolean;
  isAdmin?: boolean;
}

const initialLicensesList: LicenseRecord[] = [
  {
    id: 'lic-1',
    key: 'CTR-3D-2026-PRO-9842',
    clientName: 'Lucas Gestor Master',
    clientEmail: 'lucas@controller3d.com',
    storeName: 'Ramaju 3D Tech',
    planType: 'Vitalícia Pro',
    status: 'Ativa',
    createdAt: '24/08/2026',
    expiresAt: 'Ilimitado (Vitalício)',
    pricePaid: 0,
    notes: 'Conta Criador / Master Admin',
  },
  {
    id: 'lic-2',
    key: 'CTR-3D-2026-ANL-4120',
    clientName: 'Studio Prototipagem Maker',
    clientEmail: 'contato@studiomaker3d.com.br',
    storeName: 'Studio Maker 3D',
    planType: 'Anual Pro',
    status: 'Ativa',
    createdAt: '15/08/2026',
    expiresAt: '15/08/2027',
    pricePaid: 497,
    notes: 'Plano Anual via Pix',
  },
  {
    id: 'lic-3',
    key: 'CTR-3D-2026-MEN-7731',
    clientName: 'Alpha Impressões 3D',
    clientEmail: 'alpha3d@gmail.com',
    storeName: 'Alpha 3D Studio',
    planType: 'Mensal Pro',
    status: 'Ativa',
    createdAt: '01/08/2026',
    expiresAt: '01/09/2026',
    pricePaid: 49.90,
    notes: 'Recorrência Mensal',
  },
  {
    id: 'lic-4',
    key: 'CTR-3D-DEMO-TEST-0001',
    clientName: 'Convidado / Em Teste',
    clientEmail: 'guest@ramajusistemas.com.br',
    storeName: 'Loja Teste Convidado',
    planType: 'Demonstração',
    status: 'Pendente',
    createdAt: '24/08/2026',
    expiresAt: '3 dias restantes',
    pricePaid: 0,
    notes: 'Acesso degustação com limites de itens',
  },
];

export const StorageService = {
  // Load Auth Session
  getAuthSession(): UserAuthSession | null {
    try {
      const data = localStorage.getItem(STORAGE_KEY_AUTH);
      if (data) {
        return JSON.parse(data);
      }
    } catch (e) {
      console.error('Error loading auth session:', e);
    }
    return null;
  },

  // Save Auth Session
  saveAuthSession(session: UserAuthSession): void {
    try {
      localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(session));
    } catch (e) {
      console.error('Error saving auth session:', e);
    }
  },

  // Clear Session (Logout)
  clearAuthSession(): void {
    try {
      localStorage.removeItem(STORAGE_KEY_AUTH);
    } catch (e) {
      console.error('Error clearing auth session:', e);
    }
  },

  // Check if current user is in demo mode
  isDemoMode(): boolean {
    const session = this.getAuthSession();
    return Boolean(session?.isDemo || session?.licenseType === 'Demonstração');
  },

  // Load Full App Data
  getDashboardData(): AppDashboardData {
    try {
      const data = localStorage.getItem(STORAGE_KEY_DATA);
      if (data) {
        return JSON.parse(data);
      }
    } catch (e) {
      console.error('Error loading dashboard data:', e);
    }
    return initialDashboardData;
  },

  // Save Full App Data
  saveDashboardData(data: AppDashboardData): void {
    try {
      localStorage.setItem(STORAGE_KEY_DATA, JSON.stringify(data));
    } catch (e) {
      console.error('Error saving dashboard data:', e);
    }
  },

  // ==========================================================================
  // LICENSES (ADMIN & CLIENTS)
  // ==========================================================================
  getLicenses(): LicenseRecord[] {
    try {
      const data = localStorage.getItem(STORAGE_KEY_LICENSES);
      if (data) {
        return JSON.parse(data);
      }
    } catch (e) {
      console.error('Error loading licenses:', e);
    }
    this.saveLicenses(initialLicensesList);
    return initialLicensesList;
  },

  saveLicenses(licenses: LicenseRecord[]): void {
    try {
      localStorage.setItem(STORAGE_KEY_LICENSES, JSON.stringify(licenses));
    } catch (e) {
      console.error('Error saving licenses:', e);
    }
  },

  generateLicenseKey(plan: 'Mensal Pro' | 'Anual Pro' | 'Vitalícia Pro'): string {
    const year = new Date().getFullYear();
    const prefix = plan === 'Vitalícia Pro' ? 'PRO' : plan === 'Anual Pro' ? 'ANL' : 'MEN';
    const rand = Math.floor(1000 + Math.random() * 9000);
    return `CTR-3D-${year}-${prefix}-${rand}`;
  },

  activateLicenseKey(key: string): { success: boolean; message: string; record?: LicenseRecord } {
    const cleanKey = key.trim().toUpperCase();
    const licenses = this.getLicenses();
    const found = licenses.find(l => l.key.toUpperCase() === cleanKey);

    if (found) {
      if (found.status === 'Suspensa') {
        return { success: false, message: 'Esta licença foi suspensa pelo administrador.' };
      }
      found.status = 'Ativa';
      this.saveLicenses(licenses);
      return { success: true, message: `Licença ${found.planType} ativada com sucesso!`, record: found };
    }

    // If key has valid format CTR-3D-..., accept and create record
    if (/^CTR-3D-\d{4}-(PRO|ANL|MEN)-\d{4}$/.test(cleanKey)) {
      const isPro = cleanKey.includes('PRO');
      const isAnl = cleanKey.includes('ANL');
      const plan: LicenseRecord['planType'] = isPro ? 'Vitalícia Pro' : isAnl ? 'Anual Pro' : 'Mensal Pro';
      
      const newRecord: LicenseRecord = {
        id: `lic-${Date.now()}`,
        key: cleanKey,
        clientName: 'Licença Ativada',
        clientEmail: 'usuario@ativado.com',
        storeName: 'Minha Loja 3D',
        planType: plan,
        status: 'Ativa',
        createdAt: new Date().toLocaleDateString('pt-BR'),
        expiresAt: isPro ? 'Ilimitado (Vitalício)' : isAnl ? '1 ano' : '30 dias',
        pricePaid: isPro ? 790 : isAnl ? 497 : 49.90,
      };

      licenses.unshift(newRecord);
      this.saveLicenses(licenses);
      return { success: true, message: `Licença ${plan} ativada com sucesso!`, record: newRecord };
    }

    return { success: false, message: 'Chave de licença inválida. Verifique o código e tente novamente.' };
  },

  // Export full backup as JSON file
  exportBackupFile(data: AppDashboardData): void {
    if (this.isDemoMode()) {
      alert('A exportação e restauração de backup completo é um recurso exclusivo dos planos PRO.');
      return;
    }

    try {
      const backup = {
        exportedAt: new Date().toISOString(),
        version: '1.0.0',
        system: 'Controller 3D',
        data,
      };
      const jsonStr = JSON.stringify(backup, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `backup_controller3d_${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error('Error exporting backup:', e);
    }
  },

  // Import backup from JSON
  importBackupData(jsonString: string): AppDashboardData | null {
    if (this.isDemoMode()) {
      alert('A restauração de backup é um recurso exclusivo dos planos PRO.');
      return null;
    }

    try {
      const parsed = JSON.parse(jsonString);
      if (parsed && parsed.data) {
        this.saveDashboardData(parsed.data);
        return parsed.data;
      }
    } catch (e) {
      console.error('Error importing backup:', e);
    }
    return null;
  },

  // Reset user data only (keeps auth session key)
  resetUserDataOnly(): void {
    try {
      localStorage.removeItem(STORAGE_KEY_DATA);
      localStorage.removeItem('controller_3d_products_v2');
      localStorage.removeItem('controller_3d_clients_v2');
      localStorage.removeItem('controller_3d_filaments_v2');
      localStorage.removeItem('controller_3d_packaging_v2');
      localStorage.removeItem('controller_3d_hardware_v2');
      localStorage.removeItem('controller_3d_sales_v2');
      localStorage.removeItem('controller_3d_quotes_v2');
      localStorage.removeItem('controller_3d_notifications_v2');
    } catch (e) {
      console.error('Error resetting user data:', e);
    }
  },

  // Reset all local storage (Full cleanup on logout / forced revocation)
  resetAllData(): void {
    try {
      localStorage.removeItem(STORAGE_KEY_DATA);
      localStorage.removeItem(STORAGE_KEY_AUTH);
      localStorage.removeItem(STORAGE_KEY_PRODUCTS);
      localStorage.removeItem(STORAGE_KEY_CLIENTS);
      localStorage.removeItem(STORAGE_KEY_SUPPLIES);
      localStorage.removeItem(STORAGE_KEY_ORDERS);
      localStorage.removeItem(STORAGE_KEY_QUOTES);
      localStorage.removeItem('controller_3d_products_v2');
      localStorage.removeItem('controller_3d_clients_v2');
      localStorage.removeItem('controller_3d_filaments_v2');
      localStorage.removeItem('controller_3d_packaging_v2');
      localStorage.removeItem('controller_3d_hardware_v2');
      localStorage.removeItem('controller_3d_sales_v2');
      localStorage.removeItem('controller_3d_quotes_v2');
      localStorage.removeItem('controller_3d_notifications_v2');
    } catch (e) {
      console.error('Error resetting data:', e);
    }
  }
};
