import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as maplibregl from 'maplibre-gl';
import type { Map as MapLibreMap } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { Navigation, ZoomIn, ZoomOut, Layers, Truck, MapPin, Building2, Route as RouteIcon, Eye, EyeOff, ChevronUp, ChevronDown, AlertTriangle, ExternalLink, Copy, Check } from 'lucide-react';
import { API_BASE_URL } from '../config/api';

if (typeof (maplibregl as any).setWorkerUrl === 'function') {
  (maplibregl as any).setWorkerUrl('/maplibre-gl-worker.mjs');
}

export interface LiveMapDriverPin {
  pin_key: string;
  order_id: string;
  order_number?: string;
  trip_id?: string | null;
  trip_number?: number | null;
  driver_id?: string;
  driver_name?: string;
  driver_phone?: string;
  vehicle_id?: string;
  is_team_lead?: boolean;
  serial_range_label?: string;
  drone_count?: number;
  inspected_count?: number;
  hub_inspected_count?: number;
  status?: string;
  latitude: number | null;
  longitude: number | null;
  speed_kmh?: number;
  heading_deg?: number;
  battery_pct?: number | null;
  last_location_updated_at?: string | null;
  location_is_live?: boolean;
  is_off_route?: boolean;
}

function escapePopupHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

interface CustomerOrderLiveMapProps {
  order: any;
  className?: string;
  driverPins?: LiveMapDriverPin[];
  selectedPinKey?: string;
  onSelectPin?: (pinKey: string) => void;
}

const OPENFREEMAP_LIBERTY_STYLE = 'https://tiles.openfreemap.org/styles/liberty';
const OPENFREEMAP_POSITRON_STYLE = 'https://tiles.openfreemap.org/styles/positron';

const OSM_FALLBACK_STYLE = {
  version: 8 as const,
  sources: {
    'osm-tiles': {
      type: 'raster' as const,
      tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
      tileSize: 256,
      attribution: '&copy; OpenStreetMap contributors'
    }
  },
  layers: [
    {
      id: 'osm-tiles-layer',
      type: 'raster' as const,
      source: 'osm-tiles',
      minzoom: 0,
      maxzoom: 19
    }
  ]
};

function haversineDistMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371e3;
  const phi1 = (lat1 * Math.PI) / 180;
  const phi2 = (lat2 * Math.PI) / 180;
  const deltaPhi = ((lat2 - lat1) * Math.PI) / 180;
  const deltaLambda = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function distToSegmentMeters(
  pLat: number,
  pLng: number,
  aLat: number,
  aLng: number,
  bLat: number,
  bLng: number
): number {
  const dAB = haversineDistMeters(aLat, aLng, bLat, bLng);
  if (dAB === 0) return haversineDistMeters(pLat, pLng, aLat, aLng);

  const midLat = ((aLat + bLat) / 2 * Math.PI) / 180;
  const kx = Math.cos(midLat);
  const ax = aLng * kx, ay = aLat;
  const bx = bLng * kx, by = bLat;
  const px = pLng * kx, py = pLat;

  const dx = bx - ax;
  const dy = by - ay;
  const denom = dx * dx + dy * dy;
  if (denom === 0) return haversineDistMeters(pLat, pLng, aLat, aLng);

  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / denom));
  const projLat = aLat + t * (bLat - aLat);
  const projLng = aLng + t * (bLng - aLng);
  return haversineDistMeters(pLat, pLng, projLat, projLng);
}

function minDistanceToPolylineMeters(
  point: [number, number],
  polyline: [number, number][]
): number {
  if (!polyline || polyline.length < 2) return 0;
  let minDist = Infinity;
  for (let i = 0; i < polyline.length - 1; i++) {
    const d = distToSegmentMeters(
      point[1],
      point[0],
      polyline[i][1],
      polyline[i][0],
      polyline[i + 1][1],
      polyline[i + 1][0]
    );
    if (d < minDist) minDist = d;
  }
  return minDist;
}

async function fetchRoadRouteData(
  from: [number, number],
  to: [number, number]
): Promise<{ coordinates: [number, number][]; distanceKm: number; durationMins: number } | null> {
  // 1. Backend proxy (reliable, cached, CORS-free)
  try {
    const res = await fetch(`${API_BASE_URL}/api/delivery/routing/road-route?from=${from[0]},${from[1]}&to=${to[0]},${to[1]}`);
    if (res.ok) {
      const data = await res.json();
      if (data?.success && data?.coordinates?.length) {
        return {
          coordinates: data.coordinates,
          distanceKm: data.distanceKm,
          durationMins: data.durationMins
        };
      }
    }
  } catch {}

  // 2. Direct OSRM mirror 1
  try {
    const url = `https://router.project-osrm.org/route/v1/driving/${from[0]},${from[1]};${to[0]},${to[1]}?overview=full&geometries=geojson`;
    const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
    if (res.ok) {
      const data = await res.json();
      if (data?.routes?.[0]?.geometry?.coordinates?.length) {
        return {
          coordinates: data.routes[0].geometry.coordinates as [number, number][],
          distanceKm: Number((data.routes[0].distance / 1000).toFixed(1)),
          durationMins: Math.round(data.routes[0].duration / 60)
        };
      }
    }
  } catch {}

  // 3. Direct OSRM mirror 2
  try {
    const url = `https://routing.openstreetmap.de/routed-car/route/v1/driving/${from[0]},${from[1]};${to[0]},${to[1]}?overview=full&geometries=geojson`;
    const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
    if (res.ok) {
      const data = await res.json();
      if (data?.routes?.[0]?.geometry?.coordinates?.length) {
        return {
          coordinates: data.routes[0].geometry.coordinates as [number, number][],
          distanceKm: Number((data.routes[0].distance / 1000).toFixed(1)),
          durationMins: Math.round(data.routes[0].duration / 60)
        };
      }
    }
  } catch {}

  return null;
}

