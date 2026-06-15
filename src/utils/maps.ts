export const cuscoCenter = { lat: -13.5168, lng: -71.9788 };

export const cuscoBounds = {
  minLat: -13.5280,
  maxLat: -13.5120,
  minLng: -71.9880,
  maxLng: -71.9640,
};

export function getLatLngFromCoords(coords: { x: number; y: number }) {
  const lat = cuscoBounds.maxLat - (coords.y / 100) * (cuscoBounds.maxLat - cuscoBounds.minLat);
  const lng = cuscoBounds.minLng + (coords.x / 100) * (cuscoBounds.maxLng - cuscoBounds.minLng);
  return { lat, lng };
}

const parkingLotCoords: Record<string, { lat: number; lng: number }> = {
  'PK-001': { lat: -13.5162, lng: -71.9785 },
  'PK-002': { lat: -13.5148, lng: -71.9740 },
  'PK-003': { lat: -13.5222, lng: -71.9688 },
  'PK-004': { lat: -13.5358, lng: -71.9610 },
  'PK-005': { lat: -13.5255, lng: -71.9482 },
};

export function getParkingLatLng(lotId: string, index: number) {
  if (parkingLotCoords[lotId]) return parkingLotCoords[lotId];
  const leftPct = 30 + (index * 13) % 65;
  const topPct = 25 + (index * 17) % 60;
  return getLatLngFromCoords({ x: leftPct, y: topPct });
}

export const darkTileUrl = 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';
export const lightTileUrl = 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png';
export const satelliteTileUrl = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
export const tileAttribution = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>';
