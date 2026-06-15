import { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { Operator, TrafficSignal, ActiveAlert, ParkingLot, SignalMode, LightState } from '../types';
import { initialSignals, initialAlerts, initialParkingLots } from '../data';
import { useAuth } from '../hooks/useAuth';

interface TrafficContextValue {
  operator: Operator | null;
  signals: TrafficSignal[];
  alerts: ActiveAlert[];
  parkingLots: ParkingLot[];
  toast: { message: string; type: 'success' | 'error' | 'info' } | null;
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  handleLogin: (op: Operator) => void;
  handleLogout: () => void;
  handleToggleSignalMode: (id: string, mode: SignalMode) => void;
  handleSetLightState: (id: string, state: LightState) => void;
  handleSetCycleTime: (id: string, cycleTime: number) => void;
  handleTriggerSurge: () => void;
  handleResolveAlert: (id: string) => void;
  handleAddAlert: (title: string, description: string, priority: 'Alta' | 'Media' | 'Baja', type: 'accident' | 'construction' | 'congestion') => void;
  handleTriggerLotChange: (id: string, action: 'enter' | 'leave') => void;
}

const TrafficContext = createContext<TrafficContextValue | null>(null);

export function TrafficProvider({ children }: { children: ReactNode }) {
  const { operator, login, logout } = useAuth();
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  const showToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  const [signals, setSignals] = useState<TrafficSignal[]>(initialSignals);
  const [alerts, setAlerts] = useState<ActiveAlert[]>(initialAlerts);
  const [parkingLots, setParkingLots] = useState<ParkingLot[]>(initialParkingLots);

  const handleLogin = useCallback((newOperator: Operator) => {
    login(newOperator);
    showToast(`Bienvenido, ${newOperator.name}`, 'success');
  }, [login, showToast]);

  const handleLogout = useCallback(() => {
    logout();
    showToast('Sesión cerrada', 'info');
  }, [logout, showToast]);

  const handleToggleSignalMode = useCallback((id: string, mode: SignalMode) => {
    setSignals(prev => prev.map(sig =>
      sig.id === id
        ? { ...sig, mode, ...(mode === 'Forzado' ? { currentLight: 'Red' as LightState } : {}) }
        : sig
    ));
  }, []);

  const handleSetLightState = useCallback((id: string, state: LightState) => {
    setSignals(prev => prev.map(sig =>
      sig.id === id ? { ...sig, currentLight: state, mode: 'Forzado' as SignalMode } : sig
    ));
  }, []);

  const handleSetCycleTime = useCallback((id: string, cycleTime: number) => {
    setSignals(prev => prev.map(sig =>
      sig.id === id ? { ...sig, cycleTime } : sig
    ));
  }, []);

  const handleTriggerSurge = useCallback(() => {
    setSignals(prev => prev.map(sig => ({
      ...sig,
      congestionLvl: Math.min(99, sig.congestionLvl + Math.floor(Math.random() * 15 + 5)),
    })));
  }, []);

  const handleResolveAlert = useCallback((id: string) => {
    setAlerts(prev => prev.filter(al => al.id !== id));
  }, []);

  const handleAddAlert = useCallback((
    title: string, description: string,
    priority: 'Alta' | 'Media' | 'Baja',
    type: 'accident' | 'construction' | 'congestion',
  ) => {
    const newAlert: ActiveAlert = {
      id: `AL-${Date.now().toString().slice(-3)}`,
      title, description,
      time: new Date().toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' }),
      priority,
      location: type === 'accident' ? 'Cusco Centro' : 'Vía Alterna',
      type,
      coordinates: { x: Math.floor(Math.random() * 50 + 25), y: Math.floor(Math.random() * 40 + 20) },
    };
    setAlerts(prev => [newAlert, ...prev]);
  }, []);

  const handleTriggerLotChange = useCallback((id: string, action: 'enter' | 'leave') => {
    setParkingLots(prev => prev.map(lot => {
      if (lot.id !== id) return lot;
      const change = action === 'enter' ? 1 : -1;
      const newOccupied = Math.max(0, Math.min(lot.capacity, lot.occupied + change));
      const ratio = newOccupied / lot.capacity;
      const newStatus: 'Optimal' | 'Warning' | 'Critical' =
        ratio >= 0.9 ? 'Critical' : ratio >= 0.7 ? 'Warning' : 'Optimal';
      return { ...lot, occupied: newOccupied, status: newStatus, available: lot.capacity - newOccupied };
    }));
  }, []);

  return (
    <TrafficContext.Provider value={{
      operator, signals, alerts, parkingLots, toast, showToast,
      handleLogin, handleLogout, handleToggleSignalMode, handleSetLightState,
      handleSetCycleTime, handleTriggerSurge, handleResolveAlert, handleAddAlert,
      handleTriggerLotChange,
    }}>
      {children}
      {toast && (
        <div className={`fixed bottom-6 right-6 z-[100] px-4 py-3 rounded-xl shadow-2xl border text-xs font-semibold font-sans animate-fade-in ${
          toast.type === 'success'
            ? 'bg-[#0f6e56] text-[#9aedcf] border-[#0f6e56]/40'
            : toast.type === 'error'
            ? 'bg-red-900 text-red-200 border-red-500/40'
            : 'bg-[#24272A] text-slate-200 border-[#3f4944]'
        }`}>
          {toast.message}
        </div>
      )}
    </TrafficContext.Provider>
  );
}

export function useTraffic() {
  const ctx = useContext(TrafficContext);
  if (!ctx) throw new Error('useTraffic must be used within TrafficProvider');
  return ctx;
}
