import { useState, useRef, useEffect } from 'react';
import L from 'leaflet';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Calendar, 
  Download, 
  BarChart, 
  Flame, 
  AlertTriangle,
  Clock,
  MapPin
} from 'lucide-react';
import { initialHeatmap } from '../data';
import { cuscoCenter, darkTileUrl, tileAttribution, getLatLngFromCoords } from '../utils/maps';

export default function ReportsView() {
  const [selectedRange, setSelectedZone] = useState<'7' | '30' | '90'>('7');
  const [isExporting, setIsExporting] = useState(false);
  const [exportStep, setExportStep] = useState('');
  
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const heatCirclesRef = useRef<L.CircleMarker[]>([]);
  
  // Custom coefficients that alter chart heights depending on days selected
  const rangeScaleCoefficients = {
    '7': [15, 12, 10, 8, 15, 35, 85, 70, 50, 40, 45, 55, 60, 65, 75, 80, 95, 70, 50, 35, 25, 20, 15, 15],
    '30': [25, 20, 15, 10, 20, 40, 75, 60, 45, 35, 40, 50, 55, 60, 70, 75, 90, 65, 45, 30, 20, 15, 12, 10],
    '90': [10, 8, 8, 5, 12, 30, 92, 85, 65, 55, 50, 60, 65, 70, 80, 85, 100, 80, 60, 45, 32, 25, 18, 12],
  };

  const currentBarHeights = rangeScaleCoefficients[selectedRange];

  // Simulated export workflow
  const triggerExport = () => {
    setIsExporting(true);
    setExportStep('Compilando registros GIS del Cusco...');
    
    setTimeout(() => {
      setExportStep('Procesando flujos de vehículos (Av. de la Cultura)...');
    }, 1200);

    setTimeout(() => {
      setExportStep('Construyendo histograma de nivel de ocupación...');
    }, 2400);

    setTimeout(() => {
      setExportStep('Generando reporte PDF encriptado SSL...');
    }, 3600);

    setTimeout(() => {
      setIsExporting(false);
      setExportStep('');
      alert('¡Éxito! CuscoMoov_Reporte_Movilidad.pdf exportado satisfactoriamente.');
    }, 4800);
  };

  // Initialize Leaflet map
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;
    const map = L.map(mapContainerRef.current, {
      center: [cuscoCenter.lat, cuscoCenter.lng],
      zoom: 13,
      zoomControl: false,
      attributionControl: false,
    });
    L.tileLayer(darkTileUrl, {
      attribution: tileAttribution,
      maxZoom: 19,
    }).addTo(map);
    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Update heat circles
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    heatCirclesRef.current.forEach(c => map.removeLayer(c));
    heatCirclesRef.current = [];

    const heatData = [
      { coord: { x: 30, y: 40 }, priority: 'Alta' as const },
      { coord: { x: 50, y: 30 }, priority: 'Media' as const },
      { coord: { x: 60, y: 55 }, priority: 'Alta' as const },
      { coord: { x: 40, y: 60 }, priority: 'Baja' as const },
      { coord: { x: 70, y: 40 }, priority: 'Media' as const },
      { coord: { x: 45, y: 25 }, priority: 'Alta' as const },
    ];

    const circles = heatData.map(d => {
      const pos = getLatLngFromCoords(d.coord);
      const radius = d.priority === 'Alta' ? 22 : d.priority === 'Media' ? 16 : 12;
      const color = d.priority === 'Alta' ? '#ef4444' : d.priority === 'Media' ? '#f59e0b' : '#84d6b9';
      return L.circleMarker([pos.lat, pos.lng], {
        radius,
        color: 'transparent',
        fillColor: color,
        fillOpacity: 0.45,
      }).addTo(map);
    });
    heatCirclesRef.current = circles;

    return () => {
      circles.forEach(c => map.removeLayer(c));
    };
  }, [mapRef.current]);

  return (
    <div className="flex flex-col gap-6 w-full animate-fade-in font-sans">
      
      {/* Header controls layout */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-[#24272A] pb-4">
        <div>
          <h1 className="text-[20px] font-semibold text-on-surface tracking-tight">
            Reporte de Análisis de Tráfico
          </h1>
          <p className="text-slate-400 text-xs mt-1">
            Perspectiva consolidada histórica de flujos, cuellos de botella y picos urbanos en Cusco.
          </p>
        </div>

        {/* Action picker & exporters */}
        <div className="flex items-center gap-3.5 self-start sm:self-auto xl:mr-1">
          <div className="relative bg-[#16181A] border border-[#24272A] rounded-lg px-3 py-1.5 flex items-center gap-2 text-xs focus-within:border-primary transition-colors">
            <Calendar className="w-4 h-4 text-slate-500" />
            <select 
              value={selectedRange}
              onChange={(e) => setSelectedZone(e.target.value as any)}
              className="bg-transparent border-none outline-none text-slate-200 font-mono font-bold appearance-none pr-6 cursor-pointer focus:ring-0 p-0 text-xs"
            >
              <option value="7" className="bg-[#16181A]">Últimos 7 días</option>
              <option value="30" className="bg-[#16181A]">Últimos 30 días</option>
              <option value="90" className="bg-[#16181A]">Último trimestre</option>
            </select>
          </div>

          <button
            id="btn-export-pdf"
            onClick={triggerExport}
            className="bg-[#0f6e56] text-[#9aedcf] border border-primary/20 px-4 py-2 rounded-lg font-mono font-semibold tracking-wider text-xs flex items-center gap-2 hover:bg-teal-700 active:scale-[0.98] transition-all duration-200"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Exportar Reporte</span>
          </button>
        </div>
      </div>

      {/* Main Bento reports container */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Graph 1: Vehicles per Hour */}
        <div className="lg:col-span-2 bg-[#16181A] border border-[#24272A] rounded-xl p-4 flex flex-col h-[360px]">
          <div className="flex justify-between items-center mb-6">
            <h2 className="font-mono text-[11px] font-bold text-slate-400 uppercase tracking-widest">
              Flujo Vehicular Promedio por Hora (Promedio Diario)
            </h2>
            <BarChart className="w-4 h-4 text-[#0F6E56]" />
          </div>

          {/* Interactive histogram bars chart */}
          <div className="flex-1 flex items-end justify-between gap-1 border-b border-[#24272A] pb-2 relative min-h-[160px] pl-6">
            
            {/* Y axis tags */}
            <div className="absolute left-0 top-0 h-full flex flex-col justify-between text-[9px] font-mono text-slate-500 pb-2">
              <span>5.0k</span>
              <span>2.5k</span>
              <span>0</span>
            </div>

            {/* Simulated bars rendering */}
            <div className="flex-grow h-full flex items-end justify-between gap-1 pt-4 select-none">
              {currentBarHeights.map((pct, idx) => {
                const hourStr = `${idx.toString().padStart(2, '0')}:00`;
                
                // Styling peaks
                const isAMPeak = idx === 6;
                const isPMPeak = idx === 16;
                
                return (
                  <div 
                    key={idx}
                    className={`w-full rounded-t border-t transition-all duration-500 cursor-help group/pbar ${
                      isAMPeak 
                        ? 'bg-[#ffb95d]/60 border-[#ffb95d] hover:bg-[#ffb95d]/80' 
                        : isPMPeak 
                        ? 'bg-[#93000a] border-[#ffb4ab] hover:bg-red-700' 
                        : 'bg-[#0f6e56]/40 border-[#0f6e56]/60 hover:bg-[#0f6e56]/70'
                    }`} 
                    style={{ height: `${pct}%` }}
                  >
                    
                    {/* Tooltip bar */}
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 bg-zinc-950 border border-[#24272A] p-2 rounded-lg text-[9px] font-mono whitespace-nowrap opacity-0 group-hover/pbar:opacity-100 transition-opacity z-20 pointer-events-none mb-1 shadow-2xl">
                      <span className="font-bold text-slate-300 block">{hourStr}</span>
                      <span className={isAMPeak || isPMPeak ? 'text-[#ffb95d] font-bold' : 'text-primary'}>
                        {Math.floor(pct * 50)} Vehículos
                      </span>
                    </div>

                  </div>
                );
              })}
            </div>

          </div>

          <div className="flex justify-between text-[9px] font-mono text-slate-500 mt-2 pl-6">
            <span>00:00</span>
            <span>06:00</span>
            <span>12:00</span>
            <span>18:00</span>
            <span>23:59</span>
          </div>
        </div>

        {/* List: Top Congested hubs */}
        <div className="bg-[#16181A] border border-[#24272A] rounded-xl p-4 flex flex-col h-[360px]">
          <div className="flex justify-between items-center mb-6">
            <h2 className="font-mono text-[11px] font-bold text-slate-400 uppercase tracking-widest">
              Zonas de Mayor Nivel de Tráfico
            </h2>
            <Flame className="w-4 h-4 text-red-400" />
          </div>

          <div className="flex-grow flex flex-col gap-2.5 overflow-y-auto scrollbar-hide">
            
            {/* Item 1 */}
            <div className="flex items-center justify-between p-3 rounded-lg bg-[#0b0f0d] border border-[#24272A]/50">
              <div>
                <div className="font-mono text-xs font-bold text-slate-100">
                  Av. de la Cultura, San Jerónimo
                </div>
                <div className="text-[10px] text-slate-500 font-sans mt-0.5">
                  Intersección INT-042 (Cerca a UNSAAC)
                </div>
              </div>
              <div className="flex flex-col items-end">
                <span className="bg-red-400/10 text-red-300 border border-red-500/20 px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase leading-none">
                  Fuerte
                </span>
                <span className="font-mono text-[11px] text-slate-500 mt-1">
                  18 min retraso
                </span>
              </div>
            </div>

            {/* Item 2 */}
            <div className="flex items-center justify-between p-3 rounded-lg bg-[#0b0f0d] border border-[#24272A]/50">
              <div>
                <div className="font-mono text-xs font-bold text-slate-100">
                  Valle de San Blas (Subida Peatonal)
                </div>
                <div className="text-[10px] text-slate-500 font-sans mt-0.5">
                  Cuello de Botella INT-018
                </div>
              </div>
              <div className="flex flex-col items-end">
                <span className="bg-[#d08600]/20 text-[#ffb95d] border border-amber-500/30 px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase leading-none">
                  Moderado
                </span>
                <span className="font-mono text-[11px] text-slate-500 mt-1">
                  12 min retraso
                </span>
              </div>
            </div>

            {/* Item 3 */}
            <div className="flex items-center justify-between p-3 rounded-lg bg-[#0b0f0d] border border-[#24272A]/50">
              <div>
                <div className="font-mono text-xs font-bold text-slate-100">
                  Óvalo Limacpampa
                </div>
                <div className="text-[10px] text-slate-500 font-sans mt-0.5">
                  Rotonda Distribuidora INT-112
                </div>
              </div>
              <div className="flex flex-col items-end">
                <span className="bg-[#d08600]/20 text-[#ffb95d] border border-amber-500/30 px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase leading-none">
                  Moderado
                </span>
                <span className="font-mono text-[11px] text-slate-500 mt-1">
                  10 min retraso
                </span>
              </div>
            </div>

          </div>
        </div>

      </div>

      {/* OpenStreetMap Congestion Heatmap */}
      <div className="bg-[#16181A] border border-[#24272A] rounded-xl overflow-hidden flex flex-col h-[320px] relative">
        <div className="p-3 px-4 border-b border-[#24272A] bg-[#181d1a]/55 flex justify-between items-center shrink-0 z-10">
          <h2 className="font-mono text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-primary" />
            Mapa de Calor de Congestión
          </h2>
        </div>
        <div className="flex-1">
          <div ref={mapContainerRef} className="w-full h-full" />
        </div>
      </div>

      {/* Low row Congestion Heatmap Matrix grid */}
      <div className="bg-[#16181A] border border-[#24272A] rounded-xl p-4 flex flex-col">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-6">
          <div>
            <h2 className="font-mono text-[11px] font-bold text-slate-400 uppercase tracking-widest">
              Matriz de Saturación por Día y Bloque de Horas
            </h2>
            <p className="text-slate-500 text-[11px] mt-0.5">
              Refleja el porcentaje (%) de ocupación de las vías céntricas del Cusco.
            </p>
          </div>
          
          <div className="flex items-center gap-2 text-[10px] font-mono text-slate-500">
            <span>Bajo</span>
            <div className="w-16 h-2 bg-gradient-to-r from-teal-950 via-[#ffb95d]/50 to-red-400 rounded" />
            <span>Alto</span>
          </div>
        </div>

        <div className="overflow-x-auto select-none">
          <div className="min-w-[620px] pb-2">
            
            {/* Header hours */}
            <div className="grid grid-cols-[60px_repeat(12,1fr)] gap-1 text-[9px] font-mono text-slate-500 text-center mb-2">
              <div />
              {['00-02', '02-04', '04-06', '06-08', '08-10', '10-12', '12-14', '14-16', '16-18', '18-20', '20-22', '22-24'].map((hr, idx) => (
                <div key={idx}>{hr}</div>
              ))}
            </div>

            {/* Matrix body days */}
            <div className="flex flex-col gap-1">
              {initialHeatmap.map((row) => (
                <div key={row.day} className="grid grid-cols-[60px_repeat(12,1fr)] gap-1 items-center">
                  
                  {/* Day label */}
                  <div className="text-[10px] font-mono font-bold text-slate-400">
                    {row.day}
                  </div>

                  {/* 12 slot boxes representing hour blocks saturation */}
                  {row.slots.map((val, idx) => {
                    // Assign gradient style class depending on congestion intensity
                    let bgStyle = 'bg-teal-950/20';
                    let borderStyle = 'border-transparent';
                    if (val > 85) {
                      bgStyle = 'bg-red-400';
                      borderStyle = 'border-red-300/40';
                    } else if (val > 70) {
                      bgStyle = 'bg-red-400/60';
                      borderStyle = 'border-red-500/20';
                    } else if (val > 50) {
                      bgStyle = 'bg-[#ffb95d]/60';
                    } else if (val > 25) {
                      bgStyle = 'bg-[#ffb95d]/20';
                    }

                    return (
                      <div 
                        key={idx}
                        className={`h-6 rounded border transition-all hover:scale-105 cursor-help ${bgStyle} ${borderStyle} flex items-center justify-center group/cell`}
                      >
                        <span className="text-[8px] font-mono text-slate-400 opacity-0 group-hover/cell:opacity-100 pointer-events-none">
                          {val}%
                        </span>
                      </div>
                    );
                  })}

                </div>
              ))}
            </div>

          </div>
        </div>
      </div>

      {/* Dynamic simulated exporter dialog progress */}
      <AnimatePresence>
        {isExporting && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#16181A] border border-[#24272A] rounded-xl w-full max-w-[400px] p-6 shadow-2xl relative text-center font-sans text-sm"
            >
              <div className="flex flex-col items-center gap-4 py-3">
                <div className="w-12 h-12 rounded-full border-2 border-primary border-t-transparent animate-spin mb-1" />
                <span className="uppercase font-mono font-bold text-primary tracking-widest text-xs">
                  Procesando Archivos
                </span>
                <p className="text-slate-300 text-xs mt-1 animate-pulse">
                  {exportStep}
                </p>
                <span className="text-[10px] text-slate-500 font-mono">
                  Por favor no cierre el panel de CuscoMoov
                </span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
