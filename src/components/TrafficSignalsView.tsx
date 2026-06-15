import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sliders, 
  Search, 
  Activity, 
  Lightbulb, 
  Zap, 
  Settings, 
  AlertTriangle,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Flame,
  CheckCircle2
} from 'lucide-react';
import { TrafficSignal, SignalMode, LightState } from '../types';

interface TrafficSignalsViewProps {
  signals: TrafficSignal[];
  onToggleSignalMode: (id: string, mode: SignalMode) => void;
  onSetLightState: (id: string, state: LightState) => void;
  onSetCycleTime: (id: string, cycles: number) => void;
}

export default function TrafficSignalsView({ 
  signals, 
  onToggleSignalMode, 
  onSetLightState, 
  onSetCycleTime 
}: TrafficSignalsViewProps) {
  
  // States for filter
  const [selectedZone, setSelectedZone] = useState<'TODOS' | 'Centro Histórico' | 'San Sebastián' | 'Santiago'>('TODOS');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Manual override selected state
  const [activeOverrideSignal, setActiveOverrideSignal] = useState<TrafficSignal | null>(null);
  const [overrideCycleSlider, setOverrideCycleSlider] = useState<number>(90);

  // Filter signals list
  const filteredSignals = signals.filter((sig) => {
    const matchesZone = selectedZone === 'TODOS' || sig.zone === selectedZone;
    const matchesSearch = sig.name.toLowerCase().includes(searchQuery.toLowerCase()) || sig.id.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesZone && matchesSearch;
  });

  // KPI boxes counts
  const totalOverridesCount = signals.filter((s) => s.mode === 'Forzado').length;
  const sysIntegrityStr = totalOverridesCount > 3 ? '98.5%' : '99.8%';

  return (
    <div className="flex flex-col gap-6 w-full animate-fade-in font-sans">
      
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#24272A] pb-4">
        <div>
          <h1 className="text-[20px] font-semibold text-on-surface tracking-tight">
            Control de Red Semafórica
          </h1>
          <p className="text-slate-400 text-xs mt-1">
            Monitoreando e interceptando ciclos de luces en tiempo real. Configuración de sincronizaciones.
          </p>
        </div>

        {/* Global overriding KPIs */}
        <div className="flex gap-4">
          <div className="bg-[#16181A] border border-[#24272A] rounded-xl p-3.5 min-w-[140px] relative overflow-hidden">
            <p className="font-mono text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">
              Anulaciones Activas
            </p>
            <p className="font-mono text-[24px] font-bold text-[#ffb95d] leading-none">
              {totalOverridesCount.toString().padStart(2, '0')}
            </p>
          </div>

          <div className="bg-[#16181A] border border-[#24272A] rounded-xl p-3.5 min-w-[140px] relative overflow-hidden">
            <p className="font-mono text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">
              Integridad del Sis.
            </p>
            <p className="font-mono text-[24px] font-bold text-primary leading-none">
              {sysIntegrityStr}
            </p>
          </div>
        </div>
      </div>

      {/* Filter and search controllers */}
      <div 
        id="signals-filter-bar"
        className="flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-4 bg-[#181d1a] p-3 rounded-xl border border-[#24272A]"
      >
        <div className="flex flex-wrap items-center gap-3">
          <div className="bg-[#0b0f0d] p-1.5 rounded-lg text-slate-500">
            <SlidersHorizontal className="w-4 h-4" />
          </div>
          <span className="font-mono text-[10px] font-bold text-slate-400 uppercase tracking-widest">
            Filtro de Zona:
          </span>
          <div className="flex flex-wrap gap-1.5 ml-1">
            {(['TODOS', 'Centro Histórico', 'San Sebastián', 'Santiago'] as const).map((zone) => (
              <button
                key={zone}
                id={`btn-zone-${zone.replace(' ', '-')}`}
                onClick={() => setSelectedZone(zone)}
                className={`px-3 py-1 rounded text-[10px] font-mono font-bold uppercase transition-all ${
                  selectedZone === zone 
                    ? 'bg-primary-container text-primary font-bold border border-primary/20' 
                    : 'bg-[#16181A] text-slate-400 hover:bg-zinc-800 border border-transparent'
                }`}
              >
                {zone === 'TODOS' ? 'Todos' : zone}
              </button>
            ))}
          </div>
        </div>

        {/* Search tool */}
        <div className="relative max-w-sm">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar intersección por nombre..."
            className="w-full bg-[#16181A]/80 border border-[#24272A] rounded-lg py-1.5 pl-9 pr-4 text-xs text-slate-200 focus:outline-none focus:border-primary transition-colors"
          />
        </div>
      </div>

      {/* Signal Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredSignals.map((signal) => {
          
          return (
            <article 
              key={signal.id}
              className={`bg-[#16181A] border rounded-xl p-4 flex flex-col gap-4 relative overflow-hidden group transition-all duration-300 ${
                signal.mode === 'Forzado' 
                  ? 'border-[#ffb95d]/30 bg-[#16181A]/95 shadow-[0_0_15px_rgba(208,134,0,0.08)]' 
                  : 'border-[#24272A] hover:border-zinc-700'
              }`}
            >
              
              {/* Header card area */}
              <div className="flex justify-between items-start border-b border-[#24272A]/50 pb-3">
                <div>
                  <h3 className="text-[14px] font-bold text-slate-200">
                    {signal.name}
                  </h3>
                  <p className="font-mono text-[9px] font-bold text-slate-500 mt-1 uppercase">
                    ID: {signal.id} • {signal.zone}
                  </p>
                </div>
                
                {/* Status indicator mode */}
                <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase ${
                  signal.mode === 'Forzado' 
                    ? 'bg-[#d08600]/20 text-[#ffb95d] border border-[#d08600]/30' 
                    : signal.mode === 'Adaptativo'
                    ? 'bg-[#0f6e56]/15 text-primary border border-primary/20'
                    : 'bg-[#313633] text-slate-400 border border-transparent'
                }`}>
                  {signal.mode}
                </span>
              </div>

              {/* Central Light Indicator & Metrics */}
              <div className="flex items-center gap-6 py-1">
                
                {/* Traffic Physical Light representation */}
                <div className="flex flex-col gap-1.5 bg-[#0b0f0d] p-1.5 rounded-lg border border-[#24272A]/80 shrink-0">
                  
                  {/* RED LIGHT */}
                  <div className={`w-5 h-5 rounded-full border transition-all duration-300 ${
                    signal.currentLight === 'Red' 
                      ? 'bg-red-400 shadow-[0_0_12px_rgba(255,180,171,0.6)] border-red-200/45' 
                      : 'bg-[#101412] opacity-20 border-transparent'
                  }`} />
                  
                  {/* YELLOW LIGHT */}
                  <div className={`w-5 h-5 rounded-full border transition-all duration-300 ${
                    signal.currentLight === 'Yellow' 
                      ? 'bg-amber-400 shadow-[0_0_12px_rgba(255,185,93,0.5)] border-amber-200/40' 
                      : 'bg-[#101412] opacity-20 border-transparent'
                  }`} />
                  
                  {/* GREEN LIGHT */}
                  <div className={`w-5 h-5 rounded-full border transition-all duration-300 ${
                    signal.currentLight === 'Green' 
                      ? 'bg-emerald-400 shadow-[0_0_12px_rgba(132,214,185,0.6)] border-emerald-200/40' 
                      : 'bg-[#101412] opacity-20 border-transparent'
                  }`} />
                  
                  {/* EMERGENCY FLASHER LIGHT */}
                  {signal.currentLight === 'Emergency' && (
                    <div className="w-5 h-5 rounded-full bg-amber-400 border-2 border-white shadow-[0_0_15px_#ffb95d] animate-pulse" />
                  )}
                </div>

                {/* Overriding Info Stats */}
                <div className="flex-1 grid grid-cols-2 gap-3 min-w-0">
                  <div>
                    <p className="font-mono text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">
                      Tiempo Ciclo
                    </p>
                    <p className="font-mono text-[22px] font-bold text-slate-200 tracking-tight leading-none">
                      {signal.cycleTime}<span className="text-[12px] text-slate-500 ml-0.5">s</span>
                    </p>
                  </div>

                  <div>
                    <div className="flex justify-between items-baseline font-mono text-[9px] font-bold uppercase tracking-widest text-slate-500">
                      <span>Congestión</span>
                      <span className={signal.congestionLvl > 80 ? 'text-red-400' : 'text-primary'}>
                        {signal.congestionLvl}%
                      </span>
                    </div>
                    {/* Progress Bar of Congestion percentage */}
                    <div className="w-full bg-[#1c211e] h-1.5 rounded-full overflow-hidden mt-2.5-unit">
                      <div 
                        className={`h-full rounded-full transition-all duration-1000 ${
                          signal.congestionLvl > 80 ? 'bg-red-400' : 'bg-primary'
                        }`} 
                        style={{ width: `${signal.congestionLvl}%` }}
                      />
                    </div>
                  </div>
                </div>

              </div>

              {/* Actions override trigger */}
              <button
                id={`btn-override-${signal.id}`}
                onClick={() => {
                  setActiveOverrideSignal(signal);
                  setOverrideCycleSlider(signal.cycleTime);
                }}
                className={`w-full mt-auto py-2 rounded-lg text-[11px] font-mono font-bold uppercase tracking-wider transition-all duration-200 border flex items-center justify-center gap-1.5 ${
                  signal.mode === 'Forzado'
                    ? 'bg-[#d08600]/20 text-[#ffb95d] border-[#ffb95d]/30 hover:bg-[#d08600]/30'
                    : 'bg-[#1c211e] text-slate-300 hover:text-white border-[#24272A] hover:bg-zinc-800'
                }`}
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>Intervenir Semáforo</span>
              </button>

            </article>
          );
        })}
      </div>

      {/* Slide-out bottom menu / dialog overlay for manual override details */}
      <AnimatePresence>
        {activeOverrideSignal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#16181A] border border-[#24272A] rounded-xl w-full max-w-lg p-6 shadow-2xl relative overflow-hidden select-none"
            >
              <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-[#ffb95d] to-transparent opacity-50" />
              
              {/* Modal header */}
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="text-[16px] font-bold text-[#ffb95d] flex items-center gap-1.5">
                    <Sliders className="w-4 h-4" />
                    Intervención Manual de Tránsito
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Intersección {activeOverrideSignal.name} (ID: {activeOverrideSignal.id})
                  </p>
                </div>
                <button 
                  onClick={() => setActiveOverrideSignal(null)}
                  className="text-slate-400 hover:text-white font-bold leading-none p-1.5"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-6">
                
                {/* Force Light Colors */}
                <div className="space-y-2">
                  <label className="block text-[11px] font-mono font-bold text-slate-400 uppercase tracking-widest pl-1">
                    Forzar Estado de Color
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    
                    {/* RED */}
                    <button
                      onClick={() => onSetLightState(activeOverrideSignal.id, 'Red')}
                      className={`py-3.5 rounded-lg border text-xs font-mono font-bold uppercase transition-all flex flex-col items-center gap-1.5 ${
                        activeOverrideSignal.currentLight === 'Red'
                          ? 'bg-red-400/20 text-red-300 border-red-500/40 shadow-[0_0_10px_rgba(248,113,113,0.1)]'
                          : 'bg-[#0b0f0d] text-slate-500 border-transparent hover:text-slate-400'
                      }`}
                    >
                      <span className={`w-3.5 h-3.5 rounded-full ${
                        activeOverrideSignal.currentLight === 'Red' ? 'bg-red-400 animate-pulse' : 'bg-red-800'
                      }`} />
                      <span>Forzar Rojo</span>
                    </button>

                    {/* YELLOW */}
                    <button
                      onClick={() => onSetLightState(activeOverrideSignal.id, 'Yellow')}
                      className={`py-3.5 rounded-lg border text-xs font-mono font-bold uppercase transition-all flex flex-col items-center gap-1.5 ${
                        activeOverrideSignal.currentLight === 'Yellow'
                          ? 'bg-amber-400/20 text-amber-300 border-amber-500/40'
                          : 'bg-[#0b0f0d] text-slate-500 border-transparent hover:text-slate-400'
                      }`}
                    >
                      <span className={`w-3.5 h-3.5 rounded-full ${
                        activeOverrideSignal.currentLight === 'Yellow' ? 'bg-amber-400 animate-pulse' : 'bg-amber-800'
                      }`} />
                      <span>Forzar Ámbar</span>
                    </button>

                    {/* GREEN */}
                    <button
                      onClick={() => onSetLightState(activeOverrideSignal.id, 'Green')}
                      className={`py-3.5 rounded-lg border text-xs font-mono font-bold uppercase transition-all flex flex-col items-center gap-1.5 ${
                        activeOverrideSignal.currentLight === 'Green'
                          ? 'bg-primary-container/20 text-[#84d6b9] border-[#0f6e56]/40'
                          : 'bg-[#0b0f0d] text-slate-500 border-transparent hover:text-slate-400'
                      }`}
                    >
                      <span className={`w-3.5 h-3.5 rounded-full ${
                        activeOverrideSignal.currentLight === 'Green' ? 'bg-emerald-400 animate-pulse' : 'bg-emerald-800'
                      }`} />
                      <span>Forzar Verde</span>
                    </button>

                    {/* EMERGENCY FLASH */}
                    <button
                      onClick={() => onSetLightState(activeOverrideSignal.id, 'Emergency')}
                      className={`py-3.5 rounded-lg border text-xs font-mono font-bold uppercase transition-all flex flex-col items-center gap-1.5 ${
                        activeOverrideSignal.currentLight === 'Emergency'
                          ? 'bg-[#93000a]/20 text-[#ffb4ab] border-red-500/50'
                          : 'bg-[#0b0f0d] text-slate-500 border-transparent hover:text-slate-400'
                      }`}
                    >
                      <span className={`w-3.5 h-3.5 rounded-full bg-amber-500 ${
                        activeOverrideSignal.currentLight === 'Emergency' ? 'animate-ping' : ''
                      }`} />
                      <span>Destello</span>
                    </button>

                  </div>
                </div>

                {/* Slider adjustment for Cycle Seconds */}
                <div className="space-y-2">
                  <div className="flex justify-between items-baseline pl-1">
                    <label className="text-[11px] font-mono font-bold text-slate-400 uppercase tracking-widest">
                      Ajuste de Tiempo de Ciclo
                    </label>
                    <span className="font-mono text-xs font-bold text-primary">
                      {overrideCycleSlider} Segundos
                    </span>
                  </div>
                  <div className="flex items-center gap-4 bg-[#0b0f0d] p-4 rounded-xl border border-[#24272A]/50">
                    <input 
                      type="range"
                      min="40"
                      max="180"
                      step="5"
                      value={overrideCycleSlider}
                      onChange={(e) => {
                        const val = parseInt(e.target.value);
                        setOverrideCycleSlider(val);
                        onSetCycleTime(activeOverrideSignal.id, val);
                      }}
                      className="flex-1 accent-primary h-1 bg-zinc-800 rounded-lg cursor-pointer"
                    />
                  </div>
                </div>

                {/* Sincronización mode toggle */}
                <div className="space-y-2">
                  <label className="block text-[11px] font-mono font-bold text-slate-400 uppercase tracking-widest pl-1">
                    Cambio de Modo de Operación
                  </label>
                  <div className="grid grid-cols-3 gap-2 bg-[#0b0f0d] p-1.5 rounded-xl border border-[#24272A]/50">
                    {(['Sincronizado', 'Adaptativo', 'Forzado'] as const).map((mode) => (
                      <button
                        key={mode}
                        onClick={() => onToggleSignalMode(activeOverrideSignal.id, mode)}
                        className={`py-2 rounded-lg text-[10px] font-mono font-bold uppercase transition-all ${
                          activeOverrideSignal.mode === mode
                            ? 'bg-primary-container text-primary border border-primary/20'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>
                </div>

                {/* CTA Action button to confirm safe deployment */}
                <button
                  onClick={() => {
                    // Update main card settings
                    setActiveOverrideSignal(null);
                  }}
                  className="w-full bg-[#ffb95d] text-[#2a1700] hover:bg-[#ffddb7] font-mono font-bold uppercase tracking-widest py-3 hover:scale-[1.01] rounded-lg transition-all flex items-center justify-center gap-1.5 shadow-lg shadow-amber-900/10"
                >
                  <CheckCircle2 className="w-4 h-4 bg-transparent" />
                  <span>Aplicar Forzado Manual</span>
                </button>

              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
