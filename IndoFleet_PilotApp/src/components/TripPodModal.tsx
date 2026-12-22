import React, { useEffect, useState } from 'react';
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
import { X, ShieldCheck, RefreshCw, CheckCircle2, User, Mail, Camera } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { DeliveryTrip } from '../types';
import {
  requestTripCustomerOtp,
  requestTripDriverOtp,
  completeTripDelivery,
} from '../services/api';

interface TripPodModalProps {
  visible: boolean;
  trip: DeliveryTrip | null;
  onClose: () => void;
  onCompleted: (trip: DeliveryTrip, parentOrderDelivered: boolean) => void;
}

export const TripPodModal: React.FC<TripPodModalProps> = ({
  visible,
  trip,
  onClose,
  onCompleted,
}) => {
  const [customerOtp, setCustomerOtp] = useState('');
  const [driverOtp, setDriverOtp] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [notes, setNotes] = useState('');
  const [podPhoto, setPodPhoto] = useState<string | null>(null);
  const [sendingCustomer, setSendingCustomer] = useState(false);
  const [sendingDriver, setSendingDriver] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [info, setInfo] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!visible || !trip) return;
    setCustomerOtp('');
    setDriverOtp('');
    setRecipientName(trip.customer_name || '');
    setNotes('');
    setPodPhoto(null);
    setInfo('');
    setError('');
  }, [visible, trip]);

  const handleRequestCustomerOtp = async () => {
    if (!trip) return;
    setError('');
    setInfo('');
    setSendingCustomer(true);
    try {
      const res = await requestTripCustomerOtp(trip.id);
      setInfo(res.message || 'Customer OTP sent to registered email.');
    } catch (err: any) {
      setError(err?.message || 'Could not send customer OTP.');
    } finally {
      setSendingCustomer(false);
    }
  };

  const handleRequestDriverOtp = async () => {
    if (!trip) return;
    setError('');
    setInfo('');
    setSendingDriver(true);
    try {
      const res = await requestTripDriverOtp(trip.id);
      setInfo(res.message || 'Driver OTP sent to your registered email.');
    } catch (err: any) {
      setError(err?.message || 'Could not send your OTP.');
    } finally {
      setSendingDriver(false);
    }
  };

  const handleCapturePodPhoto = async () => {
    try {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('Camera permission required', 'Allow camera access to capture proof-of-delivery photo.');
        return;
      }
      const res = await ImagePicker.launchCameraAsync({
        base64: true,
        quality: 0.5,
      });
      if (!res.canceled && res.assets?.[0]?.base64) {
        const mime = res.assets[0].mimeType || 'image/jpeg';
        setPodPhoto(`data:${mime};base64,${res.assets[0].base64}`);
      }
    } catch {
      Alert.alert('Camera unavailable', 'Could not capture POD photo right now.');
    }
  };

  const handleComplete = async () => {
    if (!trip) return;
    setError('');
    setInfo('');
    if (!recipientName.trim()) {
      setError('Enter the recipient name.');
      return;
    }
    if (customerOtp.trim().length !== 6) {
      setError('Enter the 6-digit customer email OTP.');
      return;
    }
    if (driverOtp.trim().length !== 6) {
      setError('Enter your 6-digit self verification email OTP.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await completeTripDelivery(trip.id, {
        customer_otp: customerOtp.trim(),
        driver_otp: driverOtp.trim(),
        recipient_name: recipientName.trim(),
        delivery_notes: notes.trim() || undefined,
        pod_photo: podPhoto || null,
      });
      Alert.alert('Trip Handover Complete', res.message || 'Trip marked delivered.');
      onCompleted(res.trip, Boolean(res.parent_order_delivered));
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Could not complete trip handover.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!trip) return null;

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.header}>
            <View style={styles.headerRow}>
              <ShieldCheck size={18} color="#059669" />
              <Text style={styles.title}>Complete Trip #{trip.trip_number}</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <X size={18} color="#475569" />
            </TouchableOpacity>
          </View>

          <Text style={styles.subtitle}>
            Order #{trip.order_number || trip.order_id} · {trip.drone_ids.length} unit(s)
            {trip.serial_range_label ? ` · ${trip.serial_range_label}` : ''}
          </Text>

          <ScrollView style={styles.scroll} contentContainerStyle={{ paddingBottom: 12 }}>
            <View style={styles.sectionBox}>
              <View style={styles.sectionHeader}>
                <Mail size={14} color="#3B0080" />
                <Text style={styles.sectionTitle}>1. Customer Email OTP</Text>
              </View>
              <TouchableOpacity
                style={styles.otpBtn}
                onPress={handleRequestCustomerOtp}
                disabled={sendingCustomer}
              >
                {sendingCustomer ? (
                  <ActivityIndicator size="small" color="#3B0080" />
                ) : (
                  <>
                    <RefreshCw size={13} color="#3B0080" />
                    <Text style={styles.otpBtnText}>Send OTP to Customer Email</Text>
                  </>
                )}
              </TouchableOpacity>
              <TextInput
                style={styles.input}
                placeholder="Enter 6-digit Customer OTP"
                placeholderTextColor="#94A3B8"
                keyboardType="number-pad"
                maxLength={6}
                value={customerOtp}
                onChangeText={(val) => setCustomerOtp(val.replace(/[^0-9]/g, ''))}
              />
            </View>

            <View style={styles.sectionBox}>
              <View style={styles.sectionHeader}>
                <ShieldCheck size={14} color="#059669" />
                <Text style={styles.sectionTitle}>2. Driver Self Email OTP</Text>
              </View>
              <TouchableOpacity
                style={[styles.otpBtn, styles.otpBtnGreen]}
                onPress={handleRequestDriverOtp}
                disabled={sendingDriver}
              >
                {sendingDriver ? (
                  <ActivityIndicator size="small" color="#059669" />
                ) : (
                  <>
                    <RefreshCw size={13} color="#059669" />
                    <Text style={[styles.otpBtnText, { color: '#059669' }]}>Send OTP to My Email</Text>
                  </>
                )}
              </TouchableOpacity>
              <TextInput
                style={styles.input}
                placeholder="Enter 6-digit Driver OTP"
                placeholderTextColor="#94A3B8"
                keyboardType="number-pad"
                maxLength={6}
                value={driverOtp}
                onChangeText={(val) => setDriverOtp(val.replace(/[^0-9]/g, ''))}
              />
            </View>

            <View style={styles.sectionBox}>
              <View style={styles.sectionHeader}>
                <User size={14} color="#3B0080" />
                <Text style={styles.sectionTitle}>3. Recipient Details</Text>
              </View>
              <TextInput
                style={[styles.input, { marginBottom: 8 }]}
                placeholder="Recipient Full Name *"
                placeholderTextColor="#94A3B8"
                value={recipientName}
                onChangeText={setRecipientName}
              />
              <TextInput
                style={styles.input}
                placeholder="Handover notes (optional)"
                placeholderTextColor="#94A3B8"
                value={notes}
                onChangeText={setNotes}
              />
              <TouchableOpacity
                style={[styles.otpBtn, { marginTop: 8, marginBottom: 0, borderColor: '#CBD5E1', backgroundColor: podPhoto ? '#ECFDF5' : '#FFFFFF' }]}
                onPress={handleCapturePodPhoto}
              >
                <Camera size={14} color={podPhoto ? '#059669' : '#334155'} />
                <Text style={[styles.otpBtnText, { color: podPhoto ? '#059669' : '#334155' }]}>
                  {podPhoto ? 'POD Photo Captured (Tap to Retake)' : 'Capture Proof-of-Delivery Photo (Optional)'}
                </Text>
              </TouchableOpacity>
            </View>

            {info ? <Text style={styles.infoText}>{info}</Text> : null}
            {error ? <Text style={styles.errorText}>{error}</Text> : null}
          </ScrollView>

          <TouchableOpacity
            style={[styles.submitBtn, submitting && { opacity: 0.6 }]}
            onPress={handleComplete}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <>
                <CheckCircle2 size={16} color="#FFFFFF" />
                <Text style={styles.submitBtnText}>Verify Dual OTP &amp; Complete Trip</Text>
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
  headerRow: {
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
  scroll: {
    maxHeight: 420,
  },
  sectionBox: {
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
    backgroundColor: '#F8FAFC',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0F172A',
  },
  otpBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: '#C4B5FD',
    backgroundColor: '#F5F3FF',
    borderRadius: 10,
    paddingVertical: 9,
    marginBottom: 8,
  },
  otpBtnGreen: {
    borderColor: '#A7F3D0',
    backgroundColor: '#ECFDF5',
  },
  otpBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#3B0080',
  },
  input: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 9,
    fontSize: 13,
    color: '#0F172A',
    backgroundColor: '#FFFFFF',
  },
  infoText: {
    fontSize: 12,
    color: '#047857',
    fontWeight: '600',
    marginTop: 4,
    marginBottom: 4,
  },
  errorText: {
    fontSize: 12,
    color: '#DC2626',
    fontWeight: '600',
    marginTop: 4,
    marginBottom: 4,
  },
  submitBtn: {
    marginTop: 12,
    backgroundColor: '#059669',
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
