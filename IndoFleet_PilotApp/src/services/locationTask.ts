import { Platform } from 'react-native';
import * as TaskManager from 'expo-task-manager';
import * as Location from 'expo-location';
import * as Battery from 'expo-battery';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { updatePilotLocation, updateTripLocation } from './api';

export const LOCATION_TASK_NAME = 'IndoFleet_PILOT_BG_LOCATION';
const STORAGE_ACTIVE_ORDER_ID = '@IndoFleet_active_order_id';
const STORAGE_ACTIVE_TRIP_ID = '@IndoFleet_active_trip_id';
const STORAGE_OFFLINE_GPS_QUEUE = '@IndoFleet_offline_gps_queue';
const MAX_OFFLINE_GPS_QUEUE = 50;

interface QueuedGpsPoint {
  kind: 'trip' | 'order';
  targetId: string;
  payload: any;
}

async function readOfflineGpsQueue(): Promise<QueuedGpsPoint[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_OFFLINE_GPS_QUEUE);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeOfflineGpsQueue(items: QueuedGpsPoint[]): Promise<void> {
  try {
    if (!items.length) {
      await AsyncStorage.removeItem(STORAGE_OFFLINE_GPS_QUEUE);
    } else {
      await AsyncStorage.setItem(STORAGE_OFFLINE_GPS_QUEUE, JSON.stringify(items.slice(-MAX_OFFLINE_GPS_QUEUE)));
    }
  } catch {}
}

async function flushOfflineGpsQueue(): Promise<boolean> {
  const queue = await readOfflineGpsQueue();
  if (!queue.length) return true;
  const remaining = [...queue];
  const maxPerTick = 10;
  let sent = 0;
  while (remaining.length > 0 && sent < maxPerTick) {
    const nextItem = remaining[0];
    try {
      if (nextItem.kind === 'trip') {
        await updateTripLocation(nextItem.targetId, nextItem.payload);
      } else {
        await updatePilotLocation(nextItem.payload);
      }
      remaining.shift();
      sent++;
    } catch {
      await writeOfflineGpsQueue(remaining);
      return false;
    }
  }
  await writeOfflineGpsQueue(remaining);
  return true;
}

let onLocationUpdateListener: ((data: any) => void) | null = null;
let backgroundLocationUploadInFlight = false;

export function setLocationUpdateListener(listener: ((data: any) => void) | null) {
  onLocationUpdateListener = listener;
}

export function calculateDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Radius of the Earth in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

try {
  if (Platform.OS !== 'web' && TaskManager && typeof TaskManager.defineTask === 'function') {
    TaskManager.defineTask(LOCATION_TASK_NAME, async ({ data, error }: any) => {
      if (error) {
        console.warn('Background location task warning:', error.message);
        return;
      }

      if (data) {
        const { locations } = data;
        if (locations && locations.length > 0) {
          const location = locations[locations.length - 1];
          const [activeOrderId, activeTripId] = await Promise.all([
            AsyncStorage.getItem(STORAGE_ACTIVE_ORDER_ID),
            AsyncStorage.getItem(STORAGE_ACTIVE_TRIP_ID),
          ]);

          if ((activeOrderId || activeTripId) && !backgroundLocationUploadInFlight) {
            backgroundLocationUploadInFlight = true;
            let payload: any = null;
            try {
              let batteryPct = 100;
              try {
                const batteryLevel = await Battery.getBatteryLevelAsync();
                if (batteryLevel >= 0) {
                  batteryPct = Math.round(batteryLevel * 100);
                }
              } catch {}

              payload = {
                order_id: activeOrderId || '',
                latitude: location.coords.latitude,
                longitude: location.coords.longitude,
                altitude: location.coords.altitude != null ? Math.round(location.coords.altitude) : 45,
                speed: location.coords.speed != null && location.coords.speed >= 0 ? Math.round(location.coords.speed * 3.6) : 0, // convert m/s to km/h
                heading: location.coords.heading != null && location.coords.heading >= 0 ? Math.round(location.coords.heading) : 0,
                accuracy: location.coords.accuracy != null ? Math.round(location.coords.accuracy) : 5,
                battery_pct: batteryPct,
                timestamp: new Date(location.timestamp).toISOString(),
              };

              await flushOfflineGpsQueue();
              if (activeTripId) {
                await updateTripLocation(activeTripId, payload);
              } else {
                await updatePilotLocation(payload);
              }

              if (onLocationUpdateListener) {
                onLocationUpdateListener({
                  location,
                  payload,
                  success: true
                });
              }
            } catch (err: any) {
              if (payload) {
                const queue = await readOfflineGpsQueue();
                queue.push({
                  kind: activeTripId ? 'trip' : 'order',
                  targetId: activeTripId || activeOrderId || '',
                  payload
                });
                await writeOfflineGpsQueue(queue);
              }
              console.warn('Background location queued offline; will sync on reconnect:', err.message);
              if (onLocationUpdateListener) {
                onLocationUpdateListener({
                  location,
                  error: err.message,
                  success: false
                });
              }
            } finally {
              backgroundLocationUploadInFlight = false;
            }
          }
        }
      }
    });
  }
} catch (err) {
  console.warn('TaskManager initialization notice:', err);
}

