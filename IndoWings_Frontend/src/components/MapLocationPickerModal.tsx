import React, { useEffect, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { Crosshair, Loader2, MapPin, Search, X, Check } from 'lucide-react';

if (typeof (maplibregl as any).setWorkerUrl === 'function') {
  (maplibregl as any).setWorkerUrl('/maplibre-gl-worker.mjs');
}

export interface PickedLocation {
  lat: number;
  lng: number;
  full_address: string;
  city: string;
  state: string;
  pincode: string;
}

interface MapLocationPickerModalProps {
  isOpen: boolean;
  initialLat?: number | null;
  initialLng?: number | null;
  onClose: () => void;
  onConfirm: (location: PickedLocation) => void;
}

const DEFAULT_CENTER: [number, number] = [77.3661, 28.6037]; // Sector 60, Noida

const LIBERTY_STYLE = 'https://tiles.openfreemap.org/styles/liberty';
const OSM_FALLBACK_STYLE: any = {
  version: 8,
  sources: {
    osm: {
      type: 'raster',
      tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
      tileSize: 256,
      attribution: '© OpenStreetMap contributors'
    }
  },
  layers: [{ id: 'osm-tiles', type: 'raster', source: 'osm' }]
};

export const MapLocationPickerModal: React.FC<MapLocationPickerModalProps> = ({
  isOpen,
  initialLat,
  initialLng,
  onClose,
  onConfirm
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markerRef = useRef<maplibregl.Marker | null>(null);

  const [coords, setCoords] = useState<[number, number]>(() =>
    initialLat && initialLng ? [initialLng, initialLat] : DEFAULT_CENTER
  );
  const [addressText, setAddressText] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [pincode, setPincode] = useState('');
  const [resolving, setResolving] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<Array<{ display_name: string; lat: string; lon: string }>>([]);

  const reverseGeocode = async (lng: number, lat: number) => {
    setResolving(true);
    try {
      const pRes = await fetch(
        `https://photon.komoot.io/reverse?lon=${lng}&lat=${lat}`,
        { signal: AbortSignal.timeout(4500) }
      ).catch(() => null);
      if (pRes && pRes.ok) {
        const pData = await pRes.json();
        const feat = pData?.features?.[0];
        const props = feat?.properties || {};
        const parts = [props.name, props.street, props.district || props.locality, props.city || props.county, props.state, props.postcode].filter(Boolean);
        if (parts.length > 0) {
          setAddressText(Array.from(new Set(parts)).join(', '));
          if (props.city || props.county) setCity(props.city || props.county);
          if (props.state) setStateName(props.state);
          if (props.postcode) setPincode(String(props.postcode).replace(/[^0-9]/g, '').slice(0, 6));
          return;
        }
      }

      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1`,
        { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(4500) }
      );
      if (res.ok) {
        const data = await res.json();
        const addr = data?.address || {};
        const pickedCity =
          addr.city || addr.town || addr.village || addr.state_district || addr.county || '';
        const pickedState = String(addr.state || '').trim();
        const pickedPin = String(addr.postcode || '').replace(/[^0-9]/g, '').slice(0, 6);
        const display = String(data?.display_name || '').trim();
        if (display) setAddressText(display);
        if (pickedCity) setCity(pickedCity);
        if (pickedState) setStateName(pickedState);
        if (pickedPin) setPincode(pickedPin);
      }
    } catch {
      /* user can still confirm coords or edit address manually */
    } finally {
      setResolving(false);
    }
  };

  useEffect(() => {
    if (!isOpen || !containerRef.current) return;

    const startLngLat: [number, number] =
      initialLat && initialLng ? [initialLng, initialLat] : DEFAULT_CENTER;
    setCoords(startLngLat);

    let usedFallback = false;
    const map = new maplibregl.Map({
      container: containerRef.current,
      style: LIBERTY_STYLE,
      center: startLngLat,
      zoom: 14,
      attributionControl: false
    });

    map.on('error', () => {
      if (!usedFallback) {
        usedFallback = true;
        try {
          map.setStyle(OSM_FALLBACK_STYLE);
        } catch {}
      }
    });

    const marker = new maplibregl.Marker({ color: '#5a00b8', draggable: true })
      .setLngLat(startLngLat)
      .addTo(map);

    marker.on('dragend', () => {
      const pos = marker.getLngLat();
      setCoords([pos.lng, pos.lat]);
      void reverseGeocode(pos.lng, pos.lat);
    });

    map.on('click', (e: maplibregl.MapMouseEvent) => {
      marker.setLngLat([e.lngLat.lng, e.lngLat.lat]);
      setCoords([e.lngLat.lng, e.lngLat.lat]);
      void reverseGeocode(e.lngLat.lng, e.lngLat.lat);
    });

    mapRef.current = map;
    markerRef.current = marker;

    const resizeTimer = setTimeout(() => {
      try {
        map.resize();
      } catch {}
    }, 120);

    void reverseGeocode(startLngLat[0], startLngLat[1]);

    return () => {
      clearTimeout(resizeTimer);
      marker.remove();
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, [isOpen, initialLat, initialLng]);

  if (!isOpen) return null;

  const movePinTo = (lng: number, lat: number, zoom = 15) => {
    setCoords([lng, lat]);
    markerRef.current?.setLngLat([lng, lat]);
    mapRef.current?.flyTo({ center: [lng, lat], zoom, essential: true });
    void reverseGeocode(lng, lat);
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    setSearching(true);
    try {
      const pRes = await fetch(
        `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=5&lat=28.6037&lon=77.3661`,
        { signal: AbortSignal.timeout(4500) }
      ).catch(() => null);
      if (pRes && pRes.ok) {
        const pData = await pRes.json();
        const feats = Array.isArray(pData?.features) ? pData.features : [];
        if (feats.length > 0) {
          setSearchResults(
            feats.map((f: any) => {
              const p = f.properties || {};
              const label = [p.name, p.street, p.district || p.locality, p.city || p.county, p.state, p.postcode]
                .filter(Boolean)
                .join(', ');
              return {
                display_name: label || q,
                lat: String(f.geometry?.coordinates?.[1] ?? ''),
                lon: String(f.geometry?.coordinates?.[0] ?? '')
              };
            })
          );
          return;
        }
      }

      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&countrycodes=in&limit=5&q=${encodeURIComponent(q)}`,
        { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(4500) }
      );
      if (res.ok) {
        const list = await res.json();
        setSearchResults(Array.isArray(list) ? list : []);
      }
    } catch {
      setSearchResults([]);
    } finally {
      setSearching(false);
    }
  };

  const handleUseCurrentGps = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        movePinTo(pos.coords.longitude, pos.coords.latitude, 16);
      },
      () => {},
      { enableHighAccuracy: true, timeout: 7000 }
    );
  };

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/60 p-3 sm:p-5 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Pin Delivery Location on Map"
    >
      <div className="flex w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-50 text-[#5a00b8]">
              <MapPin className="h-4 w-4" />
            </span>
            <div>
              <h3 className="text-sm font-black text-slate-900">Pin Delivery Location on Map</h3>
              <p className="text-[11px] text-slate-500">Tap anywhere on the map or drag the purple pin</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close map picker"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Search Bar */}
        <div className="relative border-b border-slate-100 bg-slate-50/70 px-4 py-3">
          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search area, sector, landmark (e.g. Sector 148 Noida)..."
                className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs font-medium text-slate-800 outline-none focus:border-[#5a00b8]"
              />
            </div>
            <button
              type="submit"
              disabled={searching}
              className="cursor-pointer rounded-xl bg-[#5a00b8] px-4 py-2 text-xs font-bold text-white hover:bg-[#4a0099] disabled:opacity-60"
            >
              {searching ? 'Searching...' : 'Search'}
            </button>
            <button
              type="button"
              onClick={handleUseCurrentGps}
              title="Use my current location"
              className="cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-700 hover:border-[#5a00b8] hover:text-[#5a00b8]"
            >
              <Crosshair className="h-4 w-4" />
            </button>
          </form>

          {searchResults.length > 0 && (
            <div className="absolute left-4 right-4 top-full z-20 mt-1 max-h-44 overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-xl">
              {searchResults.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    movePinTo(Number(item.lon), Number(item.lat), 16);
                    setSearchResults([]);
                  }}
                  className="flex w-full cursor-pointer items-start gap-2 border-b border-slate-100 px-3.5 py-2.5 text-left text-xs text-slate-700 hover:bg-purple-50 last:border-b-0"
                >
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#5a00b8]" />
                  <span className="line-clamp-2">{item.display_name}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Map Canvas */}
        <div className="relative h-[300px] sm:h-[340px] w-full bg-slate-100">
          <div ref={containerRef} className="h-full w-full" />
          <div className="pointer-events-none absolute bottom-3 left-3 rounded-lg bg-white/90 px-2.5 py-1 font-mono text-[10px] font-bold text-slate-700 shadow-sm backdrop-blur">
            {coords[1].toFixed(5)}, {coords[0].toFixed(5)}
          </div>
        </div>

        {/* Resolved Address Preview & Confirm */}
        <div className="space-y-3 border-t border-slate-100 bg-white px-5 py-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Selected Location Address
              </span>
              {resolving && (
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#5a00b8]">
                  <Loader2 className="h-3 w-3 animate-spin" /> Finding address...
                </span>
              )}
            </div>
            <p className="mt-1 text-xs font-semibold text-slate-800 line-clamp-2">
              {addressText || `Pinned at ${coords[1].toFixed(5)}, ${coords[0].toFixed(5)}`}
            </p>
          </div>

          <div className="flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                onConfirm({
                  lat: coords[1],
                  lng: coords[0],
                  full_address:
                    addressText || `Pinned Location (${coords[1].toFixed(5)}, ${coords[0].toFixed(5)})`,
                  city: city || 'Noida',
                  state: stateName || '',
                  pincode: pincode || ''
                });
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#5a00b8] px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#4a0099]"
            >
              <Check className="h-3.5 w-3.5" />
              Confirm Pin Location
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
