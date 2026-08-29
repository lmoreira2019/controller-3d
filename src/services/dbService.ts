import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { 
  ProductItemData, 
  ClientData, 
  FilamentSupplyItem, 
  PackagingSupplyItem, 
  HardwareSupplyItem, 
  SalesOrderItem, 
  QuoteData, 
  UserProfile, 
  SystemNotification,
  AdminProfileRecord
} from '../types';
import { 
  initialProductsList, 
  initialClientsList, 
  initialFilamentsList, 
  initialPackagingList, 
  initialHardwareList, 
  initialSalesList,
  demoProductsList,
  demoClientsList,
  demoFilamentsList,
  demoSalesList
} from '../data/initialData';

const STORAGE_KEYS = {
  PRODUCTS: 'controller_3d_products_v2',
  CLIENTS: 'controller_3d_clients_v2',
  FILAMENTS: 'controller_3d_filaments_v2',
  PACKAGING: 'controller_3d_packaging_v2',
  HARDWARE: 'controller_3d_hardware_v2',
  SALES: 'controller_3d_sales_v2',
  QUOTES: 'controller_3d_quotes_v2',
  NOTIFICATIONS: 'controller_3d_notifications_v2',
};

export const DbService = {
  // ============================================================================
  // PRODUCTS
  // ============================================================================
  async getProducts(): Promise<ProductItemData[]> {
    if (isSupabaseConfigured()) {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { data, error } = await supabase
            .from('products')
            .select('*')
            .order('created_at', { ascending: false });

          if (!error && data) {
            const mapped: ProductItemData[] = data.map(row => ({
              id: row.id,
              name: row.name,
              category: row.category,
              timeHours: Number(row.time_hours) || 0,
              weightGrams: Number(row.weight_grams) || 0,
              accessoryCost: Number(row.accessory_cost) || 0,
              cost: Number(row.cost) || 0,
              priceB2B: Number(row.price_b2b) || 0,
              priceB2C: Number(row.price_b2c) || 0,
              stock: row.stock || 0,
              filamentType: row.filament_type || 'PLA',
            }));
            localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(mapped));
            return mapped;
          }
        }
      } catch (err) {
        console.warn('Supabase getProducts error, falling back to local storage:', err);
      }
    }

    try {
      const local = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
      if (local) return JSON.parse(local);
    } catch (e) {
      console.error(e);
    }
    return initialProductsList;
  },

  async saveProduct(product: ProductItemData): Promise<ProductItemData> {
    if (isSupabaseConfigured()) {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const payload = {
            user_id: user.id,
            name: product.name,
            category: product.category,
            time_hours: product.timeHours,
            weight_grams: product.weightGrams,
            accessory_cost: product.accessoryCost,
            cost: product.cost,
            price_b2b: product.priceB2B,
            price_b2c: product.priceB2C,
            stock: product.stock || 0,
            filament_type: product.filamentType || 'PLA',
            updated_at: new Date().toISOString(),
          };

          // If UUID format, update, otherwise insert
          const isUuid = /^[0-9a-fA-F-]{36}$/.test(product.id);
          if (isUuid) {
            const { data, error } = await supabase
              .from('products')
              .update(payload)
              .eq('id', product.id)
              .select()
              .single();
            if (!error && data) return product;
          } else {
            const { data, error } = await supabase
              .from('products')
              .insert(payload)
              .select()
              .single();
            if (!error && data) {
              product.id = data.id;
            }
          }
        }
      } catch (err) {
        console.warn('Supabase saveProduct error:', err);
      }
    }

    // Save locally
    const current = await this.getProducts();
    const existingIndex = current.findIndex(p => p.id === product.id);
    let updated: ProductItemData[];
    if (existingIndex >= 0) {
      updated = [...current];
      updated[existingIndex] = product;
    } else {
      updated = [product, ...current];
    }
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(updated));
    return product;
  },

  async deleteProduct(id: string): Promise<boolean> {
    if (isSupabaseConfigured()) {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user && /^[0-9a-fA-F-]{36}$/.test(id)) {
          await supabase.from('products').delete().eq('id', id);
        }
      } catch (err) {
        console.warn('Supabase deleteProduct error:', err);
      }
    }

    const current = await this.getProducts();
    const filtered = current.filter(p => p.id !== id);
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(filtered));
    return true;
  },

  // ============================================================================
  // CLIENTS
  // ============================================================================
  async getClients(): Promise<ClientData[]> {
    if (isSupabaseConfigured()) {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { data, error } = await supabase
            .from('clients')
            .select(`
              *,
              client_contacts (
                id,
                contact_date,
                note
              )
            `)
            .order('created_at', { ascending: false });

          if (!error && data) {
            const mapped: ClientData[] = data.map(row => ({
              id: row.id,
              name: row.name,
              category: row.category || 'Geral',
              address: row.address || '',
              neighborhood: row.neighborhood || '',
              storeLink: row.store_link || '',
              status: row.status || 'Oportunidade',
              phone: row.phone || '',
              email: row.email || '',
              document: row.document || '',
              city: row.city || '',
              generalNotes: row.general_notes || '',
              ordersCount: row.orders_count || 0,
              totalSpent: Number(row.total_spent) || 0,
              lastContactDate: row.last_contact_date || '',
              lastContactDaysAgo: '0d',
              contactHistory: (row.client_contacts || []).map((c: any) => ({
                date: c.contact_date,
                note: c.note,
              })),
            }));
            localStorage.setItem(STORAGE_KEYS.CLIENTS, JSON.stringify(mapped));
            return mapped;
          }
        }
      } catch (err) {
        console.warn('Supabase getClients error:', err);
      }
    }

    try {
      const local = localStorage.getItem(STORAGE_KEYS.CLIENTS);
      if (local) return JSON.parse(local);
    } catch (e) {
      console.error(e);
    }
    return initialClientsList;
  },

  async saveClient(client: ClientData): Promise<ClientData> {
    if (isSupabaseConfigured()) {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const payload = {
            user_id: user.id,
            name: client.name,
            category: client.category,
            address: client.address,
            neighborhood: client.neighborhood,
            store_link: client.storeLink,
            status: client.status,
            phone: client.phone || '',
            email: client.email || '',
            document: client.document || '',
            city: client.city || '',
            general_notes: client.generalNotes,
            orders_count: client.ordersCount || 0,
            total_spent: client.totalSpent || 0,
            last_contact_date: client.lastContactDate ? new Date(client.lastContactDate).toISOString().slice(0, 10) : null,
            updated_at: new Date().toISOString(),
          };

          const isUuid = /^[0-9a-fA-F-]{36}$/.test(client.id);
          if (isUuid) {
            await supabase.from('clients').update(payload).eq('id', client.id);
          } else {
            const { data } = await supabase.from('clients').insert(payload).select().single();
            if (data) client.id = data.id;
          }
        }
      } catch (err) {
        console.warn('Supabase saveClient error:', err);
      }
    }

    const current = await this.getClients();
    const existingIndex = current.findIndex(c => c.id === client.id);
    let updated: ClientData[];
    if (existingIndex >= 0) {
      updated = [...current];
      updated[existingIndex] = client;
    } else {
      updated = [client, ...current];
    }
    localStorage.setItem(STORAGE_KEYS.CLIENTS, JSON.stringify(updated));
    return client;
  },

  async deleteClient(id: string): Promise<boolean> {
    if (isSupabaseConfigured()) {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user && /^[0-9a-fA-F-]{36}$/.test(id)) {
          await supabase.from('clients').delete().eq('id', id);
        }
      } catch (err) {
        console.warn('Supabase deleteClient error:', err);
      }
    }

    const current = await this.getClients();
    const filtered = current.filter(c => c.id !== id);
    localStorage.setItem(STORAGE_KEYS.CLIENTS, JSON.stringify(filtered));
    return true;
  },

  // ============================================================================
  // SUPPLIES (FILAMENTS, PACKAGING, HARDWARE)
  // ============================================================================
  async getFilaments(): Promise<FilamentSupplyItem[]> {
    if (isSupabaseConfigured()) {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { data, error } = await supabase
            .from('filaments')
            .select('*')
            .order('created_at', { ascending: false });

          if (!error && data) {
            const mapped: FilamentSupplyItem[] = data.map(row => ({
              id: row.id,
              brand: row.brand,
              materialType: row.material_type,
              colorName: row.color_name,
              colorHex: row.color_hex,
              weightTotalGrams: Number(row.weight_total_grams),
              weightRemainingGrams: Number(row.weight_remaining_grams),
              minStockAlertGrams: Number(row.min_stock_alert_grams),
              pricePaid: Number(row.price_paid),
              costPerGram: Number(row.cost_per_gram),
              supplier: row.supplier || '',
              purchaseDate: row.purchase_date || '',
              amsSlot: row.ams_slot,
              status: row.status,
            }));
            localStorage.setItem(STORAGE_KEYS.FILAMENTS, JSON.stringify(mapped));
            return mapped;
          }
        }
      } catch (err) {
        console.warn('Supabase getFilaments error:', err);
      }
    }

    try {
      const local = localStorage.getItem(STORAGE_KEYS.FILAMENTS);
      if (local) return JSON.parse(local);
    } catch (e) {
      console.error(e);
    }
    return initialFilamentsList;
  },

  async saveFilament(item: FilamentSupplyItem): Promise<FilamentSupplyItem> {
    if (isSupabaseConfigured()) {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const payload = {
            user_id: user.id,
            brand: item.brand,
            material_type: item.materialType,
            color_name: item.colorName,
            color_hex: item.colorHex,
            weight_total_grams: item.weightTotalGrams,
            weight_remaining_grams: item.weightRemainingGrams,
            min_stock_alert_grams: item.minStockAlertGrams,
            price_paid: item.pricePaid,
            cost_per_gram: item.costPerGram,
            supplier: item.supplier,
            ams_slot: item.amsSlot || null,
            status: item.status,
            updated_at: new Date().toISOString(),
          };

          const isUuid = /^[0-9a-fA-F-]{36}$/.test(item.id);
          if (isUuid) {
            await supabase.from('filaments').update(payload).eq('id', item.id);
          } else {
            const { data } = await supabase.from('filaments').insert(payload).select().single();
            if (data) item.id = data.id;
          }
        }
      } catch (err) {
        console.warn('Supabase saveFilament error:', err);
      }
    }

    const current = await this.getFilaments();
    const existingIndex = current.findIndex(f => f.id === item.id);
    let updated: FilamentSupplyItem[];
    if (existingIndex >= 0) {
      updated = [...current];
      updated[existingIndex] = item;
    } else {
      updated = [item, ...current];
    }
    localStorage.setItem(STORAGE_KEYS.FILAMENTS, JSON.stringify(updated));
    return item;
  },

  async deleteFilament(id: string): Promise<boolean> {
    if (isSupabaseConfigured()) {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user && /^[0-9a-fA-F-]{36}$/.test(id)) {
          await supabase.from('filaments').delete().eq('id', id);
        }
      } catch (err) {
        console.warn('Supabase deleteFilament error:', err);
      }
    }

    const current = await this.getFilaments();
    const filtered = current.filter(f => f.id !== id);
    localStorage.setItem(STORAGE_KEYS.FILAMENTS, JSON.stringify(filtered));
    return true;
  },

  async getPackaging(): Promise<PackagingSupplyItem[]> {
    try {
      const local = localStorage.getItem(STORAGE_KEYS.PACKAGING);
      if (local) return JSON.parse(local);
    } catch (e) {
      console.error(e);
    }
    return initialPackagingList;
  },

  async savePackaging(items: PackagingSupplyItem[]): Promise<void> {
    localStorage.setItem(STORAGE_KEYS.PACKAGING, JSON.stringify(items));
  },

  async getHardware(): Promise<HardwareSupplyItem[]> {
    try {
      const local = localStorage.getItem(STORAGE_KEYS.HARDWARE);
      if (local) return JSON.parse(local);
    } catch (e) {
      console.error(e);
    }
    return initialHardwareList;
  },

  async saveHardware(items: HardwareSupplyItem[]): Promise<void> {
    localStorage.setItem(STORAGE_KEYS.HARDWARE, JSON.stringify(items));
  },

  // ============================================================================
  // SALES / ORDERS
  // ============================================================================
  async getSales(): Promise<SalesOrderItem[]> {
    if (isSupabaseConfigured()) {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { data, error } = await supabase
            .from('sales_orders')
            .select('*')
            .order('created_at', { ascending: false });

          if (!error && data) {
            const mapped: SalesOrderItem[] = data.map(row => ({
              id: row.order_number || row.id,
              client: row.client_name,
              item: row.item_description,
              filament: row.filament_type || '',
              grams: row.grams || '',
              printHours: row.print_hours || '',
              value: `R$ ${Number(row.total_value).toFixed(2).replace('.', ',')}`,
              status: row.status,
              date: row.date_formatted || 'Hoje',
              payment: row.payment_method || 'Pix',
            }));
            localStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify(mapped));
            return mapped;
          }
        }
      } catch (err) {
        console.warn('Supabase getSales error:', err);
      }
    }

    try {
      const local = localStorage.getItem(STORAGE_KEYS.SALES);
      if (local) return JSON.parse(local);
    } catch (e) {
      console.error(e);
    }
    return initialSalesList;
  },

  async saveSales(sales: SalesOrderItem[]): Promise<void> {
    localStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify(sales));
  },

  async saveSale(sale: SalesOrderItem): Promise<SalesOrderItem> {
    if (isSupabaseConfigured()) {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const numericVal = parseFloat(sale.value.replace('R$', '').replace('.', '').replace(',', '.').trim()) || 0;
          const payload = {
            user_id: user.id,
            order_number: sale.id,
            client_name: sale.client,
            item_description: sale.item,
            filament_type: sale.filament,
            grams: sale.grams,
            print_hours: sale.printHours,
            total_value: numericVal,
            status: sale.status,
            payment_method: sale.payment,
            date_formatted: sale.date,
            updated_at: new Date().toISOString(),
          };
          await supabase.from('sales_orders').insert(payload);
        }
      } catch (err) {
        console.warn('Supabase saveSale error:', err);
      }
    }

    const current = await this.getSales();
    const updated = [sale, ...current.filter(s => s.id !== sale.id)];
    localStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify(updated));
    return sale;
  },

  async deleteSale(id: string): Promise<void> {
    if (isSupabaseConfigured()) {
      try {
        await supabase.from('sales_orders').delete().eq('order_number', id);
      } catch (err) {
        console.warn('Supabase deleteSale error:', err);
      }
    }
    const current = await this.getSales();
    const updated = current.filter(s => s.id !== id);
    localStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify(updated));
  },

  // ============================================================================
  // PROFILES / USER MANAGEMENT (MASTER ADMIN & AUTH)
  // ============================================================================
  async getAllProfiles(): Promise<AdminProfileRecord[]> {
    if (isSupabaseConfigured()) {
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .order('created_at', { ascending: false });

        if (!error && data) {
          return data.map((row: any) => ({
            id: row.id,
            name: row.name || 'Sem Nome',
            email: row.email || '',
            storeName: row.store_name || 'Sem Loja',
            role: row.role || 'user',
            status: (row.status || (row.is_blocked ? 'blocked' : 'active')) as any,
            isBlocked: Boolean(row.is_blocked),
            blockedReason: row.blocked_reason || '',
            licenseKey: row.license_key || '',
            licenseType: row.license_type || 'Demonstração',
            licenseStatus: row.license_status || 'active',
            createdAt: row.created_at ? new Date(row.created_at).toLocaleDateString('pt-BR') : '',
            updatedAt: row.updated_at ? new Date(row.updated_at).toLocaleDateString('pt-BR') : '',
          }));
        }
      } catch (err) {
        console.warn('Erro ao buscar perfis do Supabase:', err);
      }
    }
    return [];
  },

  async toggleBlockProfile(
    profileId: string, 
    isBlocked: boolean, 
    reason: string = 'Bloqueado pelo administrador'
  ): Promise<{ success: boolean; message: string }> {
    if (!isSupabaseConfigured()) {
      return { success: false, message: 'Supabase não está configurado.' };
    }

    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          is_blocked: isBlocked,
          status: isBlocked ? 'blocked' : 'active',
          blocked_reason: isBlocked ? reason : '',
          blocked_at: isBlocked ? new Date().toISOString() : null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', profileId);

      if (error) {
        return { success: false, message: error.message };
      }

      return { 
        success: true, 
        message: isBlocked ? 'Usuário bloqueado com sucesso!' : 'Usuário desbloqueado com sucesso!' 
      };
    } catch (err: any) {
      return { success: false, message: err?.message || 'Erro ao alterar status de bloqueio.' };
    }
  },

  async deleteProfile(profileId: string): Promise<{ success: boolean; message: string }> {
    if (!isSupabaseConfigured()) {
      return { success: false, message: 'Supabase não está configurado.' };
    }

    try {
      const { error } = await supabase
        .from('profiles')
        .delete()
        .eq('id', profileId);

      if (error) {
        return { success: false, message: error.message };
      }

      return { success: true, message: 'Perfil de usuário excluído com sucesso!' };
    } catch (err: any) {
      return { success: false, message: err?.message || 'Erro ao excluir perfil.' };
    }
  },

  async updateProfilePlan(
    profileId: string, 
    planType: 'Vitalícia Pro' | 'Anual Pro' | 'Mensal Pro' | 'Demonstração',
    licenseKey?: string
  ): Promise<{ success: boolean; message: string }> {
    if (!isSupabaseConfigured()) {
      return { success: false, message: 'Supabase não está configurado.' };
    }

    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          license_type: planType,
          license_key: licenseKey || (planType === 'Vitalícia Pro' ? 'CTR-3D-PRO-LIFETIME' : `CTR-3D-${Date.now()}`),
          license_status: 'active',
          updated_at: new Date().toISOString(),
        })
        .eq('id', profileId);

      if (error) {
        return { success: false, message: error.message };
      }

      return { success: true, message: `Plano atualizado para ${planType}!` };
    } catch (err: any) {
      return { success: false, message: err?.message || 'Erro ao atualizar plano.' };
    }
  },

  async syncUserProfile(user: UserProfile): Promise<boolean> {
    if (!isSupabaseConfigured()) return false;
    try {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      if (!authUser) return false;

      await supabase.from('profiles').upsert({
        id: authUser.id,
        name: user.name,
        email: user.email,
        avatar_initial: user.avatarInitial || 'M',
        avatar_color: user.avatarColor || '#F59E0B',
        store_name: user.storeName,
        store_slogan: user.storeSlogan || '',
        store_phone: user.storePhone || '',
        store_email: user.storeEmail || '',
        store_document: user.storeDocument || '',
        store_city: user.storeCity || '',
        store_address: user.storeAddress || '',
        store_logo_url: user.storeLogoUrl || '',
        default_pix_key: user.defaultPixKey || '',
        default_warranty_terms: user.defaultWarrantyTerms || '',
        default_care_instructions: user.defaultCareInstructions || '',
        default_delivery_days: user.defaultDeliveryDays || 5,
        updated_at: new Date().toISOString(),
      });
      return true;
    } catch (err) {
      console.warn('Erro ao sincronizar perfil no Supabase:', err);
      return false;
    }
  },

  // ============================================================================
  // POPULATE DEMO DATA (FOR TESTING / DEMO PURPOSES)
  // ============================================================================
  async loadDemoData(): Promise<void> {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(demoProductsList));
    localStorage.setItem(STORAGE_KEYS.CLIENTS, JSON.stringify(demoClientsList));
    localStorage.setItem(STORAGE_KEYS.FILAMENTS, JSON.stringify(demoFilamentsList));
    localStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify(demoSalesList));
  },

  // ============================================================================
  // CLEAR ALL DATA
  // ============================================================================
  async clearAllData(): Promise<void> {
    localStorage.removeItem(STORAGE_KEYS.PRODUCTS);
    localStorage.removeItem(STORAGE_KEYS.CLIENTS);
    localStorage.removeItem(STORAGE_KEYS.FILAMENTS);
    localStorage.removeItem(STORAGE_KEYS.PACKAGING);
    localStorage.removeItem(STORAGE_KEYS.HARDWARE);
    localStorage.removeItem(STORAGE_KEYS.SALES);
    localStorage.removeItem(STORAGE_KEYS.QUOTES);
    localStorage.removeItem(STORAGE_KEYS.NOTIFICATIONS);
  }
};
