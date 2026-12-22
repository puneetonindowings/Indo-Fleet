import { WebView } from 'react-native-webview';
import React, { useState, useMemo, useEffect } from 'react';
import * as Location from 'expo-location';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Linking,
  Alert,
  Platform,
  BackHandler,
} from 'react-native';
import Svg, {
  Circle,
  Line,
  Rect,
  Text as SvgText,
  Path,
  Defs,
  RadialGradient,
  Stop,
} from 'react-native-svg';
import {
  Gauge,
  Compass,
  BatteryCharging,
  Radio,
  MapPin,
  CheckCircle,
  ExternalLink,
  Navigation,
  ArrowLeft,
  Shield,
  Package,
  ChevronRight,
  PauseCircle,
  Maximize2,
  Minimize2,
  LocateFixed,
  Layers,
  QrCode,
  ShieldCheck,
  Camera,
  Phone,
  Building2,
} from 'lucide-react-native';
import { DeliveryOrder, DeliveryTrip, TelemetryStats } from '../types';
import { getRoutingApiUrl } from '../config';
import { geocodeDeliveryAddress } from '../services/api';

interface FlightRadarScreenProps {
  order: DeliveryOrder | null;
  activeTrip?: DeliveryTrip | null;
  allOrders?: DeliveryOrder[];
  orderInspectedDrones?: Record<string, string[]>;
  orderHubInspectedDrones?: Record<string, string[]>;
  onSelectOrder?: (order: DeliveryOrder) => void;
  isTracking: boolean;
  telemetry: TelemetryStats;
  currentCoords: { latitude: number; longitude: number } | null;
  onBackToDashboard: () => void;
  onCompletePod: (order: DeliveryOrder) => void;
  onOpenSortieDrones?: (order: DeliveryOrder, stage?: 'hub_pickup' | 'customer_delivery') => void;
  onStopTracking: () => void;
  onRefreshLocation?: () => void;
  onUpdateLocation?: (coords: { latitude: number; longitude: number }) => void;
}

const C = {
  brand: '#5A00B8',
  brandDeep: '#3B0080',
  brandSoft: '#F3E8FF',
  brandLine: '#DDD6FE',
  ink: '#0F172A',
  body: '#475569',
  muted: '#94A3B8',
  line: '#E2E8F0',
  hairline: '#F1F5F9',
  bg: '#F6F4FB',
  card: '#FFFFFF',
  ok: '#059669',
  okSoft: '#ECFDF5',
  okLine: '#A7F3D0',
  warn: '#D97706',
  warnSoft: '#FFFBEB',
  warnLine: '#FDE68A',
  danger: '#DC2626',
  night: '#0F172A',
  nightLine: '#1E293B',
};

const R = { sm: 8, md: 12, lg: 18, xl: 22, pill: 999 };

const cardShadow = {
  shadowColor: '#1E1B4B',
  shadowOffset: { width: 0, height: 6 },
  shadowOpacity: 0.06,
  shadowRadius: 16,
  elevation: 3,
};

