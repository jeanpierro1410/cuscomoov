import { motion } from 'motion/react';
import { 
  Activity, 
  Sliders, 
  ParkingCircle, 
  BarChart3, 
  LogOut, 
  User, 
  ShieldAlert 
} from 'lucide-react';
import { Operator } from '../types';

interface SidebarProps {
  currentSection: 'dashboard' | 'signals' | 'parking' | 'reports' | 'auth';
  setSection: (section: 'dashboard' | 'signals' | 'parking' | 'reports' | 'auth') => void;
  operator: Operator | null;
  onLogout: () => void;
}

export default function Sidebar({ currentSection, setSection, operator, onLogout }: SidebarProps) {
  // Navigation tabs config list
  const tabs = [
    { id: 'dashboard', label: 'Tablero Principal', icon: Activity, description: 'Telemetría en vivo y alertas' },
    { id: 'signals', label: 'Semáforos', icon: Sliders, description: 'Control de ciclo y overrides' },
    { id: 'parking', label: 'Estacionamiento', icon: ParkingCircle, description: 'Ocupación de lotes y cámaras' },
    { id: 'reports', label: 'Reportes', icon: BarChart3, description: 'Análisis de tendencias' },
  ] as const;

  return (
    <>
      {/* DESKTOP SIDEBAR DRAWER */}
      <aside 
        id="desktop-drawer"
        className="hidden md:flex flex-col fixed left-0 top-[48px] h-[calc(100vh-48px)] z-40 bg-[#16181A] w-[320px] border-r border-[#24272A] transition-all duration-150 ease-in-out"
      >
        {/* Operator Profile Area */}
        <div className="p-6 border-b border-[#24272A] flex items-center gap-4">
          <div className="relative group shrink-0">
            {operator?.avatarUrl ? (
              <img 
                src={operator.avatarUrl} 
                alt="Operador" 
                className="w-12 h-12 rounded-full border-2 border-[#0F6E56] object-cover bg-zinc-800"
              />
            ) : (
              <div className="w-12 h-12 rounded-full bg-primary-container/20 flex items-center justify-center border border-[#0F6E56]/40">
                <User className="text-[#0F6E56] w-6 h-6" />
              </div>
            )}
            <div className="absolute -bottom-1 -right-1 bg-[#0F6E56] w-4.5 h-4.5 rounded-full flex items-center justify-center border border-[#16181A]">
              <div className="w-2 h-2 rounded-full bg-green-400 animate-ping" />
            </div>
          </div>

          <div className="flex flex-col min-w-0">
            <span className="font-sans text-[13px] font-semibold tracking-wide text-slate-200 truncate">
              {operator?.name || 'Invitado del Centro'}
            </span>
            <span className="font-sans text-[11px] text-slate-500 uppercase tracking-widest truncate">
              {operator?.role || 'Modo Lectura'}
            </span>
          </div>
        </div>

        {/* Navigation list */}
        <nav className="flex-1 py-4 flex flex-col gap-1 px-4">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = currentSection === tab.id;

            return (
              <button
                key={tab.id}
                id={`btn-nav-${tab.id}`}
                onClick={() => setSection(tab.id)}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-all duration-150 relative ${
                  isActive 
                    ? 'bg-[#0F6E56]/10 text-primary border-r-4 border-[#0F6E56] font-semibold' 
                    : 'text-slate-400 hover:text-slate-100 hover:bg-[#24272A]/50'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-primary' : 'text-slate-500'}`} />
                <div className="flex flex-col">
                  <span className="font-sans text-[13px] tracking-wide">{tab.label}</span>
                  <span className="font-sans text-[10px] text-slate-500 font-normal">{tab.description}</span>
                </div>
              </button>
            );
          })}
        </nav>

        {/* Footer & Actions */}
        <div className="p-4 border-t border-[#24272A] mt-auto">
          {operator ? (
            <button
              id="btn-logout"
              onClick={onLogout}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[#3f4944] text-[13px] text-on-surface-variant hover:text-error hover:border-error/50 transition-all duration-200"
            >
              <LogOut className="w-4 h-4" />
              <span>Cerrar Sesión</span>
            </button>
          ) : (
            <button
              id="sidebar-btn-login"
              onClick={() => setSection('auth')}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#0F6E56] text-white hover:bg-teal-600 transition-all text-[13px]"
            >
              <ShieldAlert className="w-4 h-4" />
              <span>Autenticar Operador</span>
            </button>
          )}
        </div>
      </aside>

      {/* MOBILE BOTTOM NAVIGATION BAR */}
      <nav 
        id="mobile-bottom-bar"
        className="md:hidden fixed bottom-0 w-full z-50 flex justify-around items-center px-2 h-16 bg-[#0A0B0C]/95 backdrop-blur-lg border-t border-[#24272A] shadow-[0_-4px_20px_rgba(0,0,0,0.5)]"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = currentSection === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => setSection(tab.id)}
              className={`flex flex-col items-center justify-center p-2 rounded-xl transition-all duration-700 min-w-16 ${
                isActive 
                  ? 'text-primary bg-[#0f6e56]/10 scale-100 font-semibold' 
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              <Icon className="w-5 h-5 mb-1" />
              <span className="font-sans text-[10px] uppercase font-bold tracking-tight">
                {tab.id === 'dashboard' ? 'En Vivo' : tab.label.split(' ')[0]}
              </span>
            </button>
          );
        })}
        
        {/* Profile/Auth Button on Mobile Bottom Nav */}
        <button
          onClick={() => setSection('auth')}
          className={`flex flex-col items-center justify-center p-2 rounded-xl transition-all duration-150 min-w-16 ${
            currentSection === 'auth' ? 'text-primary bg-[#0f6e56]/10 font-bold' : 'text-slate-400'
          }`}
        >
          <User className="w-5 h-5 mb-1" />
          <span className="font-sans text-[10px] uppercase font-bold tracking-tight">
            {operator ? 'Perfil' : 'Ingresar'}
          </span>
        </button>
      </nav>
    </>
  );
}
