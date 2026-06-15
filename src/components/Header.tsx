import { useState } from 'react';
import { 
  Network, 
  Bell, 
  User, 
  ShieldCheck, 
  CheckCircle,
  AlertTriangle 
} from 'lucide-react';
import { Operator, ActiveAlert } from '../types';

interface HeaderProps {
  operator: Operator | null;
  alerts: ActiveAlert[];
  setSection: (section: 'dashboard' | 'signals' | 'parking' | 'reports' | 'auth') => void;
}

export default function Header({ operator, alerts, setSection }: HeaderProps) {
  const [unreadNotifications, setUnreadNotifications] = useState(true);
  const [isOpenNotifications, setIsOpenNotifications] = useState(false);

  return (
    <header className="fixed top-0 left-0 w-full z-50 flex justify-between items-center px-4 bg-[#16181A]/90 backdrop-blur-xl h-[48px] border-b border-[#24272A] shadow-none">
      
      {/* Brand Logo & Active Node */}
      <div 
        className="flex items-center gap-2 cursor-pointer group"
        onClick={() => setSection('dashboard')}
      >
        <Network className="text-[#0F6E56] w-6 h-6 transition-transform duration-300 group-hover:rotate-45" />
        <span className="text-lg font-black tracking-tighter text-[#0F6E56] uppercase select-none">
          CuscoMoov
        </span>
        <span className="hidden sm:inline-block bg-[#0f6e56]/15 hover:bg-[#0f6e56]/25 border border-[#0f6e56]/30 px-2 py-0.5 rounded text-[10px] text-primary uppercase font-mono font-semibold tracking-widest ml-1 transition-colors">
          Terminal Regional
        </span>
      </div>

      {/* Persistent Status & Quick Actions */}
      <div className="flex items-center gap-4 relative">
        
        {/* Status indicator */}
        <div className="hidden lg:flex items-center gap-2 px-3 py-1 rounded bg-[#0b0f0d] border border-[#24272A]">
          <CheckCircle className="text-primary w-3.5 h-3.5" />
          <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500">
            Nodo Activo PE-01
          </span>
          <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
        </div>

        {/* Notifications Popover */}
        <div className="relative">
          <button
            id="btn-alerts-toggle"
            onClick={() => {
              setIsOpenNotifications(!isOpenNotifications);
              setUnreadNotifications(false);
            }}
            className="relative cursor-pointer opacity-80 hover:opacity-100 transition-opacity p-1 hover:bg-zinc-800 rounded bg-transparent"
          >
            <Bell className="text-slate-400 w-5 h-5 pointer-events-none" />
            {unreadNotifications && (
              <span className="absolute top-0 right-0 w-2 h-2 bg-[#ffb95d] rounded-full border border-[#16181A]" />
            )}
          </button>

          {/* Notifications dropdown menu */}
          {isOpenNotifications && (
            <div className="absolute right-0 mt-3 w-80 bg-[#16181A] border border-[#24272A] rounded-xl shadow-2xl z-50 overflow-hidden">
              <div className="p-3 bg-[#0c0d0e] border-b border-[#24272A] flex justify-between items-center">
                <span className="text-xs uppercase tracking-wider font-bold text-slate-400">
                  Alertas de Tránsito
                </span>
                <span className="bg-[#ffdad4] text-[#690005] px-1.5 py-0.5 rounded text-[9px] font-mono font-bold uppercase">
                  {alerts.length} eventos
                </span>
              </div>
              <div className="divide-y divide-[#24272A]/50 max-h-64 overflow-y-auto">
                {alerts.map((alert) => (
                  <div 
                    key={alert.id}
                    onClick={() => {
                      setIsOpenNotifications(false);
                      setSection('dashboard');
                    }}
                    className="p-3 hover:bg-zinc-800/40 transition-colors cursor-pointer flex gap-3.5 items-start"
                  >
                    <AlertTriangle className={`w-4 h-4 mt-0.5 shrink-0 ${
                      alert.priority === 'Alta' ? 'text-red-400' : 'text-amber-400'
                    }`} />
                    <div className="flex flex-col min-w-0">
                      <span className="text-[11px] font-medium text-slate-200 truncate">
                        {alert.title}
                      </span>
                      <span className="text-[10px] text-slate-500 line-clamp-2 mt-0.5">
                        {alert.description}
                      </span>
                      <span className="text-[9px] font-mono text-zinc-500 mt-1 uppercase text-right leading-none">
                        {alert.time}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="p-2 bg-[#0c0d0e] text-center border-t border-[#24272A]">
                <button 
                  onClick={() => {
                    setIsOpenNotifications(false);
                    setSection('dashboard');
                  }}
                  className="text-[11px] text-primary hover:underline font-medium"
                >
                  Ver todos los incidentes
                </button>
              </div>
            </div>
          )}
        </div>

        {/* User Profile Trigger button */}
        <div 
          id="btn-header-profile"
          onClick={() => setSection('auth')}
          className="flex items-center gap-2 group cursor-pointer border-l border-[#24272A] pl-3"
        >
          {operator?.avatarUrl ? (
            <img 
              src={operator.avatarUrl} 
              alt={operator.name} 
              className="w-7 h-7 rounded-full border border-zinc-700 object-cover group-hover:border-primary transition-colors"
            />
          ) : (
            <div className="w-7 h-7 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center group-hover:border-[#0F6E56] transition-all">
              <User className="w-4 h-4 text-slate-400" />
            </div>
          )}
          {operator && (
            <div className="hidden lg:flex flex-col text-left">
              <span className="text-[11px] font-medium text-slate-300 truncate max-w-[100px] leading-tight group-hover:text-white transition-colors">
                {operator.name.split(' ')[0]}
              </span>
              <span className="text-[9px] text-[#0f6e56] font-semibold tracking-wider font-mono">
                SECURE
              </span>
            </div>
          )}
        </div>

      </div>
    </header>
  );
}
