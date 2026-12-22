import React, { useEffect, useMemo, useState } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { X, Users, Plus, Trash2, CheckCircle2 } from 'lucide-react-native';
import { DeliveryOrder, TeamMember } from '../types';
import { getTeamMembers, splitOrderTrips } from '../services/api';

interface TripDraft {
  key: string;
  driverId: string;
  vehicleId: string;
  fromIndex: string;
  toIndex: string;
}

interface SplitOrderTripsModalProps {
  visible: boolean;
  order: DeliveryOrder | null;
  onClose: () => void;
  onSaved: () => void;
}

export const SplitOrderTripsModal: React.FC<SplitOrderTripsModalProps> = ({
  visible,
  order,
  onClose,
  onSaved,
}) => {
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [loadingMembers, setLoadingMembers] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [drafts, setDrafts] = useState<TripDraft[]>([]);

  const orderDroneIds = useMemo(() => {
    const raw = order?.reserved_inventory_ids || order?.assigned_drone_ids || [];
    return Array.from(new Set(raw.map((id) => String(id).trim()).filter(Boolean)));
  }, [order]);

  useEffect(() => {
    if (!visible || !order) return;
    setError('');
    setLoadingMembers(true);
    getTeamMembers()
      .then((res) => {
        const list = res.members || [];
        setMembers(list);
        const defaultDriverId = list[0]?.id || '';
        setDrafts([
          {
            key: `t-${Date.now()}`,
            driverId: defaultDriverId,
            vehicleId: list[0]?.vehicle_id || '',
            fromIndex: '1',
            toIndex: String(orderDroneIds.length || 1),
          },
        ]);
      })
      .catch((err: any) => {
        setError(err?.message || 'Could not load your linked drivers.');
      })
      .finally(() => setLoadingMembers(false));
  }, [visible, order, orderDroneIds.length]);

  const handleAddTrip = () => {
    const nextDriver = members[drafts.length % Math.max(1, members.length)];
    const prevEnd = drafts.length > 0 ? parseInt(drafts[drafts.length - 1].toIndex || '0', 10) : 0;
    const nextStart = Math.min(orderDroneIds.length || 1, Math.max(1, prevEnd + 1));
    setDrafts((prev) => [
      ...prev,
      {
        key: `t-${Date.now()}-${prev.length}`,
        driverId: nextDriver?.id || '',
        vehicleId: nextDriver?.vehicle_id || '',
        fromIndex: String(nextStart),
        toIndex: String(orderDroneIds.length || nextStart),
      },
    ]);
  };

  const handleAutoEvenSplit = () => {
    if (members.length === 0 || orderDroneIds.length === 0) return;
    const count = members.length;
    const base = Math.floor(orderDroneIds.length / count);
    const rem = orderDroneIds.length % count;
    let cursor = 1;
    const next: TripDraft[] = members.map((member, idx) => {
      const size = base + (idx < rem ? 1 : 0);
      const from = cursor;
      const to = cursor + size - 1;
      cursor = to + 1;
      return {
        key: `auto-${idx}-${member.id}`,
        driverId: member.id,
        vehicleId: member.vehicle_id || '',
        fromIndex: size > 0 ? String(from) : '0',
        toIndex: size > 0 ? String(to) : '0',
      };
    }).filter((d) => Number(d.fromIndex) > 0 && Number(d.toIndex) >= Number(d.fromIndex));
    setDrafts(next);
    setError('');
  };

  const handleSubmit = async () => {
    if (!order) return;
    setError('');

    if (orderDroneIds.length === 0) {
      setError('This order has no assigned drone IDs yet.');
      return;
    }

    const used = new Set<string>();
    const payloadTrips: {
      driver_id: string;
      vehicle_id?: string;
      drone_ids: string[];
      serial_range_label?: string;
    }[] = [];

    for (let i = 0; i < drafts.length; i++) {
      const d = drafts[i];
      if (!d.driverId) {
        setError(`Trip #${i + 1}: Choose a driver.`);
        return;
      }
      const from = parseInt(d.fromIndex, 10);
      const to = parseInt(d.toIndex, 10);
      if (!Number.isFinite(from) || !Number.isFinite(to) || from < 1 || to < from || to > orderDroneIds.length) {
        setError(`Trip #${i + 1}: Enter a valid range between 1 and ${orderDroneIds.length}.`);
        return;
      }
      const slice = orderDroneIds.slice(from - 1, to);
      for (const droneId of slice) {
        if (used.has(droneId)) {
          setError(`Range overlap detected on drone ${droneId}. Make sure each drone is assigned to only one driver.`);
          return;
        }
        used.add(droneId);
      }
      payloadTrips.push({
        driver_id: d.driverId,
        vehicle_id: d.vehicleId.trim() || undefined,
        drone_ids: slice,
        serial_range_label: `${from}–${to} (${slice.length} units)`,
      });
    }

    setSubmitting(true);
    try {
      const res = await splitOrderTrips(order.id, payloadTrips);
      Alert.alert('Trips Assigned', res.message || 'Order split successfully.');
      onSaved();
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to split order trips.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.header}>
            <View style={styles.headerTitleRow}>
              <Users size={18} color="#3B0080" />
              <Text style={styles.title}>Split Order to Team</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <X size={18} color="#475569" />
            </TouchableOpacity>
          </View>

          <Text style={styles.subtitle}>
            Order #{order?.order_number || order?.id} · {orderDroneIds.length} assigned unit(s)
          </Text>

          {loadingMembers ? (
            <View style={styles.loadingWrap}>
              <ActivityIndicator size="small" color="#3B0080" />
              <Text style={styles.loadingText}>Loading linked team drivers...</Text>
            </View>
          ) : (
            <ScrollView style={styles.scroll} contentContainerStyle={{ paddingBottom: 12 }}>
              <View style={styles.actionBar}>
                <TouchableOpacity style={styles.secondaryBtn} onPress={handleAutoEvenSplit}>
                  <Text style={styles.secondaryBtnText}>Auto-Split Evenly</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.secondaryBtn} onPress={handleAddTrip}>
                  <Plus size={14} color="#3B0080" />
                  <Text style={styles.secondaryBtnText}>Add Truck</Text>
                </TouchableOpacity>
              </View>

              {drafts.map((draft, idx) => (
                <View key={draft.key} style={styles.tripBox}>
                  <View style={styles.tripHeader}>
                    <Text style={styles.tripTitle}>Truck / Trip #{idx + 1}</Text>
                    {drafts.length > 1 && (
                      <TouchableOpacity
                        onPress={() => setDrafts((prev) => prev.filter((item) => item.key !== draft.key))}
                      >
                        <Trash2 size={16} color="#E11D48" />
                      </TouchableOpacity>
                    )}
                  </View>

                  <Text style={styles.label}>Select Driver</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.driverRow}>
                    {members.map((member) => {
                      const active = draft.driverId === member.id;
                      return (
                        <TouchableOpacity
                          key={member.id}
                          style={[styles.driverChip, active && styles.driverChipActive]}
                          onPress={() =>
                            setDrafts((prev) =>
                              prev.map((item) =>
                                item.key === draft.key
                                  ? { ...item, driverId: member.id, vehicleId: member.vehicle_id || item.vehicleId }
                                  : item
                              )
                            )
                          }
                        >
                          <Text style={[styles.driverChipText, active && styles.driverChipTextActive]}>
                            {member.name}{member.is_self ? ' (You)' : ''}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>

                  <View style={styles.rangeRow}>
                    <View style={styles.rangeField}>
                      <Text style={styles.label}>From #</Text>
                      <TextInput
                        style={styles.input}
                        keyboardType="number-pad"
                        value={draft.fromIndex}
                        onChangeText={(val) =>
                          setDrafts((prev) =>
                            prev.map((item) =>
                              item.key === draft.key ? { ...item, fromIndex: val.replace(/[^0-9]/g, '') } : item
                            )
                          )
                        }
                      />
                    </View>
                    <View style={styles.rangeField}>
                      <Text style={styles.label}>To #</Text>
                      <TextInput
                        style={styles.input}
                        keyboardType="number-pad"
                        value={draft.toIndex}
                        onChangeText={(val) =>
                          setDrafts((prev) =>
                            prev.map((item) =>
                              item.key === draft.key ? { ...item, toIndex: val.replace(/[^0-9]/g, '') } : item
                            )
                          )
                        }
                      />
                    </View>
                  </View>

                  <Text style={styles.label}>Vehicle / Truck Number (optional)</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="e.g. DL-01-AB-1234"
                    placeholderTextColor="#94A3B8"
                    value={draft.vehicleId}
                    onChangeText={(val) =>
                      setDrafts((prev) =>
                        prev.map((item) => (item.key === draft.key ? { ...item, vehicleId: val } : item))
                      )
                    }
                  />
                </View>
              ))}

              {error ? <Text style={styles.errorText}>{error}</Text> : null}
            </ScrollView>
          )}

          <TouchableOpacity
            style={[styles.submitBtn, (submitting || loadingMembers) && { opacity: 0.6 }]}
            onPress={handleSubmit}
            disabled={submitting || loadingMembers}
          >
            {submitting ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <>
                <CheckCircle2 size={16} color="#FFFFFF" />
                <Text style={styles.submitBtnText}>Assign Trips to Team</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.55)',
    justifyContent: 'flex-end',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 18,
    maxHeight: '88%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 17,
    fontWeight: '800',
    color: '#0F172A',
  },
  closeBtn: {
    padding: 6,
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
  },
  subtitle: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 4,
    marginBottom: 12,
    fontWeight: '600',
  },
  loadingWrap: {
    paddingVertical: 32,
    alignItems: 'center',
    gap: 8,
  },
  loadingText: {
    fontSize: 12,
    color: '#64748B',
  },
  scroll: {
    maxHeight: 420,
  },
  actionBar: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#DDD6FE',
    backgroundColor: '#F5F3FF',
  },
  secondaryBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#3B0080',
  },
  tripBox: {
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
    backgroundColor: '#F8FAFC',
  },
  tripHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  tripTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#1E1B4B',
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    color: '#475569',
    marginBottom: 4,
    marginTop: 4,
  },
  driverRow: {
    marginBottom: 6,
  },
  driverChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: '#FFFFFF',
    marginRight: 6,
  },
  driverChipActive: {
    borderColor: '#3B0080',
    backgroundColor: '#3B0080',
  },
  driverChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#334155',
  },
  driverChipTextActive: {
    color: '#FFFFFF',
  },
  rangeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  rangeField: {
    flex: 1,
  },
  input: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 13,
    color: '#0F172A',
    backgroundColor: '#FFFFFF',
  },
  errorText: {
    fontSize: 12,
    color: '#DC2626',
    fontWeight: '600',
    marginTop: 6,
    marginBottom: 6,
  },
  submitBtn: {
    marginTop: 12,
    backgroundColor: '#3B0080',
    borderRadius: 14,
    paddingVertical: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  submitBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