export async function requestLocationPermissions(): Promise<{ foreground: boolean; background: boolean }> {
  try {
    const { status: fgStatus } = await Location.requestForegroundPermissionsAsync();
    if (fgStatus !== 'granted') {
      return { foreground: false, background: false };
    }

    if (Platform.OS === 'web') {
      return { foreground: true, background: false };
    }

    try {
      const { status: bgStatus } = await Location.requestBackgroundPermissionsAsync();
      return { foreground: true, background: bgStatus === 'granted' };
    } catch (err) {
      return { foreground: true, background: false };
    }
  } catch (err) {
    console.warn('Error requesting location permissions:', err);
    return { foreground: false, background: false };
  }
}

export async function startTracking(orderId: string, tripId?: string | null): Promise<boolean> {
  try {
    await AsyncStorage.setItem(STORAGE_ACTIVE_ORDER_ID, orderId);
    if (tripId) {
      await AsyncStorage.setItem(STORAGE_ACTIVE_TRIP_ID, tripId);
    } else {
      await AsyncStorage.removeItem(STORAGE_ACTIVE_TRIP_ID);
    }

    const permissions = await requestLocationPermissions();
    if (!permissions.foreground) {
      console.warn('Location permission is required for live delivery tracking, but was not granted.');
      return false;
    }

    if (Platform.OS === 'web') {
      return true;
    }

    const isRegistered = await TaskManager.isTaskRegisteredAsync(LOCATION_TASK_NAME);

    if (isRegistered) {
      try {
        await Location.stopLocationUpdatesAsync(LOCATION_TASK_NAME);
      } catch {}
    }

    try {
      await Location.startLocationUpdatesAsync(LOCATION_TASK_NAME, {
        accuracy: Location.Accuracy.High,
        timeInterval: 5000, // Adaptive 5-second polling interval
        distanceInterval: 10, // Only trigger on 10m movement to conserve battery
        deferredUpdatesInterval: 10000,
        deferredUpdatesDistance: 10,
        pausesUpdatesAutomatically: true, // Auto-pause location polling when stationary
        foregroundService: {
          notificationTitle: 'IndoFleet Live Delivery Tracking',
          notificationBody: 'Broadcasting live GPS navigation and order tracking...',
          notificationColor: '#3B0080',
        },
        showsBackgroundLocationIndicator: true,
      });
      return true;
    } catch (err) {
      console.warn('Could not start background task, falling back to foreground watcher', err);
      return false;
    }
  } catch (err: any) {
    console.warn('Failed to start tracking:', err?.message || err);
    return false;
  }
}

export async function stopTracking(): Promise<void> {
  try {
    await AsyncStorage.removeItem(STORAGE_ACTIVE_ORDER_ID);
    await AsyncStorage.removeItem(STORAGE_ACTIVE_TRIP_ID);
    if (Platform.OS !== 'web') {
      const isRegistered = await TaskManager.isTaskRegisteredAsync(LOCATION_TASK_NAME);
      if (isRegistered) {
        await Location.stopLocationUpdatesAsync(LOCATION_TASK_NAME);
      }
    }
  } catch (err) {
    console.warn('Error stopping location tracking:', err);
  }
}

