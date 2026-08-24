import React, { useRef } from 'react';
import { AppDashboardData, DisplayMode, TabKey, TopProductItem } from '../types';
import { Header } from './Header';
import { DashboardView } from './DashboardView';
import { TabViews } from './TabViews';
import { StatusBar } from './StatusBar';
import { BottomTabBar } from './BottomTabBar';

interface SplitScreenLayoutProps {
  data: AppDashboardData;
  displayMode: DisplayMode;
  activeTab: TabKey;
  onSelectTab: (tab: TabKey) => void;
  onToggleTheme: () => void;
  onOpenPrinterModal: () => void;
  onOpenCustomizer: () => void;
  onSelectProduct?: (product: TopProductItem) => void;
}

export const SplitScreenLayout: React.FC<SplitScreenLayoutProps> = ({
  data,
  displayMode,
  activeTab,
  onSelectTab,
  onToggleTheme,
  onOpenPrinterModal,
  onOpenCustomizer,
  onSelectProduct,
}) => {
  const leftScrollRef = useRef<HTMLDivElement>(null);
  const rightScrollRef = useRef<HTMLDivElement>(null);
  const isSyncingRef = useRef<boolean>(false);

  // Synchronized scrolling for the two columns in split-screen mode
  const handleLeftScroll = () => {
    if (isSyncingRef.current) return;
    if (leftScrollRef.current && rightScrollRef.current) {
      isSyncingRef.current = true;
      rightScrollRef.current.scrollTop = leftScrollRef.current.scrollTop;
      requestAnimationFrame(() => {
        isSyncingRef.current = false;
      });
    }
  };

  const handleRightScroll = () => {
    if (isSyncingRef.current) return;
    if (leftScrollRef.current && rightScrollRef.current) {
      isSyncingRef.current = true;
      leftScrollRef.current.scrollTop = rightScrollRef.current.scrollTop;
      requestAnimationFrame(() => {
        isSyncingRef.current = false;
      });
    }
  };

  // If single dark mode is selected
  if (displayMode === 'dark') {
    return (
      <div className="flex flex-col h-full w-full bg-[#0d1117] text-white relative overflow-hidden">
        <StatusBar theme="dark" />
        <Header
          user={data.user}
          printer={data.printer}
          theme="dark"
          displayMode={displayMode}
          onToggleTheme={onToggleTheme}
          onOpenPrinterModal={onOpenPrinterModal}
          onOpenCustomizer={onOpenCustomizer}
        />
        <div className="flex-1 overflow-y-auto overscroll-contain">
          {activeTab === 'home' ? (
            <DashboardView 
              data={data} 
              theme="dark" 
              onSelectProduct={onSelectProduct} 
            />
          ) : (
            <TabViews
              activeTab={activeTab}
              data={data}
              theme="dark"
              onBackToHome={() => onSelectTab('home')}
              onSelectProduct={onSelectProduct}
            />
          )}
        </div>
        <BottomTabBar
          activeTab={activeTab}
          onSelectTab={onSelectTab}
          theme="dark"
        />
      </div>
    );
  }

  // If single light mode is selected
  if (displayMode === 'light') {
    return (
      <div className="flex flex-col h-full w-full bg-[#f4f6f9] text-slate-900 relative overflow-hidden">
        <StatusBar theme="light" />
        <Header
          user={data.user}
          printer={data.printer}
          theme="light"
          displayMode={displayMode}
          onToggleTheme={onToggleTheme}
          onOpenPrinterModal={onOpenPrinterModal}
          onOpenCustomizer={onOpenCustomizer}
        />
        <div className="flex-1 overflow-y-auto overscroll-contain">
          {activeTab === 'home' ? (
            <DashboardView 
              data={data} 
              theme="light" 
              onSelectProduct={onSelectProduct} 
            />
          ) : (
            <TabViews
              activeTab={activeTab}
              data={data}
              theme="light"
              onBackToHome={() => onSelectTab('home')}
              onSelectProduct={onSelectProduct}
            />
          )}
        </div>
        <BottomTabBar
          activeTab={activeTab}
          onSelectTab={onSelectTab}
          theme="light"
        />
      </div>
    );
  }

  // Split-Screen Mode
  return (
    <div className="flex flex-col h-full w-full bg-slate-950 relative overflow-hidden">
      <StatusBar theme="split" />

      <div className="flex-1 flex w-full relative overflow-hidden">
        {/* Left Column: Dark Theme */}
        <div className="w-1/2 flex flex-col border-r border-slate-700/80 bg-[#0d1117] relative">
          <Header
            user={data.user}
            printer={data.printer}
            theme="dark"
            displayMode={displayMode}
            onToggleTheme={onToggleTheme}
            onOpenPrinterModal={onOpenPrinterModal}
            onOpenCustomizer={onOpenCustomizer}
            isCompact={true}
          />
          <div
            ref={leftScrollRef}
            onScroll={handleLeftScroll}
            className="flex-1 overflow-y-auto overscroll-contain"
          >
            {activeTab === 'home' ? (
              <DashboardView 
                data={data} 
                theme="dark" 
                isSplitColumn={true} 
                onSelectProduct={onSelectProduct} 
              />
            ) : (
              <TabViews
                activeTab={activeTab}
                data={data}
                theme="dark"
                onBackToHome={() => onSelectTab('home')}
                onSelectProduct={onSelectProduct}
              />
            )}
          </div>
        </div>

        {/* Vertical Split Indicator Line */}
        <div className="absolute left-1/2 -translate-x-1/2 top-0 bottom-0 pointer-events-none z-10 flex flex-col items-center justify-center">
          <div className="h-full w-[2px] bg-gradient-to-b from-emerald-500 via-teal-400 to-emerald-500 shadow-[0_0_8px_rgba(0,174,66,0.8)] opacity-90" />
          <div className="absolute top-1/2 -translate-y-1/2 px-2.5 py-1 rounded-full bg-slate-900 text-emerald-400 border border-emerald-500/40 text-[10px] font-mono font-bold tracking-wider shadow-xl flex items-center gap-1 backdrop-blur-md">
            <span>SPLIT SCREEN</span>
          </div>
        </div>

        {/* Right Column: Light Theme */}
        <div className="w-1/2 flex flex-col bg-[#f4f6f9] relative">
          <Header
            user={data.user}
            printer={data.printer}
            theme="light"
            displayMode={displayMode}
            onToggleTheme={onToggleTheme}
            onOpenPrinterModal={onOpenPrinterModal}
            onOpenCustomizer={onOpenCustomizer}
            isCompact={true}
          />
          <div
            ref={rightScrollRef}
            onScroll={handleRightScroll}
            className="flex-1 overflow-y-auto overscroll-contain"
          >
            {activeTab === 'home' ? (
              <DashboardView 
                data={data} 
                theme="light" 
                isSplitColumn={true} 
                onSelectProduct={onSelectProduct} 
              />
            ) : (
              <TabViews
                activeTab={activeTab}
                data={data}
                theme="light"
                onBackToHome={() => onSelectTab('home')}
                onSelectProduct={onSelectProduct}
              />
            )}
          </div>
        </div>
      </div>

      <BottomTabBar
        activeTab={activeTab}
        onSelectTab={onSelectTab}
        theme="dark"
      />
    </div>
  );
};
