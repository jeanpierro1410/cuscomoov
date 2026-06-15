/**
 * @license
 * CuscoMoov - Shared TypeScript Interface Definitions
 */

export interface Operator {
  name: string;
  employeeId: string;
  email: string;
  role: 'Operador Junior' | 'Operador Senior' | 'Administrador del Centro';
  avatarUrl: string;
}

export type Priority = 'Alta' | 'Media' | 'Baja';

export interface ActiveAlert {
  id: string;
  title: string;
  description: string;
  time: string;
  priority: Priority;
  location: string;
  type: 'accident' | 'construction' | 'congestion';
  coordinates: { x: number; y: number }; // Relative percentage or coordinates on simulated grid
}

export type SignalMode = 'Sincronizado' | 'Adaptativo' | 'Prioridad' | 'Forzado';
export type LightState = 'Red' | 'Yellow' | 'Green' | 'Emergency';

export interface TrafficSignal {
  id: string;
  name: string;
  zone: 'Centro Histórico' | 'San Sebastián' | 'Santiago';
  mode: SignalMode;
  currentLight: LightState;
  cycleTime: number;
  congestionLvl: number;
}

export interface ParkingLot {
  id: string;
  name: string;
  zone: string;
  capacity: number;
  occupied: number;
  available: number;
  status: 'Optimal' | 'Warning' | 'Critical';
}

export interface HeatmapValue {
  day: string;
  slots: number[]; // 12 slots for 2-hour increments
}
