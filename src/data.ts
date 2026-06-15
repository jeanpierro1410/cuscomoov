import { TrafficSignal, ActiveAlert, ParkingLot, HeatmapValue } from './types';

export const initialSignals: TrafficSignal[] = [
  {
    id: 'INT-042',
    name: 'Av. Sol / Garcilaso',
    zone: 'Centro Histórico',
    mode: 'Sincronizado',
    currentLight: 'Green',
    cycleTime: 90,
    congestionLvl: 85,
  },
  {
    id: 'INT-018',
    name: 'Plaza S. Francisco',
    zone: 'Centro Histórico',
    mode: 'Adaptativo',
    currentLight: 'Red',
    cycleTime: 120,
    congestionLvl: 55,
  },
  {
    id: 'INT-088',
    name: 'Puente Rosario',
    zone: 'Santiago',
    mode: 'Prioridad',
    currentLight: 'Yellow',
    cycleTime: 60,
    congestionLvl: 20,
  },
  {
    id: 'INT-055',
    name: 'Av. Tullumayo / Ruinas',
    zone: 'Centro Histórico',
    mode: 'Forzado',
    currentLight: 'Red',
    cycleTime: 145,
    congestionLvl: 98,
  },
  {
    id: 'INT-021',
    name: 'Maruri / San Agustín',
    zone: 'Centro Histórico',
    mode: 'Sincronizado',
    currentLight: 'Green',
    cycleTime: 85,
    congestionLvl: 60,
  },
  {
    id: 'INT-112',
    name: 'Av. de la Cultura / Haya de la Torre',
    zone: 'San Sebastián',
    mode: 'Adaptativo',
    currentLight: 'Green',
    cycleTime: 100,
    congestionLvl: 78,
  },
  {
    id: 'INT-099',
    name: 'Prolongación Av. Grau',
    zone: 'Santiago',
    mode: 'Sincronizado',
    currentLight: 'Red',
    cycleTime: 75,
    congestionLvl: 40,
  }
];

export const initialAlerts: ActiveAlert[] = [
  {
    id: 'AL-101',
    title: 'Choque en Av. El Sol, Cdra. 4',
    description: 'Colisión menor con obstrucción de 2 carriles. Patrullas de CuscoMoov en ruta. Tiempo est. de despeje: 32 min.',
    time: '12:02 PM',
    priority: 'Alta',
    location: 'Avenida El Sol',
    type: 'accident',
    coordinates: { x: 45, y: 35 }
  },
  {
    id: 'AL-102',
    title: 'Obras de Mantenimiento de Pavimento',
    description: 'Trabajos de bacheo programados en Plaza de Armas del Cusco. Desvíos preventivos activos.',
    time: '08:00 AM',
    priority: 'Media',
    location: 'Plaza de Armas',
    type: 'construction',
    coordinates: { x: 50, y: 20 }
  },
  {
    id: 'AL-103',
    title: 'Alta Congestión San Blas',
    description: 'Flujo vehicular por encima de la capacidad de diseño. Activando ciclo semafórico adaptativo en zona peatonizada.',
    time: '11:45 AM',
    priority: 'Baja',
    location: 'San Blas',
    type: 'congestion',
    coordinates: { x: 65, y: 15 }
  }
];

export const initialParkingLots: ParkingLot[] = [
  {
    id: 'PK-001',
    name: 'Plaza de Armas Subterráneo',
    zone: 'Centro Histórico',
    capacity: 450,
    occupied: 441,
    available: 9,
    status: 'Critical'
  },
  {
    id: 'PK-002',
    name: 'Estacionamiento Municipal San Blas',
    zone: 'Centro Histórico',
    capacity: 200,
    occupied: 150,
    available: 50,
    status: 'Warning'
  },
  {
    id: 'PK-003',
    name: 'Estación Wanchaq Center',
    zone: 'Santiago',
    capacity: 1200,
    occupied: 384,
    available: 816,
    status: 'Optimal'
  },
  {
    id: 'PK-004',
    name: 'Terminal Terrestre Cusco',
    zone: 'Santiago',
    capacity: 850,
    occupied: 408,
    available: 442,
    status: 'Optimal'
  },
  {
    id: 'PK-005',
    name: 'Real Plaza Cusco',
    zone: 'San Sebastián',
    capacity: 1500,
    occupied: 1250,
    available: 250,
    status: 'Warning'
  }
];

export const initialHeatmap: HeatmapValue[] = [
  { day: 'LUN', slots: [10, 15, 20, 50, 75, 60, 70, 55, 80, 65, 30, 20] },
  { day: 'MAR', slots: [12, 10, 15, 55, 85, 65, 75, 45, 90, 70, 40, 15] },
  { day: 'MIÉ', slots: [15, 10, 25, 40, 70, 50, 60, 50, 85, 55, 35, 22] },
  { day: 'JUE', slots: [10, 12, 18, 60, 80, 70, 85, 60, 95, 80, 45, 25] },
  { day: 'VIE', slots: [20, 15, 22, 50, 75, 72, 60, 80, 100, 85, 60, 40] },
  { day: 'SÁB', slots: [30, 25, 15, 30, 45, 60, 75, 80, 70, 50, 45, 30] },
  { day: 'DOM', slots: [25, 20, 10, 15, 20, 40, 65, 55, 40, 40, 30, 15] }
];

export const trendData = [
  { time: '00:00', today: 15, yesterday: 20 },
  { time: '02:00', today: 10, yesterday: 15 },
  { time: '04:00', today: 8, yesterday: 12 },
  { time: '06:00', today: 45, yesterday: 35 },
  { time: '08:00', today: 82, yesterday: 75 },
  { time: '10:00', today: 70, yesterday: 65 },
  { time: '12:00', today: 65, yesterday: 60 },
  { time: '14:00', today: 50, yesterday: 55 },
  { time: '16:00', today: 58, yesterday: 52 },
  { time: '18:00', today: 88, yesterday: 82 },
  { time: '20:00', today: 75, yesterday: 68 },
  { time: '22:00', today: 35, yesterday: 42 },
  { time: '24:00', today: 20, yesterday: 25 }
];
