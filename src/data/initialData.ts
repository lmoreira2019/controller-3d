import { 
  AppDashboardData, 
  ProductItemData, 
  ClientData, 
  FilamentSupplyItem, 
  PackagingSupplyItem, 
  HardwareSupplyItem, 
  SalesOrderItem 
} from '../types';

// ==============================================================================
// 1. DADOS INICIAIS LIMPOS (PADRÃO PARA PRODUÇÃO / NOVO USUÁRIO)
// ==============================================================================
export const cleanDashboardData: AppDashboardData = {
  user: {
    name: 'Operador Maker',
    email: '',
    avatarInitial: 'M',
    avatarColor: '#F59E0B',
    role: 'Gestor & Operador 3D',
    storeName: 'Minha Loja 3D',
    storeSlogan: 'Impressão 3D, Decoração & Prototipagem Maker Ágil',
    storePhone: '',
    storeEmail: '',
    storeDocument: '',
    storeCity: '',
    storeAddress: '',
    storeLogoUrl: '',
    defaultPixKey: '',
    defaultWarrantyTerms: 'Garantia de 30 dias contra delaminação de camadas ou defeitos de fabricação na extrusão.',
    defaultCareInstructions: 'Peças em PLA não devem ser expostas a temperaturas superiores a 60°C ou luz solar direta contínua no interior de veículos.',
    defaultDeliveryDays: 5,
  },
  printer: {
    name: 'Impressora Principal',
    model: 'FDM 3D Printer',
    status: 'Online',
    ipAddress: '192.168.1.100',
    nozzleTemp: 0,
    targetNozzleTemp: 0,
    bedTemp: 0,
    targetBedTemp: 0,
    speedPercentage: 100,
    currentPrintJob: {
      fileName: 'Pronto para imprimir',
      progressPercentage: 0,
      remainingTime: '0 min',
      layerCurrent: 0,
      layerTotal: 0,
    },
    loadedFilaments: []
  },
  notifications: [
    {
      id: 'notif-welcome',
      title: '🚀 Bem-vindo ao Controller 3D!',
      message: 'Sistema pronto para uso. Comece cadastrando seus filamentos, produtos no catálogo e novos clientes.',
      type: 'success',
      timestamp: 'Agora',
      isRead: false,
      linkTab: 'products',
    }
  ],
  monthlySummary: {
    period: 'Mês Atual',
    revenueRaw: 'R$ 0,00',
    costFormatted: 'R$ 0,00',
    revenueGrowth: 0,
    costGrowth: 0
  },
  estimatedProfit: {
    revenueFormatted: 'R$ 0,00',
    profitPercentage: 0,
    isPositive: true,
    marginDescription: 'Nenhuma venda registrada ainda'
  },
  dailyProductivity: {
    currentHours: 0,
    goalHours: 120,
    periodLabel: 'Meta Mensal',
    chartDays: [
      { day: 'Seg', hours: 0, date: '1' },
      { day: 'Ter', hours: 0, date: '2' },
      { day: 'Qua', hours: 0, date: '3' },
      { day: 'Qui', hours: 0, date: '4' },
      { day: 'Sex', hours: 0, date: '5' },
      { day: 'Sáb', hours: 0, date: '6' },
      { day: 'Dom', hours: 0, date: '7' }
    ]
  },
  downtimeMaintenance: {
    idleTimeFormatted: '0h 00m',
    idleCostFormatted: 'R$ 0,00',
    nextMaintenanceDays: 30,
    maintenancePart: 'Bico Extrusor',
    maintenancePercentage: 0
  },
  topProducts: []
};

// ==============================================================================
// 2. LISTAS INICIAIS LIMPAS PARA CADA MÓDULO
// ==============================================================================
export const initialProductsList: ProductItemData[] = [];
export const initialClientsList: ClientData[] = [];
export const initialFilamentsList: FilamentSupplyItem[] = [];
export const initialPackagingList: PackagingSupplyItem[] = [];
export const initialHardwareList: HardwareSupplyItem[] = [];
export const initialSalesList: SalesOrderItem[] = [];

