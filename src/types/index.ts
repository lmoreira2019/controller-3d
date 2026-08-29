export interface UserProfile {
  id?: string;
  name: string;
  email: string;
  avatarInitial: string;
  avatarColor?: string;
  role: string;
  status?: 'active' | 'blocked' | 'suspended' | 'deleted';
  isBlocked?: boolean;
  blockedReason?: string;
  storeName: string;
  storeSlogan?: string;
  storePhone: string;
  storeEmail: string;
  storeDocument: string;
  storeCity: string;
  storeAddress?: string;
  storeLogoUrl?: string;
  defaultPixKey: string;
  defaultWarrantyTerms: string;
  defaultCareInstructions: string;
  defaultDeliveryDays: number;
  isDemo?: boolean;
  isAdmin?: boolean;
  licenseKey?: string;
  licenseType?: 'Vitalícia Pro' | 'Anual Pro' | 'Mensal Pro' | 'Demonstração';
  licenseExpiresAt?: string;
  licenseStatus?: 'active' | 'suspended' | 'expired';
}

export interface AdminProfileRecord {
  id: string;
  name: string;
  email: string;
  storeName: string;
  role: string;
  status: 'active' | 'blocked' | 'suspended' | 'deleted';
  isBlocked: boolean;
  blockedReason?: string;
  licenseKey?: string;
  licenseType?: 'Vitalícia Pro' | 'Anual Pro' | 'Mensal Pro' | 'Demonstração';
  licenseStatus?: 'active' | 'suspended' | 'expired';
  createdAt?: string;
  updatedAt?: string;
}

export interface LicenseRecord {
  id: string;
  key: string;
  clientName: string;
  clientEmail: string;
  storeName: string;
  planType: 'Mensal Pro' | 'Anual Pro' | 'Vitalícia Pro' | 'Demonstração';
  status: 'Ativa' | 'Pendente' | 'Expirada' | 'Suspensa';
  createdAt: string;
  expiresAt: string;
  pricePaid: number;
  notes?: string;
}

export interface SystemNotification {
  id: string;
  title: string;
  message: string;
  type: 'warning' | 'alert' | 'info' | 'success';
  timestamp: string;
  isRead: boolean;
  linkTab?: TabKey;
}

export interface FilamentSupplyItem {
  id: string;
  brand: string;
  materialType: 'PLA' | 'PLA Matte' | 'PLA Silk' | 'PETG' | 'ABS' | 'TPU' | 'ASA' | 'Nylon' | 'Resina' | string;
  colorName: string;
  colorHex: string;
  weightTotalGrams: number;
  weightRemainingGrams: number;
  minStockAlertGrams: number;
  pricePaid: number;
  costPerGram: number;
  supplier: string;
  purchaseDate: string;
  amsSlot?: number | null;
  status: 'Disponível' | 'Acabando' | 'Esgotado';
}

export interface PackagingSupplyItem {
  id: string;
  name: string;
  category: 'Caixa' | 'Saco' | 'Proteção' | 'Brinde' | 'Fita' | string;
  packageQuantity: number;
  packagePricePaid: number;
  unitCost: number;
  stockQuantity: number;
  minStockAlert: number;
  supplier: string;
}

export interface HardwareSupplyItem {
  id: string;
  name: string;
  category: 'Chaveiro' | 'Fixação' | 'Ímã' | 'Mecânico' | 'Outro' | string;
  packageQuantity: number;
  packagePricePaid: number;
  unitCost: number;
  stockQuantity: number;
  minStockAlert: number;
  supplier: string;
}

export interface ProductItemData {
  id: string;
  name: string;
  category: string;
  timeHours: number;
  weightGrams: number;
  accessoryCost: number;
  cost: number;
  priceB2B: number;
  priceB2C: number;
  stock?: number;
  filamentType?: string;
}

export interface ContactHistoryItem {
  date: string;
  note: string;
}

export interface ClientData {
  id: string;
  name: string;
  category: string;
  address: string;
  neighborhood: string;
  storeLink: string;
  status: 'Oportunidade' | 'Relacionamento' | 'Negociação' | 'Cliente Ativo' | 'Inativo';
  lastContactDate: string;
  lastContactDaysAgo: string;
  generalNotes: string;
  ordersCount: number;
  contactHistory: ContactHistoryItem[];
  phone?: string;
  email?: string;
  document?: string;
  city?: string;
  totalSpent?: number;
}

export interface SalesOrderItem {
  id: string;
  client: string;
  item: string;
  filament: string;
  grams: string;
  printHours: string;
  value: string;
  status: 'Imprimindo' | 'Fatiando' | 'Concluído' | 'Entregue' | 'Cancelado';
  date: string;
  payment: string;
}

