import { useState, useRef, useEffect } from 'react';
import L from 'leaflet';
import { 
  Building2, 
  CheckCircle, 
  AlertTriangle, 
  MapPin, 
  Search, 
  Car,
  Info
} from 'lucide-react';
import { ParkingLot } from '../types';
import { cuscoCenter, darkTileUrl, tileAttribution, getParkingLatLng } from '../utils/maps';

interface ParkingViewProps {
  parkingLots: ParkingLot[];
  onTriggerLotChange: (id: string, action: 'enter' | 'leave') => void;
}

export default function ParkingView({ parkingLots, onTriggerLotChange }: ParkingViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLotId, setSelectedLotId] = useState<string | null>(null);

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);

  // Filter lots according to user search queries
  const filteredLots = parkingLots.filter((lot) => {
    return lot.name.toLowerCase().includes(searchQuery.toLowerCase()) || lot.zone.toLowerCase().includes(searchQuery.toLowerCase());
  });

  // Calculate dynamic responsive statistics
  const totalCapacity = parkingLots.reduce((sum, lot) => sum + lot.capacity, 0);
  const totalOccupied = parkingLots.reduce((sum, lot) => sum + lot.occupied, 0);
  const totalAvailable = totalCapacity - totalOccupied;
  const criticalCount = parkingLots.filter((lot) => lot.occupied / lot.capacity > 0.9).length;

  // Initialize Leaflet map
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;
    const map = L.map(mapContainerRef.current, {
      center: [cuscoCenter.lat, cuscoCenter.lng],
      zoom: 14,
      zoomControl: false,
      attributionControl: false,
    });
    L.tileLayer(darkTileUrl, {
      attribution: tileAttribution,
      maxZoom: 19,
    }).addTo(map);
    mapRef.current = map;
    map.on('click', () => setSelectedLotId(null));
    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Sync parking lot markers
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.eachLayer((layer) => {
      if (layer instanceof L.Marker) map.removeLayer(layer);
    });
    parkingLots.forEach((lot, idx) => {
      const pos = getParkingLatLng(lot.id, idx);
      const isCritical = lot.status === 'Critical';
      const isWarning = lot.status === 'Warning';
      const bg = isCritical ? '#ef4444' : isWarning ? '#f59e0b' : '#14b8a6';
      const isSelected = selectedLotId === lot.id;
      const icon = L.divIcon({
        className: '',
        html: `<div style="width:${isSelected ? 16 : 12}px;height:${isSelected ? 16 : 12}px;border-radius:50%;background:${bg};border:2px solid #101412;box-shadow:0 0 8px ${bg}"></div>`,
        iconSize: [isSelected ? 16 : 12, isSelected ? 16 : 12],
        iconAnchor: [isSelected ? 8 : 6, isSelected ? 8 : 6],
      });
      L.marker([pos.lat, pos.lng], { icon })
        .addTo(map)
        .bindPopup(`
          <div style="color:#101412;font-size:11px;max-width:180px">
            <p style="font-weight:bold;font-size:13px;margin:0 0 4px">${lot.name}</p>
            <p style="margin:0">Capacidad: ${lot.capacity}</p>
            <p style="margin:0">Ocupados: ${lot.occupied}</p>
            <p style="margin:0">Disponibles: ${lot.capacity - lot.occupied}</p>
            <p style="margin:4px 0 0;font-weight:bold;color:${bg}">Estado: ${lot.status}</p>
          </div>
        `)
        .on('click', () => setSelectedLotId(lot.id));
    });
  }, [parkingLots, selectedLotId, mapRef.current]);

  return (
    <div className="flex flex-col gap-6 w-full animate-fade-in font-sans">
      
      {/* Page Header Area */}
      <header className="flex justify-between items-end border-b border-[#24272A] pb-4">
        <div>
          <h1 className="text-[20px] font-semibold text-on-surface tracking-tight">
            Operaciones de Estacionamiento
          </h1>
          <p className="text-slate-400 text-xs mt-1">
            Distribución e intensidad de ocupación vehicular en Cusco por sectores.
          </p>
        </div>
        
        <div className="hidden sm:flex items-center gap-2 text-primary font-mono text-[10px] font-bold uppercase bg-primary/10 px-3 py-1.5 rounded-full border border-primary/20">
          <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
          <span>Sincronización de Sensores GPR</span>
        </div>
      </header>

      {/* Bento Grid layout KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* KPI 1: Capacidad Total */}
        <div className="bg-[#16181A] rounded-xl border border-[#24272A] p-4 relative overflow-hidden group">
          <div className="font-mono text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 flex justify-between items-center">
            <span>Capacidad Total</span>
            <Building2 className="w-3.5 h-3.5 text-slate-500" />
          </div>
          <div className="text-[24px] font-bold text-slate-100 font-mono leading-tight">
            {totalCapacity.toLocaleString()}
          </div>
        </div>

        {/* KPI 2: Disponibles */}
        <div className="bg-[#16181A] rounded-xl border border-[#24272A] p-4 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-primary" />
          <div className="font-mono text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 flex justify-between items-center">
            <span>Espacios Libres</span>
            <CheckCircle className="w-3.5 h-3.5 text-primary" />
          </div>
          <div className="text-[24px] font-bold text-primary font-mono leading-tight">
            {totalAvailable.toLocaleString()}
          </div>
        </div>

        {/* KPI 3: Ocupados */}
        <div className="bg-[#16181A] rounded-xl border border-[#24272A] p-4 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-[#ffb95d]" />
          <div className="font-mono text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 flex justify-between items-center">
            <span>Espacios Ocupados</span>
            <Car className="w-3.5 h-3.5 text-[#ffb95d]" />
          </div>
          <div className="text-[24px] font-bold text-[#ffb95d] font-mono leading-tight">
            {totalOccupied.toLocaleString()}
          </div>
          <div className="mt-2.5 flex items-center gap-2">
            <div className="flex-1 h-1 bg-[#24272A] rounded-full overflow-hidden">
              <div 
                className="h-full bg-[#ffb95d] rounded-full transition-all duration-500" 
                style={{ width: `${Math.round((totalOccupied / totalCapacity) * 100)}%` }}
              />
            </div>
            <span className="font-mono text-[9px] text-slate-400">
              {Math.round((totalOccupied / totalCapacity) * 100)}%
            </span>
          </div>
        </div>

        {/* KPI 4: Zonas Críticas */}
        <div className="bg-[#16181A] rounded-xl border border-[#24272A] p-4 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-red-400" />
          <div className="font-mono text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 flex justify-between items-center">
            <span>Zonas Satuladas</span>
            <AlertTriangle className="w-3.5 h-3.5 text-red-400" />
          </div>
          <div className="text-[24px] font-bold text-red-400 font-mono leading-tight">
            {criticalCount}
          </div>
          <div className="mt-2 font-sans text-[10px] text-slate-500">
            &gt;90% Ocupación Crítica
          </div>
        </div>

      </div>

      {/* Main Map View & Side Alert Panel */}
      <div className="grid grid-cols-12 gap-6 items-stretch">
        
        {/* Map View - 8 cols */}
        <div className="col-span-12 xl:col-span-8 flex flex-col bg-[#16181A] rounded-xl border border-[#24272A] overflow-hidden min-h-[380px]">
          <div className="p-3 px-4 border-b border-[#24272A] bg-[#181d1a]/55 flex justify-between items-center relative z-10">
            <h2 className="font-mono text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Mapa de Monitoreo de Estacionamientos SIG
            </h2>
            <div className="flex gap-2">
              <span className="bg-[#0f6e56]/15 text-primary border border-primary/25 rounded px-2 py-0.5 text-[9px] font-mono leading-none tracking-wider uppercase font-semibold">
                OpenStreetMap
              </span>
            </div>
          </div>

          <div className="relative flex-grow bg-[#0b0f0d] overflow-hidden group min-h-[300px]">
            <div ref={mapContainerRef} className="absolute inset-0 w-full h-full" />
          </div>
        </div>

        {/* Side alert notifications panel - 4 cols */}
        <div className="col-span-12 xl:col-span-4 flex flex-col gap-4">
          <div className="bg-[#16181A] rounded-xl border border-[#24272A] flex flex-col overflow-hidden h-full">
            <div className="p-3 px-4 border-b border-[#24272A] bg-[#181d1a]/55 flex justify-between items-center shrink-0">
              <h2 className="font-mono text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-[#ffb95d]" />
                Eventos de Capacidad
              </h2>
            </div>
            
            <div className="p-3 flex flex-col gap-2.5 overflow-y-auto max-h-[340px]">
              
              {/* Alert 1 */}
              <div className="bg-red-400/10 border border-red-500/20 rounded-lg p-3 flex gap-3 items-start">
                <AlertTriangle className="text-red-450 w-5 h-5 shrink-0 mt-0.5 text-red-400" />
                <div className="min-w-0">
                  <h3 className="text-xs font-bold text-slate-200">
                    Plaza de Armas al 98%
                  </h3>
                  <p className="text-[11px] text-slate-400 leading-normal mt-1">
                    La zona del Casco de Control Central (A1) cuenta con solo 9 espacios libres. Recomendamos desviar ingresantes al lote San Blas Municipal.
                  </p>
                  <div className="font-mono text-[9px] text-red-400 font-bold mt-2 uppercase">
                    12:05 PM • ALERTA EN VIVO
                  </div>
                </div>
              </div>

              {/* Log Item */}
              <div className="bg-[#0c0d0e]/60 border border-[#24272A] rounded-lg p-3 flex gap-3 items-start">
                <Info className="text-primary w-5 h-5 shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <h3 className="text-xs font-bold text-slate-200">
                    Calibración de Sensores
                  </h3>
                  <p className="text-[11px] text-slate-450 leading-normal mt-1 text-slate-500">
                    Dispositivos de conteo electromagnético en lote Wanchaq reconfigurados con éxito. Desviación reducida a 0.02%.
                  </p>
                  <div className="font-mono text-[9px] text-slate-500 mt-2 uppercase">
                    09:15 AM
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>

      </div>

      {/* Lot Status Directory Table with simulation controls */}
      <div className="bg-[#16181A] rounded-xl border border-[#24272A] flex flex-col overflow-hidden">
        <div className="p-4 border-b border-[#24272A] bg-[#181d1a]/55 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div>
            <h2 className="font-mono text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Directorio de Capacidad de Paraderos
            </h2>
            <p className="text-slate-500 text-[11px] mt-0.5">
              Haga doble clic en una fila para simular un auto cruzando las barreras (Disminuye/Aumenta espacios).
            </p>
          </div>
          
          {/* Table search filter */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filtrar por lote o zona..."
              className="bg-[#0b0f0d] border border-[#24272A] rounded-lg text-xs pl-8 pr-3 py-1.5 focus:border-primary outline-none w-48 text-slate-200"
            />
          </div>
        </div>

        {/* Directory Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse whitespace-nowrap">
            <thead className="text-[10px] font-mono font-bold text-slate-500 uppercase bg-[#0c0d0e] border-b border-[#24272A]">
              <tr>
                <th className="p-3 px-4 font-semibold">Lote de Estacionamiento</th>
                <th className="p-3 px-4 font-semibold">Sector / Zona</th>
                <th className="p-3 px-4 font-semibold text-right">Capacidad</th>
                <th className="p-3 px-4 font-semibold text-right">Ocupados</th>
                <th className="p-3 px-4 font-semibold text-right">Disponibles</th>
                <th className="p-3 px-4 font-semibold text-center">Acción de Barrera (Simulación)</th>
                <th className="p-3 px-4 font-semibold w-48">Intensidad</th>
              </tr>
            </thead>
            <tbody className="text-xs text-slate-200">
              {filteredLots.map((lot) => {
                const ratio = lot.occupied / lot.capacity;
                const isSelected = selectedLotId === lot.id;

                return (
                  <tr 
                    key={lot.id}
                    className={`border-b border-[#24272A]/50 hover:bg-zinc-800/20 transition-all ${
                      isSelected ? 'bg-[#0f6e56]/5' : ''
                    }`}
                  >
                    
                    <td className="p-3.5 px-4 font-medium flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${
                        ratio > 0.9 ? 'bg-red-400' : ratio > 0.7 ? 'bg-amber-450 text-[#ffb95d]' : 'bg-primary'
                      }`} />
                      <span className="truncate">{lot.name}</span>
                    </td>
                    
                    <td className="p-3.5 px-4 text-slate-400">
                      {lot.zone}
                    </td>

                    <td className="p-3.5 px-4 font-mono text-right text-slate-400">
                      {lot.capacity}
                    </td>

                    <td className="p-3.5 px-4 font-mono text-right text-slate-200">
                      {lot.occupied}
                    </td>

                    <td className={`p-3.5 px-4 font-mono text-right font-bold ${
                      ratio > 0.9 ? 'text-red-400' : ratio > 0.7 ? 'text-[#ffb95d]' : 'text-primary'
                    }`}>
                      {lot.capacity - lot.occupied}
                    </td>

                    {/* Sensor Simulations quick actions */}
                    <td className="p-3 px-4 text-center">
                      <div className="inline-flex gap-1.5 justify-center">
                        <button
                          onClick={() => onTriggerLotChange(lot.id, 'enter')}
                          disabled={lot.occupied >= lot.capacity}
                          className="bg-red-950/20 hover:bg-red-950/50 border border-red-500/25 px-2 py-1 rounded text-[10px] font-mono text-red-300 transition-colors uppercase disabled:opacity-30 disabled:pointer-events-none"
                          title="Auto ingresa"
                        >
                          + Ingreso
                        </button>
                        <button
                          onClick={() => onTriggerLotChange(lot.id, 'leave')}
                          disabled={lot.occupied === 0}
                          className="bg-teal-950/20 hover:bg-teal-950/50 border border-teal-500/25 px-2 py-1 rounded text-[10px] font-mono text-primary transition-colors uppercase disabled:opacity-30 disabled:pointer-events-none"
                          title="Auto sale"
                        >
                          - Salida
                        </button>
                      </div>
                    </td>

                    <td className="p-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="flex-grow bg-[#1c211e] h-2 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full transition-all duration-300 ${
                              ratio > 0.9 ? 'bg-red-400' : ratio > 0.7 ? 'bg-[#ffb95d]' : 'bg-primary'
                            }`}
                            style={{ width: `${Math.round(ratio * 100)}%` }}
                          />
                        </div>
                        <span className={`font-mono text-right font-medium w-8 text-[11px] ${
                          ratio > 0.9 ? 'text-red-400' : ratio > 0.7 ? 'text-[#ffb95d]' : 'text-primary'
                        }`}>
                          {Math.round(ratio * 100)}%
                        </span>
                      </div>
                    </td>

                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
