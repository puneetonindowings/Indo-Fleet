import React, { useEffect, useState } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Linking,
} from 'react-native';
import { X, Users, RefreshCw, MapPin, Truck } from 'lucide-react-native';
import { DeliveryOrder, DeliveryTrip } from '../types';
import { getOrderTrips } from '../services/api';

interface TeamTripsOverviewModalProps {
  visible: boolean;
  order: DeliveryOrder | null;
  onClose: () => void;
}

export const TeamTripsOverviewModal: React.FC<TeamTripsOverviewModalProps> = ({
  visible,
  order,
  onClose,
}) => {
  const [trips, setTrips] = useState<DeliveryTrip[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadTrips = async () => {
    if (!order) return;
    setLoading(true);
    setError('');
    try {
      const res = await getOrderTrips(order.id);
      setTrips(Array.isArray(res.trips) ? res.trips : []);
    } catch (err: any) {
      setError(err?.message || 'Could not load team trips.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (visible && order) {
      loadTrips();
    }
  }, [visible, order?.id]);

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.header}>
            <View style={styles.headerRow}>
              <Users size={18} color="#3B0080" />
              <Text style={styles.title}>Team Trips Status</Text>
            </View>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <TouchableOpacity onPress={loadTrips} style={styles.iconBtn}>
                <RefreshCw size={16} color="#3B0080" />
              </TouchableOpacity>
              <TouchableOpacity onPress={onClose} style={styles.iconBtn}>
                <X size={18} color="#475569" />
              </TouchableOpacity>
            </View>
          </View>

          <Text style={styles.subtitle}>
            Order #{order?.order_number || order?.id} · {trips.length} trip(s)
          </Text>

          {loading ? (
            <View style={styles.centerBox}>
              <ActivityIndicator size="small" color="#3B0080" />
              <Text style={styles.muted}>Loading live team trips...</Text>
            </View>
          ) : error ? (
            <Text style={styles.errorText}>{error}</Text>
          ) : trips.length === 0 ? (
            <View style={styles.centerBox}>
              <Truck size={24} color="#94A3B8" />
              <Text style={styles.muted}>No split trips created yet for this order.</Text>
            </View>
          ) : (
            <ScrollView style={styles.scroll} contentContainerStyle={{ paddingBottom: 12 }}>
              {trips.map((trip) => {
                const mapsUrl = trip.latitude != null && trip.longitude != null
                  ? `https://www.google.com/maps?q=${Number(trip.latitude).toFixed(6)},${Number(trip.longitude).toFixed(6)}`
                  : '';
                const inspectedCount = Array.isArray(trip.inspected_drone_ids) ? trip.inspected_drone_ids.length : 0;
                const totalUnits = Array.isArray(trip.drone_ids) ? trip.drone_ids.length : 0;
                return (
                  <View key={trip.id} style={styles.tripCard}>
                    <View style={styles.tripTop}>
                      <Text style={styles.tripTitle}>
                        Trip #{trip.trip_number} · {trip.assigned_driver_name || 'Driver'}
                        {trip.is_team_lead ? ' (TL)' : ''}
                      </Text>
                      <Text style={styles.statusChip}>{trip.status}</Text>
                    </View>
                    <Text style={styles.meta}>
                      Units: {totalUnits}
                      {trip.serial_range_label ? ` (${trip.serial_range_label})` : ''}
                      {trip.vehicle_id ? ` · ${trip.vehicle_id}` : ''}
                    </Text>
                    <Text style={styles.meta}>
                      Inspected: {inspectedCount}/{totalUnits} · Speed: {Math.round(Number(trip.speed_kmh || 0))} km/h
                    </Text>
                    {mapsUrl ? (
                      <TouchableOpacity
                        style={styles.mapLinkBtn}
                        onPress={() => Linking.openURL(mapsUrl).catch(() => {})}
                      >
                        <MapPin size={13} color="#2563EB" />
                        <Text style={styles.mapLinkText}>
                          Open GPS ({Number(trip.latitude).toFixed(4)}, {Number(trip.longitude).toFixed(4)})
                        </Text>
                      </TouchableOpacity>
                    ) : (
                      <Text style={styles.mutedSmall}>Waiting for live GPS fix...</Text>
                    )}
                  </View>
                );
              })}
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,0.55)', justifyContent: 'flex-end' },
  card: { backgroundColor: '#FFFFFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 18, maxHeight: '85%' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { fontSize: 17, fontWeight: '800', color: '#0F172A' },
  iconBtn: { padding: 6, borderRadius: 10, backgroundColor: '#F1F5F9' },
  subtitle: { fontSize: 12, color: '#64748B', fontWeight: '600', marginTop: 4, marginBottom: 12 },
  centerBox: { paddingVertical: 32, alignItems: 'center', gap: 8 },
  muted: { fontSize: 12, color: '#64748B' },
  mutedSmall: { fontSize: 11, color: '#94A3B8', marginTop: 4 },
  errorText: { fontSize: 12, color: '#DC2626', fontWeight: '600', paddingVertical: 12 },
  scroll: { maxHeight: 420 },
  tripCard: { borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 14, padding: 12, marginBottom: 10, backgroundColor: '#F8FAFC' },
  tripTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  tripTitle: { fontSize: 13, fontWeight: '800', color: '#0F172A', flex: 1 },
  statusChip: { fontSize: 10, fontWeight: '800', color: '#5B21B6', backgroundColor: '#EDE9FE', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, textTransform: 'uppercase' },
  meta: { fontSize: 11, color: '#475569', fontWeight: '600', marginTop: 4 },
  mapLinkBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 6 },
  mapLinkText: { fontSize: 11, fontWeight: '700', color: '#2563EB' },
});
