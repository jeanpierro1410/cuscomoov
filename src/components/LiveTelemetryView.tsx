import { FormEvent, useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Car, 
  Timer, 
  Flame, 
  MapPin, 
  TrendingUp, 
  Zap, 
  ArrowUpRight, 
  AlertTriangle,
  Play, 
  Compass, 
  Activity, 
  Plus, 
  Minus,
  CheckCircle,
  Clock,
  Info
} from 'lucide-react';
import L from 'leaflet';
import { ActiveAlert, ParkingLot } from '../types';
import { getLatLngFromCoords, getParkingLatLng, cuscoCenter, darkTileUrl, satelliteTileUrl, lightTileUrl, tileAttribution } from '../utils/maps';
import { useSimulationEngine } from '../hooks/useSimulationEngine';
import { TrafficLayerControl, CongestionHeatmap } from './MapLayers';

interface LiveTelemetryViewProps {
  alerts: ActiveAlert[];
  parkingLots: ParkingLot[];
  onTriggerSurge: () => void;
  onResolveAlert: (id: string) => void;
  onAddAlert: (title: string, description: string, priority: 'Alta' | 'Media' | 'Baja', type: 'accident' | 'construction' | 'congestion') => void;
}

export default function LiveTelemetryView({ 
  alerts, 
  parkingLots, 
  onTriggerSurge, 
  onResolveAlert,
  onAddAlert
}: LiveTelemetryViewProps) {
  
  const sim = useSimulationEngine();

  // Interactive tab control for layers
  const [activeLayer, setActiveLayer] = useState<'flow' | 'satellite' | 'vector'>('flow');
  const [showTraffic, setShowTraffic] = useState(false);
  const [selectedAlert, setSelectedAlert] = useState<ActiveAlert | null>(null);
  const [selectedLotInfo, setSelectedLotInfo] = useState<ParkingLot | null>(null);
  const [mapInstance, setMapInstance] = useState<L.Map | null>(null);

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const alertMarkersRef = useRef<L.Marker[]>([]);
  const parkingMarkersRef = useRef<L.Marker[]>([]);

  // Initialize Leaflet map once
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;
    const map = L.map(mapContainerRef.current, {
      center: [cuscoCenter.lat, cuscoCenter.lng],
      zoom: 14,
      zoomControl: false,
      attributionControl: false,
    });
    const tile = L.tileLayer(darkTileUrl, {
      attribution: tileAttribution,
      maxZoom: 19,
    }).addTo(map);
    tileLayerRef.current = tile;
    mapRef.current = map;
    setMapInstance(map);
    map.on('click', () => { setSelectedAlert(null); setSelectedLotInfo(null); });
    return () => {
      map.remove();
      mapRef.current = null;
      tileLayerRef.current = null;
      setMapInstance(null);
    };
  }, []);

  // Update tile layer when activeLayer changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    let url: string;
    if (activeLayer === 'satellite') {
      url = satelliteTileUrl;
    } else {
      url = darkTileUrl;
    }
    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }
    const tile = L.tileLayer(url, {
      attribution: tileAttribution,
      maxZoom: 19,
    }).addTo(map);
    tileLayerRef.current = tile;
  }, [activeLayer]);

  // Sync alert markers
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    alertMarkersRef.current.forEach(m => map.removeLayer(m));
    const markers = alerts.map(alert => {
      const pos = getLatLngFromCoords(alert.coordinates);
      const isHigh = alert.priority === 'Alta';
      const icon = L.divIcon({
        className: '',
        html: `<div style="width:14px;height:14px;border-radius:50%;background:${isHigh ? '#ef4444' : '#f59e0b'};border:2px solid #101412;box-shadow:0 0 8px ${isHigh ? 'rgba(239,68,68,0.6)' : 'rgba(245,158,11,0.6)'}"></div>`,
        iconSize: [14, 14],
        iconAnchor: [7, 7],
      });
      const marker = L.marker([pos.lat, pos.lng], { icon })
        .addTo(map)
        .bindPopup(`
          <div style="color:#101412;font-size:11px;max-width:200px">
            <p style="font-weight:bold;font-size:13px;margin:0 0 4px">${alert.title}</p>
            <p style="margin:0 0 4px">${alert.description}</p>
            <p style="font-size:10px;opacity:0.7">${alert.location} • ${alert.time}</p>
          </div>
        `)
        .on('click', () => {
          setSelectedAlert(alert);
          setSelectedLotInfo(null);
        });
      return marker;
    });
    alertMarkersRef.current = markers;
    return () => {
      markers.forEach(m => map.removeLayer(m));
    };
    }, [alerts, mapInstance]);

  // Sync parking lot markers
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    parkingMarkersRef.current.forEach(m => map.removeLayer(m));
    const markers = parkingLots.map((lot, idx) => {
      const pos = getParkingLatLng(lot.id, idx);
      const isCritical = lot.status === 'Critical';
      const isWarning = lot.status === 'Warning';
      const bg = isCritical ? '#ef4444' : isWarning ? '#f59e0b' : '#14b8a6';
      const icon = L.divIcon({
        className: '',
        html: `<div style="width:12px;height:12px;border-radius:50%;background:${bg};border:2px solid #101412;box-shadow:0 0 6px ${bg}"></div>`,
        iconSize: [12, 12],
        iconAnchor: [6, 6],
      });
      const marker = L.marker([pos.lat, pos.lng], { icon })
        .addTo(map)
        .bindPopup(`
          <div style="color:#101412;font-size:11px;max-width:180px">
            <p style="font-weight:bold;font-size:13px;margin:0 0 4px">${lot.name}</p>
            <p style="margin:0">Capacidad: ${lot.capacity}</p>
            <p style="margin:0">Ocupados: ${lot.occupied}</p>
            <p style="margin:0">Disponibles: ${lot.capacity - lot.occupied}</p>
          </div>
        `)
        .on('click', () => {
          setSelectedLotInfo(lot);
          setSelectedAlert(null);
        });
      return marker;
    });
    parkingMarkersRef.current = markers;
    return () => {
      markers.forEach(m => map.removeLayer(m));
    };
    }, [parkingLots, mapInstance]);

  // Custom simulator forms
  const [showSimModal, setShowSimModal] = useState<boolean>(false);
  const [simAlertTitle, setSimAlertTitle] = useState('');
  const [simAlertDesc, setSimAlertDesc] = useState('');
  const [simAlertPriority, setSimAlertPriority] = useState<'Alta' | 'Media' | 'Baja'>('Media');
  const [simAlertType, setSimAlertType] = useState<'accident' | 'construction' | 'congestion'>('accident');

  const handleCreateSimAlert = (e: FormEvent) => {
    e.preventDefault();
    if (!simAlertTitle || !simAlertDesc) return;
    onAddAlert(simAlertTitle, simAlertDesc, simAlertPriority, simAlertType);
    // Reset form
    setSimAlertTitle('');
    setSimAlertDesc('');
    setShowSimModal(false);
  };

  return (
    <div className="flex flex-col gap-6 w-full animate-fade-in">
      
      {/* View Header with simulation actions */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-sans text-[20px] font-semibold tracking-tight text-on-surface">
            Telemetría en Vivo
          </h1>
          <p className="font-sans text-[14px] text-slate-400">
            Sector 1: Monitoreo Regional de Tránsito del Centro Histórico de Cusco
          </p>
        </div>
        
        {/* Quick simulator triggers */}
        <div className="flex items-center gap-2 self-start md:self-auto">
          <button 
            id="btn-sim-manual"
            onClick={() => setShowSimModal(true)}
            className="flex items-center gap-2 bg-[#0F6E56]/15 hover:bg-[#0F6E56]/30 border border-[#0F6E56]/40 px-3.5 py-1.5 rounded-lg text-primary text-xs uppercase font-mono font-bold tracking-wider transition-colors"
          >
            <Zap className="w-3.5 h-3.5 animate-pulse" />
            <span>Generar Incidente</span>
          </button>
          
          <button 
            id="btn-surge-trigger"
            onClick={() => {
              onTriggerSurge();
              sim.triggerSurge();
            }}
            className="flex items-center gap-2 bg-[#d08600]/15 hover:bg-[#d08600]/25 border border-[#d08600]/30 px-3.5 py-1.5 rounded-lg text-[#ffb95d] text-xs uppercase font-mono font-bold tracking-wider transition-colors"
          >
            <Flame className="w-3.5 h-3.5 text-[#ffb95d]" />
            <span>Simular Hora Pico</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Total Vehicles */}
        <div className="bg-[#16181A] border border-[#24272A] rounded-xl p-4 flex flex-col gap-1 relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-primary-container to-transparent opacity-50" />
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] font-bold text-slate-400 uppercase tracking-widest leading-none">
              Vehículos Totales
            </span>
            <Car className="text-primary w-4 h-4" />
          </div>
          <div className="flex items-baseline gap-2 mt-1.5">
            <span className="font-mono text-[24px] font-bold text-primary tracking-tight">
              {sim.vehicles.toLocaleString()}
            </span>
          </div>
          <div className="flex items-center gap-1 mt-auto pt-2 border-t border-[#24272A]/30">
            <TrendingUp className="text-primary w-3.5 h-3.5 shrink-0" />
            <span className="font-mono text-[10px] text-primary font-medium">
              +2.4% vs hace 1 hora
            </span>
          </div>
        </div>

        {/* Travel Time */}
        <div className="bg-[#16181A] border border-[#24272A] rounded-xl p-4 flex flex-col gap-1 relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-secondary-container to-transparent opacity-50" />
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] font-bold text-slate-400 uppercase tracking-widest leading-none">
              Tiempo Viaje Prom
            </span>
            <Timer className="text-[#ffb95d] w-4 h-4" />
          </div>
          <div className="flex items-baseline gap-2 mt-1.5">
            <span className="font-mono text-[24px] font-bold text-[#ffb95d] tracking-tight">
              {sim.travelTime}m
            </span>
          </div>
          <div className="flex items-center gap-1 mt-auto pt-2 border-t border-[#24272A]/30">
            <ArrowUpRight className="text-red-400 w-3.5 h-3.5 shrink-0" />
            <span className="font-mono text-[10px] text-red-400 font-medium">
              +4m retraso prom.
            </span>
          </div>
        </div>

        {/* Congestion Level */}
        <div className="bg-[#16181A] border border-[#24272A] rounded-xl p-4 flex flex-col gap-1 relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-red-900 to-transparent opacity-50" />
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] font-bold text-slate-400 uppercase tracking-widest leading-none">
              Nivel de Congestión
            </span>
            <Activity className="text-red-400 w-4 h-4" />
          </div>
          <div className="flex items-baseline gap-2 mt-1.5">
            <span className="font-mono text-[24px] font-bold text-red-400 tracking-tight">
{sim.congestion}%
            </span>
          </div>
          <div className="w-full bg-[#313633] rounded-full h-1 mt-auto">
            <motion.div 
              className="bg-red-400 h-1 rounded-full" 
              animate={{ width: `${sim.congestion}%` }}
              transition={{ duration: 0.8 }}
            />
          </div>
        </div>

        {/* Available Parking */}
        <div className="bg-[#16181A] border border-[#24272A] rounded-xl p-4 flex flex-col gap-1 relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-primary-container to-transparent opacity-50" />
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] font-bold text-slate-400 uppercase tracking-widest leading-none">
              Estacionamientos Disp
            </span>
            <MapPin className="text-primary w-4 h-4" />
          </div>
          <div className="flex items-baseline gap-2 mt-1.5">
            <span className="font-mono text-[24px] font-bold text-primary tracking-tight">
              34%
            </span>
          </div>
          <div className="w-full bg-[#313633] rounded-full h-1 mt-auto">
            <motion.div 
              className="bg-primary h-1 rounded-full" 
              style={{ width: '34%' }}
            />
          </div>
        </div>

      </div>

      {/* Center Section: Interactive GIS Map */}
      <div 
        className="flex-1 min-h-[440px] bg-[#16181A] border border-[#24272A] rounded-xl overflow-hidden relative shadow-[inset_0_0_40px_rgba(0,0,0,0.7)] flex flex-col group/map"
      >
        <div ref={mapContainerRef} className="absolute inset-0 w-full h-full" />
        <TrafficLayerControl enabled={showTraffic && activeLayer === 'flow'} map={mapInstance} />
        <CongestionHeatmap alerts={alerts} map={mapInstance} />

        {/* Absolute GUI Controls Overlay */}
        <div className="absolute top-4 left-4 flex flex-col gap-2 z-20">
          <div className="bg-[#16181A]/90 backdrop-blur border border-[#24272A] rounded-lg px-3 py-1.5 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-red-400 animate-pulse" />
            <span className="font-mono text-[9px] font-bold text-on-surface uppercase tracking-wider">
              Transmisión en Vivo
            </span>
          </div>
          
          <div className="flex gap-1.5">
            <button 
              onClick={() => { setActiveLayer('flow'); setShowTraffic(false); }}
              className={`px-2.5 py-1 rounded text-[10px] font-mono font-bold uppercase transition-all cursor-pointer ${
                activeLayer === 'flow' 
                  ? 'bg-primary text-[#00382a]' 
                  : 'bg-[#16181A]/70 text-slate-400 hover:text-white'
              }`}
            >
              Tránsito
            </button>
            <button 
              onClick={() => { setActiveLayer('flow'); setShowTraffic(true); }}
              className={`px-2.5 py-1 rounded text-[10px] font-mono font-bold uppercase transition-all cursor-pointer ${
                showTraffic && activeLayer === 'flow'
                  ? 'bg-[#ffb95d] text-[#2a1700]' 
                  : 'bg-[#16181A]/70 text-slate-400 hover:text-white'
              }`}
            >
              Tráfico
            </button>
            <button 
              onClick={() => setActiveLayer('satellite')}
              className={`px-2.5 py-1 rounded text-[10px] font-mono font-bold uppercase transition-all cursor-pointer ${
                activeLayer === 'satellite' 
                  ? 'bg-primary text-[#00382a]' 
                  : 'bg-[#16181A]/70 text-slate-400 hover:text-white'
              }`}
            >
              Satélite
            </button>
            <button 
              onClick={() => setActiveLayer('vector')}
              className={`px-2.5 py-1 rounded text-[10px] font-mono font-bold uppercase transition-all cursor-pointer ${
                activeLayer === 'vector' 
                  ? 'bg-primary text-[#00382a]' 
                  : 'bg-[#16181A]/70 text-slate-400 hover:text-white'
              }`}
            >
              Vectorial
            </button>
          </div>
        </div>

        {/* HUD Navigation / GIS controls */}
        <div className="absolute right-4 top-4 flex flex-col gap-2 z-20">
          
          <div className="bg-[#16181A]/95 backdrop-blur border border-[#24272A] rounded-lg flex flex-col overflow-hidden">
            <button 
              onClick={() => mapRef.current?.zoomIn()}
              className="p-2 hover:bg-zinc-800 transition-colors border-b border-[#24272A] text-slate-400 hover:text-white flex items-center justify-center font-bold"
              title="Aumentar Zoom"
            >
              <Plus className="w-4 h-4" />
            </button>
            <button 
              onClick={() => mapRef.current?.zoomOut()}
              className="p-2 hover:bg-zinc-800 transition-colors text-slate-400 hover:text-white flex items-center justify-center font-bold"
              title="Disminuir Zoom"
            >
              <Minus className="w-4 h-4" />
            </button>
          </div>

          <div className="bg-[#16181A]/95 backdrop-blur border border-[#24272A] rounded-lg flex flex-col overflow-hidden">
            <button 
              onClick={() => mapRef.current?.setView([cuscoCenter.lat, cuscoCenter.lng], 14)}
              className="p-2 hover:bg-zinc-800 transition-colors flex items-center justify-center text-slate-400 hover:text-white"
              title="Centrar Mapa"
            >
              <Compass className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Selected alert quick details modal in map */}
        <AnimatePresence>
          {selectedAlert && (
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 15 }}
              className="absolute bottom-4 left-4 right-4 md:right-auto md:w-96 bg-[#16181A]/95 backdrop-blur-xl border border-[#ffb4ab]/30 p-4 rounded-xl z-30 shadow-2xl flex flex-col gap-2 font-sans"
            >
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase ${
                    selectedAlert.priority === 'Alta' ? 'bg-red-400/20 text-red-300' : 'bg-amber-400/20 text-amber-300'
                  }`}>
                    {selectedAlert.priority} Prioridad
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">
                    {selectedAlert.time}
                  </span>
                </div>
                <button 
                  onClick={() => setSelectedAlert(null)}
                  className="text-slate-500 hover:text-slate-200 text-xs font-bold leading-none p-1"
                >
                  ✕
                </button>
              </div>

              <h4 className="text-[14px] font-bold text-slate-100 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-[#ffb95d]" />
                {selectedAlert.title}
              </h4>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                {selectedAlert.description}
              </p>

              <div className="flex gap-2 mt-2">
                <button 
                  onClick={() => {
                    onResolveAlert(selectedAlert.id);
                    setSelectedAlert(null);
                  }}
                  className="w-full bg-[#0F6E56] text-[#9aedcf] hover:bg-teal-700 py-1.5 rounded text-[11px] uppercase font-mono font-bold tracking-wider transition-colors flex items-center justify-center gap-1.5"
                >
                  <CheckCircle className="w-3.5 h-3.5" />
                  <span>Marcar Despejado</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>

      {/* Grid: Alerts Feed vs. Trend Curve */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Alertas Activas */}
        <div className="bg-[#16181A] border border-[#24272A] rounded-xl flex flex-col h-[320px] lg:col-span-1 overflow-hidden relative">
          <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-red-400/20 to-transparent opacity-50" />
          
          <div className="p-4 border-b border-[#24272A] flex justify-between items-center bg-[#0c0d0e]/40">
            <h2 className="font-mono text-[11px] font-bold text-slate-300 uppercase tracking-wider">
              Alertas Activas
            </h2>
            <div className="text-[10px] font-mono text-logo uppercase bg-red-400/10 border border-red-500/25 px-2 py-0.5 rounded text-red-400">
              {alerts.length} Incidentes
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-2.5 scrollbar-hide">
            {alerts.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-500 font-sans gap-2 p-4">
                <CheckCircle className="w-8 h-8 text-[#0F6E56]" />
                <span className="text-xs uppercase font-mono font-bold tracking-wider">
                  No hay incidentes reportados
                </span>
                <p className="text-[11px] text-center text-slate-600">
                  El tránsito en Cusco se desplaza según los intervalos óptimos de sincronización.
                </p>
              </div>
            ) : (
              alerts.map((alert) => (
                <div 
                  key={alert.id}
                  onClick={() => setSelectedAlert(alert)}
                  className={`p-3 bg-[#0A0B0C] border rounded-lg flex gap-3 items-start transition-all hover:bg-[#24272A]/30 cursor-pointer ${
                    selectedAlert?.id === alert.id ? 'border-[#ffb4ab] bg-[#24272A]/10' : 'border-[#24272A]/40'
                  }`}
                >
                  <div className={`w-8 h-8 rounded border flex items-center justify-center shrink-0 mt-0.5 ${
                    alert.priority === 'Alta' 
                      ? 'bg-red-400/10 border-red-500/30 text-red-400' 
                      : 'bg-amber-400/10 border-amber-500/30 text-amber-500'
                  }`}>
                    <AlertTriangle className="w-4 h-4" />
                  </div>
                  
                  <div className="flex flex-col min-w-0">
                    <span className={`font-mono text-[11.5px] font-bold truncate ${
                      alert.priority === 'Alta' ? 'text-red-300' : 'text-amber-300'
                    }`}>
                      {alert.title}
                    </span>
                    <span className="font-sans text-[11px] text-slate-400 line-clamp-2 mt-1 leading-normal">
                      {alert.description}
                    </span>
                    <div className="flex justify-between items-center mt-2.5">
                      <span className="font-mono text-[9px] text-slate-500 uppercase">
                        {alert.location}
                      </span>
                      <span className="font-mono text-[9px] text-[#ffb95d] font-bold uppercase leading-none">
                        {alert.time} • {alert.priority}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Column: Congestion Line Chart */}
        <div className="bg-[#16181A] border border-[#24272A] rounded-xl flex flex-col h-[320px] lg:col-span-2 p-4 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-primary-container to-transparent opacity-50" />
          
          {/* Header */}
          <div className="flex justify-between items-center mb-4 border-b border-[#24272A]/30 pb-3">
            <h2 className="font-mono text-[11px] font-bold text-slate-300 uppercase tracking-wider">
              Tendencia de Congestión (24H)
            </h2>
            <div className="flex gap-4">
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-primary" />
                <span className="font-mono text-[10px] text-slate-400 uppercase">Hoy</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full border border-slate-500 border-dashed" />
                <span className="font-mono text-[10px] text-slate-400 uppercase">Ayer</span>
              </div>
            </div>
          </div>

          {/* Trend graph simulation */}
          <div className="flex-grow flex items-end justify-between relative mt-2 mr-2">
            
            {/* Y axis tags */}
            <div className="absolute left-0 top-0 bottom-6 w-9 flex flex-col justify-between items-end pr-2 border-r border-[#24272A]/30">
              <span className="font-mono text-[9px] text-slate-500">100</span>
              <span className="font-mono text-[9px] text-slate-500">75</span>
              <span className="font-mono text-[9px] text-slate-500">50</span>
              <span className="font-mono text-[9px] text-slate-500">25</span>
              <span className="font-mono text-[9px] text-slate-500">0</span>
            </div>

            {/* Simulated Grid Area */}
            <div className="absolute left-11 top-0 right-0 bottom-6 border-b border-[#24272A]/30 overflow-hidden">
              {/* Grid rules */}
              <div className="w-full h-1/4 border-t border-[#24272A]/10" />
              <div className="w-full h-1/4 border-t border-[#24272A]/10" />
              <div className="w-full h-1/4 border-t border-[#24272A]/10" />
              <div className="w-full h-1/4 border-t border-[#24272A]/10" />

              {/* Vector Lines */}
              <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                
                {/* Yesterday curve (Dashed Cool Gray) */}
                <path 
                  d="M0,85 Q10,80 20,90 T40,40 T60,65 T80,45 T100,55" 
                  fill="none" 
                  stroke="#3f4944" 
                  strokeDasharray="2,2" 
                  strokeWidth="1.5" 
                  vectorEffect="non-scaling-stroke"
                />

                {/* Today curve (Teal gradient fill & line) */}
                <path 
                  d="M0,88 Q10,82 20,93 T40,32 T60,55 T75,40 L100,28" 
                  fill="none" 
                  stroke="#84d6b9" 
                  strokeWidth="2.5" 
                  vectorEffect="non-scaling-stroke"
                />

                {/* Area Gradient */}
                <path 
                  d="M0,88 Q10,82 20,93 T40,32 T60,55 T75,40 L100,28 L100,100 L0,100 Z" 
                  fill="url(#gradientTelem)" 
                  vectorEffect="non-scaling-stroke"
                  className="opacity-20"
                />

                <defs>
                  <linearGradient id="gradientTelem" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#84d6b9" />
                    <stop offset="100%" stopColor="#101412" stopOpacity="0" />
                  </linearGradient>
                </defs>

                {/* Marker tracking point (AHORA: ~75% across) */}
                <line x1="75" y1="0" x2="75" y2="100" stroke="#ffb95d" strokeDasharray="2" strokeWidth="1" />
              </svg>

              {/* Glowing anchor */}
              <div 
                className="absolute w-3 h-3 rounded-full bg-zinc-950 border-2 border-secondary flex items-center justify-center"
                style={{ left: '74%', top: '35%' }}
              >
                <div className="w-1.5 h-1.5 rounded-full bg-secondary-fixed animate-ping" />
              </div>

            </div>

            {/* X axis values */}
            <div className="absolute left-11 bottom-0 right-0 h-6 flex justify-between items-end px-3">
              <span className="font-mono text-[9px] text-slate-500">00:00</span>
              <span className="font-mono text-[9px] text-slate-500">06:00</span>
              <span className="font-mono text-[9px] text-slate-500">12:00</span>
              <span className="font-mono text-[9px] text-primary font-bold flex items-center gap-1">
                <Clock className="w-2.5 h-2.5 text-primary" />
                AHORA
              </span>
              <span className="font-mono text-[9px] text-slate-500">24:00</span>
            </div>

          </div>

        </div>

      </div>

      {/* Simulator Event Modal Dialog */}
      <AnimatePresence>
        {showSimModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#16181A] border border-[#24272A] rounded-xl w-full max-w-[480px] p-6 shadow-2xl relative overflow-hidden select-none font-sans"
            >
              <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-[#0F6E56] to-transparent opacity-50" />
              
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-[16px] font-bold text-primary flex items-center gap-1.5">
                    <Activity className="w-4 h-4" />
                    Simular Nuevo Incidente
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Propagar evento al centro regional CuscoMoov
                  </p>
                </div>
                <button 
                  onClick={() => setShowSimModal(false)}
                  className="text-slate-400 hover:text-white font-bold leading-none p-1.5"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleCreateSimAlert} className="space-y-4">
                
                {/* Event Name */}
                <div className="space-y-1">
                  <label className="block text-[11px] font-mono font-bold text-slate-400 uppercase tracking-widest">
                    Título del Incidente / Alerta
                  </label>
                  <input 
                    type="text" 
                    value={simAlertTitle}
                    onChange={(e) => setSimAlertTitle(e.target.value)}
                    placeholder="Ej. Choque múltiple Av. El Sol"
                    className="w-full bg-[#0b0f0d] border border-[#24272A] p-2.5 rounded-lg text-xs text-slate-200 outline-none focus:border-primary focus:ring-1 focus:ring-primary font-medium"
                    required
                  />
                </div>

                {/* Event Desc */}
                <div className="space-y-1">
                  <label className="block text-[11px] font-mono font-bold text-slate-400 uppercase tracking-widest">
                    Descripción del Suceso
                  </label>
                  <textarea 
                    value={simAlertDesc}
                    onChange={(e) => setSimAlertDesc(e.target.value)}
                    placeholder="Detalles sobre congestión, heridos, carriles bloqueados o desviaciones operativas."
                    className="w-full bg-[#0b0f0d] border border-[#24272A] p-2.5 rounded-lg text-xs text-slate-200 outline-none focus:border-primary focus:ring-1 focus:ring-primary min-h-[80px]"
                    required
                  />
                </div>

                {/* Priority / Type grid */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="block text-[11px] font-mono font-bold text-slate-400 uppercase tracking-widest">
                      Prioridad
                    </label>
                    <select
                      value={simAlertPriority}
                      onChange={(e) => setSimAlertPriority(e.target.value as any)}
                      className="w-full bg-[#0b0f0d] border border-[#24272A] p-2 rounded-lg text-xs text-slate-300 outline-none"
                    >
                      <option value="Alta">Alta (Roja)</option>
                      <option value="Media">Media (Naranja)</option>
                      <option value="Baja">Baja (Verde)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[11px] font-mono font-bold text-slate-400 uppercase tracking-widest">
                      Tipo
                    </label>
                    <select
                      value={simAlertType}
                      onChange={(e) => setSimAlertType(e.target.value as any)}
                      className="w-full bg-[#0b0f0d] border border-[#24272A] p-2 rounded-lg text-xs text-slate-300 outline-none"
                    >
                      <option value="accident">Accidente</option>
                      <option value="construction">Obras</option>
                      <option value="congestion">Congestión</option>
                    </select>
                  </div>
                </div>

                {/* Action button */}
                <button
                  type="submit"
                  className="w-full bg-[#0f6e56] text-[#9aedcf] border border-primary/20 py-3 rounded-lg text-xs font-mono font-bold uppercase tracking-widest hover:bg-teal-700 transition-all flex items-center justify-center gap-1"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Propagar Alerta</span>
                </button>

              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
