import React from 'react';
import { Wifi, Battery } from 'lucide-react';

interface StatusBarProps {
  theme?: 'dark' | 'light' | 'split';
  time?: string;
}

export const StatusBar: React.FC<StatusBarProps> = ({ 
  theme = 'split',
  time = '9:44' 
}) => {
  return (
    <div className="w-full pt-2 px-6 pb-1 select-none flex items-center justify-between z-30 relative transition-colors duration-200">
      {/* Left: Time */}
      <div className="flex items-center">
        <span className={`text-[14px] font-semibold tracking-tight ${
          theme === 'light' ? 'text-slate-900' : 'text-white'
        }`}>
          {time}
        </span>
      </div>

      {/* Dynamic Island / Notch Pill */}
      <div className="absolute left-1/2 -translate-x-1/2 top-2 h-4 w-24 bg-black/90 rounded-full flex items-center justify-end px-2 gap-1.5 shadow-sm">
        <div className="w-2 h-2 rounded-full bg-emerald-500/80 animate-ping"></div>
        <div className="w-2.5 h-2.5 rounded-full bg-slate-900 border border-slate-700"></div>
      </div>

      {/* Right: iOS Icons (Signal, Wifi, Battery) */}
      <div className="flex items-center gap-1.5">
        {/* Cellular bars */}
        <div className="flex items-end gap-[1.5px] h-3">
          <span className={`w-[2.5px] h-[4px] rounded-xs ${theme === 'light' ? 'bg-slate-900' : 'bg-white'}`} />
          <span className={`w-[2.5px] h-[6px] rounded-xs ${theme === 'light' ? 'bg-slate-900' : 'bg-white'}`} />
          <span className={`w-[2.5px] h-[8px] rounded-xs ${theme === 'light' ? 'bg-slate-900' : 'bg-white'}`} />
          <span className={`w-[2.5px] h-[10px] rounded-xs ${theme === 'light' ? 'bg-slate-900' : 'bg-white'}`} />
        </div>

        {/* Wifi */}
        <Wifi 
          className={`w-3.5 h-3.5 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`} 
          strokeWidth={2.5} 
        />

        {/* Battery with outline */}
        <div className="flex items-center gap-0.5">
          <div className={`w-5 h-2.5 rounded-[3px] border p-[1px] flex items-center ${
            theme === 'light' ? 'border-slate-800' : 'border-white'
          }`}>
            <div className={`h-full w-3.5 rounded-[1px] ${
              theme === 'light' ? 'bg-slate-900' : 'bg-white'
            }`} />
          </div>
          <div className={`w-[1px] h-1 rounded-r-[1px] ${
            theme === 'light' ? 'bg-slate-800' : 'bg-white'
          }`} />
        </div>
      </div>
    </div>
  );
};
