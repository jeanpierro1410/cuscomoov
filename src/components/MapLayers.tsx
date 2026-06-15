import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { getLatLngFromCoords, lightTileUrl, tileAttribution } from '../utils/maps';
import { ActiveAlert } from '../types';

export function TrafficLayerControl({ enabled, map }: { enabled: boolean; map: L.Map | null }) {
  const layerRef = useRef<L.TileLayer | null>(null);

  useEffect(() => {
    if (!map) return;
    if (enabled && !layerRef.current) {
      layerRef.current = L.tileLayer(lightTileUrl, {
        attribution: tileAttribution,
        maxZoom: 19,
        opacity: 0.6,
      }).addTo(map);
    }
    if (!enabled && layerRef.current) {
      map.removeLayer(layerRef.current);
      layerRef.current = null;
    }
    return () => {
      if (layerRef.current) {
        map.removeLayer(layerRef.current);
        layerRef.current = null;
      }
    };
  }, [map, enabled]);

  return null;
}

export function CongestionHeatmap({ alerts, map }: { alerts: ActiveAlert[]; map: L.Map | null }) {
  const layerRef = useRef<L.CircleMarker[]>([]);

  useEffect(() => {
    if (!map) return;

    layerRef.current.forEach(m => map.removeLayer(m));
    layerRef.current = [];

    const markers = alerts.map(alert => {
      const pos = getLatLngFromCoords(alert.coordinates);
      const radius = alert.priority === 'Alta' ? 18 : alert.priority === 'Media' ? 14 : 10;
      const color = alert.priority === 'Alta' ? '#ef4444' : alert.priority === 'Media' ? '#f59e0b' : '#84d6b9';
      const marker = L.circleMarker([pos.lat, pos.lng], {
        radius,
        color: 'transparent',
        fillColor: color,
        fillOpacity: 0.4,
      }).addTo(map);
      return marker;
    });
    layerRef.current = markers;

    return () => {
      markers.forEach(m => map.removeLayer(m));
    };
  }, [map, alerts]);

  return null;
}