const esc = (v: unknown) =>
  String(v ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"')
    .replace(/'/g, "\\'")
    .replace(/</g, '\\u003c')
    .replace(/[\r\n]+/g, ' ');

const cardinal = (deg: number) => {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return dirs[Math.round((((deg % 360) + 360) % 360) / 45) % 8];
};

const clamp = (n: number, min: number, max: number) => Math.min(Math.max(n, min), max);

const MeterCard: React.FC<{
  icon: React.ReactNode;
  label: string;
  value: string | number;
  unit?: string;
  caption: string;
  pct: number;
  tone?: string;
}> = ({ icon, label, value, unit, caption, pct, tone = C.brand }) => (
  <View style={styles.meterCard}>
    <View style={styles.meterHead}>
      <View style={[styles.meterIcon, { backgroundColor: `${tone}14` }]}>{icon}</View>
      <Text style={styles.meterLabel}>{label}</Text>
    </View>
    <View style={styles.meterValueRow}>
      <Text style={styles.meterValue}>{value}</Text>
      {unit ? <Text style={styles.meterUnit}>{unit}</Text> : null}
    </View>
    <View style={styles.meterTrack}>
      <View style={[styles.meterFill, { width: `${clamp(pct, 0, 100)}%`, backgroundColor: tone }]} />
    </View>
    <Text style={styles.meterCaption}>{caption}</Text>
  </View>
);

export const FlightRadarScreen: React.FC<FlightRadarScreenProps> = ({
  order,
  activeTrip = null,
  allOrders = [],
  orderInspectedDrones = {},
  orderHubInspectedDrones = {},
  onSelectOrder,
  isTracking,
  telemetry,
  currentCoords,
  onBackToDashboard,
  onCompletePod,
  onOpenSortieDrones,
  onStopTracking,
  onRefreshLocation,
  onUpdateLocation,
}) => {
  const [viewMode, setViewMode] = useState<'map' | 'hud'>('map');
  const [mapZoom] = useState<number>(15);
  const [mapType, setMapType] = useState<'street' | 'satellite'>('street');
  const [fullscreen, setFullscreen] = useState(false);
  const [showMapPreview, setShowMapPreview] = useState(false);

  useEffect(() => {
    if (!fullscreen) return;
    const onBackPress = () => {
      setFullscreen(false);
      return true;
    };
    const sub = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => sub.remove();
  }, [fullscreen]);
  const [isLocating, setIsLocating] = useState(false);
  const [totalRoadDistanceKm, setTotalRoadDistanceKm] = useState<number | null>(null);
  const [roadDistanceKm, setRoadDistanceKm] = useState<number | null>(null);
  const [roadDurationMin, setRoadDurationMin] = useState<number | null>(null);

  const activeOrder = useMemo(() => {
    if (order) return order;
    return (
      allOrders.find((o) => ['in-flight', 'taking-off', 'out-for-delivery', 'assigned', 'pending'].includes(o.status)) ||
      allOrders[0] ||
      null
    );
  }, [order, allOrders]);

  const baseHub = useMemo(() => {
    const target = activeOrder || order;
    if (!target) return null; // No dummy hub if no active order is selected
    const pLat = target?.pickup_location?.latitude ?? target?.pickup_lat;
    const pLng = target?.pickup_location?.longitude ?? target?.pickup_lng;
    if (
      typeof pLat === 'number' && Number.isFinite(pLat) &&
      typeof pLng === 'number' && Number.isFinite(pLng) &&
      (pLat !== 0 || pLng !== 0)
    ) {
      return { latitude: pLat, longitude: pLng, name: target?.pickup_address || 'Order Dispatch Hub' };
    }
    return null;
  }, [activeOrder, order]);

  const hasLiveGpsFix = Boolean(
    currentCoords &&
      Number.isFinite(currentCoords.latitude) &&
      Number.isFinite(currentCoords.longitude) &&
      (currentCoords.latitude !== 0 || currentCoords.longitude !== 0)
  );

  const pilotLat: number = hasLiveGpsFix ? currentCoords!.latitude : currentCoords?.latitude ?? 28.6037;
  const pilotLng: number = hasLiveGpsFix ? currentCoords!.longitude : currentCoords?.longitude ?? 77.3661;

  const resolveAddressCoords = (addressStr?: string): { latitude: number; longitude: number } | null => {
    if (!addressStr || typeof addressStr !== 'string') return null;
    const lower = addressStr.toLowerCase();

    const isNoida = /\bnoida\b/.test(lower);
    const sectorMatch = lower.match(/\b(?:sector|sec)\s*[-:]?\s*([0-9]{1,3})\b/);
    const sectorNum = sectorMatch ? parseInt(sectorMatch[1], 10) : null;

    if (isNoida && sectorNum != null) {
      if (sectorNum === 150) return { latitude: 28.4552, longitude: 77.4988 };
      if (sectorNum === 149) return { latitude: 28.4705, longitude: 77.4912 };
      if (sectorNum === 148) return { latitude: 28.4779, longitude: 77.4815 };
      if (sectorNum === 144) return { latitude: 28.4912, longitude: 77.4320 };
      if (sectorNum === 143) return { latitude: 28.4985, longitude: 77.4241 };
      if (sectorNum === 142) return { latitude: 28.5028, longitude: 77.4172 };
      if (sectorNum === 137) return { latitude: 28.5132, longitude: 77.4046 };
      if (sectorNum === 135) return { latitude: 28.5080, longitude: 77.4010 };
      if (sectorNum === 128) return { latitude: 28.5283, longitude: 77.3753 };
      if (sectorNum === 62) return { latitude: 28.6280, longitude: 77.3750 };
      if (sectorNum === 63) return { latitude: 28.6234, longitude: 77.3824 };
      if (sectorNum === 60) return { latitude: 28.6037, longitude: 77.3661 };
      if (sectorNum === 18) return { latitude: 28.5708, longitude: 77.3260 };
      if (sectorNum === 16) return { latitude: 28.5672, longitude: 77.3211 };
      if (sectorNum >= 130 && sectorNum <= 168) {
        return { latitude: 28.5000 - ((sectorNum - 130) * 0.002), longitude: 77.4100 + ((sectorNum - 130) * 0.0035) };
      }
    }

    if (lower.includes('film city') && isNoida) return { latitude: 28.5672, longitude: 77.3211 };
    if (lower.includes('pari chowk')) return { latitude: 28.4744, longitude: 77.5040 };
    if (lower.includes('connaught place')) return { latitude: 28.6315, longitude: 77.2167 };
    if (lower.includes('cyber city') && (lower.includes('gurgaon') || lower.includes('gurugram'))) return { latitude: 28.4950, longitude: 77.0890 };

    return null;
  };

  const isGenericCenter = (lat?: number, lng?: number) => {
    if (lat == null || lng == null) return true;
    return (
      (Math.abs(lat - 28.5706) < 0.005 && Math.abs(lng - 77.3272) < 0.005) ||
      (Math.abs(lat - 28.6037) < 0.005 && Math.abs(lng - 77.3661) < 0.005) ||
      (lat === 0 && lng === 0)
    );
  };

  const [asyncTargetCoords, setAsyncTargetCoords] = useState<{ latitude: number; longitude: number } | null>(null);

  useEffect(() => {
    const target = activeOrder || order;
    const rawAddr = target?.drop_address || target?.delivery_address;
    const resolved = resolveAddressCoords(rawAddr);
    const directLat = target?.destination_location?.latitude ?? target?.delivery_lat ?? target?.drop_lat;
    const directLng = target?.destination_location?.longitude ?? target?.delivery_lng ?? target?.drop_lng;

    if (resolved && isGenericCenter(directLat, directLng)) {
      setAsyncTargetCoords(resolved);
      return;
    }

    if (typeof directLat === 'number' && typeof directLng === 'number' && Number.isFinite(directLat) && Number.isFinite(directLng) && (directLat !== 0 || directLng !== 0)) {
      setAsyncTargetCoords({ latitude: directLat, longitude: directLng });
      return;
    }

    if (!rawAddr) return;

    let cancelled = false;
    geocodeDeliveryAddress(rawAddr).then((coords) => {
      if (!cancelled && coords) {
        setAsyncTargetCoords(coords);
      }
    });

    return () => { cancelled = true; };
  }, [activeOrder, order]);

  const targetLat: number = useMemo(() => {
    const target = activeOrder || order;
    const resolved = resolveAddressCoords(target?.drop_address || target?.delivery_address);
    const directLat = target?.destination_location?.latitude ?? target?.delivery_lat ?? target?.drop_lat;
    const directLng = target?.destination_location?.longitude ?? target?.delivery_lng ?? target?.drop_lng;

    if (resolved && isGenericCenter(directLat, directLng)) {
      return resolved.latitude;
    }
    if (typeof directLat === 'number' && Number.isFinite(directLat) && directLat !== 0) {
      return directLat;
    }
    if (resolved) return resolved.latitude;
    if (asyncTargetCoords) return asyncTargetCoords.latitude;
    return 28.6037;
  }, [activeOrder, order, asyncTargetCoords]);

  const targetLng: number = useMemo(() => {
    const target = activeOrder || order;
    const resolved = resolveAddressCoords(target?.drop_address || target?.delivery_address);
    const directLat = target?.destination_location?.latitude ?? target?.delivery_lat ?? target?.drop_lat;
    const directLng = target?.destination_location?.longitude ?? target?.delivery_lng ?? target?.drop_lng;

    if (resolved && isGenericCenter(directLat, directLng)) {
      return resolved.longitude;
    }
    if (typeof directLng === 'number' && Number.isFinite(directLng) && directLng !== 0) {
      return directLng;
    }
    if (resolved) return resolved.longitude;
    if (asyncTargetCoords) return asyncTargetCoords.longitude;
    return 77.3661;
  }, [activeOrder, order, asyncTargetCoords]);

  const hasTargetCoords = true;

  React.useEffect(() => {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      const handleWindowMessage = (e: MessageEvent) => {
        if (e.data && e.data.type === 'GPS_FIX' && e.data.coords) {
          if (onUpdateLocation) {
            onUpdateLocation(e.data.coords);
          }
        }
        if (e.data && e.data.type === 'ROUTE_DETAILS') {
          if (typeof e.data.distanceKm === 'number') {
            setRoadDistanceKm(e.data.distanceKm);
          }
          if (typeof e.data.durationMin === 'number') {
            setRoadDurationMin(e.data.durationMin);
          }
        }
      };
      window.addEventListener('message', handleWindowMessage);
      return () => window.removeEventListener('message', handleWindowMessage);
    }
  }, [onUpdateLocation]);

  const handleRecenterLocation = async () => {
    setIsLocating(true);
    setTimeout(() => setIsLocating(false), 2000);

    if (Platform.OS === 'web' && typeof navigator !== 'undefined' && 'geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setIsLocating(false);
          if (pos && pos.coords) {
            const coords = { latitude: pos.coords.latitude, longitude: pos.coords.longitude };
            if (onUpdateLocation) onUpdateLocation(coords);

            if (typeof document !== 'undefined') {
              const iframes = document.querySelectorAll('iframe');
              iframes.forEach((ifr) => {
                ifr.contentWindow?.postMessage({ type: 'RECENTER_MAP', coords }, '*');
              });
            }
          }
        },
        (err) => {
          setIsLocating(false);
          console.warn('Geolocation query warning:', err.message);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    } else {
      try {
        const { status } = await Location.getForegroundPermissionsAsync();
        if (status === 'granted') {
          const loc = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.High,
          });
          if (loc && loc.coords) {
            const coords = { latitude: loc.coords.latitude, longitude: loc.coords.longitude };
            if (onUpdateLocation) onUpdateLocation(coords);
          }
        }
      } catch (err) {
        console.warn('Native GPS recenter warning:', err);
      } finally {
        setIsLocating(false);
      }
    }
    
    if (onRefreshLocation) {
      onRefreshLocation();
    }
  };

  const calculateDist = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const Rk = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
    return Number((Rk * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(1));
  };

  React.useEffect(() => {
    if (baseHub && targetLat != null && targetLng != null) {
      const hubRoutingUrl = `${getRoutingApiUrl().replace(/\/+$/, '')}/route/v1/driving/${baseHub.longitude},${baseHub.latitude};${targetLng},${targetLat}?overview=false`;
      fetch(hubRoutingUrl)
        .then((r) => r.json())
        .then((d) => {
          if (d && d.routes && d.routes[0]) {
            const dist = parseFloat((d.routes[0].distance / 1000).toFixed(1));
            setTotalRoadDistanceKm(dist);
          }
        })
        .catch(() => {});
    }
  }, [baseHub, targetLat, targetLng]);

  React.useEffect(() => {
    if (pilotLat != null && pilotLng != null && targetLat != null && targetLng != null) {
      const routingUrl = `${getRoutingApiUrl().replace(/\/+$/, '')}/route/v1/driving/${pilotLng},${pilotLat};${targetLng},${targetLat}?overview=false`;
      fetch(routingUrl)
        .then((r) => r.json())
        .then((d) => {
          if (d && d.routes && d.routes[0]) {
            const dist = parseFloat((d.routes[0].distance / 1000).toFixed(1));
            const dur = Math.max(1, Math.round(d.routes[0].duration / 60));
            setRoadDistanceKm(dist);
            setRoadDurationMin(dur);
          }
        })
        .catch(() => {});
    }
  }, [pilotLat, pilotLng, targetLat, targetLng]);

  const remainingDist = useMemo(() => {
    if (roadDistanceKm != null && Number.isFinite(roadDistanceKm)) {
      return roadDistanceKm;
    }
    if (pilotLat != null && pilotLng != null && targetLat != null && targetLng != null) {
      const crowDist = calculateDist(pilotLat, pilotLng, targetLat, targetLng);
      return Number((crowDist * 1.35).toFixed(1));
    }
    return 0;
  }, [roadDistanceKm, pilotLat, pilotLng, targetLat, targetLng]);

  const totalTripDist = useMemo(() => {
    if (totalRoadDistanceKm != null && Number.isFinite(totalRoadDistanceKm)) {
      return totalRoadDistanceKm;
    }
    const originLat = baseHub?.latitude ?? pilotLat;
    const originLng = baseHub?.longitude ?? pilotLng;
    if (originLat != null && originLng != null && targetLat != null && targetLng != null) {
      const crowDist = calculateDist(originLat, originLng, targetLat, targetLng);
      return Number((crowDist * 1.35).toFixed(1));
    }
    return remainingDist;
  }, [totalRoadDistanceKm, baseHub, pilotLat, pilotLng, targetLat, targetLng, remainingDist]);

  const displayTotal = totalTripDist.toFixed(1);
  const displayRemaining = remainingDist.toFixed(1);

  const handleOpenGoogleMaps = () => {
    const target = activeOrder || order;
    const rawAddress = target?.drop_address || target?.delivery_address || 'Delivery Destination';
    const address = encodeURIComponent(rawAddress);
    const destCoords = `${targetLat},${targetLng}`;
    const webUrl = `https://www.google.com/maps/dir/?api=1&destination=${destCoords}&travelmode=driving`;
    const appNavUrl = `google.navigation:q=${destCoords}&mode=d`;
    const geoUrl = `geo:${destCoords}?q=${destCoords}(${address})`;

    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      const w = window.open(webUrl, '_blank', 'noopener,noreferrer');
      if (!w || w.closed || typeof w.closed === 'undefined') {
        window.location.href = webUrl;
      }
      return;
    }

    Linking.canOpenURL(appNavUrl)
      .then((canOpen) => {
        if (canOpen) return Linking.openURL(appNavUrl);
        return Linking.openURL(webUrl);
      })
      .catch(() => {
        Linking.openURL(webUrl).catch(() => {
          Linking.openURL(geoUrl).catch(() => {
            Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${destCoords}`);
          });
        });
      });
  };

  const handleStopAlert = () => {
    Alert.alert('Pause live GPS?', 'Customers will stop seeing your live location until you resume.', [
      { text: 'Keep sharing', style: 'cancel' },
      { text: 'Pause GPS', style: 'destructive', onPress: onStopTracking },
    ]);
  };
 

  const webMapHtml = useMemo(() => {

    const hasPilot = pilotLat != null && pilotLng != null;
    const hasTarget = hasTargetCoords;

    const defaultLat = hasPilot ? pilotLat! : (currentCoords?.latitude ?? 28.6037);
    const defaultLng = hasPilot ? pilotLng! : (currentCoords?.longitude ?? 77.3661);
    const centerLat = hasPilot && hasTarget ? (pilotLat! + targetLat!) / 2 : hasTarget ? targetLat! : (hasPilot ? pilotLat! : defaultLat);
    const centerLng = hasPilot && hasTarget ? (pilotLng! + targetLng!) / 2 : hasTarget ? targetLng! : (hasPilot ? pilotLng! : defaultLng);

    const tileUrl = mapType === 'satellite'
      ? 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
      : 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';
    const fallbackTileUrl = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';

    const pill = (bg: string, text: string) =>
      `<div class="gmap-pill" style="background:${bg};">${text}</div>`;

    let markers = '';

    // Only display Hub marker if an active order exists with valid pickup location
    if (baseHub && hasTarget) {
      markers += `
        L.marker([${baseHub.latitude}, ${baseHub.longitude}], {
          icon: L.divIcon({ className: '', html: '${esc(pill('#0284C7', 'Hub'))}', iconSize: [60, 26], iconAnchor: [30, 13] })
        }).addTo(map).bindPopup("<b>Pickup Hub</b><br>${esc(baseHub.name || '')}");`;
    }

    if (hasPilot) {
      markers += `
        pilotMarker = L.marker([${pilotLat}, ${pilotLng}], {
          icon: createPilotIcon() 
        }).addTo(map).bindPopup("<b>Your Location (Live GPS)</b><br>${telemetry.speedKmh} km/h • Active Courier Fix");`;
    }

    const targetOrder = activeOrder || order;

    if (hasTarget) {
      const homeMarkerHtml = '<div style="background:#DC2626;color:#FFF;width:34px;height:34px;border-radius:17px;border:2.5px solid #FFFFFF;display:flex;align-items:center;justify-content:center;font-size:17px;box-shadow:0 3px 10px rgba(0,0,0,0.35);">🏠</div>';
      markers += `
        L.marker([${targetLat}, ${targetLng}], {
          icon: L.divIcon({ className: '', html: '${esc(homeMarkerHtml)}', iconSize: [34, 34], iconAnchor: [17, 17] })
        }).addTo(map).bindPopup("<b>Home 🏠</b><br>${esc(targetOrder?.drop_address || targetOrder?.delivery_address || 'Delivery point')}");`;

      if (hasPilot) {
        markers += `
          function drawFallbackLine() {
            var fl = L.polyline([[${pilotLat}, ${pilotLng}], [${targetLat}, ${targetLng}]], {
              color: '#1A73E8',
              weight: 4,
              dashArray: '8, 8',
              opacity: 0.95
            }).addTo(map);
            map.fitBounds(fl.getBounds(), { padding: [55, 55] });
          }

          fetch('${getRoutingApiUrl().replace(/\/+$/, '')}/route/v1/driving/${pilotLng},${pilotLat};${targetLng},${targetLat}?overview=full&geometries=geojson')
            .then(function(r) { return r.json(); })
            .then(function(d) {
              if (d && d.routes && d.routes[0] && d.routes[0].geometry) {
                var coords = d.routes[0].geometry.coordinates.map(function(p) { return [p[1], p[0]]; });
                L.polyline(coords, { color: '#FFFFFF', weight: 8, opacity: 0.95, lineCap: 'round', lineJoin: 'round' }).addTo(map);
                var navRoute = L.polyline(coords, { color: '#1A73E8', weight: 5, opacity: 1, lineCap: 'round', lineJoin: 'round' }).addTo(map);
                map.fitBounds(navRoute.getBounds(), { padding: [55, 55] });

                var distKm = (d.routes[0].distance / 1000).toFixed(1);
                var durMin = Math.max(1, Math.round(d.routes[0].duration / 60));
                try {
                  var payload = { type: 'ROUTE_DETAILS', distanceKm: parseFloat(distKm), durationMin: durMin };
                  if (window.parent && window.parent.postMessage) {
                    window.parent.postMessage(payload, '*');
                  }
                  if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
                    window.ReactNativeWebView.postMessage(JSON.stringify(payload));
                  }
                } catch(e) {}
              } else {
                drawFallbackLine();
              }
            })
            .catch(drawFallbackLine);`;
      }
    }

    return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no"/>
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 100%;
      height: 100%;
      margin: 0;
      padding: 0;
      overflow: hidden;
      background: #0F172A;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    }
    #map {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      width: 100%;
      height: 100%;
      background: #0F172A;
    }

    @keyframes gmap-pulse {
      0% { transform: scale(0.6); opacity: 0.95; }
      70% { transform: scale(2.0); opacity: 0; }
      100% { transform: scale(2.4); opacity: 0; }
    }
    .gmap-pilot-marker {
      position: relative;
      width: 24px;
      height: 24px;
    }
    .gmap-pulse-ring {
      position: absolute;
      inset: -14px;
      border-radius: 50%;
      background: rgba(26, 115, 232, 0.45);
      animation: gmap-pulse 2s cubic-bezier(0.2, 0.6, 0.35, 1) infinite;
      pointer-events: none;
    }
    .gmap-core-dot {
      position: absolute;
      inset: 0;
      background: #1A73E8;
      border-radius: 50%;
      border: 3.5px solid #FFFFFF;
      box-shadow: 0 2px 8px rgba(0,0,0,0.5);
    }
    .gmap-pill {
      color: #FFF;
      padding: 5px 12px;
      border-radius: 999px;
      font: 800 11px -apple-system, BlinkMacSystemFont, Roboto, sans-serif;
      white-space: nowrap;
      box-shadow: 0 4px 12px rgba(0,0,0,0.35);
      border: 2px solid #FFF;
      display: flex;
      align-items: center;
      gap: 5px;
    }
    .leaflet-popup-content-wrapper {
      background: #0F172A;
      color: #F8FAFC;
      border-radius: 12px;
      border: 1px solid #334155;
      box-shadow: 0 6px 16px rgba(0,0,0,0.4);
      font-size: 12px;
      font-weight: 600;
    }
    .leaflet-popup-tip { background: #0F172A; }
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    var map = L.map('map', { zoomControl: false, preferCanvas: true }).setView([${centerLat}, ${centerLng}], ${mapZoom});
    var mainTileLayer = L.tileLayer('${tileUrl}', { maxZoom: 19, attribution: '&copy; OpenStreetMap &copy; CARTO' }).addTo(map);
    var tileErrorCount = 0;
    var fallbackActive = false;
    mainTileLayer.on('tileerror', function() {
      tileErrorCount++;
      if (!fallbackActive && tileErrorCount >= 4) {
        fallbackActive = true;
        L.tileLayer('${fallbackTileUrl}', { maxZoom: 19, attribution: '&copy; OpenStreetMap' }).addTo(map);
      }
    });

    function forceMapInvalidate() {
      if (map) {
        try { map.invalidateSize(true); } catch(e) {}
      }
    }

    forceMapInvalidate();
    setTimeout(forceMapInvalidate, 80);
    setTimeout(forceMapInvalidate, 250);
    setTimeout(forceMapInvalidate, 600);
    setTimeout(forceMapInvalidate, 1200);

    window.addEventListener('load', function() {
      forceMapInvalidate();
      setTimeout(forceMapInvalidate, 150);
      setTimeout(forceMapInvalidate, 500);
    });

    window.addEventListener('resize', forceMapInvalidate);

    if (typeof ResizeObserver !== 'undefined') {
      try {
        var ro = new ResizeObserver(function() {
          forceMapInvalidate();
        });
        ro.observe(document.getElementById('map'));
      } catch(e) {}
    }

    var pilotMarker = null;

    function createPilotIcon() {
      return L.divIcon({
        className: '',
        html: '<div class="gmap-pilot-marker"><div class="gmap-pulse-ring"></div><div class="gmap-core-dot"></div></div>',
        iconSize: [24, 24],
        iconAnchor: [12, 12]
      });
    }

    ${markers}

    function locateUser() {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(function(pos) {
          var lat = pos.coords.latitude;
          var lng = pos.coords.longitude;
          if (pilotMarker) {
            pilotMarker.setLatLng([lat, lng]);
          } else {
            pilotMarker = L.marker([lat, lng], { icon: createPilotIcon() }).addTo(map);
          }
          if (${!hasTarget}) {
            map.flyTo([lat, lng], 16, { animate: true, duration: 1.2 });
          }
          try {
            window.parent.postMessage({ type: 'GPS_FIX', coords: { latitude: lat, longitude: lng } }, '*');
          } catch(e) {}
        }, function(err) {
          console.warn('Leaflet geolocation error', err);
        }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 });
      }
    }

    if (${!hasLiveGpsFix}) {
      locateUser();
    }

    window.addEventListener('message', function(e) {
      if (e.data && e.data.type === 'RECENTER_MAP') {
        if (e.data.coords) {
          if (pilotMarker) {
            pilotMarker.setLatLng([e.data.coords.latitude, e.data.coords.longitude]);
          } else {
            pilotMarker = L.marker([e.data.coords.latitude, e.data.coords.longitude], { icon: createPilotIcon() }).addTo(map);
          }
          map.flyTo([e.data.coords.latitude, e.data.coords.longitude], 16, { animate: true, duration: 1 });
        } else {
          locateUser();
        }
      }
    });
  </script>
</body>
</html>`;
  }, [pilotLat, pilotLng, targetLat, targetLng, hasTargetCoords, mapType, mapZoom, telemetry.speedKmh, order, baseHub, hasLiveGpsFix]);


  const renderTacticalRadarSvg = (full = false) => {
    const size = 320;
    const c = size / 2;

    let tx = c + 55;
    let ty = c - 65;
    if (hasTargetCoords && pilotLat != null && pilotLng != null) {
      const scale = 2400;
      tx = clamp(c + (targetLng! - pilotLng) * scale, 30, size - 30);
      ty = clamp(c - (targetLat! - pilotLat) * scale, 30, size - 30);
    }

    const heading = telemetry.headingDeg || 0;
    const rad = (heading * Math.PI) / 180;
    const a1 = ((heading - 30 - 90) * Math.PI) / 180;
    const a2 = ((heading + 30 - 90) * Math.PI) / 180;
    const wr = 130;
    const wedge = `M ${c} ${c} L ${c + wr * Math.cos(a1)} ${c + wr * Math.sin(a1)} A ${wr} ${wr} 0 0 1 ${c + wr * Math.cos(a2)} ${c + wr * Math.sin(a2)} Z`;

    return (
      <View style={full ? styles.radarWrapFull : styles.radarWrap}>
        <Svg width={full ? '100%' : size} height={full ? '100%' : size} viewBox={`0 0 ${size} ${size}`}>
          <Defs>
            <RadialGradient id="radarGlow" cx="50%" cy="50%" rx="50%" ry="50%">
              <Stop offset="0%" stopColor="#A855F7" stopOpacity="0.22" />
              <Stop offset="100%" stopColor="#A855F7" stopOpacity="0" />
            </RadialGradient>
            <RadialGradient id="wedgeFill" cx="50%" cy="50%" rx="50%" ry="50%">
              <Stop offset="0%" stopColor="#A855F7" stopOpacity="0.35" />
              <Stop offset="100%" stopColor="#A855F7" stopOpacity="0.02" />
            </RadialGradient>
          </Defs>

          <Rect x="0" y="0" width={size} height={size} rx="18" fill={C.night} />
          <Circle cx={c} cy={c} r="145" fill="url(#radarGlow)" />
          <Circle cx={c} cy={c} r="130" stroke="#334155" strokeWidth="1" strokeDasharray="3,5" fill="none" />
          <Circle cx={c} cy={c} r="88" stroke="#334155" strokeWidth="1" fill="none" />
          <Circle cx={c} cy={c} r="44" stroke="#334155" strokeWidth="1" fill="none" />
          <Line x1="14" y1={c} x2={size - 14} y2={c} stroke={C.nightLine} strokeWidth="1" />
          <Line x1={c} y1="14" x2={c} y2={size - 14} stroke={C.nightLine} strokeWidth="1" />

          <Path d={wedge} fill="url(#wedgeFill)" />

          <SvgText x={c + 6} y={c - 47} fill="#64748B" fontSize="9" fontWeight="bold">1.5 km</SvgText>
          <SvgText x={c + 6} y={c - 91} fill="#64748B" fontSize="9" fontWeight="bold">3 km</SvgText>
          <SvgText x={c + 6} y={c - 133} fill="#64748B" fontSize="9" fontWeight="bold">5 km</SvgText>
          <SvgText x={c} y="12" fill="#CBD5E1" fontSize="10" fontWeight="bold" textAnchor="middle">N</SvgText>

          {hasTargetCoords && (
            <>
              <Line x1={c} y1={c} x2={tx} y2={ty} stroke="#C084FC" strokeWidth="2.5" strokeDasharray="6,5" />
              <Circle cx={tx} cy={ty} r="15" stroke="#F87171" strokeWidth="1.5" strokeOpacity="0.5" fill="none" />
              <Circle cx={tx} cy={ty} r="8" fill="#EF4444" stroke="#FFFFFF" strokeWidth="2" />
              <SvgText x={tx} y={ty - 20} fill="#FCA5A5" fontSize="10" fontWeight="bold" textAnchor="middle">
                Drop #{order?.order_number?.slice(-4) || '----'}
              </SvgText>
            </>
          )}

          {baseHub && (
            <>
              <Circle cx={c - 60} cy={c + 50} r="7" fill="#10B981" stroke="#FFFFFF" strokeWidth="2" />
              <SvgText x={c - 60} y={c + 68} fill="#6EE7B7" fontSize="9" fontWeight="bold" textAnchor="middle">Hub</SvgText>
            </>
          )}

          <Circle cx={c} cy={c} r="17" fill="#7C3AED" fillOpacity="0.28" />
          <Circle cx={c} cy={c} r="7" fill={C.brand} stroke="#FFFFFF" strokeWidth="2.5" />
          <Line
            x1={c}
            y1={c}
            x2={c + 22 * Math.sin(rad)}
            y2={c - 22 * Math.cos(rad)}
            stroke="#DDD6FE"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </Svg>

        <View style={styles.radarBadge}>
          <View style={[styles.radarBadgeDot, { backgroundColor: hasTargetCoords ? '#C084FC' : C.ok }]} />
          <Text style={styles.radarBadgeText}>{hasTargetCoords ? 'En Route to Delivery' : 'GPS Location Ready'}</Text>
        </View>
      </View>
    );
  };

  const speedPct = (telemetry.speedKmh / 120) * 100;
  const altPct = (telemetry.altitudeM / 500) * 100;
  const lowBattery = telemetry.batteryPct < 25;

  const renderMapBody = (full: boolean) =>
    Platform.OS === 'web' ? (
      <iframe
        title="IndoFleet live navigation map"
        srcDoc={webMapHtml}
        style={{
          width: '100%',
          height: full ? '100%' : 260,
          border: 'none',
          display: 'block',
          backgroundColor: '#0F172A',
        }}
      />
    ) : (
      <View style={[styles.mapContainer, full ? styles.mapContainerFull : styles.mapContainerSmall]}>
        <WebView
          originWhitelist={['*']}
          source={{ html: webMapHtml }}
          style={{ width: '100%', height: '100%', backgroundColor: '#0F172A' }}
          containerStyle={{ width: '100%', height: '100%' }}
          javaScriptEnabled={true}
          domStorageEnabled={true}
          startInLoadingState={false}
          scalesPageToFit={false}
          scrollEnabled={false}
          nestedScrollEnabled={true}
          androidLayerType="hardware"
          mixedContentMode="always"
          overScrollMode="never"
          onMessage={(event) => {
            try {
              const data = JSON.parse(event.nativeEvent.data);
              if (data.type === 'ROUTE_DETAILS') {
                if (typeof data.distanceKm === 'number') setRoadDistanceKm(data.distanceKm);
                if (typeof data.durationMin === 'number') setRoadDurationMin(data.durationMin);
              }
            } catch {}
          }}
        />
      </View>
    );

  const renderMapToggle = () => (
    <View style={styles.mapToggle}>
      {(['street', 'satellite'] as const).map((t) => {
        const active = mapType === t;
        return (
          <TouchableOpacity
            key={t}
            style={[styles.mapToggleBtn, active && styles.mapToggleBtnActive]}
            onPress={() => setMapType(t)}
            activeOpacity={0.8}
          >
            <Text style={[styles.mapToggleText, active && styles.mapToggleTextActive]}>
              {t === 'street' ? 'Street' : 'Satellite'}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );


  if (fullscreen && viewMode === 'map') {
    return (
      <View style={styles.container}>
        <View style={styles.fsWrap}>
          {renderMapBody(true)}
          {renderMapToggle()}
          <TouchableOpacity style={styles.fsBtn} onPress={() => setFullscreen(false)} activeOpacity={0.85}>
            <Minimize2 size={18} color={C.ink} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.myLocationBtn, isLocating && styles.myLocationBtnActive]}
            onPress={handleRecenterLocation}
            activeOpacity={0.85}
          >
            <LocateFixed size={20} color={isLocating ? '#059669' : '#1A73E8'} />
          </TouchableOpacity>
        </View>
      </View>
    );
  }


  return (
    <View style={styles.container}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

        <View style={styles.navRow}>
          <TouchableOpacity style={styles.backBtn} onPress={onBackToDashboard} activeOpacity={0.7}>
            <ArrowLeft size={16} color={C.ink} />
            <Text style={styles.backBtnText}>Home</Text>
          </TouchableOpacity>

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#F3E8FF', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, flexShrink: 1, maxWidth: '72%' }}>
            <Navigation size={13} color="#5A00B8" />
            <Text style={{ fontSize: 12, fontWeight: '700', color: '#5A00B8', flexShrink: 1 }} numberOfLines={1} ellipsizeMode="tail">
              {activeTrip
                ? `Trip #${activeTrip.trip_number}${activeTrip.serial_range_label ? ` · ${activeTrip.serial_range_label}` : ''}`
                : 'Road GPS Navigation'}
            </Text>
          </View>
        </View>


        {order ? (
          <View style={styles.destCard}>
            <View style={styles.destTop}>
              <View style={styles.destTag}>
                <Shield size={13} color={C.brandDeep} />
                <Text style={styles.destTagText}>Active Delivery</Text>
              </View>
              <View style={styles.orderChip}>
                <Text style={styles.orderChipText}>#{order.order_number}</Text>
              </View>
            </View>

            <Text style={styles.destName} numberOfLines={1}>{order.customer_name}</Text>

            <View style={styles.destAddressRow}>
              <View style={styles.pinWrap}>
                <MapPin size={14} color={C.danger} />
              </View>
              <Text style={styles.destAddress} numberOfLines={2}>
                {order.drop_address || order.delivery_address || 'Delivery Address'}
              </Text>
            </View>


            <View style={styles.distanceStatsRow}>
              <View style={styles.distanceStatItem}>
                <Text style={styles.distanceStatLabel}>TOTAL DISTANCE</Text>
                <Text style={styles.distanceStatValue}>{displayTotal} km</Text>
              </View>

              <View style={styles.distanceStatDivider} />

              <View style={styles.distanceStatItem}>
                <Text style={styles.distanceStatLabel}>REST DISTANCE</Text>
                <Text style={[styles.distanceStatValue, { color: '#059669' }]}>{displayRemaining} km</Text>
              </View>

              <View style={styles.distanceStatDivider} />

              <View style={styles.distanceStatItem}>
                <Text style={styles.distanceStatLabel}>EST. TIME</Text>
                <Text style={[styles.distanceStatValue, { color: '#2563EB' }]}>
                  {roadDurationMin != null ? `${roadDurationMin} min` : `${Math.max(1, Math.round(remainingDist * 2.5))} min`}
                </Text>
              </View>
            </View>

            <View style={styles.destFooter}>
              <View style={styles.distPill}>
                <Navigation size={13} color="#059669" />
                <Text style={[styles.distText, { color: '#065F46' }]}>
                  {displayRemaining} km remaining to Home 🏠
                </Text>
              </View>
              <TouchableOpacity style={styles.linkBtn} onPress={handleOpenGoogleMaps} activeOpacity={0.8}>
                <ExternalLink size={13} color={C.brandDeep} />
                <Text style={styles.linkBtnText}>Google Maps</Text>
              </TouchableOpacity>
            </View>
          </View>
          ) : (
            <View style={styles.destCard}>
            <View style={styles.destTop}>
              <View style={styles.destTag}>
                <View style={styles.liveDot} />
                <Text style={styles.destTagText} numberOfLines={1}>Road Delivery Standby</Text>
              </View>
              <View style={styles.orderChip}>
                <Text style={styles.orderChipText} numberOfLines={1}>
                  {allOrders.length} {allOrders.length === 1 ? 'Delivery' : 'Deliveries'} assigned
                </Text>
              </View>
            </View>
            <Text style={styles.destName}>No Active Delivery Selected</Text>
            <Text style={styles.areaSub}>Your GPS location is active. Select an assigned delivery below to see the road driving route to the customer location.</Text>
          </View>
        )}


        {viewMode === 'map' && (
          <View style={styles.mapCard}>
            <View style={styles.mapHeader}>
              <View style={styles.mapTitleRow}>
                <Radio size={15} color={C.brand} />
                <Text style={styles.mapTitle}>{order ? 'Live Mission Navigation' : 'Live GPS Radar'}</Text>
              </View>
              <TouchableOpacity
                onPress={onRefreshLocation}
                activeOpacity={0.7}
                style={[styles.gpsBadge, hasLiveGpsFix ? styles.gpsOk : styles.gpsWait]}
              >
                <View style={[styles.gpsDot, { backgroundColor: hasLiveGpsFix ? C.ok : C.warn }]} />
                <Text style={[styles.gpsText, { color: hasLiveGpsFix ? '#065F46' : '#92400E' }]}>
                  {hasLiveGpsFix ? 'Hardware GPS Active' : 'Acquiring GPS...'}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Primary Turn-by-Turn Google Maps Navigation Action */}
            <View style={{ padding: 14 }}>
              <TouchableOpacity
                style={{
                  backgroundColor: '#1E1B4B',
                  borderRadius: 18,
                  padding: 16,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 12,
                  shadowColor: '#1E1B4B',
                  shadowOffset: { width: 0, height: 6 },
                  shadowOpacity: 0.25,
                  shadowRadius: 12,
                  elevation: 8,
                  marginBottom: 12,
                }}
                onPress={handleOpenGoogleMaps}
                activeOpacity={0.85}
              >
                <View style={{
                  width: 44,
                  height: 44,
                  borderRadius: 22,
                  backgroundColor: '#059669',
                  justifyContent: 'center',
                  alignItems: 'center',
                }}>
                  <Navigation size={22} color="#FFFFFF" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: '#FFFFFF', fontSize: 16, fontWeight: '800' }}>
                    Start Live Navigation in Google Maps
                  </Text>
                  <Text style={{ color: '#A5B4FC', fontSize: 11.5, marginTop: 2 }}>
                    Voice guidance, live traffic & fastest road route to customer
                  </Text>
                </View>
                <ChevronRight size={20} color="#94A3B8" />
              </TouchableOpacity>

              {/* Quick Actions Row */}
              <View style={{ flexDirection: 'row', gap: 8, marginBottom: 14 }}>
                {order && (order.customer_phone || (order as any).recipient_phone) && (
                  <TouchableOpacity
                    style={{
                      flex: 1,
                      backgroundColor: '#ECFDF5',
                      borderRadius: 12,
                      paddingVertical: 10,
                      paddingHorizontal: 8,
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexDirection: 'row',
                      gap: 6,
                      borderWidth: 1,
                      borderColor: '#A7F3D0',
                    }}
                    onPress={() => Linking.openURL(`tel:${order.customer_phone || (order as any).recipient_phone}`)}
                    activeOpacity={0.8}
                  >
                    <Phone size={14} color="#059669" />
                    <Text style={{ fontSize: 12, fontWeight: '700', color: '#065F46' }}>Call Customer</Text>
                  </TouchableOpacity>
                )}

                <TouchableOpacity
                  style={{
                    flex: 1,
                    backgroundColor: '#F1F5F9',
                    borderRadius: 12,
                    paddingVertical: 10,
                    paddingHorizontal: 8,
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexDirection: 'row',
                    gap: 6,
                    borderWidth: 1,
                    borderColor: '#E2E8F0',
                  }}
                  onPress={handleRecenterLocation}
                  activeOpacity={0.8}
                >
                  <LocateFixed size={14} color="#3B0080" />
                  <Text style={{ fontSize: 12, fontWeight: '700', color: '#3B0080' }}>Recenter GPS</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={{
                    flex: 1,
                    backgroundColor: isTracking ? '#FEF2F2' : '#F0FDF4',
                    borderRadius: 12,
                    paddingVertical: 10,
                    paddingHorizontal: 8,
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexDirection: 'row',
                    gap: 6,
                    borderWidth: 1,
                    borderColor: isTracking ? '#FECACA' : '#BBF7D0',
                  }}
                  onPress={isTracking ? handleStopAlert : () => { onRefreshLocation ? onRefreshLocation() : Alert.alert('GPS Broadcasting', 'Live GPS is sharing with customers & dispatch.'); }}
                  activeOpacity={0.8}
                >
                  <Radio size={14} color={isTracking ? '#DC2626' : '#16A34A'} />
                  <Text style={{ fontSize: 12, fontWeight: '700', color: isTracking ? '#DC2626' : '#16A34A' }}>
                    {isTracking ? 'Pause GPS' : 'Resume GPS'}
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Live Broadcast Indicator */}
              <View style={{
                backgroundColor: '#F8FAFC',
                borderRadius: 14,
                padding: 12,
                borderWidth: 1,
                borderColor: '#E2E8F0',
                flexDirection: 'row',
                alignItems: 'center',
                gap: 10,
                marginBottom: 10,
              }}>
                <View style={{
                  width: 10,
                  height: 10,
                  borderRadius: 5,
                  backgroundColor: isTracking ? '#10B981' : '#F59E0B',
                }} />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 12, fontWeight: '700', color: '#0F172A' }}>
                    {isTracking ? '📡 Live GPS Broadcast Active' : '⚠️ Live GPS Broadcast Paused'}
                  </Text>
                  <Text style={{ fontSize: 10.5, color: '#64748B', marginTop: 1 }}>
                    Admin Desk, Fleet Manager & Customer are receiving your live position in real-time.
                  </Text>
                </View>
              </View>

              {/* Optional Preview Map Toggle */}
              <TouchableOpacity
                style={{
                  paddingVertical: 8,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
                onPress={() => setShowMapPreview(!showMapPreview)}
                activeOpacity={0.7}
              >
                <Text style={{ fontSize: 12, fontWeight: '600', color: '#6366F1' }}>
                  {showMapPreview ? '▲ Hide In-App Map Preview' : '▼ Show In-App Map Preview'}
                </Text>
              </TouchableOpacity>
            </View>

            {showMapPreview && (
              <View style={styles.mapFrame}>
                {renderMapBody(false)}
                {renderMapToggle()}
                <TouchableOpacity style={styles.fsBtn} onPress={() => setFullscreen(true)} activeOpacity={0.85}>
                  <Maximize2 size={17} color={C.ink} />
                </TouchableOpacity>
              </View>
            )}

            <View style={styles.statStrip}>
              <View style={styles.statCell}>
                <Text style={styles.statLabel}>Coordinates</Text>
                <Text style={styles.statValue} numberOfLines={1}>
                  {currentCoords
                    ? `${currentCoords.latitude.toFixed(4)}, ${currentCoords.longitude.toFixed(4)}`
                    : 'Searching…'}
                </Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statCell}>
                <Text style={styles.statLabel}>Speed</Text>
                <Text style={styles.statValue}>
                  {telemetry.speedKmh || 0} km/h
                </Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statCell}>
                <Text style={styles.statLabel}>Sharing</Text>
                <Text style={[styles.statValue, { color: isTracking ? C.ok : C.danger }]}>
                  {isTracking ? 'Broadcasting' : 'Paused'}
                </Text>
              </View>
            </View>
          </View>
        )}

        {!order && allOrders.length > 0 && (
          <View style={styles.listCard}>
            <View style={styles.listHeader}>
              <Package size={16} color={C.brand} />
              <Text style={styles.listTitle}>Assigned Deliveries</Text>
            </View>

            {allOrders.map((ord) => {
              const destL = ord.destination_location?.latitude ?? ord.delivery_lat ?? ord.drop_lat ?? null;
              const destG = ord.destination_location?.longitude ?? ord.delivery_lng ?? ord.drop_lng ?? null;
              const dist =
                pilotLat !== null && pilotLng !== null && destL !== null && destG !== null &&
                Number.isFinite(destL) && Number.isFinite(destG)
                  ? calculateDist(pilotLat, pilotLng, destL, destG)
                  : null;

              return (
                <TouchableOpacity
                  key={ord.id}
                  style={styles.listItem}
                  onPress={() => onSelectOrder && onSelectOrder(ord)}
                  activeOpacity={0.75}
                >
                  <View style={styles.listAvatar}>
                    <Text style={styles.listAvatarText}>{(ord.customer_name || '?').trim().charAt(0).toUpperCase()}</Text>
                  </View>
                  <View style={styles.listBody}>
                    <View style={styles.listNameRow}>
                      <Text style={styles.listName} numberOfLines={1}>{ord.customer_name}</Text>
                      <Text style={styles.listOrderNo}>Order #{ord.order_number}</Text>
                    </View>
                    <Text style={styles.listAddress} numberOfLines={1}>
                      Address: {ord.drop_address || ord.delivery_address || 'Customer Location'}
                    </Text>
                  </View>
                  <View style={styles.listRight}>
                    <Text style={[styles.listDist, dist === null && { color: C.muted }]}>
                      {dist !== null ? `${dist.toFixed(1)} km` : 'No GPS'}
                    </Text>
                    <ChevronRight size={16} color={C.muted} />
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}


        {(order || activeOrder) && (() => {
          const currentOrd = (order || activeOrder)!;
          const totalDroneCount = Math.max(
            currentOrd.units_count || 1,
            (currentOrd.reserved_inventory_ids || []).length,
            (currentOrd.items || []).length,
            1
          );

          const isHubStage =
            currentOrd.status === 'assigned' ||
            currentOrd.status === 'pending_acceptance' ||
            currentOrd.pilot_acceptance_status === 'pending_acceptance' ||
            (currentOrd.status as string) === 'waiting_otp_accept';

          const inspectedList = Array.from(new Set([
            ...(isHubStage
                ? [...(orderHubInspectedDrones?.[currentOrd.id] || []), ...(currentOrd.hub_inspected_drone_ids || [])]
                : [...(orderInspectedDrones?.[currentOrd.id] || []), ...(currentOrd.inspected_drone_ids || [])])
          ]));
          const isAllInspected = inspectedList.length >= totalDroneCount;

          return (
            <View style={styles.actions}>

              <View style={styles.sortieSummaryCard}>
                <View style={styles.sortieSummaryHeader}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1, minWidth: 0 }}>
                    {isHubStage ? (
                      <Building2 size={16} color="#4F46E5" />
                    ) : (
                      <ShieldCheck size={16} color="#059669" />
                    )}
                    <Text style={styles.sortieSummaryTitle} numberOfLines={1}>
                      {isHubStage ? 'Hub Inspection' : 'Handover Inspection'} ({inspectedList.length}/{totalDroneCount})
                    </Text>
                  </View>
                  <View style={[styles.sortieBadge, isAllInspected ? styles.sortieBadgeReady : styles.sortieBadgePending]}>
                    <Text style={[styles.sortieBadgeText, isAllInspected ? styles.sortieBadgeTextReady : styles.sortieBadgeTextPending]} numberOfLines={1}>
                      {isAllInspected
                        ? (isHubStage ? 'Hub Verified ✓' : 'Handover Ready ✓')
                        : (isHubStage ? 'Hub Inspection Required' : 'Inspection Pending')}
                    </Text>
                  </View>
                </View>

                <TouchableOpacity
                  style={styles.openSortieBtn}
                  onPress={() => (onOpenSortieDrones ? onOpenSortieDrones(currentOrd, isHubStage ? 'hub_pickup' : 'customer_delivery') : onCompletePod(currentOrd))}
                  activeOpacity={0.85}
                >
                  <Camera size={15} color="#FFFFFF" />
                  <Text style={styles.openSortieBtnText} numberOfLines={1}>
                    {isAllInspected
                      ? (isHubStage ? 'View Hub Inspected Drones' : 'View Inspected Drones & POD')
                      : (isHubStage
                          ? `Inspect at Hub (${inspectedList.length}/${totalDroneCount} Drones)`
                          : `Verify for Handover (${inspectedList.length}/${totalDroneCount})`)}
                  </Text>
                  <ChevronRight size={15} color="#FFFFFF" />
                </TouchableOpacity>
              </View>

              {(!isHubStage && isAllInspected) && (
                <TouchableOpacity style={[styles.primaryBtn, { backgroundColor: '#059669' }]} onPress={() => onCompletePod(currentOrd)} activeOpacity={0.85}>
                  <CheckCircle size={19} color="#FFFFFF" />
                  <Text style={styles.primaryBtnText}>
                    Complete Handover & POD
                  </Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity style={styles.secondaryBtn} onPress={handleOpenGoogleMaps} activeOpacity={0.85}>
                <ExternalLink size={16} color={C.brandDeep} />
                <Text style={styles.secondaryBtnText}>Open Driving Route (Google Maps)</Text>
              </TouchableOpacity>

              {isTracking && (
                <TouchableOpacity style={styles.ghostBtn} onPress={handleStopAlert} activeOpacity={0.7}>
                  <PauseCircle size={15} color={C.body} />
                  <Text style={styles.ghostBtnText}>Pause Location Sharing</Text>
                </TouchableOpacity>
              )}
            </View>
          );
        })()}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  content: { padding: 14, paddingBottom: 190, gap: 12 },


  navRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  backBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    height: 40, paddingHorizontal: 14, borderRadius: R.pill,
    backgroundColor: C.card, borderWidth: 1, borderColor: C.line,
  },
  backBtnText: { fontSize: 13, fontWeight: '700', color: C.ink },
  segment: {
    flexDirection: 'row', padding: 4, borderRadius: R.pill,
    backgroundColor: '#EAE4F5',
  },
  segmentBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    height: 32, paddingHorizontal: 14, borderRadius: R.pill,
  },
  segmentBtnActive: { backgroundColor: C.brand },
  segmentText: { fontSize: 12, fontWeight: '700', color: C.body },
  segmentTextActive: { color: '#FFFFFF' },


  destCard: {
    backgroundColor: C.card, borderRadius: R.xl, padding: 18, gap: 10,
    borderWidth: 1, borderColor: C.line, ...cardShadow,
  },
  destTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    width: '100%',
  },
  destTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 1,
  },
  destTagText: {
    fontSize: 12,
    fontWeight: '700',
    color: C.brandDeep,
    flexShrink: 1,
  },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: C.ok },
  orderChip: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: R.pill,
    backgroundColor: C.brandSoft,
    flexShrink: 1,
    maxWidth: '100%',
  },
  orderChipText: {
    fontSize: 11,
    fontWeight: '800',
    color: C.brand,
    flexShrink: 1,
  },
  destName: { fontSize: 20, fontWeight: '900', color: C.ink, letterSpacing: -0.3 },
  areaSub: { fontSize: 13, color: C.body, lineHeight: 19 },
  destAddressRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  pinWrap: {
    width: 28, height: 28, borderRadius: 14, backgroundColor: '#FEF2F2',
    alignItems: 'center', justifyContent: 'center',
  },
  destAddress: { flex: 1, fontSize: 14, lineHeight: 20, color: C.body, paddingTop: 3 },
  navGoogleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#1A73E8',
    borderRadius: 16,
    paddingVertical: 13,
    paddingHorizontal: 16,
    marginTop: 12,
    shadowColor: '#1A73E8',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 5,
  },
  navGoogleBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  distanceStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginTop: 4,
  },
  distanceStatItem: {
    flex: 1,
    alignItems: 'center',
  },
  distanceStatLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: '#64748B',
    letterSpacing: 0.5,
    marginBottom: 3,
  },
  distanceStatValue: {
    fontSize: 15,
    fontWeight: '900',
    color: '#0F172A',
  },
  distanceStatDivider: {
    width: 1,
    height: 24,
    backgroundColor: '#E2E8F0',
  },
  destFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: C.hairline,
  },
  distPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: R.pill,
    backgroundColor: C.hairline,
    flexShrink: 1,
    maxWidth: '100%',
  },
  distText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: C.ink,
    flexShrink: 1,
  },
  linkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: R.pill,
    backgroundColor: C.brandSoft,
    flexShrink: 0,
  },
  linkBtnText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: C.brandDeep,
  },


  mapCard: {
    backgroundColor: C.card, borderRadius: R.xl, padding: 14, gap: 12,
    borderWidth: 1, borderColor: C.line, ...cardShadow,
  },
  mapHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 4 },
  mapTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  mapTitle: { fontSize: 15, fontWeight: '800', color: C.ink },
  gpsBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: R.pill, borderWidth: 1,
  },
  gpsOk: { backgroundColor: C.okSoft, borderColor: C.okLine },
  gpsWait: { backgroundColor: C.warnSoft, borderColor: C.warnLine },
  gpsDot: { width: 6, height: 6, borderRadius: 3 },
  gpsText: { fontSize: 11, fontWeight: '800' },
  mapFrame: {
    width: '100%',
    height: 260,
    borderRadius: R.lg,
    overflow: 'hidden',
    backgroundColor: C.night,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mapContainer: {
    width: '100%',
    overflow: 'hidden',
    backgroundColor: C.night,
  },
  mapContainerSmall: {
    height: 260,
    width: '100%',
  },
  mapContainerFull: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  mapToggle: {
    position: 'absolute', top: 10, right: 10, flexDirection: 'row',
    padding: 3, borderRadius: R.pill, backgroundColor: 'rgba(15,23,42,0.78)',
  },
  mapToggleBtn: { paddingVertical: 5, paddingHorizontal: 11, borderRadius: R.pill },
  mapToggleBtnActive: { backgroundColor: '#FFFFFF' },
  mapToggleText: { fontSize: 11, fontWeight: '700', color: '#CBD5E1' },
  mapToggleTextActive: { color: C.ink },
  statStrip: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#FAF8FE', borderRadius: R.md, paddingVertical: 12, paddingHorizontal: 6,
  },
  statCell: { flex: 1, paddingHorizontal: 8, gap: 3 },
  statDivider: { width: 1, height: 28, backgroundColor: C.line },
  statLabel: { fontSize: 11, fontWeight: '600', color: C.muted },
  statValue: { fontSize: 12, fontWeight: '800', color: C.ink },


  radarWrapFull: { flex: 1, width: '100%', alignSelf: 'stretch', padding: 6 },
  fsWrap: {
    flex: 1, marginHorizontal: 12, marginTop: 12, marginBottom: 104,
    borderRadius: R.xl, overflow: 'hidden', backgroundColor: C.night,
    borderWidth: 1, borderColor: C.line, ...cardShadow,
  },
  fsBtn: {
    position: 'absolute', top: 10, left: 10, width: 38, height: 38, borderRadius: 19,
    backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center',
    shadowColor: '#0F172A', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.25, shadowRadius: 6, elevation: 4,
    zIndex: 10,
  },
  myLocationBtn: {
    position: 'absolute', bottom: 12, right: 12, width: 42, height: 42, borderRadius: 21,
    backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center',
    shadowColor: '#0F172A', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.28, shadowRadius: 6, elevation: 5,
    borderWidth: 1.5, borderColor: '#E2E8F0', zIndex: 10,
  },
  myLocationBtnActive: {
    backgroundColor: '#ECFDF5', borderColor: '#10B981',
  },
  radarWrap: { alignItems: 'center', justifyContent: 'center', padding: 10 },
  radarBadge: {
    position: 'absolute', bottom: 20, flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingVertical: 5, paddingHorizontal: 12, borderRadius: R.pill,
    backgroundColor: 'rgba(15,23,42,0.88)', borderWidth: 1, borderColor: '#334155',
  },
  radarBadgeDot: { width: 6, height: 6, borderRadius: 3 },
  radarBadgeText: { fontSize: 11, fontWeight: '700', color: '#E2E8F0' },
  radarCard: {
    borderRadius: R.xl, overflow: 'hidden', backgroundColor: C.night,
    alignItems: 'center', justifyContent: 'center', ...cardShadow,
  },


  hudSection: { gap: 12 },
  meterRow: { flexDirection: 'row', gap: 12 },
  meterCard: {
    flex: 1, backgroundColor: C.card, borderRadius: R.lg, padding: 14, gap: 8,
    borderWidth: 1, borderColor: C.line, ...cardShadow,
  },
  meterHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  meterIcon: { width: 28, height: 28, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  meterLabel: { fontSize: 12, fontWeight: '700', color: C.body },
  meterValueRow: { flexDirection: 'row', alignItems: 'baseline', gap: 4 },
  meterValue: { fontSize: 28, fontWeight: '900', color: C.ink, letterSpacing: -0.5 },
  meterUnit: { fontSize: 12, fontWeight: '700', color: C.muted },
  meterTrack: { height: 5, borderRadius: 3, backgroundColor: C.hairline, overflow: 'hidden' },
  meterFill: { height: 5, borderRadius: 3 },
  meterCaption: { fontSize: 11, color: C.muted },


  listCard: {
    backgroundColor: C.card, borderRadius: R.xl, padding: 16, gap: 10,
    borderWidth: 1, borderColor: C.line, ...cardShadow,
  },
  listHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 2 },
  listTitle: { fontSize: 15, fontWeight: '800', color: C.ink },
  listItem: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    padding: 12, borderRadius: R.md, backgroundColor: '#FAF8FE',
    borderWidth: 1, borderColor: C.hairline,
  },
  listAvatar: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: C.brandSoft,
    alignItems: 'center', justifyContent: 'center',
  },
  listAvatarText: { fontSize: 15, fontWeight: '900', color: C.brand },
  listBody: { flex: 1, gap: 2 },
  listNameRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  listName: { flexShrink: 1, fontSize: 14, fontWeight: '800', color: C.ink },
  listOrderNo: { fontSize: 11, fontWeight: '700', color: C.brand },
  listAddress: { fontSize: 12, color: C.body },
  listRight: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  listDist: { fontSize: 13, fontWeight: '800', color: C.ok },


  actions: { gap: 10, marginTop: 8, marginBottom: 16 },
  primaryBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
    height: 52, borderRadius: R.lg, backgroundColor: C.ok,
    shadowColor: C.ok, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.25, shadowRadius: 10, elevation: 4,
  },
  primaryBtnText: { fontSize: 16, fontWeight: '900', color: '#FFFFFF' },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 48,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: R.lg,
    backgroundColor: C.card,
    borderWidth: 1.5,
    borderColor: C.brandLine,
  },
  secondaryBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: C.brandDeep,
    textAlign: 'center',
  },
  ghostBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, height: 40,
  },
  ghostBtnText: { fontSize: 13, fontWeight: '700', color: C.body },
  sortieSummaryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 12,
    marginBottom: 10,
    shadowColor: '#0F172A',
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 1,
  },
  sortieSummaryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginBottom: 8,
    gap: 6,
  },
  sortieSummaryTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0F172A',
    flexShrink: 1,
  },
  sortieBadge: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
    flexShrink: 0,
  },
  sortieBadgePending: {
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  sortieBadgeReady: {
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  sortieBadgeText: {
    fontSize: 11,
    fontWeight: '800',
  },
  sortieBadgeTextPending: {
    color: '#B45309',
  },
  sortieBadgeTextReady: {
    color: '#047857',
  },
  openSortieBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4F46E5',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    gap: 6,
    minHeight: 44,
  },
  openSortieBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#FFFFFF',
    flex: 1,
    textAlign: 'center',
  },
});
