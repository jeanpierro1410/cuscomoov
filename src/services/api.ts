import { TrafficSignal, ActiveAlert, ParkingLot } from '../types';
import { initialSignals, initialAlerts, initialParkingLots } from '../data';

export interface DataSource {
  getSignals(): TrafficSignal[];
  getAlerts(): ActiveAlert[];
  getParkingLots(): ParkingLot[];
}

export class MockDataSource implements DataSource {
  getSignals() { return initialSignals; }
  getAlerts() { return initialAlerts; }
  getParkingLots() { return initialParkingLots; }
}

export const dataSource: DataSource = new MockDataSource();
