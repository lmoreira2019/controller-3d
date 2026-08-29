import React from 'react';
import { 
  Bell, 
  X, 
  Check, 
  AlertTriangle, 
  Clock, 
  Package, 
  CheckCheck, 
  ArrowRight,
  Info,
  Layers,
  FileText
} from 'lucide-react';
import { SystemNotification, TabKey } from '../types';

interface NotificationsModalProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: SystemNotification[];
  onMarkAllAsRead: () => void;
  onNavigateToTab: (tab: TabKey) => void;
  isDark: boolean;
}

export const NotificationsModal: React.FC<NotificationsModalProps> = ({
  isOpen,
  onClose,
  notifications,
  onMarkAllAsRead,
  onNavigateToTab,
  isDark,
}) => {
  if (!isOpen) return null;

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-end p-4 sm:p-6 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div 
        className="w-full max-w-md mt-12 bg-[#111827] border border-slate-700 rounded-3xl p-5 text-white shadow-2xl relative space-y-4 max-h-[85vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-amber-500/20 text-amber-400">
              <Bell className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold tracking-tight">Notificações do Sistema</h3>
            {unreadCount > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-amber-500 text-slate-950 text-[10px] font-extrabold font-mono">
                {unreadCount} novas
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={onMarkAllAsRead}
                className="text-[11px] text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                <span>Marcar lidas</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1 rounded-lg text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Notifications List */}
        <div className="space-y-2.5 max-h-[70vh] overflow-y-auto pr-1">
          {notifications.length === 0 ? (
            <div className="text-center py-8 text-slate-500 text-xs">
              <Check className="w-8 h-8 mx-auto mb-2 text-slate-600" />
              <p>Nenhuma notificação no momento. Tudo operando normalmente!</p>
            </div>
          ) : (
            notifications.map((notif) => (
              <div
                key={notif.id}
                className={`p-3.5 rounded-xl border transition-all ${
                  notif.type === 'warning'
                    ? 'bg-rose-950/40 border-rose-800/60'
                    : notif.type === 'alert'
                    ? 'bg-amber-950/40 border-amber-800/60'
                    : 'bg-[#1e293b] border-slate-700/80'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1">
                    <span className="text-xs font-bold text-slate-200 block">
                      {notif.title}
                    </span>
                    <p className="text-[11px] text-slate-300 leading-relaxed">
                      {notif.message}
                    </p>
                    <span className="text-[9px] font-mono text-slate-400 block pt-1">
                      {notif.timestamp}
                    </span>
                  </div>
                </div>

                {/* Quick Action Button */}
                {notif.linkTab && (
                  <div className="mt-2.5 pt-2 border-t border-slate-800/80 flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        onNavigateToTab(notif.linkTab!);
                        onClose();
                      }}
                      className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-400 hover:text-amber-300 text-[10px] font-bold transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      <span>Verificar agora</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
