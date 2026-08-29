import React, { useState } from 'react';
import { X, Activity, Flame, Box, Disc, Pause, Play, RotateCcw, CheckCircle2, ChevronRight, Plus, Minus } from 'lucide-react';
import { PrinterTelemetry } from '../types';

interface PrinterModalProps {
  printer: PrinterTelemetry;
  isOpen: boolean;
  onClose: () => void;
  theme?: 'dark' | 'light';
}

export const PrinterModal: React.FC<PrinterModalProps> = ({
  printer,
  isOpen,
  onClose,
  theme = 'dark',
}) => {
  if (!isOpen) return null;

  const [isPrinting, setIsPrinting] = useState(true);
  const [nozzleTemp, setNozzleTemp] = useState(printer.nozzleTemp);
  const [bedTemp, setBedTemp] = useState(printer.bedTemp);
  const [activeSlot, setActiveSlot] = useState(1);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-700/90 rounded-3xl max-w-lg w-full p-5 sm:p-6 text-white shadow-2xl relative max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <Box className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold">{printer.name}</h2>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-mono font-bold border border-emerald-500/30">
                  {isPrinting ? 'IMPRIMINDO' : 'PAUSADA'}
                </span>
              </div>
              <p className="text-[11px] text-slate-400">{printer.model} • IP: {printer.ipAddress}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Current Job Status */}
        <div className="my-4 p-3.5 rounded-xl bg-slate-950/90 border border-slate-800/80">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="text-slate-200 font-semibold truncate max-w-[240px]">
              {printer.currentPrintJob.fileName}
            </span>
            <span className="text-emerald-400 font-mono font-bold">
              {printer.currentPrintJob.progressPercentage}%
            </span>
          </div>

          {/* Progress bar */}
          <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden mb-2">
            <div
              className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full rounded-full transition-all duration-300 shadow-sm shadow-emerald-500/50"
              style={{ width: `${printer.currentPrintJob.progressPercentage}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span>Camada: {printer.currentPrintJob.layerCurrent}/{printer.currentPrintJob.layerTotal}</span>
            <span>{printer.currentPrintJob.remainingTime}</span>
          </div>

          {/* Pause / Resume Controls */}
          <div className="mt-3 pt-2.5 border-t border-slate-800 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsPrinting(!isPrinting)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                isPrinting
                  ? 'bg-amber-600/80 hover:bg-amber-500 text-white'
                  : 'bg-emerald-600 hover:bg-emerald-500 text-white'
              }`}
            >
              {isPrinting ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isPrinting ? 'Pausar Impressão' : 'Retomar Impressão'}</span>
            </button>
          </div>
        </div>

        {/* Telemetry Gauges with Temperature Adjusters */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/60">
            <div className="flex items-center justify-between text-xs text-rose-400 mb-1">
              <span className="flex items-center gap-1.5 font-semibold">
                <Flame className="w-4 h-4" /> Bico (Nozzle)
              </span>
            </div>
            <p className="text-xl font-bold font-mono text-white">
              {nozzleTemp}°C <span className="text-xs text-slate-400 font-normal">/ {printer.targetNozzleTemp}°C</span>
            </p>
            <div className="flex items-center gap-1 mt-2">
              <button
                type="button"
                onClick={() => setNozzleTemp(prev => Math.max(180, prev - 5))}
                className="px-2 py-0.5 rounded bg-slate-700 text-slate-200 text-xs font-bold hover:bg-slate-600"
              >
                -5°C
              </button>
              <button
                type="button"
                onClick={() => setNozzleTemp(prev => Math.min(300, prev + 5))}
                className="px-2 py-0.5 rounded bg-slate-700 text-slate-200 text-xs font-bold hover:bg-slate-600"
              >
                +5°C
              </button>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/60">
            <div className="flex items-center justify-between text-xs text-amber-400 mb-1">
              <span className="flex items-center gap-1.5 font-semibold">
                <Activity className="w-4 h-4" /> Mesa Térmica
              </span>
            </div>
            <p className="text-xl font-bold font-mono text-white">
              {bedTemp}°C <span className="text-xs text-slate-400 font-normal">/ {printer.targetBedTemp}°C</span>
            </p>
            <div className="flex items-center gap-1 mt-2">
              <button
                type="button"
                onClick={() => setBedTemp(prev => Math.max(40, prev - 5))}
                className="px-2 py-0.5 rounded bg-slate-700 text-slate-200 text-xs font-bold hover:bg-slate-600"
              >
                -5°C
              </button>
              <button
                type="button"
                onClick={() => setBedTemp(prev => Math.min(100, prev + 5))}
                className="px-2 py-0.5 rounded bg-slate-700 text-slate-200 text-xs font-bold hover:bg-slate-600"
              >
                +5°C
              </button>
            </div>
          </div>
        </div>

        {/* AMS Lite Loaded Filaments */}
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
            AMS Lite (Slots de Filamento)
          </h4>
          <div className="grid grid-cols-4 gap-2">
            {printer.loadedFilaments.map((fil) => (
              <button
                key={fil.slot}
                type="button"
                onClick={() => setActiveSlot(fil.slot)}
                className={`p-2 rounded-xl border text-center transition-all cursor-pointer ${
                  activeSlot === fil.slot
                    ? 'bg-slate-800 border-emerald-500 shadow-md ring-1 ring-emerald-500/50'
                    : 'bg-slate-950/60 border-slate-800 hover:bg-slate-800/50'
                }`}
              >
                <div className="flex justify-center mb-1">
                  <div
                    className="w-4 h-4 rounded-full border border-white/30 shadow-sm"
                    style={{ backgroundColor: fil.colorHex }}
                  />
                </div>
                <p className="text-[10px] font-bold truncate text-slate-200">{fil.type}</p>
                <p className="text-[9px] text-emerald-400 font-mono font-bold">{fil.remainingPercentage}%</p>
              </button>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="mt-5 pt-3 border-t border-slate-800 flex justify-between items-center">
          <span className="text-[11px] text-emerald-400 font-medium flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> Conexão MQTT Ativa (Bambu Cloud)
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-md shadow-emerald-900/30 cursor-pointer"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
