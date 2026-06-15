import { useState, useEffect, useCallback } from 'react';

interface SimulationState {
  vehicles: number;
  travelTime: number;
  congestion: number;
}

export function useSimulationEngine() {
  const [state, setState] = useState<SimulationState>({
    vehicles: 14285,
    travelTime: 18,
    congestion: 72,
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setState(prev => ({
        vehicles: prev.vehicles + Math.floor(Math.random() * 7 - 3),
        travelTime: Math.random() > 0.8
          ? Math.max(12, Math.min(30, prev.travelTime + Math.floor(Math.random() * 3 - 1)))
          : prev.travelTime,
        congestion: prev.congestion,
      }));
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const triggerSurge = useCallback(() => {
    setState(prev => ({
      vehicles: prev.vehicles + 1240,
      travelTime: Math.min(30, prev.travelTime + 4),
      congestion: Math.min(99, prev.congestion + 15),
    }));
  }, []);

  return { ...state, triggerSurge };
}