export interface PrinterTelemetry {
  name: string;
  model: string;
  status: 'Online' | 'Imprimindo' | 'Ociosa' | 'Offline';
  ipAddress: string;
  nozzleTemp: number;
  targetNozzleTemp: number;
  bedTemp: number;
  targetBedTemp: number;
  speedPercentage: number;
  currentPrintJob: {
    fileName: string;
    progressPercentage: number;
    remainingTime: string;
    layerCurrent: number;
    layerTotal: number;
  };
  loadedFilaments: Array<{
    slot: number;
    type: string;
    colorHex: string;
    colorName: string;
    remainingPercentage: number;
  }>;
}

export interface QuoteItemData {
  id: string;
  description: string;
  filamentType: string;
  color: string;
  resolution: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  weightGrams?: number;
  printTimeHours?: number;
}

export interface QuoteData {
  id: string;
  quoteNumber: string;
  issueDate: string;
  validUntilDate: string;
  estimatedDeliveryDate: string;
  clientName: string;
  clientDocument?: string;
  clientPhone: string;
  clientEmail?: string;
  clientAddress?: string;
  items: QuoteItemData[];
  subtotal: number;
  discount: number;
  freightCost: number;
  totalAmount: number;
  paymentType: 'full_advance' | 'entry_50_50' | 'entry_30_70' | 'on_delivery' | 'installments';
  downPaymentPercentage: number;
  downPaymentAmount: number;
  remainingAmount: number;
  paymentStatus: 'pending' | 'entry_paid' | 'fully_paid';
  paymentMethod: 'Pix' | 'Cartão de Crédito' | 'Boleto' | 'Dinheiro';
  observations: string;
  terms: string;
}

export interface PricingCalculatorForm {
  itemName: string;
  filamentType: string;
  filamentPriceKg: number;
  printWeightGrams: number;
  printTimeHours: number;
  printTimeMinutes: number;
  energyCostKwh: number;
  printerPowerWatts: number;
  failureRatePercentage: number;
  pricingStrategy: 'competitive' | 'standard' | 'premium' | 'custom';
  markupMultiplier: number;
  desiredMarginPercentage: number;
  marketplaceFeePercentage: number;
  packagingCost: number;
  quantity: number;
}

export interface PricingCalculationResult {
  filamentCost: number;
  energyCost: number;
  failureCost: number;
  packagingCost: number;
  totalDirectCost: number;
  priceB2B: number;
  priceB2C: number;
  suggestedPrice: number;
  profitAmount: number;
  netMarginPercentage: number;
  costPerHour: number;
  costPerGram: number;
  summaryExplanation: string;
}

export interface ClientItem {
  id: string;
  name: string;
  type: 'PF' | 'PJ';
  phone: string;
  email: string;
  document?: string;
  city?: string;
  ordersCount: number;
  totalSpent: number;
  lastOrderDate: string;
  status: 'Ativo' | 'VIP' | 'Inativo';
  notes?: string;
}

export interface DowntimeMaintenanceData {
  idleTimeFormatted: string;
  idleCostFormatted: string;
  nextMaintenanceDays: number;
  maintenancePart: string;
  maintenancePercentage: number;
}

export interface TopProductItem {
  id: string;
  name: string;
  salesCount: number;
  iconName: 'cat' | 'laptop' | 'robot' | 'cube' | 'gear';
  price: string;
  filamentType: string;
  tagColor?: string;
  stock?: number;
}

export interface MonthlySummaryData {
  period: string;
  revenueRaw: string;
  costFormatted: string;
  revenueGrowth: number;
  costGrowth: number;
}

export interface EstimatedProfitData {
  revenueFormatted: string;
  profitPercentage: number;
  isPositive: boolean;
  marginDescription?: string;
}

export interface DailyProductivityData {
  currentHours: number;
  goalHours: number;
  periodLabel: string;
  chartDays: Array<{
    day: string;
    hours: number;
    date: string;
  }>;
}

export interface AppDashboardData {
  user: UserProfile;
  printer: PrinterTelemetry;
  monthlySummary: MonthlySummaryData;
  estimatedProfit: EstimatedProfitData;
  dailyProductivity: DailyProductivityData;
  downtimeMaintenance: DowntimeMaintenanceData;
  topProducts: TopProductItem[];
  notifications: SystemNotification[];
}

export type TabKey = 
  | 'calculator'
  | 'pos'
  | 'products'
  | 'clients'
  | 'sales'
  | 'quotes'
  | 'reports'
  | 'capacity'
  | 'home'
  | 'downtime'
  | 'profile'
  | 'admin';

export type DisplayMode = 'split' | 'dark' | 'light' | 'slider';
