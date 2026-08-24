import React from 'react';
import { AppDashboardData, TopProductItem } from '../types';
import { MonthlySummaryCard } from './cards/MonthlySummaryCard';
import { EstimatedProfitCard } from './cards/EstimatedProfitCard';
import { DailyProductivityCard } from './cards/DailyProductivityCard';
import { DowntimeMaintenanceCard } from './cards/DowntimeMaintenanceCard';
import { TopProductsCard } from './cards/TopProductsCard';
import { Printer, Plus, FileText, Sparkles, Box, CheckCircle2 } from 'lucide-react';

interface DashboardGridProps {
  data: AppDashboardData;
  isDark: boolean;
  onSelectProduct: (product: TopProductItem) => void;
  onOpenPrinterModal: () => void;
  onNavigateToTab: (tab: any) => void;
}

export const DashboardGrid: React.FC<DashboardGridProps> = ({
  data,
  isDark,
  onSelectProduct,
  onOpenPrinterModal,
  onNavigateToTab,
}) => {
  const theme = isDark ? 'dark' : 'light';

  return (
    <div className="space-y-5 p-4 sm:p-6 max-w-7xl mx-auto">
      {/* Quick Status Banner */}
      <div className={`p-4 rounded-2xl border transition-all flex flex-wrap items-center justify-between gap-4 ${
        isDark 
          ? 'bg-gradient-to-r from-emerald-950/40 via-slate-900 to-slate-900 border-emerald-500/20' 
          : 'bg-gradient-to-r from-emerald-50 via-white to-slate-50 border-emerald-200'
      }`}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-500 flex items-center justify-center">
            <Printer className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold">
                {data.printer.name} • {data.printer.status}
              </h3>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-500 font-mono font-bold">
                {data.printer.currentPrintJob.progressPercentage}% CONCLUÍDO
              </span>
            </div>
            <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Trabalho atual: <strong className="text-emerald-500">{data.printer.currentPrintJob.fileName}</strong> ({data.printer.currentPrintJob.remainingTime})
            </p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenPrinterModal}
            className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-900/30 transition-all cursor-pointer flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Telemetria em Tempo Real</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigateToTab('sales')}
            className={`px-3.5 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
              isDark ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700' : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200'
            }`}
          >
            + Nova Venda
          </button>
        </div>
      </div>

      {/* Grid of the 5 Main Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {/* Card 1: Resumo Mensal */}
        <div className="flex flex-col">
          <MonthlySummaryCard data={data.monthlySummary} theme={theme} />
        </div>

        {/* Card 2: Lucro Estimado */}
        <div className="flex flex-col">
          <EstimatedProfitCard data={data.estimatedProfit} theme={theme} />
        </div>

        {/* Card 4: Ociosidade & Manutenção */}
        <div className="flex flex-col">
          <DowntimeMaintenanceCard data={data.downtimeMaintenance} theme={theme} />
        </div>

        {/* Card 3: Produtividade Diária (Takes 2 cols on lg) */}
        <div className="lg:col-span-2 flex flex-col">
          <DailyProductivityCard data={data.dailyProductivity} theme={theme} />
        </div>

        {/* Card 5: Top Produtos */}
        <div className="flex flex-col">
          <TopProductsCard 
            products={data.topProducts} 
            theme={theme} 
            onSelectProduct={onSelectProduct} 
          />
        </div>
      </div>
    </div>
  );
};