// ==============================================================================
// 3. DADOS DE DEMONSTRAÇÃO (OPCIONAIS PARA PREVIEW OU TESTE)
// ==============================================================================
export const demoProductsList: ProductItemData[] = [
  {
    id: 'p1',
    name: 'Sagrada Familia 70%',
    category: 'Religiosa',
    timeHours: 4.5,
    weightGrams: 88,
    accessoryCost: 0.00,
    cost: 8.85,
    priceB2B: 35.38,
    priceB2C: 70.76,
  },
  {
    id: 'p2',
    name: 'Foto Frame - onda',
    category: 'Foto',
    timeHours: 1.0,
    weightGrams: 21,
    accessoryCost: 0.00,
    cost: 2.11,
    priceB2B: 8.44,
    priceB2C: 16.88,
  },
  {
    id: 'p3',
    name: 'Foto Frame - Minimalista',
    category: 'Foto',
    timeHours: 0.8,
    weightGrams: 13,
    accessoryCost: 0.00,
    cost: 1.31,
    priceB2B: 5.23,
    priceB2C: 10.46,
  },
  {
    id: 'p4',
    name: 'Copo café Personalizavel',
    category: 'Chaveiro',
    timeHours: 1.5,
    weightGrams: 19,
    accessoryCost: 0.25,
    cost: 2.17,
    priceB2B: 8.66,
    priceB2C: 17.32,
  },
  {
    id: 'p5',
    name: 'Mini Trex Articulado',
    category: 'Articulado',
    timeHours: 1.5,
    weightGrams: 30,
    accessoryCost: 0.00,
    cost: 3.02,
    priceB2B: 12.06,
    priceB2C: 24.12,
  },
  {
    id: 'p6',
    name: 'Mini Capivara Crochet',
    category: 'Articulado',
    timeHours: 5.0,
    weightGrams: 72,
    accessoryCost: 0.00,
    cost: 7.25,
    priceB2B: 29.00,
    priceB2C: 58.00,
  }
];

export const demoClientsList: ClientData[] = [
  {
    id: 'c1',
    name: 'Padaria Central',
    category: 'Lanches',
    address: 'Rua das Flores, 142',
    neighborhood: 'Centro',
    storeLink: 'https://instagram.com/padariacentral',
    status: 'Relacionamento',
    lastContactDate: '03/07/2026',
    lastContactDaysAgo: '1d',
    generalNotes: 'Prefere pagar no pix, dono só atende de manhã.',
    ordersCount: 0,
    contactHistory: [
      { date: '03/07/2026', note: 'Apresentei catálogo de suportes de precificação e chaveiros.' }
    ]
  },
  {
    id: 'c2',
    name: 'Studio Criativo Tech',
    category: 'Empresa B2B',
    address: 'Av. Paulista, 1000 - Sala 42',
    neighborhood: 'Bela Vista',
    storeLink: 'https://studiocriativo.tech',
    status: 'Cliente Ativo',
    lastContactDate: '04/07/2026',
    lastContactDaysAgo: '0d',
    generalNotes: 'Pedidos mensais recorrentes de brindes corporativos.',
    ordersCount: 18,
    contactHistory: [
      { date: '04/07/2026', note: 'Fechado lote de 50 chaveiros personalizados.' }
    ]
  }
];

export const demoFilamentsList: FilamentSupplyItem[] = [
  {
    id: 'fil-1',
    brand: 'Bambu Lab',
    materialType: 'PLA Matte',
    colorName: 'Bambu Verde',
    colorHex: '#00AE42',
    weightTotalGrams: 1000,
    weightRemainingGrams: 850,
    minStockAlertGrams: 200,
    pricePaid: 95.00,
    costPerGram: 0.095,
    supplier: 'Loja Oficial Bambu',
    purchaseDate: '15/10/2023',
    amsSlot: 1,
    status: 'Disponível',
  },
  {
    id: 'fil-2',
    brand: 'PrintaLot',
    materialType: 'PLA',
    colorName: 'Preto Fosco',
    colorHex: '#1E293B',
    weightTotalGrams: 1000,
    weightRemainingGrams: 420,
    minStockAlertGrams: 250,
    pricePaid: 85.00,
    costPerGram: 0.085,
    supplier: 'Mercado Livre',
    purchaseDate: '02/10/2023',
    amsSlot: 2,
    status: 'Disponível',
  }
];

export const demoSalesList: SalesOrderItem[] = [
  {
    id: '#VND-8941',
    client: 'Studio Criativo Tech',
    item: '10x Chaveiro Gato (MultiColor)',
    filament: 'PLA Bambu Verde + Preto',
    grams: '280g',
    printHours: '7h 00m',
    value: 'R$ 189,00',
    status: 'Imprimindo',
    date: 'Hoje, 09:15',
    payment: 'Pix (Confirmado)'
  },
  {
    id: '#VND-8940',
    client: 'Lucas Gabriel',
    item: '2x Suporte Notebook PETG',
    filament: 'PETG Reforçado',
    grams: '290g',
    printHours: '6h 30m',
    value: 'R$ 99,80',
    status: 'Concluído',
    date: 'Hoje, 08:30',
    payment: 'Cartão de Crédito'
  }
];

// O padrão exportado para o sistema inicial é a estrutura limpa
export const initialDashboardData: AppDashboardData = cleanDashboardData;
