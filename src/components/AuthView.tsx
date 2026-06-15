import { FormEvent, useState } from 'react';
import { motion } from 'motion/react';
import { 
  ShieldCheck, 
  User, 
  Lock, 
  Mail, 
  Key, 
  Eye, 
  EyeOff, 
  UserPlus, 
  ShieldAlert,
  ArrowRight,
  HelpCircle,
  Hash,
  Fingerprint
} from 'lucide-react';
import { Operator } from '../types';

interface AuthViewProps {
  onLogin: (operator: Operator) => void;
}

export default function AuthView({ onLogin }: AuthViewProps) {
  const [isRegistering, setIsRegistering] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Form states
  const [emailInput, setEmailInput] = useState('');
  const [userInput, setUserInput] = useState('id_operador_01');
  const [passwordInput, setPasswordInput] = useState('cuscomoov2026');
  
  // Registration form states
  const [regName, setRegRegName] = useState('');
  const [regId, setRegId] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const handleLoginSubmit = (e: FormEvent) => {
    e.preventDefault();
    
    // Simulate a secure login sequence with custom Operator profiles depending on user id
    const mockOperator: Operator = {
      name: userInput === 'id_operador_01' ? 'Roberto Salas' : 'Claudia Mendoza',
      employeeId: userInput === 'id_operador_01' ? 'CM-0422' : 'CM-0994',
      email: userInput === 'id_operador_01' ? 'roberto.salas@cuscomoov.pe' : 'claudia.mendoza@cuscomoov.pe',
      role: userInput === 'id_operador_01' ? 'Operador Senior' : 'Administrador del Centro',
      avatarUrl: userInput === 'id_operador_01' 
        ? 'https://lh3.googleusercontent.com/aida-public/AB6AXuDd8lh-0vKD5EzNwvjLLwSd3iCKp7iFrX4nvmTYsJoYwgJn2xM7FeaxusJ5swwLQzW0yf6O4PtDJCHsQWCS3i9NYzXV5CuuEh2TyrOdecGGqVD8sy4uXbkrYAIVot9-88NGzN3m_JvgckA7SwdAW9f_-Mn0n_oEmHnyyuFG9kJIv8AUjtOHb68ykNUOPHWA5vmwESrzb9IRLb0yLpifaK8XgB_BS-oaAAG0bfm6B24hJ1aKOiPBRGQb3-BOmGgp30qdQEelb6-clGbJ'
        : 'https://lh3.googleusercontent.com/aida-public/AB6AXuCjKYZdPMo658e6bQcwo_HuE78_xhYL30CXm-0AGJhDC6aLRQb6-LsHATEueCG7wRqQFUbJueNK576nI8x0Ovakm2cwWvjOw3uWEajwomqKlAeimvcgoNUh0k9-sDFpYQsVLURNYSZHplulwf3TQvocyNp6uMiAPdXM60pw8b4UsbuKaTCcMIbFZQ4NBVPuX5seCwFHyM0HVEsiMxFFQv3nlfaRFPTGM84gEqpKO0Z7PaY7TMRlT6Q1_psw29QOmQUr33ZbAtBB9s5v'
    };

    onLogin(mockOperator);
  };

  const handleRegisterSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!acceptedTerms) {
      alert('Debe aceptar los términos y protocolos de seguridad de CuscoMoov para registrarse.');
      return;
    }

    // Build custom operador profile registration
    const registeredOperator: Operator = {
      name: regName || 'Nuevo Operador',
      employeeId: regId || 'CM-1002',
      email: regEmail || 'nuevo.operador@cuscomoov.pe',
      role: 'Operador Junior',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=256'
    };

    onLogin(registeredOperator);
  };

  return (
    <div className="relative flex-grow flex items-center justify-center p-4 min-h-[calc(100vh-120px)] animate-fade-in select-none">
      
      {/* Decorative blueprint grids in background */}
      <div className="absolute inset-0 z-0 opacity-20 pointer-events-none">
        <div className="absolute inset-0 bg-[#0a0f12] opacity-70 bg-grid-pattern" />
      </div>

      <div className="relative z-10 w-full max-w-[420px]">
        
        {/* Terminals locks headers info */}
        <div className="mb-4 text-center">
          <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-[#1c211e] border border-[#24272A] mb-5">
            <Lock className="w-3.5 h-3.5 text-primary" style={{ fill: 'currentColor' }} />
            <span className="font-mono text-[10px] font-bold text-primary uppercase tracking-widest leading-none">
              Terminal de Acceso Seguro
            </span>
          </div>
        </div>

        {/* Dynamic Card rendering toggle (Login vs Register) */}
        {!isRegistering ? (
          
          /* LOGIN SCREEN VIEW */
          <div className="bg-[#16181A]/95 backdrop-blur-xl p-8 rounded-xl border border-[#24272A] shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-primary to-transparent opacity-50" />
            
            <div className="text-center mb-6">
              <h1 className="text-[24px] font-bold text-slate-100 leading-tight">
                Iniciar Sesión
              </h1>
              <p className="text-xs text-slate-400 mt-1 max-w-[320px] mx-auto leading-relaxed">
                Ingrese sus credenciales registradas de operador para acceder al CuscoMoov.
              </p>
            </div>

            <form onSubmit={handleLoginSubmit} className="space-y-5">
              
              {/* User id input */}
              <div className="space-y-1.5">
                <label className="block font-mono text-[10px] font-bold text-slate-400 uppercase tracking-wider pl-0.5">
                  Usuario / Email
                </label>
                <div className="relative group">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4 group-focus-within:text-primary transition-colors" />
                  <input 
                    type="text" 
                    value={userInput}
                    onChange={(e) => setUserInput(e.target.value)}
                    required
                    className="w-full bg-[#0b0f0d] border border-[#24272A] rounded-lg py-2.5 pl-10 pr-4 text-xs font-mono font-medium text-slate-200 outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                  />
                </div>
              </div>

              {/* Password input */}
              <div className="space-y-1.5">
                <label className="block font-mono text-[10px] font-bold text-slate-400 uppercase tracking-wider pl-0.5">
                  Contraseña
                </label>
                <div className="relative group">
                  <Key className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4 group-focus-within:text-primary transition-colors" />
                  <input 
                    type={showPassword ? 'text' : 'password'}
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    required
                    placeholder="••••••••"
                    className="w-full bg-[#0b0f0d] border border-[#24272A] rounded-lg py-2.5 pl-10 pr-10 text-xs font-mono text-slate-200 outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Extras checkbox */}
              <div className="flex items-center justify-between text-xs py-1">
                <label className="flex items-center gap-2 cursor-pointer text-slate-400 hover:text-slate-100 transition-colors">
                  <input 
                    type="checkbox" 
                    defaultChecked
                    className="w-4 h-4 rounded border-[#24272A] bg-zinc-900 text-primary focus:ring-0 focus:ring-offset-0 cursor-pointer"
                  />
                  <span>Recordar sesión</span>
                </label>
                <a 
                  href="#" 
                  onClick={(e) => {
                    e.preventDefault();
                    alert('Por favor solicite una restauración del sistema directo a soporte@cuscomoov.gov.pe');
                  }}
                  className="text-primary hover:underline font-mono text-[10px] uppercase font-bold"
                >
                  Olvidé mi contraseña
                </a>
              </div>

              {/* CTA Trigger */}
              <button
                type="submit"
                id="btn-login-submit"
                className="w-full bg-[#0F6E56] text-[#9aedcf] border border-primary/20 py-3 rounded-lg font-sans text-xs uppercase font-bold tracking-widest hover:bg-teal-700 transition-colors flex items-center justify-center gap-1.5 shadow-lg shadow-teal-900/10"
              >
                <span>Acceder al Tablero</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

            </form>

            {/* Restrictions security info */}
            <div className="mt-6 pt-6 border-t border-[#24272A]/80 flex gap-3 text-slate-400">
              <ShieldAlert className="w-8 h-8 shrink-0 text-slate-500" />
              <p className="font-mono text-[9px] text-slate-500 uppercase leading-relaxed">
                Acceso registrado y restringido. Todas las operaciones ciber-físicas en este terminal son monitoreadas bajo el protocolo de seguridad CuscoMoov Ops.
              </p>
            </div>

            <div className="mt-5 pt-2 text-center text-xs">
              <span className="text-slate-500">¿No tiene acceso autorizado?</span>{' '}
              <button 
                onClick={() => setIsRegistering(true)}
                className="text-primary hover:underline font-bold uppercase font-mono text-[10px] ml-1"
              >
                Registrar Operador
              </button>
            </div>

          </div>
        ) : (
          
          /* REGISTRATION SCREEN VIEW */
          <div className="bg-[#16181A]/95 backdrop-blur-xl p-8 rounded-xl border border-[#24272A] shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-[#ffb95d] to-transparent opacity-50" />

            <div className="text-center mb-6">
              <h2 className="text-[20px] font-bold text-slate-100 leading-tight">
                Registro de Operador
              </h2>
              <p className="font-mono text-[10px] text-slate-500 uppercase tracking-wider mt-1">
                Credenciales de Acceso al Sistema
              </p>
            </div>

            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              
              {/* Full name input */}
              <div className="space-y-1">
                <label className="block font-mono text-[10px] font-bold text-slate-400 uppercase tracking-wider pl-0.5">
                  Nombre Completo
                </label>
                <div className="relative group">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
                  <input 
                    type="text" 
                    value={regName}
                    onChange={(e) => setRegRegName(e.target.value)}
                    required
                    placeholder="Ej. Roberto Salas"
                    className="w-full bg-[#0b0f0d] border border-[#24272A] rounded-lg py-2.5 pl-10 pr-4 text-xs font-sans text-slate-200 outline-none focus:border-primary transition-all p-0"
                  />
                </div>
              </div>

              {/* ID & Job Email split row */}
              <div className="grid grid-cols-2 gap-3.5">
                <div className="space-y-1">
                  <label className="block font-mono text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    ID Empleado
                  </label>
                  <input 
                    type="text" 
                    value={regId}
                    onChange={(e) => setRegId(e.target.value)}
                    required
                    placeholder="CM-0000"
                    className="w-full bg-[#0b0f0d] border border-[#24272A] rounded-lg py-2.5 px-3 text-xs font-mono text-slate-200 outline-none focus:border-primary transition-all"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block font-mono text-[10px] font-bold text-slate-400 uppercase tracking-wider truncate">
                    Correo Laboral
                  </label>
                  <input 
                    type="email" 
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    required
                    placeholder="user@cuscor.pe"
                    className="w-full bg-[#0b0f0d] border border-[#24272A] rounded-lg py-2.5 px-3 text-xs font-sans text-slate-200 outline-none focus:border-primary transition-all"
                  />
                </div>
              </div>

              {/* Password register input */}
              <div className="space-y-1">
                <label className="block font-mono text-[10px] font-bold text-slate-400 uppercase tracking-wider pl-0.5">
                  Contraseña del Sistema
                </label>
                <div className="relative group">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
                  <input 
                    type="password" 
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    required
                    placeholder="••••••••••••"
                    className="w-full bg-[#0b0f0d] border border-[#24272A] rounded-lg py-2.5 pl-10 pr-4 text-xs font-mono text-slate-200 outline-none focus:border-primary transition-all"
                  />
                </div>
              </div>

              {/* Security terms checkbox */}
              <div className="flex gap-2.5 py-2.5">
                <input 
                  type="checkbox" 
                  id="accepted-terms-box"
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                  required
                  className="mt-1 w-4 h-4 rounded border-[#24272A] bg-zinc-900 text-primary cursor-pointer"
                />
                <label htmlFor="accepted-terms-box" className="text-[10px] text-slate-400 leading-relaxed cursor-pointer select-none">
                  Acepto términos y protocolos de seguridad de la Red de Movilidad de Cusco. Entiendo que el uso indebido de los datos GIS conlleva sanciones.
                </label>
              </div>

              {/* CTA Register Operator */}
              <button
                type="submit"
                id="btn-register-submit"
                className="w-full bg-[#0F6E56] text-[#9aedcf] border border-primary/20 py-3 rounded-lg font-sans text-xs uppercase font-bold tracking-widest hover:bg-teal-700 transition-colors flex items-center justify-center gap-1.5 shadow-lg shadow-teal-900/10"
              >
                <span>Registrar Operador</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <div className="pt-2 text-center text-xs border-t border-[#24272A]/50">
                <span className="text-slate-500">¿Ya tiene acceso autorizado?</span>{' '}
                <button 
                  type="button"
                  onClick={() => setIsRegistering(false)}
                  className="text-primary hover:underline font-bold font-mono text-[10px]"
                >
                  Ya tengo una cuenta
                </button>
              </div>

            </form>

          </div>
        )}

      </div>
    </div>
  );
}
