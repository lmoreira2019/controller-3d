import React from 'react';
import { AppDashboardData, TopProductItem } from '../types';
import { MonthlySummaryCard } from './cards/MonthlySummaryCard';
import { EstimatedProfitCard } from './cards/EstimatedProfitCard';
import { DailyProductivityCard } from './cards/DailyProductivityCard';
import { DowntimeMaintenanceCard } from './cards/DowntimeMaintenanceCard';
import { TopProductsCard } from './cards/TopProductsCard';

interface DashboardViewProps {
  data: AppDashboardData;
  theme: 'dark' | 'light';
  isSplitColumn?: boolean;
  onSelectProduct?: (product: TopProductItem) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  data,
  theme,
  isSplitColumn = false,
  onSelectProduct,
}) => {
  const isDark = theme === 'dark';

  return (
    <div
      className={`w-full p-3 sm:p-4 space-y-3.5 transition-colors duration-200 ${
        isDark ? 'bg-[#0d1117] text-slate-100' : 'bg-[#f4f6f9] text-slate-900'
      } ${isSplitColumn ? 'text-[13px]' : ''}`}
    >
      {/* 1. Resumo Mensal */}
      <MonthlySummaryCard data={data.monthlySummary} theme={theme} />

      {/* 2. Lucro Estimado */}
      <EstimatedProfitCard data={data.estimatedProfit} theme={theme} />

      {/* 3. Produtividade Diária */}
      <DailyProductivityCard data={data.dailyProductivity} theme={theme} />

      {/* 4. Ociosidade & Manutenção */}
      <DowntimeMaintenanceCard data={data.downtimeMaintenance} theme={theme} />

      {/* 5. Top Produtos */}
      <TopProductsCard 
        products={data.topProducts} 
        theme={theme} 
        onSelectProduct={onSelectProduct} 
      />

      {/* Bottom padding for tab bar clearance */}
      <div className="h-6" />
    </div>
  );
};