export const CustomerOrderLiveMap: React.FC<CustomerOrderLiveMapProps> = ({
  order,
  className = 'h-[460px] sm:h-[540px]',
  driverPins,
  selectedPinKey,
  onSelectPin
}) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<MapLibreMap | null>(null);
  const vehicleMarkerRef = useRef<maplibregl.Marker | null>(null);
  const hubMarkerRef = useRef<maplibregl.Marker | null>(null);
  const dropMarkerRef = useRef<maplibregl.Marker | null>(null);
  const extraDriverMarkersRef = useRef<Map<string, maplibregl.Marker>>(new Map());
  const lastFittedTargetRef = useRef<string>('');
  const [mapType, setMapType] = useState<'roadmap' | 'satellite'>('roadmap');
  const [useOsmFallback, setUseOsmFallback] = useState(false);
  const [coordsCopied, setCoordsCopied] = useState(false);
  const [isHudExpanded, setIsHudExpanded] = useState(false);
  const [showHud, setShowHud] = useState(true);
  const [roadInfo, setRoadInfo] = useState<{ distanceKm: number | null; durationMins: number | null }>({
    distanceKm: null,
    durationMins: null
  });

  const rawPickupLng = Number(order?.pickup_lng ?? order?.pickup_location?.longitude ?? order?.pickup_location?.lng);
  const rawPickupLat = Number(order?.pickup_lat ?? order?.pickup_location?.latitude ?? order?.pickup_location?.lat);
  const pickupLng = Number.isFinite(rawPickupLng) && rawPickupLng !== 0 ? rawPickupLng : 77.3661;
  const pickupLat = Number.isFinite(rawPickupLat) && rawPickupLat !== 0 ? rawPickupLat : 28.6037;
  const hasValidPickup = true;

  const rawDropLng = Number(
    order?.drop_lng ??
    order?.destination_lng ??
    order?.delivery_lng ??
    order?.destination_location?.longitude ??
    order?.destination_location?.lng
  );
  const rawDropLat = Number(
    order?.drop_lat ??
    order?.destination_lat ??
    order?.delivery_lat ??
    order?.destination_location?.latitude ??
    order?.destination_location?.lat
  );
  const hasDirectDrop = Number.isFinite(rawDropLng) && Number.isFinite(rawDropLat) && (rawDropLng !== 0 || rawDropLat !== 0);

  const pickupCoords: [number, number] = useMemo(() => {
    return [pickupLng, pickupLat];
  }, [pickupLng, pickupLat]);

  const [asyncDropCoords, setAsyncDropCoords] = useState<[number, number] | null>(null);

  useEffect(() => {
    if (hasDirectDrop) {
      setAsyncDropCoords([rawDropLng, rawDropLat]);
      return;
    }

    const rawAddress = String(order?.drop_address || order?.destination_address || order?.delivery_address || '').trim();
    if (!rawAddress) return;

    let cancelled = false;
    const resolveLocation = async () => {
      const cacheKey = `geo:${rawAddress.toLowerCase()}`;
      const cached = sessionStorage.getItem(cacheKey);
      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          if (Number.isFinite(parsed?.lat) && Number.isFinite(parsed?.lng) && !cancelled) {
            setAsyncDropCoords([parsed.lng, parsed.lat]);
            return;
          }
        } catch (e) {}
      }

      try {
        const res = await fetch(`${API_BASE_URL}/api/delivery/geocode?address=${encodeURIComponent(rawAddress)}`);
        if (res.ok) {
          const data = await res.json();
          if (!cancelled && Number.isFinite(data.lat) && Number.isFinite(data.lng)) {
            sessionStorage.setItem(cacheKey, JSON.stringify({ lat: data.lat, lng: data.lng }));
            setAsyncDropCoords([data.lng, data.lat]);
            return;
          }
        }
      } catch (e) {}

      try {
        const cleaned = rawAddress
          .replace(/(?:\+91[\-\s]?)?[6-9]\d{9}\b/g, '')
          .replace(/^[^,]+,\s*/, '')
          .trim();
        const queries = [rawAddress, cleaned, cleaned.split(',').slice(-2).join(',').trim()];
        for (const q of queries) {
          if (!q || q.length < 3) continue;
          const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}&limit=1`;
          const nRes = await fetch(url, {
            headers: { 'User-Agent': 'IndoFleet-Platform/1.0', 'Accept': 'application/json' }
          });
          if (nRes.ok) {
            const nData = await nRes.json();
            if (!cancelled && Array.isArray(nData) && nData[0]?.lat && nData[0]?.lon) {
              const lat = parseFloat(nData[0].lat);
              const lng = parseFloat(nData[0].lon);
              sessionStorage.setItem(cacheKey, JSON.stringify({ lat, lng }));
              setAsyncDropCoords([lng, lat]);
              return;
            }
          }
        }
      } catch (nomErr) {}
    };

    resolveLocation();
    return () => { cancelled = true; };
  }, [hasDirectDrop, rawDropLng, rawDropLat, order?.drop_address, order?.destination_address, order?.delivery_address]);

  const dropCoords: [number, number] | null = useMemo(() => {
    if (hasDirectDrop) {
      return [rawDropLng, rawDropLat];
    }
    return asyncDropCoords;
  }, [hasDirectDrop, rawDropLng, rawDropLat, asyncDropCoords]);

  const hasValidDrop = Boolean(dropCoords);

  const isCancelled = ['cancelled', 'failed'].includes(order?.status);
  const isDelivered = order?.status === 'delivered';
  const isOnHold = ['on-hold', 'rescheduled'].includes(order?.status);
  const isPending = order?.status === 'pending';
  const isActiveInFlight = ['in-flight', 'in-transit', 'taking-off', 'approaching', 'out-for-delivery', 'assigned'].includes(order?.status);

  const extractVehicleCoords = (o: any): [number, number] | null => {
    if (!o) return null;
    const cLng = Number(o.current_lng ?? o.pilot_lng ?? o.longitude);
    const cLat = Number(o.current_lat ?? o.pilot_lat ?? o.latitude);
    if (Number.isFinite(cLng) && Number.isFinite(cLat) && (cLng !== 0 || cLat !== 0)) {
      return [cLng, cLat];
    }
    const loc = o.last_known_location || o.current_location_coords || o.live_location;
    if (loc && typeof loc === 'object') {
      const lng = Number(loc.lng ?? loc.longitude);
      const lat = Number(loc.lat ?? loc.latitude);
      if (Number.isFinite(lng) && Number.isFinite(lat) && (lng !== 0 || lat !== 0)) {
        return [lng, lat];
      }
    }
    if (typeof loc === 'string') {
      const parts = loc.split(',').map((s: string) => parseFloat(s.trim()));
      if (parts.length >= 2 && Number.isFinite(parts[0]) && Number.isFinite(parts[1])) {
        let lat = parts[0];
        let lng = parts[1];
        if (lat > 60 && lng < 40) {
          const tmp = lat; lat = lng; lng = tmp;
        }
        return [lng, lat];
      }
    }
    return null;
  };

  const hasRealLiveGps = useMemo(() => {
    return Boolean(extractVehicleCoords(order));
  }, [order]);
  const gpsUpdatedAtMs = Date.parse(String(order?.last_location_updated_at || ''));
  const gpsAgeSeconds = hasRealLiveGps && Number.isFinite(gpsUpdatedAtMs)
    ? Math.max(0, Math.floor((Date.now() - gpsUpdatedAtMs) / 1000))
    : null;
  const hasFreshLiveGps = hasRealLiveGps && gpsAgeSeconds !== null && gpsAgeSeconds <= 15;

  const currentVehicleCoords: [number, number] | null = useMemo(() => {
    if (isDelivered && dropCoords) return dropCoords;
    if ((isCancelled || isPending) && pickupCoords) return pickupCoords;

    const extracted = extractVehicleCoords(order);
    if (extracted) {
      return extracted;
    }
    return pickupCoords;
  }, [order, isCancelled, isDelivered, isPending, pickupCoords, dropCoords]);

  const [roadCoordinates, setRoadCoordinates] = useState<[number, number][]>([]);
  const latestRoadCoordsRef = useRef<[number, number][]>([]);
  latestRoadCoordsRef.current = roadCoordinates;
  const [plannedBaseCoordinates, setPlannedBaseCoordinates] = useState<[number, number][]>([]);

  const isOffRoute = useMemo(() => {
    if (order?.is_off_route === true || order?.route_status === 'deviated') return true;
    if (currentVehicleCoords && plannedBaseCoordinates.length >= 2 && isActiveInFlight) {
      const d = minDistanceToPolylineMeters(currentVehicleCoords, plannedBaseCoordinates);
      return d > 150;
    }
    return false;
  }, [order?.is_off_route, order?.route_status, currentVehicleCoords, plannedBaseCoordinates, isActiveInFlight]);

  const vehicleMarkerLabel = isCancelled
    ? 'Cancelled'
    : isDelivered
      ? 'Delivered'
      : isOnHold
        ? 'On Hold'
        : isOffRoute
          ? hasFreshLiveGps ? 'Diverted' : 'Last fix: diverted'
          : isPending
            ? hasFreshLiveGps ? 'At Hub' : hasRealLiveGps ? 'Last known GPS' : 'Awaiting GPS'
            : hasFreshLiveGps
              ? 'Live GPS'
              : hasRealLiveGps
                ? 'Last known GPS'
                : 'Awaiting GPS';

  const deviationMeters = useMemo(() => {
    if (order?.route_deviation_meters) return Number(order.route_deviation_meters);
    if (currentVehicleCoords && plannedBaseCoordinates.length >= 2) {
      return Math.round(minDistanceToPolylineMeters(currentVehicleCoords, plannedBaseCoordinates));
    }
    return 0;
  }, [order?.route_deviation_meters, currentVehicleCoords, plannedBaseCoordinates]);

  useEffect(() => {
    if (!pickupCoords || !dropCoords) {
      setPlannedBaseCoordinates([]);
      return;
    }

    // Only skip OSRM fetch if we already have a detailed multi-point road polyline (> 5 points), not a 2-point straight line
    if (Array.isArray(order?.planned_route_coords) && order.planned_route_coords.length > 5) {
      setPlannedBaseCoordinates(order.planned_route_coords);
      return;
    }

    let cancelled = false;
    const fetchBaseRoute = async () => {
      try {
        const routeData = await fetchRoadRouteData(pickupCoords, dropCoords);
        if (cancelled || !routeData) return;

        setPlannedBaseCoordinates(routeData.coordinates);
        if (!Array.isArray(order?.current_route_coords) || order.current_route_coords.length <= 5) {
          setRoadCoordinates(routeData.coordinates);
          setRoadInfo({ distanceKm: routeData.distanceKm, durationMins: routeData.durationMins });
        }
      } catch (err) {
        if (!cancelled) {
          setPlannedBaseCoordinates([]);
        }
      }
    };

    fetchBaseRoute();
    return () => { cancelled = true; };
  }, [pickupCoords, dropCoords, order?.planned_route_coords]);

  useEffect(() => {
    if (Array.isArray(order?.current_route_coords) && order.current_route_coords.length > 5) {
      setRoadCoordinates(order.current_route_coords);
      if (order?.recalculated_distance_km != null) {
        setRoadInfo({
          distanceKm: Number(order.recalculated_distance_km),
          durationMins: Number(order.recalculated_duration_mins ?? Math.round(order.recalculated_distance_km * 2.5))
        });
      }
      return;
    }

    if (!dropCoords) return;

    if (isOffRoute && currentVehicleCoords) {
      let cancelled = false;
      const fetchReroutedPath = async () => {
        try {
          const routeData = await fetchRoadRouteData(currentVehicleCoords, dropCoords);
          if (cancelled || !routeData) return;

          setRoadCoordinates(routeData.coordinates);
          setRoadInfo({ distanceKm: routeData.distanceKm, durationMins: routeData.durationMins });
        } catch (err) {
          if (!cancelled) {
            setRoadCoordinates([]);
          }
        }
      };

      fetchReroutedPath();
      return () => { cancelled = true; };
    } else if (plannedBaseCoordinates.length >= 2) {
      setRoadCoordinates(plannedBaseCoordinates);
    }
  }, [isOffRoute, currentVehicleCoords, dropCoords, order?.current_route_coords, plannedBaseCoordinates]);

  useEffect(() => {
    if (!mapContainer.current || !pickupCoords || !dropCoords || !currentVehicleCoords) return;

    const activeStyle = useOsmFallback
      ? OSM_FALLBACK_STYLE
      : mapType === 'satellite' ? OPENFREEMAP_POSITRON_STYLE : OPENFREEMAP_LIBERTY_STYLE;

    const map = new maplibregl.Map({
      container: mapContainer.current,
      style: activeStyle,
      center: currentVehicleCoords,
      zoom: 12,
      attributionControl: { compact: true }
    });

    let tileErrorCount = 0;
    if (!useOsmFallback) {
      map.on('error', () => {
        tileErrorCount += 1;
        if (tileErrorCount >= 4) {
          setUseOsmFallback(true);
        }
      });
    }

    mapInstanceRef.current = map;

    map.on('load', () => {
      if (!map.getSource('road-route')) {
        map.addSource('road-route', {
          type: 'geojson',
          data: {
            type: 'Feature',
            properties: {},
            geometry: {
              type: 'LineString',
              coordinates: latestRoadCoordsRef.current.length > 2 ? latestRoadCoordsRef.current : []
            }
          }
        });

        const routeColor = isCancelled ? '#e11d48' : isDelivered ? '#10b981' : isOnHold ? '#f59e0b' : isOffRoute ? '#ea580c' : '#2563eb';

        map.addLayer({
          id: 'road-route-glow',
          type: 'line',
          source: 'road-route',
          layout: { 'line-join': 'round', 'line-cap': 'round' },
          paint: {
            'line-color': routeColor,
            'line-width': isOffRoute ? 12 : 9,
            'line-opacity': 0.35,
            'line-blur': 3
          }
        });

        map.addLayer({
          id: 'road-route-line',
          type: 'line',
          source: 'road-route',
          layout: { 'line-join': 'round', 'line-cap': 'round' },
          paint: {
            'line-color': routeColor,
            'line-width': isOffRoute ? 6 : 5,
            'line-opacity': 0.95
          }
        });
      }

      const hubEl = document.createElement('div');
      hubEl.className = 'flex flex-col items-center cursor-pointer';
      hubEl.innerHTML = `
        <div style="background: #2563eb; color: white; padding: 7px; border-radius: 50%; box-shadow: 0 4px 14px rgba(37,99,235,0.45); border: 2.5px solid white;">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4"/><path d="M10 10h4"/><path d="M10 14h4"/><path d="M10 18h4"/></svg>
        </div>
        <span style="font-size: 10px; font-weight: 800; background: #0f172a; color: #93c5fd; padding: 2px 7px; border-radius: 6px; margin-top: 3px; box-shadow: 0 2px 6px rgba(0,0,0,0.25); border: 1px solid rgba(255,255,255,0.15); white-space: nowrap;">
          IndoFleet Hub
        </span>
      `;
      hubMarkerRef.current = new maplibregl.Marker({ element: hubEl })
        .setLngLat(pickupCoords)
        .setPopup(new maplibregl.Popup({ offset: 20 }).setHTML(`<strong>IndoFleet Hub</strong><br/>${escapePopupHtml(order?.pickup_address || 'Operations Hub')}`))
        .addTo(map);

      const dropEl = document.createElement('div');
      dropEl.className = 'flex flex-col items-center cursor-pointer';
      dropEl.innerHTML = `
        <div style="background: #e11d48; color: white; padding: 7px; border-radius: 50%; box-shadow: 0 4px 14px rgba(225,29,72,0.45); border: 2.5px solid white;">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
        </div>
        <span style="font-size: 10px; font-weight: 800; background: #0f172a; color: #fda4af; padding: 2px 7px; border-radius: 6px; margin-top: 3px; box-shadow: 0 2px 6px rgba(0,0,0,0.25); border: 1px solid rgba(255,255,255,0.15); white-space: nowrap;">
          Customer Drop
        </span>
      `;
      dropMarkerRef.current = new maplibregl.Marker({ element: dropEl })
        .setLngLat(dropCoords)
        .setPopup(new maplibregl.Popup({ offset: 20 }).setHTML(`<strong>Customer Drop Point</strong><br/>${escapePopupHtml(order?.destination_address || order?.drop_address || 'Delivery Address')}`))
        .addTo(map);

      const vehicleEl = document.createElement('div');
      vehicleEl.className = 'relative flex items-center justify-center cursor-pointer transition-transform duration-700 ease-out';
      vehicleEl.style.display = hasRealLiveGps ? '' : 'none';
      const markerBg = isCancelled ? '#e11d48' : isDelivered ? '#10b981' : isOnHold ? '#f59e0b' : isOffRoute ? '#ea580c' : isPending ? '#64748b' : '#2563eb';

      vehicleEl.innerHTML = `
        <div data-vehicle-pulse style="position: absolute; width: 44px; height: 44px; border-radius: 50%; background: ${isOffRoute ? 'rgba(234,88,12,0.3)' : 'rgba(37,99,235,0.25)'}; ${hasFreshLiveGps ? 'animation: ping 2s cubic-bezier(0, 0, 0.2, 1) infinite;' : ''}"></div>
        <div style="position: relative; width: 36px; height: 36px; background: ${markerBg}; color: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; box-shadow: 0 6px 18px rgba(0,0,0,0.35); border: 2.5px solid white;">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="7" r="3"/><path d="M5 21v-2a7 7 0 0 1 14 0v2"/><path d="M9 14v7"/><path d="M15 14v7"/></svg>
        </div>
        <span data-vehicle-label style="position: absolute; bottom: -20px; font-size: 10px; font-weight: 800; background: #0f172a; color: #f8fafc; padding: 2px 8px; border-radius: 6px; box-shadow: 0 2px 8px rgba(0,0,0,0.3); border: 1px solid rgba(255,255,255,0.15); white-space: nowrap;">
          ${escapePopupHtml(vehicleMarkerLabel)}
        </span>
      `;
      vehicleMarkerRef.current = new maplibregl.Marker({ element: vehicleEl })
        .setLngLat(currentVehicleCoords)
        .setPopup(new maplibregl.Popup({ offset: 25 }).setHTML(`<strong>Delivery person</strong><br/>Order #${escapePopupHtml(order?.order_number || order?.id)}<br/>Name: ${escapePopupHtml(order?.pilot_assigned || order?.pilot_name || 'Assigned delivery person')}${isOffRoute ? '<br/><span style=\"color:#ea580c;font-weight:bold;\">⚠️ Off-Route Diverted</span>' : ''}`))
        .addTo(map);

      const bounds = new maplibregl.LngLatBounds(pickupCoords, pickupCoords);
      roadCoordinates.forEach(pt => bounds.extend(pt));
      bounds.extend(currentVehicleCoords);
      bounds.extend(dropCoords);
      map.fitBounds(bounds, { padding: { top: 55, bottom: 65, left: 35, right: 35 }, maxZoom: 14 });
    });

    return () => {
      extraDriverMarkersRef.current.forEach((marker) => marker.remove());
      extraDriverMarkersRef.current.clear();
      hubMarkerRef.current?.remove();
      dropMarkerRef.current?.remove();
      vehicleMarkerRef.current?.remove();
      map.remove();
      mapInstanceRef.current = null;
      lastFittedTargetRef.current = '';
    };
  }, [mapType, useOsmFallback]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    const source = map.getSource('road-route') as maplibregl.GeoJSONSource | undefined;
    if (source && roadCoordinates.length > 2) {
      source.setData({
        type: 'Feature',
        properties: {},
        geometry: {
          type: 'LineString',
          coordinates: roadCoordinates
        }
      });

      const routeColor = isCancelled ? '#e11d48' : isDelivered ? '#10b981' : isOnHold ? '#f59e0b' : isOffRoute ? '#ea580c' : '#2563eb';
      if (map.getLayer('road-route-line')) {
        map.setPaintProperty('road-route-line', 'line-color', routeColor);
        map.setPaintProperty('road-route-glow', 'line-color', routeColor);
      }
    }

    if (hubMarkerRef.current && pickupCoords) hubMarkerRef.current.setLngLat(pickupCoords);
    if (dropMarkerRef.current && dropCoords) dropMarkerRef.current.setLngLat(dropCoords);

    const activeTargetKey = String(selectedPinKey || order?.trip_id || order?.id || '');
    if (pickupCoords && dropCoords && roadCoordinates.length >= 2 && lastFittedTargetRef.current !== activeTargetKey) {
      const bounds = new maplibregl.LngLatBounds(pickupCoords, pickupCoords);
      roadCoordinates.forEach(pt => bounds.extend(pt));
      bounds.extend(dropCoords);
      map.fitBounds(bounds, { padding: { top: 55, bottom: 65, left: 35, right: 35 }, maxZoom: 14 });
      lastFittedTargetRef.current = activeTargetKey;
    }
  }, [roadCoordinates, pickupCoords, dropCoords, isOffRoute, isCancelled, isDelivered, isOnHold, selectedPinKey, order?.trip_id, order?.id]);

  useEffect(() => {
    if (vehicleMarkerRef.current && currentVehicleCoords) {
      vehicleMarkerRef.current.setLngLat(currentVehicleCoords);
      const markerElement = vehicleMarkerRef.current.getElement();
      markerElement.style.display = hasRealLiveGps ? '' : 'none';
      const pulse = markerElement.querySelector('[data-vehicle-pulse]');
      if (pulse instanceof HTMLElement) {
        pulse.style.animation = hasFreshLiveGps ? 'ping 2s cubic-bezier(0, 0, 0.2, 1) infinite' : 'none';
      }
      const markerLabel = markerElement.querySelector('[data-vehicle-label]');
      if (markerLabel) markerLabel.textContent = vehicleMarkerLabel;
      const popup = vehicleMarkerRef.current.getPopup();
      if (popup) {
        const orderLabel = escapePopupHtml(order?.order_number || order?.id || '');
        const tripBadge = order?.trip_number ? ` · Trip #${escapePopupHtml(order.trip_number)}` : '';
        const driverName = escapePopupHtml(order?.pilot_assigned || order?.pilot_name || 'Assigned delivery person');
        const speedText = Number.isFinite(Number(order?.speed_kmh)) ? `${Math.round(Number(order.speed_kmh))} km/h` : '';
        const rangeText = order?.serial_range_label ? `<br/>Batch: ${escapePopupHtml(order.serial_range_label)}` : '';
        const offRouteHtml = isOffRoute ? '<br/><span style="color:#ea580c;font-weight:bold;">Off-Route Diverted</span>' : '';
        const coordsText = hasRealLiveGps && currentVehicleCoords
          ? `${currentVehicleCoords[1].toFixed(6)}, ${currentVehicleCoords[0].toFixed(6)}`
          : '';
        const mapsLink = coordsText
          ? `<br/><a href="https://www.google.com/maps?q=${encodeURIComponent(coordsText.replace(/\s+/g, ''))}" target="_blank" rel="noopener noreferrer" style="color:#2563eb;font-weight:700;text-decoration:underline;">Open in Google Maps ↗</a>`
          : '';
        popup.setHTML(`<strong>${driverName}</strong><br/>Order #${orderLabel}${tripBadge}${speedText ? `<br/>Speed: ${speedText}` : ''}${rangeText}${coordsText ? `<br/>GPS: ${coordsText}` : ''}${mapsLink}${offRouteHtml}`);
      }
    }
    if (hubMarkerRef.current) {
      const hubPopup = hubMarkerRef.current.getPopup();
      if (hubPopup) {
        hubPopup.setHTML(`<strong>IndoFleet Hub</strong><br/>${escapePopupHtml(order?.pickup_address || 'A-21, Sector 60, Noida, Gautam Buddha Nagar, UP 201301')}`);
      }
    }
    if (dropMarkerRef.current) {
      const dropPopup = dropMarkerRef.current.getPopup();
      if (dropPopup) {
        dropPopup.setHTML(`<strong>Customer Drop Point</strong><br/>${escapePopupHtml(order?.destination_address || order?.drop_address || 'Delivery Address')}`);
      }
    }
  }, [
    currentVehicleCoords,
    hasRealLiveGps,
    hasFreshLiveGps,
    vehicleMarkerLabel,
    order?.id,
    order?.order_number,
    order?.trip_number,
    order?.pilot_assigned,
    order?.pilot_name,
    order?.speed_kmh,
    order?.serial_range_label,
    order?.pickup_address,
    order?.destination_address,
    order?.drop_address,
    isOffRoute
  ]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    const existingMarkers = extraDriverMarkersRef.current;
    const validKeys = new Set<string>();

    const pins = Array.isArray(driverPins) ? driverPins : [];
    for (const pin of pins) {
      if (pin.pin_key === selectedPinKey) continue;
      if (pin.latitude === null || pin.longitude === null) continue;
      const lat = Number(pin.latitude);
      const lng = Number(pin.longitude);
      if (!Number.isFinite(lat) || !Number.isFinite(lng) || (lat === 0 && lng === 0)) continue;

      validKeys.add(pin.pin_key);
      const label = escapePopupHtml(
        `${pin.driver_name || 'Driver'}${pin.trip_number ? ` · T${pin.trip_number}` : ''}`
      );
      const pinCoords = `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
      const pinMapsUrl = `https://www.google.com/maps?q=${encodeURIComponent(`${lat.toFixed(6)},${lng.toFixed(6)}`)}`;
      const popupHtml = `<strong>${escapePopupHtml(pin.driver_name || 'Driver')}</strong>${pin.is_team_lead ? ' <span style="color:#5a00b8;font-weight:700;">(TL)</span>' : ''}<br/>Order #${escapePopupHtml(pin.order_number || pin.order_id)}${pin.trip_number ? ` · Trip #${escapePopupHtml(pin.trip_number)}` : ''}${pin.vehicle_id ? `<br/>Vehicle: ${escapePopupHtml(pin.vehicle_id)}` : ''}${pin.serial_range_label ? `<br/>Batch: ${escapePopupHtml(pin.serial_range_label)}` : ''}<br/>Speed: ${Math.round(Number(pin.speed_kmh || 0))} km/h · ${escapePopupHtml(pin.status || '')}<br/>GPS: ${pinCoords}<br/><a href="${pinMapsUrl}" target="_blank" rel="noopener noreferrer" style="color:#2563eb;font-weight:700;text-decoration:underline;">Open in Google Maps ↗</a>`;

      let marker = existingMarkers.get(pin.pin_key);
      if (!marker) {
        const el = document.createElement('div');
        el.className = 'relative flex flex-col items-center cursor-pointer';
        el.innerHTML = `
          <div style="width: 30px; height: 30px; background: ${pin.is_team_lead ? '#5a00b8' : '#0f766e'}; color: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 12px rgba(0,0,0,0.3); border: 2px solid white; font-size: 10px; font-weight: 900;">
            ${pin.trip_number ? `T${escapePopupHtml(pin.trip_number)}` : 'D'}
          </div>
          <span data-extra-pin-label style="font-size: 9px; font-weight: 800; background: rgba(15,23,42,0.92); color: #f8fafc; padding: 1px 6px; border-radius: 5px; margin-top: 2px; white-space: nowrap; border: 1px solid rgba(255,255,255,0.15);">
            ${label}
          </span>
        `;
        el.addEventListener('click', (evt) => {
          evt.stopPropagation();
          onSelectPin?.(pin.pin_key);
        });
        marker = new maplibregl.Marker({ element: el })
          .setLngLat([lng, lat])
          .setPopup(new maplibregl.Popup({ offset: 20 }).setHTML(popupHtml))
          .addTo(map);
        existingMarkers.set(pin.pin_key, marker);
      } else {
        marker.setLngLat([lng, lat]);
        const lbl = marker.getElement().querySelector('[data-extra-pin-label]');
        if (lbl) lbl.textContent = `${pin.driver_name || 'Driver'}${pin.trip_number ? ` · T${pin.trip_number}` : ''}`;
        const popup = marker.getPopup();
        if (popup) popup.setHTML(popupHtml);
      }
    }

    for (const [key, marker] of existingMarkers.entries()) {
      if (!validKeys.has(key)) {
        marker.remove();
        existingMarkers.delete(key);
      }
    }
  }, [driverPins, selectedPinKey, onSelectPin, mapType]);

  const handleRecenter = () => {
    if (!mapInstanceRef.current || !currentVehicleCoords || !hasRealLiveGps) return;
    mapInstanceRef.current.flyTo({
      center: currentVehicleCoords,
      zoom: 14,
      essential: true
    });
  };

  const handleToggleMapType = () => {
    setUseOsmFallback(false);
    setMapType(prev => (prev === 'roadmap' ? 'satellite' : 'roadmap'));
  };

  const liveCoordsString = hasRealLiveGps && currentVehicleCoords
    ? `${currentVehicleCoords[1].toFixed(6)}, ${currentVehicleCoords[0].toFixed(6)}`
    : '';
  const liveGoogleMapsUrl = hasRealLiveGps && currentVehicleCoords
    ? `https://www.google.com/maps?q=${currentVehicleCoords[1].toFixed(6)},${currentVehicleCoords[0].toFixed(6)}`
    : '';

  const handleCopyCoords = () => {
    if (!liveCoordsString) return;
    navigator.clipboard?.writeText(liveCoordsString).catch(() => {});
    setCoordsCopied(true);
    setTimeout(() => setCoordsCopied(false), 2000);
  };

  if (!hasValidPickup || !hasValidDrop || !pickupCoords || !dropCoords || !currentVehicleCoords) {
    return (
      <div className={`relative w-full rounded-2xl overflow-hidden bg-slate-900 border border-slate-800 flex flex-col items-center justify-center p-6 text-center ${className}`}>
        <div className="w-12 h-12 rounded-2xl bg-slate-800/80 border border-slate-700/80 flex items-center justify-center text-blue-400 mb-3 animate-pulse">
          <Truck className="w-6 h-6" />
        </div>
        <h4 className="text-sm font-bold text-slate-200 mb-1">
          {isCancelled ? 'Delivery Cancelled' : 'Preparing Real-Time Trajectory'}
        </h4>
        <p className="text-xs text-slate-400 max-w-sm">
          {isCancelled
            ? 'This flight consignment was cancelled. GPS trajectory logging is permanently closed.'
            : 'Resolving destination geocodes and establishing live road routing connection...'}
        </p>
      </div>
    );
  }

  return (
    <div className={`relative w-full rounded-2xl overflow-hidden border border-slate-200/80 shadow-inner bg-slate-100 ${className}`}>
      <div ref={mapContainer} className="w-full h-full" />

      {isOffRoute && (
        <div className="absolute top-3 left-3 right-14 z-20 pointer-events-auto animate-fadeIn">
          <div className="bg-amber-600/95 backdrop-blur-md text-white px-3.5 py-2.5 rounded-xl shadow-xl border border-amber-400/80 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="p-1.5 bg-black/20 rounded-lg shrink-0">
                <AlertTriangle className="w-4 h-4 text-amber-200 animate-bounce" />
              </span>
              <div className="min-w-0">
                <div className="text-[10px] font-black uppercase tracking-wider text-amber-100 flex items-center gap-1.5">
                  <span>Route Diverted</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                  <span>Dynamically Redirected</span>
                </div>
                <p className="text-xs font-bold text-white truncate">
                  Courier turned off planned road corridor ({deviationMeters}m off). Route dynamically recalculated to drop point.
                </p>
              </div>
            </div>
            <div className="hidden sm:block text-right shrink-0 bg-black/25 px-2.5 py-1 rounded-lg border border-white/20">
              <span className="text-[10px] font-black uppercase tracking-wider text-amber-200 block">Status</span>
              <span className="text-xs font-mono font-bold text-white">Rerouted</span>
            </div>
          </div>
        </div>
      )}

      {showHud && (
        <div className={`absolute ${isOffRoute ? 'top-16' : 'top-3'} left-3 z-10 flex flex-col gap-1.5 pointer-events-auto transition-all max-w-[calc(100%-80px)]`}>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-md text-slate-800 text-[11px] font-bold shadow-md border border-slate-200/90 truncate">
            <span className={`w-2 h-2 rounded-full ${isOffRoute && hasFreshLiveGps ? 'bg-amber-500 animate-ping' : hasFreshLiveGps ? 'bg-emerald-500 animate-ping' : hasRealLiveGps ? 'bg-amber-500' : 'bg-slate-500'} shrink-0`} />
            <span className="truncate">
              {isDelivered ? 'Delivery complete' : isCancelled ? 'Delivery cancelled' : isOffRoute && hasFreshLiveGps ? 'Delivery person diverted' : isOffRoute && hasRealLiveGps ? 'Last fix was off-route' : hasFreshLiveGps ? 'Delivery person GPS live' : hasRealLiveGps ? gpsAgeSeconds === null ? 'GPS timestamp unavailable' : 'Delivery person GPS stale' : isPending ? 'Awaiting dispatch' : 'Awaiting delivery person GPS'}
            </span>
            {hasRealLiveGps && gpsAgeSeconds !== null && !hasFreshLiveGps && (
              <span className="text-slate-500 font-semibold shrink-0">· last fix {gpsAgeSeconds}s ago</span>
            )}
            {isOffRoute && (
              <span className="text-amber-700 bg-amber-100 px-1.5 py-0.2 rounded text-[10px] font-black shrink-0">
                +{Math.max(2, Math.round(deviationMeters / 100))}m delay
              </span>
            )}
          </div>
        </div>
      )}

      <div className="absolute top-3 right-3 z-10 flex flex-col gap-1.5 pointer-events-auto">
        <button
          type="button"
          onClick={() => setShowHud(prev => !prev)}
          className="p-2 rounded-xl bg-white/95 hover:bg-white text-slate-700 shadow-md border border-slate-200/90 transition-all cursor-pointer backdrop-blur flex items-center justify-center"
          title={showHud ? 'Hide Info Card (Clean Full Map View)' : 'Show Info Card'}
        >
          {showHud ? <EyeOff className="w-4 h-4 text-slate-600" /> : <Eye className="w-4 h-4 text-[#5a00b8]" />}
        </button>

        <button
          type="button"
          onClick={handleToggleMapType}
          className="p-2 rounded-xl bg-white/95 hover:bg-white text-slate-700 shadow-md border border-slate-200/90 transition-all cursor-pointer backdrop-blur flex items-center justify-center"
          title={mapType === 'roadmap' ? 'Switch to Clean Control-Room Map' : 'Switch to Detailed Street Map'}
        >
          <Layers className="w-4 h-4 text-blue-600" />
        </button>

        <button
          type="button"
          onClick={handleRecenter}
          disabled={!hasRealLiveGps}
          className="p-2 rounded-xl bg-white/95 hover:bg-white text-blue-600 shadow-md border border-slate-200/90 transition-all cursor-pointer backdrop-blur flex items-center justify-center disabled:cursor-not-allowed disabled:opacity-40"
          title={hasRealLiveGps ? 'Recenter on delivery person' : 'Waiting for delivery person GPS'}
        >
          <Navigation className="w-4 h-4" />
        </button>

        <div className="hidden sm:flex flex-col rounded-xl overflow-hidden bg-white/95 shadow-md border border-slate-200/90 backdrop-blur">
          <button
            type="button"
            onClick={() => mapInstanceRef.current?.zoomIn()}
            className="p-2 hover:bg-slate-100 text-slate-700 border-b border-slate-100 transition-all cursor-pointer flex items-center justify-center"
            title="Zoom In"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => mapInstanceRef.current?.zoomOut()}
            className="p-2 hover:bg-slate-100 text-slate-700 transition-all cursor-pointer flex items-center justify-center"
            title="Zoom Out"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {showHud && (
        <div className="absolute bottom-3 left-3 right-3 z-10 pointer-events-auto">
          <div className="bg-white/95 backdrop-blur-md rounded-2xl border border-slate-200/90 shadow-xl p-2.5 sm:p-3 text-slate-900 transition-all">
            {!isHudExpanded ? (
              <div
                className="flex items-center justify-between gap-2 cursor-pointer"
                onClick={() => setIsHudExpanded(true)}
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <div className={`w-8 h-8 rounded-xl ${isOffRoute ? 'bg-amber-100 border border-amber-200 text-amber-700' : 'bg-blue-50 border border-blue-100 text-blue-600'} flex items-center justify-center shrink-0`}>
                    <Truck className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-xs font-bold text-slate-900 truncate">
                        {order?.destination_address || order?.drop_address || 'Delivery Destination'}
                      </p>
                      {isOffRoute && (
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-black bg-amber-500 text-white shrink-0">
                          REROUTED
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-[10px] text-slate-500 font-semibold mt-0.5">
                      <span>{order?.order_number || order?.id ? `#${order.order_number || order.id}` : 'Order'}</span>
                      {order?.customer_name && <span>· {order.customer_name}</span>}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <span
                    className={`px-2 py-0.5 rounded-md font-extrabold text-[10px] border flex items-center gap-1 ${
                      isDelivered
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : isCancelled
                          ? 'bg-rose-50 text-rose-700 border-rose-200'
                          : isActiveInFlight
                            ? 'bg-blue-50 text-blue-700 border-blue-200'
                            : isPending
                              ? 'bg-slate-100 text-slate-600 border-slate-200'
                              : 'bg-purple-50 text-[#5a00b8] border-purple-200'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isDelivered
                          ? 'bg-emerald-500'
                          : isCancelled
                            ? 'bg-rose-500'
                            : isActiveInFlight
                              ? 'bg-blue-500 animate-pulse'
                              : isPending
                                ? 'bg-slate-400'
                                : 'bg-[#5a00b8]'
                      }`}
                    />
                    {isDelivered
                      ? 'DELIVERED'
                      : isCancelled
                        ? 'CANCELLED'
                        : isActiveInFlight
                          ? 'ON THE WAY'
                          : isPending
                            ? 'AWAITING DISPATCH'
                            : 'ASSIGNED'}
                  </span>
                  {roadInfo.distanceKm !== null && (
                    <span className={`px-2 py-1 rounded-lg font-black text-[11px] border ${isOffRoute ? 'bg-amber-50 text-amber-800 border-amber-200' : 'bg-blue-50 text-blue-700 border-blue-100'}`}>
                      {roadInfo.distanceKm} km
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsHudExpanded(true);
                    }}
                    className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
                    title="View Full Delivery Address & Stats"
                  >
                    <ChevronUp className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <div className={`w-8 h-8 rounded-xl ${isOffRoute ? 'bg-amber-100 border border-amber-200 text-amber-700' : 'bg-blue-50 border border-blue-100 text-blue-600'} flex items-center justify-center`}>
                      <Truck className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Road Delivery Route</span>
                        {isOffRoute && (
                          <span className="px-1.5 py-0.2 rounded text-[9px] font-black bg-amber-500 text-white">
                            OFF-ROUTE AUTO-REROUTED
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-bold text-slate-900">
                        {order?.order_number || order?.id ? `#${order.order_number || order.id}` : 'Order'}
                        {order?.customer_name && <span className="font-normal text-slate-500 ml-1.5">({order.customer_name})</span>}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsHudExpanded(false)}
                    className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
                    title="Collapse to Mini Bar (See More Map)"
                  >
                    <ChevronDown className="w-4 h-4" />
                  </button>
                </div>

                <div className="text-xs text-slate-600">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-0.5">Destination Address</span>
                  <p className="font-medium text-slate-800 line-clamp-2 leading-relaxed">
                    {order?.destination_address || order?.drop_address || 'Customer Destination Pending'}
                  </p>
                </div>

                {liveCoordsString && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 border border-slate-200 px-2.5 py-1.5 text-[11px]">
                    <span className="font-mono font-bold text-slate-700">
                      GPS: {liveCoordsString}
                      {useOsmFallback ? ' · OSM tiles' : ''}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleCopyCoords}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white border border-slate-200 text-slate-700 font-bold hover:bg-slate-100 cursor-pointer"
                      >
                        {coordsCopied ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                        <span>{coordsCopied ? 'Copied' : 'Copy'}</span>
                      </button>
                      <a
                        href={liveGoogleMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-blue-600 text-white font-bold hover:bg-blue-700"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span>Google Maps</span>
                      </a>
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between pt-2 border-t border-slate-100 text-xs">
                  <div className="flex items-center gap-3">
                    {roadInfo.distanceKm !== null && (
                      <div className={`flex items-center gap-1.5 font-bold ${isOffRoute ? 'text-amber-700' : 'text-blue-700'}`}>
                        <RouteIcon className={`w-3.5 h-3.5 ${isOffRoute ? 'text-amber-600' : 'text-blue-600'}`} />
                        <span>{roadInfo.distanceKm} km {isOffRoute ? 'redirected' : 'road'}</span>
                      </div>
                    )}
                    {isOffRoute && (
                      <span className="text-amber-800 bg-amber-100 border border-amber-300 px-2 py-0.5 rounded text-[10px] font-black">
                        ⚠️ Deviation: {deviationMeters}m
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsHudExpanded(false)}
                    className="text-[11px] font-bold text-[#5a00b8] hover:underline cursor-pointer"
                  >
                    Collapse Map View &uarr;
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
