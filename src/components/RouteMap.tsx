import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPin } from 'lucide-react';

interface RouteMapProps {
  donorName: string;
  hubName: string;
  donorDistanceKm: number;
  hubDistanceKm: number;
  donorCoords?: [number, number];
  hubCoords?: [number, number];
  lowDataMode?: boolean;
  darkMode?: boolean;
}

// Default Moratuwa pilot coordinates (Chamari's Bakery -> Sevana Hall)
const DEFAULT_DONOR: [number, number] = [6.7918, 79.8842];
const DEFAULT_HUB: [number, number] = [6.7966, 79.8911];

export const RouteMap: React.FC<RouteMapProps> = ({
  donorName,
  hubName,
  donorDistanceKm,
  hubDistanceKm,
  donorCoords = DEFAULT_DONOR,
  hubCoords = DEFAULT_HUB,
  lowDataMode = false,
  darkMode = false,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (lowDataMode || !containerRef.current) return;

    if (!mapRef.current) {
      const map = L.map(containerRef.current, {
        zoomControl: false,
        attributionControl: false,
        scrollWheelZoom: false,
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 18,
      }).addTo(map);

      const donorIcon = L.divIcon({
        className: '',
        html: `<div style="width:16px;height:16px;border-radius:9999px;background:#10b981;border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,0.35);"></div>`,
        iconSize: [16, 16],
        iconAnchor: [8, 8],
      });

      const hubIcon = L.divIcon({
        className: '',
        html: `<div style="width:16px;height:16px;border-radius:9999px;background:#d97706;border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,0.35);"></div>`,
        iconSize: [16, 16],
        iconAnchor: [8, 8],
      });

      L.marker(donorCoords, { icon: donorIcon }).addTo(map).bindTooltip(donorName);
      L.marker(hubCoords, { icon: hubIcon }).addTo(map).bindTooltip(hubName);

      const routeLine = L.polyline([donorCoords, hubCoords], {
        color: '#d97706',
        weight: 3.5,
        dashArray: '6, 8',
      }).addTo(map);

      map.fitBounds(routeLine.getBounds(), { padding: [26, 26] });
      mapRef.current = map;
    }

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [lowDataMode, donorName, hubName, donorCoords, hubCoords]);

  if (lowDataMode) {
    return (
      <div className="rounded-2xl border border-stone-200 dark:border-white/12 bg-stone-50/90 dark:bg-white/5 p-4 flex items-center justify-between gap-3 text-xs">
        <span className="inline-flex items-center gap-2 font-bold text-stone-800 dark:text-stone-100">
          <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
          {donorName} ({donorDistanceKm} km) → {hubName} ({hubDistanceKm} km)
        </span>
        <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 font-bold shrink-0">
          Map off (Lite)
        </span>
      </div>
    );
  }

  return (
    <div className="relative rounded-2xl overflow-hidden border border-stone-200/90 dark:border-white/12 shadow-inner">
      <div
        ref={containerRef}
        className={`w-full h-44 sm:h-48 z-0 ${
          darkMode ? 'brightness-[0.78] contrast-[1.08] saturate-[0.8]' : ''
        }`}
      />
      <div className="absolute bottom-2 left-2 right-2 z-[400] flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-white/90 dark:bg-stone-950/85 backdrop-blur-md border border-stone-200/70 dark:border-white/10 text-[11px] font-bold">
        <span className="inline-flex items-center gap-1.5 text-emerald-800 dark:text-emerald-300 truncate">
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          {donorName}
        </span>
        <span className="text-stone-400">→</span>
        <span className="inline-flex items-center gap-1.5 text-amber-800 dark:text-amber-300 truncate">
          <span className="w-2 h-2 rounded-full bg-amber-500" />
          {hubName}
        </span>
      </div>
    </div>
  );
};
