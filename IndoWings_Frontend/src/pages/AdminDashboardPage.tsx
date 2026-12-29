import React, { useState, useEffect } from 'react';
import {
  Users,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Truck,
  Plus,
  Search,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  LogOut,
  Package,
  Layers,
  ArrowRight,
  Headphones,
  X,
  Menu,
  User,
  UserPlus,
  Loader2,
  Trash2,
  Check,
  Lock,
  ChevronRight,
  ChevronLeft,
  Building2,
  Phone,
  Mail,
  Eye,
  Ban,
  RotateCcw,
  Image as ImageIcon,
  CheckCircle,
  HelpCircle,
  ShoppingBag,
  Sparkles,
  Copy,
  MapPin,
  Calendar,
  Hash,
  ExternalLink,
  Wrench,
  Pause,
  Play,
  SlidersHorizontal,
  AlertTriangle,
  Radio,
  Smartphone,
  Zap,
  QrCode,
  Edit2,
  Plane,
  Download,
  ScanLine
} from 'lucide-react';
import { DeliveryUser } from '../types';
import { API_BASE_URL } from '../config/api';
import PhoneInput from '../components/PhoneInput';
import { parsePhone } from '../data/countries';
import { DroneImportRow, parseDroneImportFile } from '../utils/droneImport';
import { DroneDispatchModule } from './DroneDispatchModule';
import { ProfilePage } from './ProfilePage';
import { SupportDeskPage } from './SupportDeskPage';
import { DeliveryTrackingModule } from './DeliveryTrackingModule';
import { AnalyticsDashboard } from '../components/analytics/AnalyticsDashboard';
import { CustomerOrderLiveMap } from '../components/CustomerOrderLiveMap';
import { AppReleaseConsole } from '../components/AppReleaseConsole';
import { SosAlertBanner } from '../components/SosAlertBanner';
import { SosAlertsConsole } from '../components/SosAlertsConsole';
import { DroneQRCodeModal } from '../components/DroneQRCodeModal';
import { DroneQRScannerModal } from '../components/DroneQRScannerModal';
import { PostDeliveryInspectionModal } from '../components/PostDeliveryInspectionModal';
import { DroneAuditLogConsole } from '../components/DroneAuditLogConsole';
import { BulkQrDownloadModal } from '../components/BulkQrDownloadModal';
import { downloadDronesAsZip, getDronesForOrder } from '../utils/droneQrGenerator';
import { AirframeQCInspectionConsole } from '../components/AirframeQCInspectionConsole';

interface AdminDashboardProps {
  currentUser: DeliveryUser | null;
  onUpdateUser: (user: DeliveryUser) => void;
  onNavigate: (page: string) => void;
  onLogout: () => void;
}

export const AdminDashboardPage: React.FC<AdminDashboardProps> = ({ currentUser, onUpdateUser, onNavigate, onLogout }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'personnel' | 'provision' | 'fleet' | 'qc-scan' | 'audits' | 'dispatch' | 'secure-dispatch' | 'delivery' | 'support' | 'profile' | 'app-release' | 'sos-alerts'>('overview');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const [sosAlerts, setSosAlerts] = useState<any[]>([]);
  const [activeSosCount, setActiveSosCount] = useState<number>(0);
  const [resolvingSosId, setResolvingSosId] = useState<string | null>(null);

  const [users, setUsers] = useState<any[]>([]);
  const [drones, setDrones] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [expertRequests, setExpertRequests] = useState<any[]>([]);
  const [selectedUser, setSelectedUser] = useState<any | null>(null);
  const [adminTrackingOrder, setAdminTrackingOrder] = useState<any | null>(null);

  const [inspectionStats, setInspectionStats] = useState<{
    passedCount: number;
    failedOrPendingCount: number;
    totalCount: number;
    deliveryPersonChecks?: { total: number; passed: number; defectReported: number; zeroDefectCertifiedCount: number };
    depotMaintenanceChecks?: { total: number; passed: number; maintenanceRequired: number };
  }>({ passedCount: 0, failedOrPendingCount: 0, totalCount: 0 });
  const [selectedQrDrone, setSelectedQrDrone] = useState<any | null>(null);
  const [showQrScanner, setShowQrScanner] = useState(false);
  const [showBulkQrModal, setShowBulkQrModal] = useState(false);
  const [orderDownloadingZipId, setOrderDownloadingZipId] = useState<string | null>(null);
  const [selectedInspectionDroneId, setSelectedInspectionDroneId] = useState('');
  const [selectedInspectionDeliveryId, setSelectedInspectionDeliveryId] = useState('');
  const [showInspectionModal, setShowInspectionModal] = useState(false);

  const handleDownloadOrderZip = async (order: any) => {
    const dronesForOrder = getDronesForOrder(order, drones);
    if (!dronesForOrder || dronesForOrder.length === 0) {
      setToastMessage(`No drone units linked with Order #${order.order_number || order.id || 'N/A'} yet.`);
      setTimeout(() => setToastMessage(''), 4000);
      return;
    }
    try {
      setOrderDownloadingZipId(order.id);
      const filename = `Order_${order.order_number || order.id}_Drones_QR`;
      await downloadDronesAsZip(dronesForOrder, filename);
      setToastMessage(`Successfully downloaded QR codes (.ZIP) for Order #${order.order_number || order.id}!`);
    } catch (err: any) {
      console.error('Error generating order QR zip:', err);
      setToastMessage(`Failed to generate QR ZIP: ${err?.message || 'Unknown error'}`);
    } finally {
      setOrderDownloadingZipId(null);
      setTimeout(() => setToastMessage(''), 4500);
    }
  };

  const [showAddSingleDrone, setShowAddSingleDrone] = useState(false);
  const [newDroneModel, setNewDroneModel] = useState('700RPAV');
  const [newDroneId, setNewDroneId] = useState('');
  const [newDroneSerial, setNewDroneSerial] = useState('');
  const [newDroneImage, setNewDroneImage] = useState('');
  const [newDroneCategory, setNewDroneCategory] = useState('');
  const [newDroneIsVerified, setNewDroneIsVerified] = useState(false);
  const [newDroneCity, setNewDroneCity] = useState('A-21, Sector 60, Noida');
  const [newDroneBattery, setNewDroneBattery] = useState(100);
  const [newDronePayload, setNewDronePayload] = useState(5);

  const [editingDrone, setEditingDrone] = useState<any | null>(null);
  const [editingDroneModel, setEditingDroneModel] = useState('');
  const [editingDroneSerial, setEditingDroneSerial] = useState('');
  const [editingDroneImage, setEditingDroneImage] = useState('');
  const [editingDroneCategory, setEditingDroneCategory] = useState('');
  const [editingDroneIsVerified, setEditingDroneIsVerified] = useState(false);

  const [showBulkDroneModal, setShowBulkDroneModal] = useState(false);
  const [bulkCount, setBulkCount] = useState(50);
  const [bulkModel, setBulkModel] = useState('700RPAV');
  const [bulkCategory, setBulkCategory] = useState('General UAV');
  const [bulkPrefix, setBulkPrefix] = useState('INW-700RPAV');
  const [bulkCity, setBulkCity] = useState('A-21, Sector 60, Noida');
  const [bulkIsVerified, setBulkIsVerified] = useState(false);
  const [bulkRows, setBulkRows] = useState<DroneImportRow[]>([]);
  const [bulkManualRows, setBulkManualRows] = useState('');
  const [bulkImportError, setBulkImportError] = useState('');
  const [bulkSubmitting, setBulkSubmitting] = useState(false);

  const [inventoryOtpSent, setInventoryOtpSent] = useState(false);
  const [inventoryOtp, setInventoryOtp] = useState('');
  const [inventoryOtpChannel] = useState<'email'>('email');
  const [expandedHistoryDrones, setExpandedHistoryDrones] = useState<Record<string, boolean>>({});

  const [provName, setProvName] = useState('');
  const [provEmail, setProvEmail] = useState('');
  const [provPhone, setProvPhone] = useState('');
  const [provRole, setProvRole] = useState<'admin' | 'fleet_manager' | 'dispatcher' | 'support' | 'customer' | 'delivery' | 'pilot'>('dispatcher');
  const [provIsTeamLead, setProvIsTeamLead] = useState(false);
  const [provTeamLeadId, setProvTeamLeadId] = useState('');
  const [provTempPass, setProvTempPass] = useState('');
  const [teamLeadUpdating, setTeamLeadUpdating] = useState(false);

  const availableTeamLeads = users.filter(
    (u: any) => ['delivery', 'pilot'].includes(u.role) && u.is_team_lead && u.status === 'active'
  );

  const [adminOtpChannel] = useState<'email'>('email');
  const [adminOtpSent, setAdminOtpSent] = useState(false);
  const [adminOtp, setAdminOtp] = useState('');
  const [adminOtpLoading, setAdminOtpLoading] = useState(false);
  const [adminOtpError, setAdminOtpError] = useState('');
  const [provisioningSuccess, setProvisioningSuccess] = useState<any | null>(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [droneFilter, setDroneFilter] = useState('all');
  const [droneSearchQuery, setDroneSearchQuery] = useState('');
  const [droneCurrentPage, setDroneCurrentPage] = useState(1);
  const [dronePageSize, setDronePageSize] = useState(50);
  const [supportFilter, setSupportFilter] = useState('all');

  const [showDispatchModal, setShowDispatchModal] = useState(false);
  const [dispatchClient, setDispatchClient] = useState('');
  const [dispatchContact, setDispatchContact] = useState('');
  const [dispatchPhone, setDispatchPhone] = useState('');
  const [dispatchAddress, setDispatchAddress] = useState('');
  const [dispatchModel, setDispatchModel] = useState('700RPAV');
  const [dispatchUnits, setDispatchUnits] = useState(5);
  const [dispatchCarrier, setDispatchCarrier] = useState('IndoFleet Secured Fleet Van');
  const [dispatchNotes, setDispatchNotes] = useState('Pre-dispatch hardware QC verified');

  const [selectedReservedDrone, setSelectedReservedDrone] = useState<any | null>(null);
  const [copiedText, setCopiedText] = useState<string | null>(null);

  const isOrderActiveForReservation = (o: any) => {
    if (!o || !o.status) return false;
    const s = String(o.status).toLowerCase();
    return !['cancelled', 'delivered', 'completed', 'rejected', 'failed', 'refunded'].includes(s);
  };

  const getLinkedOrderForDrone = (drone: any) => {
    if (!drone) return null;
    const assignedId = drone.assigned_order || drone.delivery_data?.assigned_order;
    if (assignedId) {
      const byId = orders.find((o) => o.id === assignedId);
      if (byId && isOrderActiveForReservation(byId)) return byId;
    }
    const byReservedList = orders.find((o) => isOrderActiveForReservation(o) && Array.isArray(o.reserved_inventory_ids) && o.reserved_inventory_ids.includes(drone.id));
    if (byReservedList) return byReservedList;
    return null;
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const readDroneImage = (file: File, setImage: (image: string) => void) => {
    if (!file.type.startsWith('image/')) {
      setAdminOtpError('Choose a valid image file.');
      return;
    }
    if (file.size > 10_000_000) {
      setAdminOtpError('Image file must be smaller than 10 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const rawResult = String(reader.result || '');
      const img = new Image();
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          const MAX_SIZE = 800;
          let width = img.width;
          let height = img.height;

          if (width > MAX_SIZE || height > MAX_SIZE) {
            if (width > height) {
              height = Math.round((height * MAX_SIZE) / width);
              width = MAX_SIZE;
            } else {
              width = Math.round((width * MAX_SIZE) / height);
              height = MAX_SIZE;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, width, height);
            const compressed = canvas.toDataURL('image/jpeg', 0.85);
            setImage(compressed);
            setAdminOtpError('');
            return;
          }
        } catch {
        }
        setImage(rawResult);
        setAdminOtpError('');
      };
      img.onerror = () => {
        setImage(rawResult);
        setAdminOtpError('');
      };
      img.src = rawResult;
    };
    reader.onerror = () => setAdminOtpError('Could not read the selected image.');
    reader.readAsDataURL(file);
  };

  const fetchData = async () => {
    try {
      setRefreshing(true);
      const authHeaders = { Authorization: `Bearer ${localStorage.getItem('iw_delivery_token') || ''}` };
      const [uRes, dRes, oRes, sRes, insRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/delivery/users`, { headers: authHeaders }),
        fetch(`${API_BASE_URL}/api/delivery/drones`, { headers: authHeaders }),
        fetch(`${API_BASE_URL}/api/delivery/orders`, { headers: authHeaders }),
        fetch(`${API_BASE_URL}/api/delivery/support/expert-requests`, { headers: authHeaders }).catch(() => null),
        fetch(`${API_BASE_URL}/api/delivery/inspections/stats`, { headers: authHeaders }).catch(() => null)
      ]);

      if (uRes.ok) {
        const uData = await uRes.json();
        setUsers(uData.users || []);
      } else if (uRes.status === 401 || uRes.status === 403) {
        onLogout();
        return;
      }
      if (dRes.ok) {
        const dData = await dRes.json();
        setDrones(dData.drones || []);
      }
      if (oRes.ok) {
        const oData = await oRes.json();
        setOrders(oData.orders || []);
      }
      if (sRes && sRes.ok) {
        const sData = await sRes.json();
        setExpertRequests(sData.requests || []);
      }
      if (insRes && insRes.ok) {
        const insData = await insRes.json();
        if (insData?.stats) {
          setInspectionStats(insData.stats);
        }
      }
    } catch (err) {
      console.error('Admin data fetch error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const fetchSosAlerts = async () => {
    try {
      const token = localStorage.getItem('iw_delivery_token') || '';
      const res = await fetch(`${API_BASE_URL}/api/delivery/admin/sos-alerts`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.alerts)) {
          setSosAlerts(data.alerts);
          const active = data.alerts.filter((a: any) => a.status === 'active').length;
          setActiveSosCount(active);
        }
      }
    } catch (err) {
      console.warn('Failed to fetch SOS alerts:', err);
    }
  };

  const handleResolveSos = async (id: string, notes?: string) => {
    try {
      setResolvingSosId(id);
      const res = await fetch(`${API_BASE_URL}/api/delivery/admin/sos-alerts/${id}/resolve`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('iw_delivery_token') || ''}`
        },
        body: JSON.stringify({
          resolved_by: currentUser?.name || 'Super Admin',
          notes: notes || 'Emergency acknowledged and pilot contacted by Operations Center.'
        })
      });
      if (res.ok) {
        showToast('✅ SOS Emergency marked as resolved.');
        await fetchSosAlerts();
      } else {
        showToast('❌ Failed to resolve SOS alert.');
      }
    } catch {
      showToast('❌ Network error while resolving alert.');
    } finally {
      setResolvingSosId(null);
    }
  };

  const handleDeleteSos = async (id: string) => {
    setSosAlerts((prev) => prev.filter((a) => a.id !== id));
    setActiveSosCount((prev) => {
      const match = sosAlerts.find((a) => a.id === id);
      return match && match.status === 'active' ? Math.max(0, prev - 1) : prev;
    });
    try {
      const res = await fetch(`${API_BASE_URL}/api/delivery/admin/sos-alerts/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('iw_delivery_token') || ''}`
        }
      });
      if (res.ok) {
        showToast('SOS record removed.');
        await fetchSosAlerts();
      } else {
        showToast('Could not delete SOS alert.');
        await fetchSosAlerts();
      }
    } catch {
      showToast('Could not delete SOS alert.');
      await fetchSosAlerts();
    }
  };

  useEffect(() => {
    fetchData();
    fetchSosAlerts();
    const interval = setInterval(fetchSosAlerts, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleRequestAdminOtp = async () => {
    setAdminOtpLoading(true);
    setAdminOtpError('');
    try {
      const res = await fetch(`${API_BASE_URL}/api/delivery/admin/request-provision-otp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('iw_delivery_token') || ''}`
        },
        body: JSON.stringify({
          channel: adminOtpChannel
        })
      });
      const data = await res.json();
      if (!res.ok) {
        setAdminOtpError(data.error || 'Failed to request authorization code');
        return;
      }
      setAdminOtpSent(true);
      setAdminOtp('');
      showToast(
        data.message || `Security verification OTP dispatched!`
      );
    } catch {
      setAdminOtpError('Cannot connect to authorization server.');
    } finally {
      setAdminOtpLoading(false);
    }
  };

  const handleProvisionUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!provName.trim() || !provEmail.trim() || !provTempPass.trim()) {
      setAdminOtpError('Full Name, valid Email address, and temporary password are required.');
      return;
    }
    if (provTempPass.trim().length < 6) {
      setAdminOtpError('Temporary password must be at least 6 characters long.');
      return;
    }

    setAdminOtpLoading(true);
    setAdminOtpError('');

    try {
      const res = await fetch(`${API_BASE_URL}/api/delivery/admin/provision-user`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('iw_delivery_token') || ''}`
        },
        body: JSON.stringify({
          name: provName.trim(),
          email: provEmail.trim(),
          phone: provPhone.trim(),
          role: provRole,
          is_team_lead: (provRole === 'delivery' || provRole === 'pilot') ? provIsTeamLead : false,
          team_lead_id: (provRole === 'delivery' || provRole === 'pilot') && !provIsTeamLead && provTeamLeadId ? provTeamLeadId : null,
          temporaryPassword: provTempPass.trim(),
          loginUrl: `${window.location.origin}/login`
        })
      });

      const data = await res.json();
      if (!res.ok) {
        setAdminOtpError(data.error || 'Failed to create member account.');
        return;
      }

      setProvisioningSuccess({
        ...data.user,
        emailSent: Boolean(data.emailSent),
        emailError: data.emailError || '',
        tempPassword: provTempPass.trim()
      });
      if (data.emailSent) {
        showToast(`Account created! Credentials emailed to ${provEmail.trim()}.`);
      } else {
        showToast(`Account created, but email could not be sent: ${data.emailError || 'Delivery Failed'}`);
      }
      await fetchData();
    } catch {
      setAdminOtpError('Connection error during user provisioning.');
    } finally {
      setAdminOtpLoading(false);
    }
  };

  const [resendEmailLoading, setResendEmailLoading] = useState(false);
  const [resendEmailStatus, setResendEmailStatus] = useState<{ success: boolean; message: string } | null>(null);
  const defaultResendPassword = String((import.meta as any).env?.VITE_DEFAULT_RESEND_PASSWORD || '');
  const [resendPassInput, setResendPassInput] = useState(defaultResendPassword);

  const handleResendCredentialsEmail = async (userId: string, tempPass: string) => {
    setResendEmailLoading(true);
    setResendEmailStatus(null);
    try {
      const res = await fetch(`${API_BASE_URL}/api/delivery/admin/resend-credentials-email`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('iw_delivery_token') || ''}`
        },
        body: JSON.stringify({ userId, temporaryPassword: tempPass })
      });
      const data = await res.json();
      if (!res.ok) {
        setResendEmailStatus({ success: false, message: data.error || 'Failed to send credentials email.' });
        return;
      }
      setResendEmailStatus({ success: true, message: data.message || 'Credentials email successfully delivered!' });
      if (provisioningSuccess) {
        setProvisioningSuccess({ ...provisioningSuccess, emailSent: true, emailError: '' });
      }
    } catch {
      setResendEmailStatus({ success: false, message: 'Connection error while attempting to resend email.' });
    } finally {
      setResendEmailLoading(false);
    }
  };

  const resetProvisioningForm = () => {
    setProvName('');
    setProvEmail('');
    setProvPhone('');
    setProvRole('dispatcher');
    setProvIsTeamLead(false);
    setProvTeamLeadId('');
    setProvTempPass('');
    setAdminOtpSent(false);
    setAdminOtp('');
    setAdminOtpError('');
    setProvisioningSuccess(null);
    setResendEmailStatus(null);
  };

  const requestInventoryOtp = async () => {
    const token = localStorage.getItem('iw_delivery_token') || '';
    setAdminOtpError('');
    setAdminOtpLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/delivery/admin/request-inventory-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ channel: inventoryOtpChannel })
      });
      const data = await res.json();
      if (!res.ok) {
        setAdminOtpError(data.error || 'Could not send the inventory authorization OTP.');
        return false;
      }
      setInventoryOtpSent(true);
      showToast(data.message || `Inventory OTP sent successfully.`);
      return true;
    } catch {
      setAdminOtpError('Could not connect to the OTP service.');
      return false;
    } finally {
      setAdminOtpLoading(false);
    }
  };

  const inventoryOtpFields = () => ({
    adminTarget: currentUser?.email || '',
    otp: inventoryOtp.trim()
  });

  const handleUpdateTeamLeadSettings = async (user: any, isTeamLead: boolean, teamLeadId: string | null) => {
    setTeamLeadUpdating(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/delivery/users/${encodeURIComponent(user.id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('iw_delivery_token') || ''}`
        },
        body: JSON.stringify({
          is_team_lead: isTeamLead,
          team_lead_id: isTeamLead ? null : (teamLeadId || null)
        })
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Could not update Team Lead settings.');
        return;
      }
      setUsers((prev) => prev.map((u) => (u.id === user.id ? data.user : u)));
      setSelectedUser(data.user);
      showToast(
        isTeamLead
          ? `${user.name} is now a Team Lead (TL).`
          : teamLeadId
            ? `${user.name} assigned under selected Team Lead.`
            : `${user.name} Team Lead assignment cleared.`
      );
    } catch {
      showToast('Failed to update Team Lead settings.');
    } finally {
      setTeamLeadUpdating(false);
    }
  };

  const handleRestrictionToggle = async (user: any) => {
    const nextStatus = user.status === 'restricted' ? 'active' : 'restricted';
    try {
      const res = await fetch(`${API_BASE_URL}/api/delivery/users/${encodeURIComponent(user.id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('iw_delivery_token') || ''}`
        },
        body: JSON.stringify({ status: nextStatus })
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Could not update account access.');
        return;
      }
      setUsers((prev) => prev.map((item) => (item.id === user.id ? data.user : item)));
      setSelectedUser(data.user);
      showToast(`${user.name} is now ${nextStatus}.`);
    } catch {
      showToast('Could not connect while updating account access.');
    }
  };

  const handleDeleteUser = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to revoke access for ${name}?`)) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/delivery/users/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${localStorage.getItem('iw_delivery_token') || ''}` }
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Could not remove the account.');
        return;
      }
      if (res.ok) {
        showToast(`Revoked access for ${name}`);
        setUsers(users.filter((u) => u.id !== id));
        setSelectedUser(null);
      }
    } catch {
      showToast('Error removing user account.');
    }
  };

  const handleAddSingleDrone = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE_URL}/api/delivery/drones`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('iw_delivery_token') || ''}`
        },
        body: JSON.stringify({
          id: newDroneId.trim(),
          model: newDroneModel.trim(),
          serial_number: newDroneSerial.trim() || newDroneId.trim(),
          category: newDroneCategory.trim() || 'General UAV',
          image_url: newDroneImage,
          is_verified: newDroneIsVerified,
          verification_status: newDroneIsVerified ? 'verified' : 'unverified',
          current_city: newDroneCity,
          battery: newDroneBattery,
          payload_kg: newDronePayload
        })
      });
      const data = await res.json();
      if (res.ok) {
        setShowAddSingleDrone(false);
        setNewDroneSerial('');
        setNewDroneId('');
        setNewDroneImage('');
        setNewDroneCategory('');
        setNewDroneIsVerified(false);
        setInventoryOtp('');
        setInventoryOtpSent(false);
        showToast(`Drone ${data.drone?.id} added to fleet!`);
        await fetchData();
      } else setAdminOtpError(data.error || 'Could not add drone.');
    } catch {
      setAdminOtpError('Connection error adding drone.');
    }
  };

  const handleBulkAddDrones = async (e: React.FormEvent) => {
    e.preventDefault();
    if (bulkImportError) return;
    if (bulkCount < 1) {
      alert('Please specify at least 1 drone.');
      return;
    }
    if (!inventoryOtp.trim()) {
      setAdminOtpError('Please request and enter your 6-digit operator security OTP.');
      return;
    }
    setBulkSubmitting(true);
    try {
      let dronesData: DroneImportRow[] | undefined = bulkRows.length ? bulkRows : undefined;
      if (!dronesData && bulkManualRows.trim()) {
        const manualFile = new File([bulkManualRows], 'manual-drones.csv', { type: 'text/csv' });
        dronesData = await parseDroneImportFile(manualFile);
      }
      const res = await fetch(`${API_BASE_URL}/api/delivery/drones/bulk`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('iw_delivery_token') || ''}`
        },
        body: JSON.stringify({
          drones: dronesData,
          count: bulkCount,
          model: bulkModel,
          category: bulkCategory || 'General UAV',
          prefix: bulkPrefix,
          current_city: bulkCity,
          is_verified: bulkIsVerified,
          otp: inventoryOtp.trim()
        })
      });
      const data = await res.json();
      if (res.ok) {
        setShowBulkDroneModal(false);
        setInventoryOtp('');
        setInventoryOtpSent(false);
        setBulkRows([]);
        setBulkManualRows('');
        showToast(`Successfully provisioned batch of ${data.count} drones!`);
        await fetchData();
      } else setBulkImportError(data.error || 'Could not add the drone batch.');
    } catch (err) {
      setBulkImportError(err instanceof Error ? err.message : 'Could not read the bulk import.');
    } finally {
      setBulkSubmitting(false);
    }
  };

  const handleEditDrone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDrone) {
      return;
    }
    try {
      const res = await fetch(`${API_BASE_URL}/api/delivery/drones/${encodeURIComponent(editingDrone.id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('iw_delivery_token') || ''}`
        },
        body: JSON.stringify({
          model: editingDroneModel.trim(),
          serial_number: editingDroneSerial.trim() || editingDrone.id,
          category: editingDroneCategory.trim() || 'General UAV',
          image_url: editingDroneImage,
          is_verified: editingDroneIsVerified,
          verification_status: editingDroneIsVerified ? 'verified' : 'unverified',
          current_city: editingDrone.current_city,
          payload_kg: editingDrone.payload_kg
        })
      });
      const data = await res.json();
      if (!res.ok) {
        setAdminOtpError(data.error || 'Could not save drone changes.');
        return;
      }
      setEditingDrone(null);
      setInventoryOtp('');
      setInventoryOtpSent(false);
      showToast(`Drone ${data.drone?.id || editingDrone.id} updated in database.`);
      await fetchData();
    } catch {
      setAdminOtpError('Connection error saving drone changes.');
    }
  };

  const openEditDroneModal = (d: any) => {
    setEditingDrone({ ...d });
    setEditingDroneModel(d.model || '');
    setEditingDroneSerial(d.serial_number || d.id || '');
    setEditingDroneImage(d.image_url || '');
    setEditingDroneCategory(d.category || '');
    setEditingDroneIsVerified(d.is_verified === true || d.verification_status === 'verified');
    setInventoryOtpSent(false);
    setInventoryOtp('');
    setAdminOtpError('');
  };

  const handleToggleDroneQC = async (droneId: string, currentQC: string) => {
    const nextQC = currentQC === 'passed' ? 'inspection_required' : 'passed';
    try {
      await fetch(`${API_BASE_URL}/api/delivery/drones/${droneId}/qc`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('iw_delivery_token') || ''}`
        },
        body: JSON.stringify({
          qc_status: nextQC,
          qc_certified_by: currentUser?.name || 'Super Admin'
        })
      });
      showToast(`Drone ${droneId} QC updated to ${nextQC}`);
      await fetchData();
    } catch {}
  };

  const handleUpdateSupportStatus = async (ticketId: string, status: string) => {
    try {
      await fetch(`${API_BASE_URL}/api/delivery/support/expert-requests/${ticketId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      showToast(`Inquiry status updated to ${status.toUpperCase()}`);
      await fetchData();
    } catch {}
  };

  const handleDispatchDrones = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dispatchClient.trim() || !dispatchAddress.trim()) {
      alert('Client Name and Destination Delivery Address are required.');
      return;
    }
    try {
      const res = await fetch(`${API_BASE_URL}/api/delivery/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          client_name: dispatchClient.trim(),
          recipient_name: dispatchContact.trim() || dispatchClient.trim(),
          customer_phone: dispatchPhone.trim(),
          destination_address: dispatchAddress.trim(),
          drone_model: dispatchModel,
          units_count: Number(dispatchUnits) || 1,
          carrier: dispatchCarrier,
          delivery_notes: dispatchNotes.trim()
        })
      });
      if (res.ok) {
        setShowDispatchModal(false);
        setDispatchClient('');
        setDispatchContact('');
        setDispatchPhone('');
        setDispatchAddress('');
        showToast(`Dispatched ${dispatchUnits}x ${dispatchModel} to ${dispatchClient}!`);
        await fetchData();
      }
    } catch {}
  };

  const [managingOrder, setManagingOrder] = useState<any | null>(null);
  const [manageAction, setManageAction] = useState<'hold' | 'cancel' | 'reschedule' | 'resume'>('hold');
  const [manageReason, setManageReason] = useState('');
  const [manageDate, setManageDate] = useState('');
  const [manageTime, setManageTime] = useState('');
  const [manageOtp, setManageOtp] = useState('');
  const [manageOtpSent, setManageOtpSent] = useState(false);
  const [manageOtpSending, setManageOtpSending] = useState(false);
  const [manageOtpMessage, setManageOtpMessage] = useState('');
  const [manageSubmitting, setManageSubmitting] = useState(false);
  const [manageError, setManageError] = useState('');

  const handleRequestHoldOtp = async () => {
    if (!managingOrder) return;
    if (manageReason.trim().length < 5) {
      setManageError('Please enter a specific reason (at least 5 characters) before requesting security OTP.');
      return;
    }
    setManageOtpSending(true);
    setManageError('');
    try {
      const res = await fetch(`${API_BASE_URL}/api/delivery/orders/${encodeURIComponent(managingOrder.id)}/hold-request-otp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('iw_delivery_token') || ''}`
        },
        body: JSON.stringify({
          reason: manageReason.trim()
        })
      });
      const data = await res.json();
      if (!res.ok) {
        setManageError(data.error || 'Failed to dispatch security verification OTP');
        return;
      }
      setManageOtpSent(true);
      setManageOtpMessage(data.message || 'Security verification OTP dispatched!');
    } catch (err: any) {
      setManageError(err.message || 'Error requesting verification OTP');
    } finally {
      setManageOtpSending(false);
    }
  };

  const handleToggleDroneMaintenance = async (drone: any) => {
    const isMaint = drone.status === 'maintenance';
    const nextStatus = isMaint ? 'idle' : 'maintenance';
    const nextQc = isMaint ? 'passed' : 'pending';
    const nextNotes = isMaint ? 'Maintenance cleared and certified ready' : 'Under scheduled technical maintenance';

    try {
      const res = await fetch(`${API_BASE_URL}/api/delivery/drones/${encodeURIComponent(drone.id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('iw_delivery_token') || ''}`
        },
        body: JSON.stringify({
          model: drone.model,
          status: nextStatus,
          qc_status: nextQc,
          qc_notes: nextNotes
        })
      });

      if (res.ok) {
        showToast(
          isMaint
            ? `Drone ${drone.id} maintenance cleared & returned to stock.`
            : `Drone ${drone.id} marked under maintenance (excluded from customer store).`
        );
        await fetchData();
      } else {
        const d = await res.json();
        showToast(d.error || 'Failed to update maintenance status');
      }
    } catch (err) {
      console.error('Toggle maintenance error:', err);
    }
  };

  const handleManageOrderStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!managingOrder) return;
    if (manageAction === 'hold') {
      if (manageReason.trim().length < 5) {
        setManageError('A detailed reason (at least 5 characters) is required to put an order on hold.');
        return;
      }
      if (!manageOtp.trim()) {
        setManageError('Please request and enter your 6-digit operator security OTP.');
        return;
      }
    }
    setManageSubmitting(true);
    setManageError('');
    try {
      const res = await fetch(`${API_BASE_URL}/api/delivery/orders/${encodeURIComponent(managingOrder.id)}/manage-status`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('iw_delivery_token') || ''}`
        },
        body: JSON.stringify({
          action: manageAction,
          reason: manageReason.trim(),
          rescheduled_date: manageDate,
          scheduled_time: manageTime,
          otp: manageOtp.trim()
        })
      });

      const resData = await res.json();
      if (!res.ok) {
        setManageError(resData.error || 'Failed to update order status');
        return;
      }

      showToast(resData.message || `Order #${managingOrder.order_number || managingOrder.id} status updated to ${manageAction.toUpperCase()}`);
      setManagingOrder(null);
      setManageReason('');
      setManageDate('');
      setManageTime('');
      setManageOtp('');
      setManageOtpSent(false);
      setManageOtpMessage('');
      await fetchData();
    } catch (err: any) {
      setManageError(err.message || 'Connection error managing order status');
    } finally {
      setManageSubmitting(false);
    }
  };

  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      (u.name || '').toLowerCase().includes(searchQuery.toLowerCase()) || (u.email || '').toLowerCase().includes(searchQuery.toLowerCase()) || (u.phone || '').includes(searchQuery);
    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const filteredDrones = drones.filter((d) => {
    const isVerified = d.is_verified === true || d.verification_status === 'verified';
    const isMaintenance = d.status === 'maintenance';
    const linked = getLinkedOrderForDrone(d);
    const isReserved = !isMaintenance && (d.status === 'reserved' || d.status === 'en-route' || Boolean(linked));
    const isIdle = !isMaintenance && !isReserved;

    if (droneFilter === 'verified' && !isVerified) return false;
    if (droneFilter === 'unverified' && isVerified) return false;
    if (droneFilter === 'reserved' && !isReserved) return false;
    if (droneFilter === 'idle' && !isIdle) return false;
    if (droneFilter === 'maintenance' && !isMaintenance) return false;
    if (droneFilter === 'qc_passed' && d.qc_status !== 'passed') return false;
    if (droneFilter === 'qc_pending' && d.qc_status === 'passed') return false;
    if (droneFilter === 'en-route' && d.status !== 'en-route' && d.status !== 'in-flight') return false;

    if (droneSearchQuery.trim()) {
      const q = droneSearchQuery.toLowerCase().trim();
      const matchId = String(d.id || '').toLowerCase().includes(q);
      const matchModel = String(d.model || '').toLowerCase().includes(q);
      const matchSerial = String(d.serial_number || '').toLowerCase().includes(q);
      const matchCat = String(d.category || '').toLowerCase().includes(q);
      const matchCity = String(d.current_city || '').toLowerCase().includes(q);
      const matchOrder = linked
        ? (String(linked.id).toLowerCase().includes(q) || String(linked.order_number || '').toLowerCase().includes(q))
        : false;
      if (!matchId && !matchModel && !matchSerial && !matchCat && !matchCity && !matchOrder) return false;
    }
    return true;
  });

  const totalDronePages = Math.max(1, Math.ceil(filteredDrones.length / dronePageSize));
  const paginatedDrones = filteredDrones.slice((droneCurrentPage - 1) * dronePageSize, droneCurrentPage * dronePageSize);

  const filteredSupport = expertRequests.filter((s) => {
    if (supportFilter === 'all') return true;
    return s.status === supportFilter;
  });

  const activeShipmentsCount = orders.filter((o) => o.status !== 'delivered' && o.status !== 'cancelled').length;
  const completedHandoversCount = orders.filter((o) => o.status === 'delivered').length;
  const qcCertifiedCount = drones.filter((d) => d.qc_status === 'passed').length;
  const verifiedDronesCount = drones.filter((d) => d.is_verified === true || d.verification_status === 'verified').length;
  const unverifiedDronesCount = drones.length - verifiedDronesCount;
  const maintenanceDronesCount = drones.filter((d) => d.status === 'maintenance').length;
  const reservedDrones = drones.filter((d) => {
    const linked = getLinkedOrderForDrone(d);
    return d.status !== 'maintenance' && (d.status === 'reserved' || d.status === 'en-route' || Boolean(linked));
  });
  const reservedDronesCount = reservedDrones.length;
  // A drone can ONLY be Sortie-Ready if its physical hardware ID is verified, not in maintenance, and not reserved/en-route
  const sortieReadyDronesCount = drones.filter((d) => {
    const isVerified = d.is_verified === true || d.verification_status === 'verified';
    const linked = getLinkedOrderForDrone(d);
    const isBusy = d.status === 'reserved' || d.status === 'in-flight' || d.status === 'en-route' || Boolean(linked);
    return isVerified && d.status !== 'maintenance' && !isBusy;
  }).length;
  const idleDronesCount = sortieReadyDronesCount;
  const activeAccountsCount = users.filter((user) => user.status === 'active').length;

  const pendingDispatchCount = orders.filter((o) => ['pending', 'assigned', 'ready'].includes(o.status)).length;
  const inFlightCount = orders.filter((o) => ['in-flight', 'in-transit', 'dispatched'].includes(o.status)).length;
  const dispatchHistoryCount = orders.filter((o) => ['delivered', 'cancelled'].includes(o.status)).length;
  const openSupportCount = expertRequests.filter((s) => s.status !== 'resolved' && s.status !== 'closed').length;

  const adminNavItems = [
    { id: 'overview', label: 'Dashboard', icon: Layers, badge: null },
    { id: 'personnel', label: 'Users', icon: Users, badge: activeAccountsCount },
    { id: 'provision', label: 'Add User', icon: UserPlus, badge: null },
    { id: 'fleet', label: 'Inventory', icon: Truck, badge: drones.length },
    { id: 'qc-scan', label: 'Scan & Inspect Drone', icon: ScanLine, badge: 'QC' },
    { id: 'audits', label: 'QR Scans & Audits', icon: QrCode, badge: null },
    { id: 'secure-dispatch', label: 'Secure Dispatch', icon: Truck, badge: pendingDispatchCount > 0 ? pendingDispatchCount : null },
    { id: 'delivery', label: 'Delivery Tracking', icon: Package, badge: inFlightCount > 0 ? inFlightCount : null },
    { id: 'dispatch', label: 'Dispatch History', icon: Package, badge: dispatchHistoryCount > 0 ? dispatchHistoryCount : null },
    { id: 'support', label: 'Support', icon: Headphones, badge: openSupportCount > 0 ? openSupportCount : null },
    { id: 'app-release', label: 'Mobile App Release', icon: Smartphone, badge: 'APK' },
    {
      id: 'sos-alerts',
      label: 'SOS Emergencies',
      icon: ShieldAlert,
      badge: activeSosCount > 0 ? `${activeSosCount} ACTIVE` : sosAlerts.length > 0 ? sosAlerts.length : null
    }
  ];

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 pt-24 sm:pt-28 pb-28 sm:pb-20 font-sans">

      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#5a00b8] text-white px-5 py-3 rounded-2xl shadow-xl flex items-center gap-3 animate-in fade-in slide-in-from-bottom-4 duration-200">
          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          <span className="text-xs font-bold">{toastMessage}</span>
        </div>
      )}


      {mobileSidebarOpen && (
        <div className="md:hidden fixed inset-0 z-[120] flex">

          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity animate-in fade-in"
            onClick={() => setMobileSidebarOpen(false)}
          />


          <div className="relative w-[85vw] max-w-[320px] bg-white h-full shadow-2xl flex flex-col justify-between p-5 z-10 animate-in slide-in-from-left duration-200 overflow-y-auto">
            <div className="space-y-5">

              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-purple-50 text-[#5a00b8] flex items-center justify-center font-black shrink-0">
                    <Shield className="w-4 h-4 text-[#5a00b8]" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-black text-slate-900 tracking-tight truncate">Super Admin Desk</h3>
                    <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider truncate">IndoFleet Operations</p>
                  </div>
                </div>

                <button
                  onClick={() => setMobileSidebarOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                  title="Close Menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>


              <nav className="space-y-1.5 text-xs font-bold">
                {adminNavItems.map(({ id, label, icon: Icon, badge }) => (
                  <button
                    key={id}
                    onClick={() => {
                      if (id === 'provision') resetProvisioningForm();
                      setActiveTab(id as typeof activeTab);
                      setMobileSidebarOpen(false);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`w-full flex items-center justify-between px-3.5 py-3 rounded-2xl transition-all text-left cursor-pointer group ${
                      activeTab === id ? 'bg-[#5a00b8] text-white shadow-md shadow-slate-900/10 font-black' : 'text-slate-600 hover:text-slate-900 hover:bg-purple-50/70'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Icon className={`w-4 h-4 shrink-0 transition-transform group-hover:scale-110 ${activeTab === id ? 'text-white' : 'text-slate-400 group-hover:text-[#5a00b8]'}`} />
                      <span className="truncate">{label}</span>
                    </div>
                    {badge !== null && (
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-black shrink-0 ${activeTab === id ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'}`}>{badge}</span>
                    )}
                  </button>
                ))}
              </nav>


              <div className="pt-2 border-t border-slate-100">
                <button
                  onClick={() => {
                    setActiveTab('profile');
                    setMobileSidebarOpen(false);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="w-full py-2.5 px-3 rounded-xl bg-slate-50 hover:bg-purple-50 border border-slate-200 text-slate-700 text-xs font-bold flex items-center justify-between transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <User className="w-3.5 h-3.5 text-purple-700" />
                    My Profile
                  </span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>


            <div className="pt-4 border-t border-slate-100 flex items-center justify-between mt-6">
              <button
                onClick={() => {
                  setActiveTab('profile');
                  setMobileSidebarOpen(false);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="flex items-center gap-2.5 min-w-0 text-left"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#5a00b8] to-purple-600 text-white font-black text-xs flex items-center justify-center shrink-0">
                  {currentUser?.name?.[0]?.toUpperCase() || 'P'}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 truncate">{currentUser?.name || 'Puneet Kushwaha'}</p>
                  <p className="text-[10px] text-purple-700 font-semibold truncate">Super Admin</p>
                </div>
              </button>

              <button onClick={onLogout} title="Logout" className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer">
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}


      <div className="max-w-[1560px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row gap-6 items-start">

          <aside className="hidden md:block w-60 lg:w-64 xl:w-72 shrink-0 md:sticky md:top-24 md:self-start md:max-h-[calc(100vh-6.5rem)] md:overflow-y-auto space-y-4">
            <div className="bg-white border border-slate-200 rounded-3xl p-4 sm:p-5 shadow-xs space-y-5">

              <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                <div className="w-10 h-10 rounded-2xl bg-purple-50 text-[#5a00b8] flex items-center justify-center font-black shadow-xs shrink-0">
                  <Shield className="w-5 h-5 text-[#5a00b8]" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-black text-slate-900 tracking-tight truncate">Super Admin Desk</h3>
                  <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider truncate">IndoFleet Operations</p>
                </div>
              </div>


              <nav className="space-y-1.5 text-xs font-bold">
                {adminNavItems.map(({ id, label, icon: Icon, badge }) => (
                  <button
                    key={id}
                    onClick={() => {
                      if (id === 'provision') resetProvisioningForm();
                      setActiveTab(id as typeof activeTab);
                    }}
                    className={`w-full flex items-center justify-between px-3.5 py-3 rounded-2xl transition-all text-left cursor-pointer group ${
                      activeTab === id ? 'bg-[#5a00b8] text-white shadow-md shadow-slate-900/10 font-black' : 'text-slate-600 hover:text-slate-900 hover:bg-purple-50/70'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Icon className={`w-4 h-4 shrink-0 transition-transform group-hover:scale-110 ${activeTab === id ? 'text-white' : 'text-slate-400 group-hover:text-[#5a00b8]'}`} />
                      <span className="truncate">{label}</span>
                    </div>
                    {badge !== null && (
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-black shrink-0 ${activeTab === id ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'}`}>{badge}</span>
                    )}
                  </button>
                ))}
              </nav>


              <div className="pt-3 border-t border-slate-100 space-y-2">
                <button
                  onClick={() => {
                    setActiveTab('profile');
                  }}
                  className="w-full py-2.5 px-3 rounded-xl bg-white hover:bg-purple-50 border border-slate-200 text-slate-700 text-xs font-bold flex items-center justify-between transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <User className="w-3.5 h-3.5 text-purple-700" />
                    My Profile
                  </span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>


              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <button
                  onClick={() => {
                    setActiveTab('profile');
                  }}
                  title="Open admin profile"
                  className="flex items-center gap-2.5 min-w-0 text-left"
                >
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#5a00b8] to-purple-600 text-white font-black text-xs flex items-center justify-center shrink-0">
                    {currentUser?.name?.[0]?.toUpperCase() || 'P'}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-900 truncate">{currentUser?.name || 'Puneet Kushwaha'}</p>
                    <p className="text-[10px] text-purple-700 font-semibold truncate">Super Admin</p>
                  </div>
                </button>

                <button onClick={onLogout} title="Logout" className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer">
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </div>
          </aside>

          <main className="flex-1 min-w-0 w-full space-y-6">

            <div className="md:hidden flex items-center justify-between bg-white border border-slate-200 rounded-2xl p-3.5 shadow-xs">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-purple-50 text-[#5a00b8] flex items-center justify-center font-black shrink-0">
                  <Shield className="w-4 h-4 text-[#5a00b8]" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-black text-slate-900 truncate">Super Admin</span>
                    <span className="text-slate-300">/</span>
                    <span className="text-xs font-bold text-[#5a00b8] truncate">
                      {adminNavItems.find(i => i.id === activeTab)?.label || (activeTab === 'profile' ? 'My Profile' : activeTab)}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400 font-medium">Tap menu to switch tabs</p>
                </div>
              </div>

              <button
                onClick={() => setMobileSidebarOpen(true)}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#5a00b8] hover:bg-[#4a0099] text-white text-xs font-bold shadow-xs active:scale-95 transition-all cursor-pointer shrink-0"
              >
                <Menu className="w-4 h-4" />
                <span>Menu</span>
              </button>
            </div>


            <SosAlertBanner
              alerts={sosAlerts}
              onResolve={(id) => handleResolveSos(id)}
              resolvingId={resolvingSosId}
              onViewDetails={() => setActiveTab('sos-alerts')}
            />


            {activeTab === 'overview' && (
              <AnalyticsDashboard currentUser={currentUser} onQuickAction={(tab) => setActiveTab(tab as typeof activeTab)} />
            )}
            {activeTab === 'secure-dispatch' && <DroneDispatchModule currentUser={currentUser} embedded />}
            {activeTab === 'delivery' && <DeliveryTrackingModule currentUser={currentUser} onNavigate={onNavigate} />}
            {activeTab === 'profile' && <ProfilePage onNavigate={onNavigate} currentUser={currentUser} onUpdateUser={onUpdateUser} embedded onBack={() => setActiveTab('overview')} />}


            {activeTab === 'overview' && (
              <div className="space-y-6">

                <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
                  <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between flex-wrap gap-3">
                    <div>
                      <h3 className="text-base font-bold text-slate-900">Live Outbound Drone Shipments to Clients</h3>
                      <p className="text-xs text-slate-500 mt-0.5">Tracking manufactured UAV units dispatched to enterprise, defense &amp; agriculture clients</p>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-50/80 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-200">
                          <th className="py-3 px-4">Consignment ID</th>
                          <th className="py-3 px-4">Client / Enterprise</th>
                          <th className="py-3 px-4">Drones Shipped</th>
                          <th className="py-3 px-4">Destination Facility</th>
                          <th className="py-3 px-4">Carrier Mode</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 px-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {orders.slice(0, 10).map((o) => (
                          <tr key={o.id} className="hover:bg-slate-50/60 transition-colors">
                            <td className="py-3 px-4">
                              <span className="font-mono font-bold text-[#5a00b8]">{o.id}</span>
                              {o.challan_number && <p className="text-[10px] text-slate-400 font-mono mt-0.5">{o.challan_number}</p>}
                            </td>
                            <td className="py-3 px-4 font-bold text-slate-800">{o.client_name || o.customer_name || 'Enterprise Client'}</td>
                            <td className="py-3 px-4 font-semibold text-slate-900">{o.drones_shipped || o.package_type || 'UAV Hardware Consignment'}</td>
                            <td className="py-3 px-4 text-slate-600 truncate max-w-[200px]">{o.destination_address || o.drop_address || 'Client Facility'}</td>
                            <td className="py-3 px-4 text-slate-500 font-medium">{o.carrier || 'IndoFleet Fleet Van'}</td>
                            <td className="py-3 px-4 whitespace-nowrap">
                              <span
                                className={`inline-block whitespace-nowrap px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                                  o.status === 'delivered'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : o.status === 'cancelled'
                                      ? 'bg-rose-100 text-rose-800'
                                      : o.status === 'on-hold'
                                        ? 'bg-amber-100 text-amber-900 border border-amber-300'
                                        : o.status === 'pending'
                                          ? 'bg-amber-100 text-amber-800'
                                          : ['in-flight', 'in_transit', 'assigned', 'taking-off', 'out-for-delivery'].includes(o.status)
                                            ? 'bg-sky-100 text-sky-800'
                                            : 'bg-slate-100 text-slate-700'
                                }`}
                              >
                                {o.status === 'delivered'
                                  ? 'Delivered & Accepted'
                                  : o.status === 'cancelled'
                                    ? 'Cancelled'
                                    : o.status === 'on-hold'
                                      ? 'On Hold'
                                      : o.status === 'pending'
                                        ? 'Pending Processing'
                                        : ['in-flight', 'in_transit'].includes(o.status)
                                          ? 'In Flight'
                                          : o.status === 'assigned'
                                            ? 'Assigned / Dispatched'
                                            : o.status || 'Active'}
                              </span>
                              {o.status === 'on-hold' && o.hold_reason && (
                                <p className="text-[10px] text-amber-900 font-semibold mt-1 truncate max-w-[180px]" title={o.hold_reason}>
                                  Reason: {o.hold_reason}
                                </p>
                              )}
                            </td>
                            <td className="py-3 px-4 text-right">
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  onClick={() => setAdminTrackingOrder(o)}
                                  className="px-2.5 py-1 bg-purple-50 hover:bg-purple-100 text-[#5a00b8] border border-purple-200 font-bold rounded-lg text-[11px] transition cursor-pointer flex items-center gap-1"
                                  title="View Live GPS & Radar Tracking"
                                >
                                  <MapPin className="w-3 h-3" />
                                  <span>Live Radar</span>
                                </button>
                                <button
                                  onClick={() => {
                                    onNavigate('track');
                                    window.history.pushState({}, '', `/track?id=${o.id}`);
                                  }}
                                  className="text-[#5a00b8] hover:underline font-bold text-[11px]"
                                >
                                  Details &rarr;
                                </button>
                                {!['delivered'].includes(o.status) && (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setManagingOrder(o);
                                      setManageAction(o.status === 'on-hold' ? 'resume' : 'hold');
                                      setManageReason('');
                                      setManageDate(o.rescheduled_date || '');
                                      setManageTime(o.scheduled_time || '');
                                      setManageError('');
                                    }}
                                    className="px-2.5 py-1 bg-purple-50 hover:bg-purple-100 text-[#5a00b8] border border-purple-200 font-bold rounded-lg text-[11px] transition cursor-pointer flex items-center gap-1"
                                    title="Manage order status (Hold, Cancel, Reschedule, Resume)"
                                  >
                                    <SlidersHorizontal className="w-3 h-3" />
                                    <span>Manage</span>
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                        {orders.length === 0 && (
                          <tr>
                            <td colSpan={7} className="py-8 text-center text-slate-400">
                              No drone shipments created yet.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}


            {activeTab === 'personnel' && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-3.5 bg-white rounded-2xl border border-slate-200">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search personnel by name, email, or mobile..."
                      className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#5a00b8]"
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 bg-white">
                      <option value="all">All Roles</option>
                      <option value="admin">Admin</option>
                      <option value="fleet_manager">Fleet Manager</option>
                      <option value="dispatcher">Dispatcher</option>
                      <option value="support">Support</option>
                      <option value="customer">Customer</option>
                    </select>

                    <button
                      onClick={() => {
                        resetProvisioningForm();
                        setActiveTab('provision');
                      }}
                      className="px-3.5 py-2 rounded-xl bg-[#5a00b8] hover:bg-[#2e0066] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>Add New Member</span>
                    </button>
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[700px] text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-50/80 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-200">
                          <th className="py-3 px-4">User ID &amp; Name</th>
                          <th className="py-3 px-4">Role</th>
                          <th className="py-3 px-4">Contact (Email &amp; Mobile)</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 px-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredUsers.map((u) => (
                          <tr key={u.id} onClick={() => setSelectedUser(u)} className="hover:bg-slate-50/60 transition-colors cursor-pointer">
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-2.5">
                                <div className="w-8 h-8 rounded-xl bg-purple-50 text-[#5a00b8] font-black flex items-center justify-center shrink-0">{u.name?.[0]?.toUpperCase() || 'U'}</div>
                                <div>
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <p className="font-bold text-slate-900">{u.name}</p>
                                    {u.is_team_lead && (
                                      <span className="px-1.5 py-0.5 rounded-md bg-[#5a00b8] text-white text-[9px] font-black uppercase tracking-wide">
                                        TL
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-[10px] text-slate-400 font-mono">
                                    {u.id}
                                    {!u.is_team_lead && u.team_lead_id
                                      ? ` · Under: ${users.find((tl: any) => tl.id === u.team_lead_id)?.name || 'TL'}`
                                      : ''}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <span
                                className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase ${
                                  u.role === 'admin'
                                    ? 'bg-purple-100 text-[#5a00b8]'
                                    : u.role === 'fleet_manager'
                                      ? 'bg-amber-100 text-amber-800'
                                      : u.role === 'dispatcher'
                                        ? 'bg-sky-100 text-sky-800'
                                        : 'bg-emerald-100 text-emerald-800'
                                }`}
                              >
                                {u.role.replace('_', ' ')}
                              </span>
                            </td>
                            <td className="py-3 px-4">
                              <p className="font-medium text-slate-800">{u.email}</p>
                              <p className="text-[11px] text-slate-400">{u.phone || 'No mobile'}</p>
                            </td>
                            <td className="py-3 px-4">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                                  u.status === 'restricted' ? 'bg-rose-50 text-rose-700 border-rose-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                }`}
                              >
                                {u.status === 'restricted' ? 'Restricted' : u.status === 'active' ? 'Active' : u.status || 'Pending'}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedUser(u);
                                }}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-[#5a00b8] hover:bg-purple-50 transition-colors cursor-pointer"
                                title="View account details"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                              {u.id === currentUser?.id || u.email === currentUser?.email ? (
                                <span className="text-[10px] text-slate-400 font-bold uppercase">Protected</span>
                              ) : (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDeleteUser(u.id, u.name);
                                  }}
                                  className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                                  title="Delete account"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}


            {activeTab === 'provision' && (
              <div className="max-w-2xl mx-auto space-y-6">
                <div>
                  <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Add New Team Member</h2>
                  <p className="text-xs text-slate-500 mt-1">Enter details below. Verify with your Admin OTP to activate the account and email them credentials with next steps.</p>
                </div>


                {provisioningSuccess ? (
                  <div className={`bg-white border rounded-3xl p-6 sm:p-8 text-center shadow-sm space-y-4 ${
                    provisioningSuccess.emailSent ? 'border-emerald-200' : 'border-rose-300 ring-1 ring-rose-200'
                  }`}>
                    <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto text-2xl border ${
                      provisioningSuccess.emailSent ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-rose-50 text-rose-600 border-rose-200'
                    }`}>
                      {provisioningSuccess.emailSent ? <Check className="w-8 h-8" /> : <AlertCircle className="w-8 h-8" />}
                    </div>

                    <h3 className={`text-2xl font-black ${
                      provisioningSuccess.emailSent ? 'text-slate-900' : 'text-rose-950'
                    }`}>
                      {provisioningSuccess.emailSent
                        ? 'Account Created & Credentials Emailed!'
                        : 'Account Created — Email Delivery Failed!'}
                    </h3>


                    {!provisioningSuccess.emailSent && (
                      <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl p-4 text-xs text-left space-y-1.5 max-w-lg mx-auto">
                        <div className="font-bold flex items-center gap-1.5 text-rose-950 text-sm">
                          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                          Email Delivery Error: {provisioningSuccess.email}
                        </div>
                        <p className="text-rose-700 leading-relaxed">
                          Server could not deliver credentials email to <strong>{provisioningSuccess.email}</strong>.
                          <br />
                          <span className="font-mono text-[11px] bg-rose-100/70 px-1.5 py-0.5 rounded text-rose-900 inline-block mt-1">
                            Error: {provisioningSuccess.emailError || 'SMTP Delivery Failed or Connection Refused'}
                          </span>
                        </p>
                        <p className="text-rose-600 font-medium pt-1">
                          You can copy the credentials below to share them directly with the user, or click "Retry Sending Email" below.
                        </p>
                      </div>
                    )}

                    {resendEmailStatus && (
                      <div className={`p-3 rounded-xl text-xs max-w-lg mx-auto font-medium ${
                        resendEmailStatus.success ? 'bg-emerald-50 border border-emerald-200 text-emerald-800' : 'bg-rose-50 border border-rose-200 text-rose-800'
                      }`}>
                        {resendEmailStatus.message}
                      </div>
                    )}

                    <p className="text-slate-600 text-sm max-w-md mx-auto">
                      Account provisioned for <strong>{provisioningSuccess.name}</strong> ({provisioningSuccess.role}).{' '}
                      {provisioningSuccess.emailSent ? 'Credentials and onboarding steps were emailed to:' : 'Temporary credentials details:'}
                    </p>

                    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 max-w-md mx-auto text-left text-xs space-y-2 font-mono">
                      <p>
                        <span className="text-slate-400 font-bold font-sans">User ID:</span> {provisioningSuccess.id}
                      </p>
                      <p>
                        <span className="text-slate-400 font-bold font-sans">Login Email:</span> {provisioningSuccess.email}
                      </p>
                      <p className="flex items-center justify-between">
                        <span><span className="text-slate-400 font-bold font-sans">Temporary Pass:</span> <strong className="text-slate-900">{provisioningSuccess.tempPassword || provTempPass || '••••••••'}</strong></span>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(provisioningSuccess.tempPassword || provTempPass);
                            showToast('Password copied to clipboard!');
                          }}
                          className="text-xs text-[#5a00b8] hover:underline flex items-center gap-1 font-sans font-bold cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" /> Copy
                        </button>
                      </p>
                      <p>
                        <span className="text-slate-400 font-bold font-sans">First-Time Action:</span> User will be prompted to verify identity via OTP and set a permanent password.
                      </p>
                    </div>

                    <div className="pt-2 flex flex-wrap justify-center gap-3">
                      {!provisioningSuccess.emailSent && (
                        <button
                          type="button"
                          disabled={resendEmailLoading}
                          onClick={() => handleResendCredentialsEmail(provisioningSuccess.id, provisioningSuccess.tempPassword || provTempPass)}
                          className="px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-sm disabled:opacity-60"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${resendEmailLoading ? 'animate-spin' : ''}`} />
                          {resendEmailLoading ? 'Sending...' : 'Retry Sending Email'}
                        </button>
                      )}
                      <button onClick={resetProvisioningForm} className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-50 cursor-pointer">
                        Add Another Member
                      </button>
                      <button onClick={() => setActiveTab('personnel')} className="px-5 py-2.5 rounded-xl bg-[#5a00b8] hover:bg-[#2e0066] text-white font-bold text-xs cursor-pointer shadow-sm">
                        View Directory
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
                    <form onSubmit={handleProvisionUser} className="space-y-5">
                      <div className="space-y-4">
                        <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider flex items-center gap-2">
                          <span className="w-5 h-5 rounded-full bg-purple-100 text-[#5a00b8] flex items-center justify-center text-xs">1</span>
                          Member Details
                        </h3>

                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1.5">Full Name *</label>
                          <input
                            type="text"
                            required
                            value={provName}
                            onChange={(e) => setProvName(e.target.value)}
                            placeholder="e.g. Puneet Kushwaha"
                            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#5a00b8]"
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1.5">Corporate Email Address *</label>
                            <input
                              type="email"
                              required
                              value={provEmail}
                              onChange={(e) => setProvEmail(e.target.value)}
                              placeholder="e.g. puneet.kushwaha@indowfleet.com"
                              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#5a00b8]"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1.5">Mobile Phone *</label>
                            <PhoneInput value={provPhone} onChange={(v) => setProvPhone(v)} required maxLength={15} placeholder="e.g. 9876543210" size="sm" inputClassName="text-sm" />
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1.5">Assigned Operational Role *</label>
                          <select
                            value={provRole}
                            onChange={(e) => {
                              const nextRole = e.target.value as any;
                              setProvRole(nextRole);
                              if (nextRole !== 'delivery' && nextRole !== 'pilot') {
                                setProvIsTeamLead(false);
                                setProvTeamLeadId('');
                              }
                            }}
                            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold bg-white focus:outline-none focus:border-[#5a00b8]"
                          >
                            <option value="admin">Admin</option>
                            <option value="delivery">Delivery Person</option>
                            <option value="dispatcher">Dispatcher</option>
                            <option value="fleet_manager">Fleet Manager</option>
                            <option value="support">Support</option>
                            <option value="customer">Customer</option>
                          </select>
                        </div>

                        {(provRole === 'delivery' || provRole === 'pilot') && (
                          <div className="p-3.5 rounded-xl bg-purple-50/70 border border-purple-200 space-y-3">
                            <label className="flex items-center gap-2.5 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={provIsTeamLead}
                                onChange={(e) => {
                                  setProvIsTeamLead(e.target.checked);
                                  if (e.target.checked) setProvTeamLeadId('');
                                }}
                                className="w-4 h-4 accent-[#5a00b8]"
                              />
                              <span className="text-xs font-bold text-purple-950">
                                Make this delivery person a Team Lead (TL)
                              </span>
                            </label>
                            {!provIsTeamLead && (
                              <div>
                                <label className="block text-[11px] font-bold text-purple-900 mb-1">
                                  Assign under Team Lead (optional)
                                </label>
                                <select
                                  value={provTeamLeadId}
                                  onChange={(e) => setProvTeamLeadId(e.target.value)}
                                  className="w-full px-3 py-2 rounded-xl border border-purple-200 text-xs font-semibold bg-white focus:outline-none focus:border-[#5a00b8]"
                                >
                                  <option value="">No Team Lead (Independent Driver)</option>
                                  {availableTeamLeads.map((tl: any) => (
                                    <option key={tl.id} value={tl.id}>
                                      {tl.name} ({tl.email})
                                    </option>
                                  ))}
                                </select>
                              </div>
                            )}
                          </div>
                        )}

                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1.5">Initial Password</label>
                          <div className="flex flex-col sm:flex-row gap-2">
                            <input
                              type="text"
                              value={provTempPass}
                              onChange={(e) => setProvTempPass(e.target.value)}
                              placeholder="Enter initial password (min 6 chars)"
                              className="flex-1 w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:border-[#5a00b8] bg-slate-50/50"
                            />
                            <button
                              type="button"
                              onClick={() => setProvTempPass('IW@' + Math.floor(1000 + Math.random() * 9000))}
                              className="w-full sm:w-auto px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl whitespace-nowrap cursor-pointer flex items-center justify-center gap-1.5 transition-colors"
                            >
                              <Sparkles className="w-3.5 h-3.5 text-purple-700" />
                              <span>Generate Password</span>
                            </button>
                          </div>
                          <p className="text-[11px] text-slate-400 mt-1">Default temporary password for first login.</p>
                        </div>
                      </div>


                      <div className="p-4 bg-emerald-50/70 rounded-2xl border border-emerald-200 flex items-start gap-3">
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                        <div className="text-xs text-slate-700 space-y-1">
                          <p className="font-bold text-emerald-950">Direct Account Provisioning &amp; Activation Email</p>
                          <p className="text-slate-600">
                            Account credentials (User ID, Assigned Role, Login Portal Link &amp; Temporary Password) will be emailed directly to <strong className="text-slate-900">{provEmail || 'the member’s registered email'}</strong>.
                          </p>
                          <p className="text-slate-500 text-[11px]">
                            Upon first login, the user will be prompted to verify via 6-digit OTP sent to their email and set their permanent password.
                          </p>
                        </div>
                      </div>

                      {adminOtpError && (
                        <p className="text-xs text-red-600 font-bold flex items-center gap-1.5 bg-red-50 p-3 rounded-xl border border-red-200">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>{adminOtpError}</span>
                        </p>
                      )}

                      <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-slate-100">
                        <button type="button" onClick={resetProvisioningForm} className="w-full sm:w-auto px-4 py-2.5 text-xs font-bold text-slate-500 hover:text-slate-800 cursor-pointer text-center">
                          Reset Form
                        </button>

                        <button
                          type="submit"
                          disabled={adminOtpLoading || !provName.trim() || !provEmail.trim() || !provTempPass.trim()}
                          className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#5a00b8] hover:bg-[#4a0099] text-white text-xs font-bold shadow-md shadow-orange-500/20 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                        >
                          {adminOtpLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                          <span>Create Member Account</span>
                        </button>
                      </div>
                    </form>
                  </div>
                )}
              </div>
            )}


            {activeTab === 'fleet' && (
              <div className="space-y-6">

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

                  <div className="bg-white border border-slate-200/90 rounded-3xl p-5 shadow-xs flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Total Fleet</span>
                      <h4 className="text-3xl font-black text-slate-900 mt-0.5 tracking-tight">{drones.length}</h4>
                      <p className="text-xs text-purple-700 font-medium mt-0.5">All Drones</p>
                    </div>
                    <div className="w-12 h-12 rounded-2xl bg-purple-50 text-[#5a00b8] flex items-center justify-center font-black shrink-0 border border-purple-100 shadow-2xs">
                      <Truck className="w-6 h-6" />
                    </div>
                  </div>


                  <div
                    onClick={() => {
                      setDroneFilter(droneFilter === 'idle' ? 'all' : 'idle');
                      setDroneCurrentPage(1);
                    }}
                    className={`border rounded-3xl p-5 shadow-xs flex items-center justify-between cursor-pointer transition-all ${
                      droneFilter === 'idle'
                        ? 'bg-emerald-50 border-emerald-400 ring-2 ring-emerald-400/30'
                        : 'bg-white border-slate-200/90 hover:border-emerald-300'
                    }`}
                  >
                    <div>
                      <p className={`text-[10px] font-black uppercase tracking-widest ${
                        sortieReadyDronesCount > 0 ? 'text-emerald-700' : 'text-amber-800'
                      }`}>Ready to Use</p>
                      <h4 className={`text-3xl font-black mt-0.5 tracking-tight ${
                        sortieReadyDronesCount > 0 ? 'text-emerald-950' : 'text-slate-800'
                      }`}>{sortieReadyDronesCount}</h4>
                      <p className={`text-xs font-medium mt-0.5 ${
                        sortieReadyDronesCount > 0 ? 'text-emerald-600' : 'text-amber-700 font-semibold'
                      }`}>
                        {sortieReadyDronesCount > 0 ? 'Ready for booking' : '0 Airframes Verified'}
                      </p>
                    </div>
                    <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-black shrink-0 border border-emerald-100 shadow-2xs">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                  </div>


                  <div
                    onClick={() => {
                      setDroneFilter(droneFilter === 'reserved' ? 'all' : 'reserved');
                      setDroneCurrentPage(1);
                    }}
                    className={`border rounded-3xl p-5 shadow-xs flex items-center justify-between cursor-pointer transition-all ${
                      droneFilter === 'reserved'
                        ? 'bg-purple-50 border-purple-400 ring-2 ring-purple-400/30'
                        : 'bg-white border-slate-200/90 hover:border-purple-300'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-black uppercase tracking-widest text-purple-700">Reserved / Active</span>
                        <span className="px-1.5 py-0.2 text-[9px] font-extrabold bg-purple-200 text-purple-800 rounded-md">LIVE</span>
                      </div>
                      <h4 className="text-3xl font-black text-purple-950 mt-0.5 tracking-tight">{reservedDronesCount}</h4>
                      <p className="text-xs text-purple-600 font-medium mt-0.5">Assigned to orders</p>
                    </div>
                    <div className="w-12 h-12 rounded-2xl bg-purple-50 text-[#5a00b8] flex items-center justify-center font-black shrink-0 border border-purple-100 shadow-2xs">
                      <ShoppingBag className="w-6 h-6" />
                    </div>
                  </div>


                  <div
                    onClick={() => {
                      setDroneFilter(droneFilter === 'maintenance' ? 'all' : 'maintenance');
                      setDroneCurrentPage(1);
                    }}
                    className={`border rounded-3xl p-5 shadow-xs flex items-center justify-between cursor-pointer transition-all ${
                      droneFilter === 'maintenance'
                        ? 'bg-amber-50 border-amber-400 ring-2 ring-amber-400/30'
                        : 'bg-white border-slate-200/90 hover:border-amber-300'
                    }`}
                  >
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-widest text-amber-700">Maintenance</span>
                      <h4 className="text-3xl font-black text-amber-950 mt-0.5 tracking-tight">{maintenanceDronesCount}</h4>
                      <p className="text-xs text-amber-600 font-medium mt-0.5">In Service</p>
                    </div>
                    <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center font-black shrink-0 border border-amber-100 shadow-2xs">
                      <Wrench className="w-6 h-6" />
                    </div>
                  </div>
                </div>


                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

                  <div className="bg-white border border-slate-200/90 rounded-3xl p-5 shadow-xs flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Verified Drones</span>
                      <h4 className="text-2xl font-black text-slate-900 mt-0.5 tracking-tight font-mono">{verifiedDronesCount} <span className="text-sm font-semibold text-slate-400">/ {drones.length}</span></h4>
                      <p className="text-xs text-purple-700 font-medium mt-0.5">QR Sticker Linked</p>
                    </div>
                    <div className="w-12 h-12 rounded-2xl bg-purple-50 text-[#5a00b8] flex items-center justify-center font-black shrink-0 border border-purple-100 shadow-2xs">
                      <Shield className="w-6 h-6" />
                    </div>
                  </div>


                  <div className="bg-white border border-slate-200/90 rounded-3xl p-5 shadow-xs flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-widest text-emerald-700">Inspections Passed</span>
                      <h4 className="text-2xl font-black text-emerald-950 mt-0.5 tracking-tight font-mono">{inspectionStats.passedCount}</h4>
                      <p className="text-xs text-emerald-600 font-medium mt-0.5">Checked &amp; Ready</p>
                    </div>
                    <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-black shrink-0 border border-emerald-100 shadow-2xs">
                      <ShieldCheck className="w-6 h-6" />
                    </div>
                  </div>


                  <div className="bg-white border border-slate-200/90 rounded-3xl p-5 shadow-xs flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-widest text-amber-700">Flagged / Review</span>
                      <h4 className="text-2xl font-black text-amber-950 mt-0.5 tracking-tight font-mono">{inspectionStats.failedOrPendingCount}</h4>
                      <p className="text-xs text-amber-600 font-medium mt-0.5">Needs Check</p>
                    </div>
                    <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center font-black shrink-0 border border-amber-100 shadow-2xs">
                      <AlertTriangle className="w-6 h-6" />
                    </div>
                  </div>


                  <div className="bg-white border border-slate-200/90 rounded-3xl p-5 shadow-xs flex items-center justify-between">
                    <div className="flex-1 mr-2 sm:mr-3">
                      <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Quick Actions</span>
                      <div className="flex flex-wrap items-center gap-2 mt-2">
                        <button
                          type="button"
                          onClick={() => setShowQrScanner(true)}
                          className="px-3 py-1.5 rounded-xl bg-purple-50 hover:bg-purple-100 text-[#5a00b8] border border-purple-200/80 font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-all shadow-2xs"
                        >
                          <QrCode className="w-3.5 h-3.5 text-[#5a00b8]" />
                          <span>Scan QR</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedInspectionDroneId('');
                            setSelectedInspectionDeliveryId('');
                            setShowInspectionModal(true);
                          }}
                          className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200/80 font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-all shadow-2xs"
                        >
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Inspect</span>
                        </button>
                      </div>
                    </div>
                    <div className="w-12 h-12 rounded-2xl bg-purple-50 text-[#5a00b8] hidden sm:flex items-center justify-center font-black shrink-0 border border-purple-100 shadow-2xs">
                      <QrCode className="w-6 h-6" />
                    </div>
                  </div>
                </div>


                <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 p-3.5 bg-white rounded-2xl border border-slate-200/90 shadow-xs">
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1">
                    <div className="relative flex-1 max-w-md">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={droneSearchQuery}
                        onChange={(e) => {
                          setDroneSearchQuery(e.target.value);
                          setDroneCurrentPage(1);
                        }}
                        placeholder="Search by Drone ID, Model, Serial, Order ID..."
                        className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 bg-slate-50/80 hover:bg-slate-50 focus:bg-white text-xs focus:outline-none focus:ring-2 focus:ring-[#5a00b8]/15 focus:border-[#5a00b8] transition-colors"
                      />
                    </div>

                    <select
                      value={droneFilter}
                      onChange={(e) => {
                        setDroneFilter(e.target.value);
                        setDroneCurrentPage(1);
                      }}
                      className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 bg-slate-50 hover:border-slate-300 focus:outline-none cursor-pointer"
                    >
                      <option value="all">All Fleet UAVs ({drones.length})</option>
                      <option value="ready">Ready to Use ({sortieReadyDronesCount})</option>
                      <option value="unverified">Pending QC Verification ({unverifiedDronesCount})</option>
                      <option value="reserved">Reserved for Bookings ({reservedDronesCount})</option>
                      <option value="idle">Available / In-Stock ({sortieReadyDronesCount})</option>
                      <option value="maintenance">Under Maintenance ({maintenanceDronesCount})</option>
                      <option value="verified">Verified IDs ({verifiedDronesCount})</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 w-full lg:w-auto">
                    <button
                      type="button"
                      onClick={() => setShowQrScanner(true)}
                      className="px-3 py-2 rounded-xl bg-[#5a00b8] hover:bg-[#43008a] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shadow-xs transition-all w-full sm:w-auto"
                      title="Scan Drone QR Code or Airframe ID"
                    >
                      <QrCode className="w-3.5 h-3.5 shrink-0" />
                      <span>Scan Drone QR</span>
                    </button>

                    <button
                      onClick={() => {
                        setShowAddSingleDrone(true);
                        setNewDroneModel('700RPAV');
                        setNewDroneId('');
                        setNewDroneSerial('');
                        setNewDroneImage('');
                        setNewDroneCategory('');
                        setNewDroneIsVerified(false);
                        setInventoryOtpSent(false);
                        setInventoryOtp('');
                        setAdminOtpError('');
                      }}
                      className="px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors w-full sm:w-auto"
                    >
                      <Plus className="w-3.5 h-3.5 shrink-0" />
                      <span>+1 Single Drone</span>
                    </button>

                    <button
                      onClick={() => {
                        setShowBulkDroneModal(true);
                        setBulkCount(50);
                        setBulkModel('700RPAV');
                        setBulkCategory('General UAV');
                        setBulkPrefix('INW-700RPAV');
                        setBulkIsVerified(false);
                        setInventoryOtpSent(false);
                        setInventoryOtp('');
                        setAdminOtpError('');
                      }}
                      className="px-3 py-2 rounded-xl bg-[#5a00b8] hover:bg-[#2e0066] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow-xs whitespace-nowrap transition-colors w-full sm:w-auto"
                    >
                      <Layers className="w-3.5 h-3.5 shrink-0" />
                      <span>Bulk Batch Add</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowBulkQrModal(true)}
                      className="px-3 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow-xs whitespace-nowrap transition-colors w-full sm:w-auto"
                      title="Bulk Download Drone QR Codes as ZIP (Range 1-100 or All)"
                    >
                      <Download className="w-3.5 h-3.5 shrink-0" />
                      <span>Bulk QR ZIP</span>
                    </button>
                  </div>
                </div>


                <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-xs">
                  <div className="sm:hidden px-3.5 py-1.5 bg-slate-50 border-b border-slate-200/80 text-[11px] text-slate-500 font-medium flex items-center justify-between">
                    <span>Swipe horizontally to view full table &rarr;</span>
                    <span className="text-[10px] bg-slate-200/70 text-slate-700 px-1.5 py-0.5 rounded font-mono font-bold">{drones.length} UAVs</span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs min-w-[780px]">
                      <thead>
                        <tr className="bg-slate-50/90 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-200 text-[11px]">
                          <th className="py-3 px-3.5 w-14">Photo</th>
                          <th className="py-3 px-4 min-w-[170px]">Drone ID &amp; Serial</th>
                          <th className="py-3 px-4">Model Name</th>
                          <th className="py-3 px-4">Category</th>
                          <th className="py-3 px-4">Status &amp; Reservation</th>
                          <th className="py-3 px-4">Condition &amp; QC</th>
                          <th className="py-3 px-4">ID Verification</th>
                          <th className="py-3 px-4 text-right min-w-[200px]">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {paginatedDrones.map((d) => {
                          const isVerified = d.is_verified === true || d.verification_status === 'verified';
                          const linked = getLinkedOrderForDrone(d);
                          const isReserved =
                            d.status !== 'maintenance' &&
                            (d.status === 'reserved' || Boolean(linked));

                          return (
                            <tr key={d.id} className="hover:bg-purple-50/20 transition-colors">

                              <td className="py-3 px-3.5">
                                {d.image_url ? (
                                  <img src={d.image_url} alt={d.model} className="h-9 w-12 rounded-xl object-cover border border-slate-200 shadow-2xs" />
                                ) : (
                                  <div className="h-9 w-12 rounded-xl bg-gradient-to-br from-purple-50 to-slate-100 text-[#5a00b8] flex items-center justify-center border border-purple-100 shadow-2xs">
                                    <Plane className="h-4 w-4 transform -rotate-45" />
                                  </div>
                                )}
                              </td>


                              <td className="py-3 px-4 whitespace-nowrap">
                                <span className="font-mono font-bold text-slate-900 text-xs block tracking-tight">{d.id}</span>
                                <span className="text-[10px] text-slate-400 font-mono block tracking-tight">{d.serial_number || d.id}</span>
                              </td>


                              <td className="py-3 px-4 font-bold text-[#5a00b8] whitespace-nowrap">{d.model}</td>


                              <td className="py-3 px-4 whitespace-nowrap">
                                <span className="inline-block px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-600 font-medium text-[11px]">
                                  {d.category || 'General UAV'}
                                </span>
                              </td>


                              <td className="py-3 px-4 whitespace-nowrap">
                                {d.status === 'maintenance' ? (
                                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
                                    <span>Maintenance</span>
                                  </span>
                                ) : isReserved ? (
                                  <button
                                    type="button"
                                    onClick={() => setSelectedReservedDrone(d)}
                                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-purple-50 text-purple-700 border border-purple-200 hover:bg-purple-100 transition-colors cursor-pointer"
                                  >
                                    <span className="w-1.5 h-1.5 rounded-full bg-purple-600"></span>
                                    <span>Reserved: <strong className="font-mono">{linked?.id || d.assigned_order || 'Booking'}</strong></span>
                                    <Eye className="w-3 h-3 text-purple-500" />
                                  </button>
                                ) : d.status === 'en-route' || d.status === 'in-flight' || d.status === 'dispatched' ? (
                                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></span>
                                    <span>In Flight</span>
                                  </span>
                                ) : !isVerified ? (
                                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                                    <span>Pending QC Verification</span>
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                                    <span>Ready / In Stock</span>
                                  </span>
                                )}
                              </td>


                              <td className="py-3 px-4 whitespace-nowrap">
                                <div className="flex items-center gap-1.5">
                                  <span
                                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-bold ${
                                      (d.current_condition || '').toUpperCase() === 'DAMAGED'
                                        ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                        : (d.current_condition || '').toUpperCase() === 'NEEDS_REVIEW'
                                        ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                        : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                    }`}
                                  >
                                    {(d.current_condition || '').toUpperCase() === 'DAMAGED' ? (
                                      <AlertTriangle className="w-3 h-3" />
                                    ) : (
                                      <Check className="w-3 h-3" />
                                    )}
                                    {d.current_condition ? d.current_condition.toUpperCase() : 'GOOD'}
                                  </span>
                                  {d.last_inspection_result && (
                                    <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded font-bold uppercase ${
                                      d.last_inspection_result.toLowerCase() === 'passed'
                                        ? 'bg-slate-100 text-slate-700'
                                        : 'bg-rose-100 text-rose-800'
                                    }`}>
                                      {d.last_inspection_result}
                                    </span>
                                  )}
                                </div>
                              </td>


                              <td className="py-3 px-4 whitespace-nowrap">
                                {isVerified ? (
                                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200/70">
                                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                    Verified
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 bg-slate-100 px-2.5 py-1 rounded-md border border-slate-200">
                                    <AlertCircle className="w-3.5 h-3.5 text-slate-400" />
                                    Pending
                                  </span>
                                )}
                              </td>


                              <td className="py-3 px-4 text-right whitespace-nowrap">
                                <div className="inline-flex items-center justify-end gap-1.5">
                                  {isReserved && (
                                    <button
                                      type="button"
                                      onClick={() => setSelectedReservedDrone(d)}
                                      className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-purple-50 text-purple-700 hover:bg-purple-100 border border-purple-200 transition-all flex items-center gap-1 cursor-pointer"
                                      title="View Assigned Consignment"
                                    >
                                      <Eye className="w-3.5 h-3.5" />
                                      <span>Order</span>
                                    </button>
                                  )}


                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSelectedInspectionDroneId(d.id);
                                      setSelectedInspectionDeliveryId(d.assigned_order || d.delivery_data?.assigned_order || '');
                                      setShowInspectionModal(true);
                                    }}
                                    className="px-3 py-1.5 rounded-lg text-xs font-bold bg-[#5a00b8] hover:bg-[#43008a] text-white transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
                                    title="Record Post-Delivery Condition Inspection"
                                  >
                                    <ShieldCheck className="w-3.5 h-3.5" />
                                    <span>Inspect</span>
                                  </button>


                                  <button
                                    type="button"
                                    onClick={() => setSelectedQrDrone(d)}
                                    className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 hover:border-slate-300 transition-all flex items-center gap-1 cursor-pointer"
                                    title="View & Print 25mm Permanent QR Code Label"
                                  >
                                    <QrCode className="w-3.5 h-3.5 text-slate-600" />
                                    <span>QR</span>
                                  </button>


                                  <div className="inline-flex items-center rounded-lg border border-slate-200 bg-white p-0.5 shadow-2xs">
                                    <button
                                      type="button"
                                      onClick={() => handleToggleDroneMaintenance(d)}
                                      className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                                        d.status === 'maintenance'
                                          ? 'text-emerald-600 hover:bg-emerald-50'
                                          : 'text-amber-600 hover:bg-amber-50'
                                      }`}
                                      title={d.status === 'maintenance' ? 'Restore Drone to Stock (Clear Maint)' : 'Mark under technical maintenance'}
                                    >
                                      <Wrench className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => openEditDroneModal(d)}
                                      className="p-1.5 rounded-md text-slate-500 hover:text-[#5a00b8] hover:bg-purple-50 transition-colors cursor-pointer"
                                      title="Edit Drone Details & Hardware ID"
                                    >
                                      <Edit2 className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={async () => {
                                        if (window.confirm(`Are you sure you want to decommission airframe ${d.id}?`)) {
                                          try {
                                            const token = localStorage.getItem('token') || sessionStorage.getItem('token');
                                            const res = await fetch(`${API_BASE_URL}/api/delivery/drones/${encodeURIComponent(d.id)}`, {
                                              method: 'DELETE',
                                              headers: {
                                                'Content-Type': 'application/json',
                                                ...(token ? { Authorization: `Bearer ${token}` } : {})
                                              }
                                            });
                                            if (res.ok) {
                                              setDrones((prev) => prev.filter((item) => item.id !== d.id));
                                            }
                                          } catch {}
                                        }
                                      }}
                                      className="p-1.5 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                                      title="Decommission Airframe"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                        {filteredDrones.length === 0 && (
                          <tr>
                            <td colSpan={8} className="py-12 text-center text-slate-400">
                              <Truck className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                              <p className="text-sm font-semibold">No drones match your search or filter.</p>
                              <p className="text-xs text-slate-400 mt-0.5">Click "+1 Single Drone" or "Bulk Batch Add" to populate inventory.</p>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>


                  {filteredDrones.length > 0 && (
                    <div className="p-3.5 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
                      <div className="text-slate-500 font-semibold">
                        Showing <span className="font-bold text-slate-900">{(droneCurrentPage - 1) * dronePageSize + 1}</span> to{' '}
                        <span className="font-bold text-slate-900">{Math.min(droneCurrentPage * dronePageSize, filteredDrones.length)}</span> of{' '}
                        <span className="font-bold text-slate-900">{filteredDrones.length}</span> UAV units
                      </div>

                      <div className="flex items-center gap-2">
                        <select
                          value={dronePageSize}
                          onChange={(e) => {
                            setDronePageSize(Number(e.target.value));
                            setDroneCurrentPage(1);
                          }}
                          className="px-2 py-1 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 bg-white"
                        >
                          <option value={25}>25 per page</option>
                          <option value={50}>50 per page</option>
                          <option value={100}>100 per page</option>
                          <option value={250}>250 per page</option>
                        </select>

                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => setDroneCurrentPage((p) => Math.max(1, p - 1))}
                            disabled={droneCurrentPage <= 1}
                            className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                          <span className="px-2.5 font-bold text-slate-700">
                            Page {droneCurrentPage} of {totalDronePages}
                          </span>
                          <button
                            onClick={() => setDroneCurrentPage((p) => Math.min(totalDronePages, p + 1))}
                            disabled={droneCurrentPage >= totalDronePages}
                            className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}


            {activeTab === 'qc-scan' && (
              <AirframeQCInspectionConsole
                currentUser={currentUser}
                availableDrones={drones}
                orders={orders}
                onInspectionCompleted={() => {
                  fetchData();
                }}
                onOpenAuditLogs={() => setActiveTab('audits')}
              />
            )}


            {activeTab === 'audits' && (
              <DroneAuditLogConsole
                currentUser={currentUser}
                onOpenQRModal={(drone) => setSelectedQrDrone(drone)}
                onOpenInspectionModal={(droneId, deliveryId) => {
                  setSelectedInspectionDroneId(droneId);
                  setSelectedInspectionDeliveryId(deliveryId || '');
                  setShowInspectionModal(true);
                }}
              />
            )}


            {activeTab === 'dispatch' && (
              <div className="space-y-4">
                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">Drone Shipments &amp; Client Consignments</h3>
                    <p className="text-xs text-slate-500 mt-0.5">Ship manufactured UAV batches to enterprise and defense clients with verified technical handover challans.</p>
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-50/80 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-200">
                          <th className="py-3 px-4">Consignment &amp; Challan</th>
                          <th className="py-3 px-4">Client / Enterprise</th>
                          <th className="py-3 px-4">Drones Dispatched</th>
                          <th className="py-3 px-4">Destination Facility</th>
                          <th className="py-3 px-4">Carrier Mode</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 px-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {orders.map((o) => (
                          <tr key={o.id} className="hover:bg-slate-50/60 transition-colors">
                            <td className="py-3 px-4">
                              <p className="font-mono font-bold text-[#5a00b8]">{o.id}</p>
                              <p className="text-[10px] text-slate-400 font-mono">{o.challan_number || 'CHL-2026-9021'}</p>
                            </td>
                            <td className="py-3 px-4 font-bold text-slate-900">
                              {o.client_name || o.customer_name || 'Enterprise Client'}
                              {o.recipient_phone && <p className="text-[10px] text-slate-400 font-normal">{o.recipient_phone}</p>}
                            </td>
                              <td className="py-3 px-4">
                                {(() => {
                                  const orderDrones = getDronesForOrder(o, drones);
                                  return (
                                    <div className="space-y-1">
                                      <div className="flex items-center gap-1.5 flex-wrap">
                                        <span className="font-bold text-slate-900 text-xs">{o.drones_shipped || o.package_type || 'UAV Units'}</span>
                                        <span className="text-[10px] font-black bg-purple-50 text-purple-700 px-1.5 py-0.5 rounded border border-purple-200">
                                          {orderDrones.length > 0 ? `${orderDrones.length} Unit${orderDrones.length > 1 ? 's' : ''}` : `${o.units_count || 1} Unit`}
                                        </span>
                                      </div>
                                      {orderDrones.length > 0 && (() => {
                                        const isExpanded = Boolean(expandedHistoryDrones[o.id]);
                                        const visibleDrones = isExpanded ? orderDrones : orderDrones.slice(0, 6);
                                        const hiddenCount = orderDrones.length - visibleDrones.length;
                                        return (
                                          <div className="flex flex-wrap items-center gap-1 pt-0.5 max-w-[340px]">
                                            {visibleDrones.map((d) => (
                                              <span
                                                key={d.id}
                                                className="text-[10px] font-mono font-bold bg-slate-100 hover:bg-purple-100 text-slate-800 hover:text-purple-900 px-1.5 py-0.5 rounded border border-slate-200 transition-colors shadow-2xs whitespace-nowrap"
                                                title={`Model: ${d.model_name || d.model || '700 RPAV'}`}
                                              >
                                                {d.id}
                                              </span>
                                            ))}
                                            {orderDrones.length > 6 && (
                                              <button
                                                type="button"
                                                onClick={() => setExpandedHistoryDrones((prev) => ({ ...prev, [o.id]: !prev[o.id] }))}
                                                className="text-[10px] font-bold text-[#5a00b8] bg-purple-50 hover:bg-purple-100 px-2 py-0.5 rounded border border-purple-200 cursor-pointer whitespace-nowrap"
                                              >
                                                {isExpanded ? 'Show less' : `+${hiddenCount} more`}
                                              </button>
                                            )}
                                          </div>
                                        );
                                      })()}
                                    </div>
                                  );
                                })()}
                              </td>
                            <td className="py-3 px-4 text-slate-600 truncate max-w-[200px]">{o.destination_address || o.drop_address}</td>
                            <td className="py-3 px-4 text-slate-500 font-medium">{o.carrier || 'IndoFleet Fleet Van'}</td>
                            <td className="py-3 px-4 whitespace-nowrap">
                              <span
                                className={`inline-block whitespace-nowrap px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                                  o.status === 'delivered'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : o.status === 'cancelled'
                                      ? 'bg-rose-100 text-rose-800'
                                      : o.status === 'pending'
                                        ? 'bg-amber-100 text-amber-800'
                                        : o.status === 'assigned'
                                          ? 'bg-purple-100 text-purple-800'
                                          : ['in-flight', 'in-transit', 'taking-off', 'approaching', 'out-for-delivery'].includes(o.status)
                                            ? 'bg-sky-100 text-sky-800'
                                            : 'bg-slate-100 text-slate-700'
                                }`}
                              >
                                {o.status === 'delivered'
                                  ? 'Delivered & Accepted'
                                  : o.status === 'cancelled'
                                    ? 'Cancelled'
                                    : o.status === 'pending'
                                      ? 'Pending Dispatch'
                                      : o.status === 'assigned'
                                        ? 'Assigned'
                                        : ['in-flight', 'in-transit', 'taking-off', 'approaching', 'out-for-delivery'].includes(o.status)
                                          ? 'In Transit'
                                          : o.status}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right whitespace-nowrap">
                              <div className="flex items-center justify-end gap-1.5 flex-nowrap">
                                <button
                                  type="button"
                                  onClick={() => handleDownloadOrderZip(o)}
                                  disabled={orderDownloadingZipId === o.id}
                                  className="px-2.5 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 font-bold text-xs cursor-pointer flex items-center gap-1 shadow-2xs transition-all disabled:opacity-50 whitespace-nowrap shrink-0"
                                  title="Download all drone QR codes for this order as ZIP"
                                >
                                  {orderDownloadingZipId === o.id ? (
                                    <Loader2 className="w-3.5 h-3.5 text-amber-700 animate-spin" />
                                  ) : (
                                    <QrCode className="w-3.5 h-3.5 text-amber-700" />
                                  )}
                                  <span>QR ZIP</span>
                                </button>
                                <button
                                  onClick={() => setAdminTrackingOrder(o)}
                                  className="px-3 py-1.5 rounded-xl bg-purple-50 text-[#5a00b8] hover:bg-purple-100 font-bold text-xs border border-purple-200 cursor-pointer flex items-center gap-1.5 shadow-2xs whitespace-nowrap shrink-0"
                                >
                                  <Radio className="w-3.5 h-3.5 text-purple-600 animate-pulse" />
                                  <span>Track &rarr;</span>
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                        {orders.length === 0 && (
                          <tr>
                            <td colSpan={8} className="py-8 text-center text-slate-400">
                              No drone shipments created yet.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'support' && (
              <SupportDeskPage currentUser={currentUser} onNavigate={onNavigate} onLogout={onLogout} embedded />
            )}

            {activeTab === 'app-release' && <AppReleaseConsole />}

            {activeTab === 'sos-alerts' && (
              <SosAlertsConsole
                alerts={sosAlerts}
                onResolve={handleResolveSos}
                onDelete={handleDeleteSos}
                resolvingId={resolvingSosId}
                onRefresh={fetchSosAlerts}
              />
            )}
          </main>
        </div>
      </div>

      {selectedUser && (
        <div className="fixed inset-0 z-[60] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setSelectedUser(null)}>
          <div className="bg-white rounded-3xl p-6 max-w-lg w-full shadow-2xl space-y-5" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-black text-slate-900">{selectedUser.name}</h3>
                <p className="text-xs font-mono text-slate-500">{selectedUser.id}</p>
              </div>
              <button onClick={() => setSelectedUser(null)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div className="rounded-xl bg-slate-50 p-3">
                <span className="block text-[10px] uppercase text-slate-400">Role</span>
                <strong className="capitalize">{String(selectedUser.role || '').replace('_', ' ')}</strong>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <span className="block text-[10px] uppercase text-slate-400">Account status</span>
                <strong className={selectedUser.status === 'active' ? 'text-emerald-700' : 'text-rose-700'}>{selectedUser.status || 'Pending'}</strong>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <span className="block text-[10px] uppercase text-slate-400">Email</span>
                <strong className="break-all">{selectedUser.email || '—'}</strong>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <span className="block text-[10px] uppercase text-slate-400">Phone</span>
                <strong>{selectedUser.phone || '—'}</strong>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <span className="block text-[10px] uppercase text-slate-400">Assigned Facility</span>
                <strong>{selectedUser.station || '—'}</strong>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <span className="block text-[10px] uppercase text-slate-400">Organization</span>
                <strong>{selectedUser.organization || '—'}</strong>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 sm:col-span-2">
                <span className="block text-[10px] uppercase text-slate-400">Created</span>
                <strong>{selectedUser.created_at ? new Date(selectedUser.created_at).toLocaleString() : '—'}</strong>
              </div>
            </div>
            {resendEmailStatus && (
              <div className={`p-3 rounded-xl text-xs font-medium ${
                resendEmailStatus.success ? 'bg-emerald-50 border border-emerald-200 text-emerald-800' : 'bg-rose-50 border border-rose-200 text-rose-800'
              }`}>
                {resendEmailStatus.message}
              </div>
            )}
            {selectedUser.email && (
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase font-bold text-slate-600 tracking-wider">
                    Reset &amp; Resend Temporary Password
                  </span>
                  <span className="text-[10px] text-slate-500">
                    Syncs to database &amp; emails user
                  </span>
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={resendPassInput}
                    onChange={(e) => setResendPassInput(e.target.value)}
                    placeholder={defaultResendPassword ? 'Leave blank to use configured env default' : 'Leave blank to auto-generate strong password'}
                    className="flex-1 bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-mono font-bold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#5a00b8]"
                  />
                  <button
                    type="button"
                    onClick={() => handleResendCredentialsEmail(selectedUser.id, resendPassInput.trim() || defaultResendPassword)}
                    disabled={resendEmailLoading}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#5a00b8] hover:bg-[#2a005c] px-3.5 py-1.5 text-xs font-bold text-white shadow-xs disabled:opacity-60 cursor-pointer shrink-0"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${resendEmailLoading ? 'animate-spin' : ''}`} />
                    {resendEmailLoading ? 'Updating & Sending...' : 'Update DB & Send Email'}
                  </button>
                </div>
              </div>
            )}
            {['delivery', 'pilot'].includes(selectedUser.role) && (
              <div className="mb-4 rounded-xl border border-purple-200 bg-purple-50/70 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-black uppercase tracking-wider text-purple-950">
                    Team Lead &amp; Driver Hierarchy
                  </span>
                  {selectedUser.is_team_lead && (
                    <span className="px-2 py-0.5 rounded-full bg-[#5a00b8] text-white text-[10px] font-bold">
                      TEAM LEAD (TL)
                    </span>
                  )}
                </div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    disabled={teamLeadUpdating}
                    checked={Boolean(selectedUser.is_team_lead)}
                    onChange={(e) => handleUpdateTeamLeadSettings(selectedUser, e.target.checked, null)}
                    className="w-4 h-4 accent-[#5a00b8]"
                  />
                  <span className="text-xs font-semibold text-slate-800">
                    Enable as Team Lead (can split assigned orders to linked drivers)
                  </span>
                </label>
                {!selectedUser.is_team_lead && (
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                    <span className="text-[11px] font-bold text-slate-700 shrink-0">Assigned Team Lead:</span>
                    <select
                      disabled={teamLeadUpdating}
                      value={selectedUser.team_lead_id || ''}
                      onChange={(e) => handleUpdateTeamLeadSettings(selectedUser, false, e.target.value || null)}
                      className="flex-1 px-3 py-1.5 rounded-lg border border-purple-200 bg-white text-xs font-semibold text-slate-800 focus:outline-none focus:border-[#5a00b8]"
                    >
                      <option value="">Independent Driver (No TL)</option>
                      {availableTeamLeads
                        .filter((tl: any) => tl.id !== selectedUser.id)
                        .map((tl: any) => (
                          <option key={tl.id} value={tl.id}>
                            {tl.name} ({tl.email})
                          </option>
                        ))}
                    </select>
                  </div>
                )}
              </div>
            )}
            <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-4">
              {selectedUser.id !== currentUser?.id && selectedUser.email !== currentUser?.email && (
                <>
                  <button
                    onClick={() => handleRestrictionToggle(selectedUser)}
                    className="inline-flex items-center gap-2 rounded-xl border border-amber-200 px-3 py-2 text-xs font-bold text-amber-800 hover:bg-amber-50"
                  >
                    {selectedUser.status === 'restricted' ? <RotateCcw className="h-4 w-4" /> : <Ban className="h-4 w-4" />}
                    {selectedUser.status === 'restricted' ? 'Unrestrict account' : 'Restrict account'}
                  </button>
                  <button
                    onClick={() => handleDeleteUser(selectedUser.id, selectedUser.name)}
                    className="inline-flex items-center gap-2 rounded-xl border border-rose-200 px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-50"
                  >
                    <Trash2 className="h-4 w-4" /> Delete account
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}


      {editingDrone && (
        <div className="fixed inset-0 z-[60] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleEditDrone} className="bg-white rounded-3xl p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Edit Drone Details &amp; Hardware ID</h3>
                <p className="text-xs text-slate-500 font-mono">System Record: {editingDrone.id}</p>
              </div>
              <button type="button" onClick={() => setEditingDrone(null)} className="text-slate-400 hover:text-slate-700">
                <X className="h-5 w-5" />
              </button>
            </div>

            <label className="block text-xs font-bold text-slate-700">
              Drone Name / Model Name *
              <input
                required
                value={editingDroneModel}
                onChange={(e) => setEditingDroneModel(e.target.value)}
                placeholder="e.g. Cyberone Pro"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:border-[#5a00b8]"
              />
            </label>

            <label className="block text-xs font-bold text-slate-700">
              Hardware Serial / Real Drone ID *
              <input
                required
                value={editingDroneSerial}
                onChange={(e) => setEditingDroneSerial(e.target.value)}
                placeholder="e.g. INW-UAV-REAL-0921"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-mono focus:outline-none focus:border-[#5a00b8]"
              />
              <span className="text-[11px] text-slate-400 block mt-0.5">
                Update to the actual physical hardware serial number once the drone is in hand.
              </span>
            </label>

            <label className="block text-xs font-bold text-slate-700">
              Category <span className="text-slate-400 font-normal">(Optional)</span>
              <input
                value={editingDroneCategory}
                onChange={(e) => setEditingDroneCategory(e.target.value)}
                placeholder="e.g. General UAV, Surveillance, Cargo"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:border-[#5a00b8]"
              />
            </label>

            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingDroneIsVerified}
                  onChange={(e) => setEditingDroneIsVerified(e.target.checked)}
                  className="w-4 h-4 rounded text-[#5a00b8] focus:ring-[#5a00b8] border-slate-300"
                />
                <span className="text-xs font-bold text-slate-800">
                  Mark as Verified ID
                </span>
              </label>
              <p className="text-[11px] text-slate-500 pl-6">
                Check this box when you have confirmed the physical drone hardware ID.
              </p>
            </div>

            <label className="block text-xs font-bold text-slate-700">
              Drone Photo <span className="text-slate-400 font-normal">(Upload or URL)</span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) readDroneImage(file, setEditingDroneImage);
                }}
                className="mt-1 w-full text-xs"
              />
            </label>
            {editingDroneImage && (
              <div className="flex items-center gap-3">
                <img src={editingDroneImage} alt="Drone preview" className="h-20 w-28 rounded-xl object-cover border border-slate-200" />
                <button
                  type="button"
                  onClick={() => setEditingDroneImage('')}
                  className="text-xs text-rose-600 font-semibold hover:underline"
                >
                  Remove Photo
                </button>
              </div>
            )}
            {adminOtpError && <p className="text-xs text-rose-600 bg-red-50 p-2.5 rounded-xl border border-red-200 font-medium">{adminOtpError}</p>}

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditingDrone(null)} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold cursor-pointer">
                Cancel
              </button>
              <button type="submit" className="rounded-xl bg-[#5a00b8] hover:bg-[#4a0099] px-5 py-2 text-xs font-bold text-white cursor-pointer shadow-md shadow-orange-500/20">
                Save Changes to DB
              </button>
            </div>
          </form>
        </div>
      )}


      {showAddSingleDrone && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Add Single Drone to Inventory</h3>
                <p className="text-xs text-slate-500">Provide Model Name, Drone ID, and optional photo</p>
              </div>
              <button onClick={() => setShowAddSingleDrone(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddSingleDrone} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Drone Name / Model Name *</label>
                <input
                  required
                  value={newDroneModel}
                  onChange={(e) => setNewDroneModel(e.target.value)}
                  placeholder="e.g. Cyberone Pro"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#5a00b8]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Drone ID *</label>
                <input
                  required
                  value={newDroneId}
                  onChange={(e) => setNewDroneId(e.target.value)}
                  placeholder="e.g. INW-UAV-0001"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:border-[#5a00b8]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Category <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <input
                  type="text"
                  value={newDroneCategory}
                  onChange={(e) => setNewDroneCategory(e.target.value)}
                  placeholder="e.g. General UAV / Surveillance / Heavy Cargo"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#5a00b8]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Custom Hardware Serial <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <input
                  type="text"
                  value={newDroneSerial}
                  onChange={(e) => setNewDroneSerial(e.target.value)}
                  placeholder="Auto-matched with Drone ID if left blank"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-mono"
                />
              </div>

              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newDroneIsVerified}
                    onChange={(e) => setNewDroneIsVerified(e.target.checked)}
                    className="w-4 h-4 rounded text-[#5a00b8] focus:ring-[#5a00b8] border-slate-300"
                  />
                  <span className="text-xs font-bold text-slate-800">
                    Mark as Verified ID
                  </span>
                </label>
                <p className="text-[11px] text-slate-500 pl-6">
                  Leave unchecked if this is an initial unverified ID that will be updated later.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Drone Photo <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) readDroneImage(file, setNewDroneImage);
                  }}
                  className="w-full text-xs"
                />
                {newDroneImage && (
                  <div className="mt-2 flex items-center gap-3">
                    <img src={newDroneImage} alt="Drone preview" className="h-20 w-28 rounded-xl object-cover border border-slate-200" />
                    <button type="button" onClick={() => setNewDroneImage('')} className="text-xs text-rose-600 font-semibold hover:underline">
                      Remove
                    </button>
                  </div>
                )}
              </div>


              <div className="p-3.5 bg-purple-50/70 border border-purple-200 rounded-2xl space-y-2 font-sans">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#5a00b8] flex items-center gap-1.5 uppercase tracking-wider">
                    <ShieldCheck className="w-4 h-4 text-[#5a00b8]" /> Admin Security OTP
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1">
                  <span className="text-xs text-slate-600 font-medium flex items-center gap-1.5">
                    <Mail className="w-4 h-4 text-[#5a00b8]" />
                    Send to: <strong className="text-slate-800">{currentUser?.email || 'admin@indofleet.com'}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={requestInventoryOtp}
                    disabled={adminOtpLoading}
                    className="px-3.5 py-1.5 bg-white hover:bg-purple-100 text-[#5a00b8] border border-purple-300 rounded-xl text-xs font-bold transition cursor-pointer shadow-2xs"
                  >
                    {adminOtpLoading ? 'Sending...' : inventoryOtpSent ? 'Resend OTP' : 'Request Email OTP'}
                  </button>
                </div>

                {inventoryOtpSent && (
                  <div className="space-y-1">
                    <input
                      type="text"
                      maxLength={6}
                      value={inventoryOtp}
                      onChange={(e) => setInventoryOtp(e.target.value.replace(/[^0-9]/g, ''))}
                      placeholder="Enter 6-digit OTP code"
                      className="w-full px-3 py-2 rounded-xl border border-purple-300 text-xs font-mono font-bold tracking-widest text-slate-900 bg-white focus:outline-none focus:border-[#5a00b8]"
                    />
                    <p className="text-[11px] text-purple-700 font-medium">
                      💡 Tip: Enter the 6-digit OTP sent to your registered email.
                    </p>
                  </div>
                )}
              </div>

              {adminOtpError && <p className="text-xs text-rose-600 bg-red-50 p-2.5 rounded-xl border border-red-200 font-medium">{adminOtpError}</p>}

              <div className="pt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setShowAddSingleDrone(false)} className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold cursor-pointer">
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#5a00b8] hover:bg-[#4a0099] text-white text-xs font-bold cursor-pointer shadow-md shadow-orange-500/20"
                >
                  Add Drone to Fleet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}


      {showBulkDroneModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Bulk Drone Fleet Provisioning</h3>
                <p className="text-xs text-slate-500">Bulk provision drone inventory with initial placeholder IDs</p>
              </div>
              <button onClick={() => setShowBulkDroneModal(false)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleBulkAddDrones} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Batch Quantity Presets</label>
                <div className="grid grid-cols-6 gap-2 mb-3">
                  {[10, 25, 50, 100, 250, 500].map((qty) => (
                    <button
                      key={qty}
                      type="button"
                      onClick={() => setBulkCount(qty)}
                      className={`py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        bulkCount === qty ? 'bg-[#5a00b8] text-white border-[#5a00b8] shadow-sm' : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      +{qty}
                    </button>
                  ))}
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">Custom Quantity Input (Max 5,000)</label>
                  <input
                    type="number"
                    min={1}
                    max={5000}
                    value={bulkCount}
                    onChange={(e) => setBulkCount(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-bold text-slate-900 focus:outline-none focus:border-[#5a00b8]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">UAV Model Name</label>
                  <select value={bulkModel} onChange={(e) => setBulkModel(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-semibold">
                    <option value="700RPAV">700RPAV (Primary Fleet UAV)</option>
                    <option value="Cyberone Pro">Cyberone Pro (Standard Long-Range)</option>
                    <option value="Cyberone Max">Cyberone Max (Heavy Cargo &amp; Defense)</option>
                    <option value="IndoHawk Alpha">IndoHawk Alpha (High-Speed Patrol)</option>
                    <option value="StealthPro VTOL">StealthPro VTOL (Long Endurance Hybrid)</option>
                    <option value="AgriWing X">AgriWing X (Agricultural Operations)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Category (Optional)</label>
                  <input
                    type="text"
                    value={bulkCategory}
                    onChange={(e) => setBulkCategory(e.target.value)}
                    placeholder="e.g. General UAV"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Drone ID Prefix</label>
                <input
                  type="text"
                  value={bulkPrefix}
                  onChange={(e) => setBulkPrefix(e.target.value)}
                  placeholder="e.g. INW-UAV"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-mono font-bold"
                />
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Generates sequential IDs: {bulkPrefix}-0001, {bulkPrefix}-0002, etc.
                </p>
              </div>

              <div className="p-3.5 bg-purple-50/70 rounded-2xl border border-purple-100 space-y-2">
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={bulkIsVerified}
                    onChange={(e) => setBulkIsVerified(e.target.checked)}
                    className="w-4 h-4 rounded text-[#5a00b8] focus:ring-[#5a00b8] border-slate-300"
                  />
                  <span className="text-xs font-bold text-slate-950">
                    Mark entire batch as Verified IDs
                  </span>
                </label>
                <p className="text-[11px] text-purple-700 pl-6">
                  Recommended: Leave unchecked for initial placeholder batches. Drones will be marked as "Unverified ID", allowing you to edit and verify each unit individually as physical deliveries arrive.
                </p>
              </div>


              <div className="p-3.5 bg-purple-50/70 border border-purple-200 rounded-2xl space-y-2 font-sans">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#5a00b8] flex items-center gap-1.5 uppercase tracking-wider">
                    <ShieldCheck className="w-4 h-4 text-[#5a00b8]" /> Admin Security OTP
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1">
                  <span className="text-xs text-slate-600 font-medium flex items-center gap-1.5">
                    <Mail className="w-4 h-4 text-[#5a00b8]" />
                    Send to: <strong className="text-slate-800">{currentUser?.email || 'admin@indofleet.com'}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={requestInventoryOtp}
                    disabled={adminOtpLoading}
                    className="px-3.5 py-1.5 bg-white hover:bg-purple-100 text-[#5a00b8] border border-purple-300 rounded-xl text-xs font-bold transition cursor-pointer shadow-2xs"
                  >
                    {adminOtpLoading ? 'Sending...' : inventoryOtpSent ? 'Resend OTP' : 'Request Email OTP'}
                  </button>
                </div>

                {inventoryOtpSent && (
                  <div className="space-y-1">
                    <input
                      type="text"
                      maxLength={6}
                      value={inventoryOtp}
                      onChange={(e) => setInventoryOtp(e.target.value.replace(/[^0-9]/g, ''))}
                      placeholder="Enter 6-digit OTP code"
                      className="w-full px-3 py-2 rounded-xl border border-purple-300 text-xs font-mono font-bold tracking-widest text-slate-900 bg-white focus:outline-none focus:border-[#5a00b8]"
                    />
                    <p className="text-[11px] text-purple-700 font-medium">
                      💡 Tip: Enter the 6-digit OTP sent to your registered email.
                    </p>
                  </div>
                )}
              </div>

              {adminOtpError && <p className="text-xs text-rose-600 bg-red-50 p-2.5 rounded-xl border border-red-200 font-medium">{adminOtpError}</p>}

              <div className="pt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setShowBulkDroneModal(false)} className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold cursor-pointer">
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={bulkSubmitting || Boolean(bulkImportError)}
                  className="px-5 py-2 rounded-xl bg-[#5a00b8] hover:bg-[#4a0099] text-white text-xs font-bold cursor-pointer flex items-center gap-1.5 shadow-md shadow-orange-500/20"
                >
                  {bulkSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                  <span>Add Batch of {bulkCount} Drones to DB</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}


      {showDispatchModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Dispatch Drone Consignment to Client</h3>
                <p className="text-xs text-slate-500">Ship manufactured UAV units with technical handover challan</p>
              </div>
              <button onClick={() => setShowDispatchModal(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleDispatchDrones} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Client / Receiving Organization *</label>
                <input
                  type="text"
                  required
                  value={dispatchClient}
                  onChange={(e) => setDispatchClient(e.target.value)}
                  placeholder="e.g. Indian Army Aviation Wing / Adani Agri Corp"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Receiving Officer / Consignee</label>
                  <input
                    type="text"
                    value={dispatchContact}
                    onChange={(e) => setDispatchContact(e.target.value)}
                    placeholder="e.g. Col. Rajesh Rathore"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Contact Phone</label>
                  <PhoneInput value={dispatchPhone} onChange={(v) => setDispatchPhone(v)} placeholder="e.g. 9876543210" size="sm" inputClassName="text-sm" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Client Destination / Delivery Facility *</label>
                <input
                  type="text"
                  required
                  value={dispatchAddress}
                  onChange={(e) => setDispatchAddress(e.target.value)}
                  placeholder="e.g. Leh Defense Base Depot, Ladakh"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Drone Model</label>
                  <select value={dispatchModel} onChange={(e) => setDispatchModel(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-semibold">
                    <option value="Cyberone Pro">Cyberone Pro</option>
                    <option value="Cyberone Max">Cyberone Max</option>
                    <option value="StealthPro VTOL">StealthPro VTOL</option>
                    <option value="AgriWing X">AgriWing X</option>
                    <option value="IndoHawk Alpha">IndoHawk Alpha</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Quantity of Units</label>
                  <input
                    type="number"
                    min={1}
                    max={500}
                    value={dispatchUnits}
                    onChange={(e) => setDispatchUnits(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Logistics Transport Carrier</label>
                <select value={dispatchCarrier} onChange={(e) => setDispatchCarrier(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-semibold">
                  <option value="IndoFleet Secured Fleet Van">IndoFleet Secured Fleet Van (Regional)</option>
                  <option value="Dedicated Heavy Freight Cargo Truck">Dedicated Heavy Freight Cargo Truck (Inter-state)</option>
                  <option value="Express Air Cargo Logistics">Express Air Cargo Logistics (National)</option>
                  <option value="Defense Escorted Convoy">Defense Escorted Convoy (Special Clearance)</option>
                </select>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setShowDispatchModal(false)} className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-[#5a00b8] hover:bg-[#280058] text-white text-xs font-bold cursor-pointer">
                  Confirm &amp; Dispatch Drones
                </button>
              </div>
            </form>
          </div>
        </div>
      )}


      {selectedReservedDrone && (() => {
        const drone = selectedReservedDrone;
        const linkedOrder = getLinkedOrderForDrone(drone);
        const copyOrderId = (id: string) => {
          navigator.clipboard.writeText(id);
          setCopiedText(id);
          setTimeout(() => setCopiedText(null), 2000);
        };

        return (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl p-6 sm:p-7 max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-150 border border-slate-100">

              <div className="flex items-start justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-700 flex items-center justify-center font-black border border-purple-100 shrink-0">
                    <ShoppingBag className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-black text-slate-900">Reserved Drone Specification</h3>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-purple-100 text-purple-800 border border-purple-200">
                        Reserved Unit
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Drone ID <span className="font-mono font-bold text-slate-900">{drone.id}</span> is linked to active booking
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedReservedDrone(null)}
                  className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>


              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3.5 w-full sm:w-auto">
                  {drone.image_url ? (
                    <img src={drone.image_url} alt={drone.model} className="w-16 h-12 rounded-xl object-cover border border-slate-200 shrink-0" />
                  ) : (
                    <div className="w-16 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-400 shrink-0">
                      <ImageIcon className="w-5 h-5" />
                    </div>
                  )}
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">{drone.model}</h4>
                    <p className="text-xs text-slate-500 font-mono">Serial: {drone.serial_number || drone.id}</p>
                    <p className="text-[11px] text-slate-400">{drone.category || 'General UAV'} • {drone.current_city || 'A-21, Sector 60, Noida'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 self-end sm:self-auto">
                  <span className="px-3 py-1 rounded-xl text-xs font-bold bg-white border border-slate-200 text-slate-700">
                    Status: <strong className="text-purple-700 uppercase">{drone.status || 'Active'}</strong>
                  </span>
                  <span className="px-3 py-1 rounded-xl text-xs font-bold bg-white border border-slate-200 text-slate-700">
                    QC: <strong className="text-emerald-600 uppercase">{drone.qc_status || 'passed'}</strong>
                  </span>
                </div>
              </div>


              {linkedOrder ? (
                <div className="space-y-4">
                  <div className="p-4 sm:p-5 rounded-2xl bg-purple-50/40 border border-purple-200/70 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-purple-100">
                      <div>
                        <p className="text-[10px] font-bold text-purple-700 uppercase tracking-wider">Consignment Order ID</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="font-mono font-black text-slate-900 text-base">{linkedOrder.id}</span>
                          <button
                            type="button"
                            onClick={() => copyOrderId(linkedOrder.id)}
                            className="p-1 rounded-lg hover:bg-purple-100 text-purple-700 text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer"
                          >
                            {copiedText === linkedOrder.id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                            <span className="text-[10px]">{copiedText === linkedOrder.id ? 'Copied' : 'Copy'}</span>
                          </button>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-1 rounded-xl text-[11px] font-bold bg-white border border-purple-200 text-purple-800 shadow-2xs uppercase">
                          Status: {linkedOrder.status}
                        </span>
                        {linkedOrder.created_at && (
                          <span className="text-[11px] text-slate-500 font-medium">
                            {new Date(linkedOrder.created_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                          </span>
                        )}
                      </div>
                    </div>


                    <div className="grid sm:grid-cols-2 gap-4 text-xs">

                      <div className="p-3.5 rounded-xl bg-white border border-purple-100 space-y-1.5 shadow-2xs">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                          <User className="w-3 h-3 text-purple-600" /> Customer Information
                        </p>
                        <p className="font-bold text-slate-900 text-sm">{linkedOrder.customer_name || linkedOrder.client_name || 'Customer'}</p>
                        {linkedOrder.customer_email && (
                          <p className="text-slate-600 flex items-center gap-1.5 font-medium">
                            <Mail className="w-3 h-3 text-slate-400" />
                            <a href={`mailto:${linkedOrder.customer_email}`} className="hover:underline text-purple-700">{linkedOrder.customer_email}</a>
                          </p>
                        )}
                        {linkedOrder.customer_phone && (
                          <p className="text-slate-600 flex items-center gap-1.5 font-medium">
                            <Phone className="w-3 h-3 text-slate-400" />
                            <a href={`tel:${linkedOrder.customer_phone}`} className="hover:underline text-purple-700">{linkedOrder.customer_phone}</a>
                          </p>
                        )}
                      </div>


                      <div className="p-3.5 rounded-xl bg-white border border-purple-100 space-y-1.5 shadow-2xs">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-purple-600" /> Delivery Destination
                        </p>
                        <p className="font-bold text-slate-900">
                          {linkedOrder.recipient_name || linkedOrder.customer_name}
                          {linkedOrder.recipient_phone ? <span className="text-slate-500 font-normal ml-1">({linkedOrder.recipient_phone})</span> : null}
                        </p>
                        <p className="text-slate-600 leading-relaxed font-medium">
                          {linkedOrder.drop_address || linkedOrder.destination_address || 'Customer destination'}
                        </p>
                      </div>
                    </div>


                    <div className="p-3.5 rounded-xl bg-white border border-purple-100 space-y-2 text-xs shadow-2xs">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-700">Consignment Summary:</span>
                        <span className="font-bold text-purple-800 bg-purple-50 px-2 py-0.5 rounded-md border border-purple-200">
                          {linkedOrder.units_count || (linkedOrder.reserved_inventory_ids?.length) || 1} Unit(s) Booked
                        </span>
                      </div>
                      <p className="text-slate-600 font-medium">
                        Model: <strong className="text-slate-900">{linkedOrder.drone_model || linkedOrder.package_type || drone.model}</strong>
                      </p>
                      {linkedOrder.delivery_notes && (
                        <p className="text-slate-500 italic bg-slate-50 p-2 rounded-lg border border-slate-200/60">
                          "Notes: {linkedOrder.delivery_notes}"
                        </p>
                      )}
                    </div>


                    {Array.isArray(linkedOrder.reserved_inventory_ids) && linkedOrder.reserved_inventory_ids.length > 0 && (
                      <div className="space-y-1.5">
                        <p className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                          All Aircraft Reserved Under Order {linkedOrder.id} ({linkedOrder.reserved_inventory_ids.length}):
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {linkedOrder.reserved_inventory_ids.map((dId: string) => (
                            <span
                              key={dId}
                              className={`px-2.5 py-1 rounded-lg font-mono text-xs font-bold border ${
                                dId === drone.id
                                  ? 'bg-[#5a00b8] text-white border-[#5a00b8] shadow-xs ring-2 ring-orange-400/30'
                                  : 'bg-white text-slate-700 border-purple-200 hover:bg-purple-50 cursor-pointer'
                              }`}
                              onClick={() => {
                                const targetDrone = drones.find((d) => d.id === dId);
                                if (targetDrone) setSelectedReservedDrone(targetDrone);
                              }}
                            >
                              {dId} {dId === drone.id ? '(Active View)' : ''}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="p-6 rounded-2xl bg-amber-50 border border-amber-200 text-center space-y-2">
                  <AlertCircle className="w-8 h-8 text-amber-600 mx-auto" />
                  <p className="text-sm font-bold text-amber-900">Assigned Order Record in Transition</p>
                  <p className="text-xs text-amber-700">
                    Order ID <span className="font-mono font-bold">{drone.assigned_order || drone.delivery_data?.assigned_order || 'N/A'}</span> is assigned to this drone unit.
                  </p>
                </div>
              )}


              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                <div className="text-xs text-slate-400 font-medium">
                  {linkedOrder ? 'Live reservation data synced from Supabase' : 'Direct Drone Unit view'}
                </div>
                <div className="flex items-center gap-2">
                  {linkedOrder && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedReservedDrone(null);
                        setActiveTab('delivery');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="px-4 py-2 rounded-xl bg-purple-700 hover:bg-purple-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
                    >
                      <Package className="w-3.5 h-3.5" />
                      <span>Track In Delivery Module</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setSelectedReservedDrone(null)}
                    className="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold cursor-pointer transition-colors"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}


      {managingOrder && (
        <div className="fixed inset-0 z-[120] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Manage Order #{managingOrder.order_number || managingOrder.id}</h3>
                <p className="text-xs text-slate-500">Hold, cancel, reschedule, or resume order fulfillment</p>
              </div>
              <button onClick={() => setManagingOrder(null)} className="text-slate-400 hover:text-slate-700 p-1 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>


            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 text-xs space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-500">Customer / Client:</span>
                <span className="font-bold text-slate-900">{managingOrder.customer_name || managingOrder.client_name || 'Client'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Current Status:</span>
                <span className="font-mono font-bold uppercase text-[#5a00b8]">{managingOrder.status}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Destination:</span>
                <span className="font-medium text-slate-700 truncate max-w-[240px]">{managingOrder.drop_address || managingOrder.destination_address || '—'}</span>
              </div>
            </div>

            <form onSubmit={handleManageOrderStatus} className="space-y-4 text-xs">

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Select Action</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setManageAction('hold')}
                    className={`p-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition ${
                      manageAction === 'hold'
                        ? 'bg-amber-50 border-amber-400 text-amber-900 ring-2 ring-amber-400/30'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Pause className="w-3.5 h-3.5 text-amber-600" />
                    <span>Put On Hold</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setManageAction('reschedule')}
                    className={`p-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition ${
                      manageAction === 'reschedule'
                        ? 'bg-purple-50 border-purple-400 text-[#5a00b8] ring-2 ring-purple-400/30'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Calendar className="w-3.5 h-3.5 text-purple-600" />
                    <span>Reschedule</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setManageAction('resume')}
                    className={`p-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition ${
                      manageAction === 'resume'
                        ? 'bg-emerald-50 border-emerald-400 text-emerald-900 ring-2 ring-emerald-400/30'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Play className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Resume Order</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setManageAction('cancel')}
                    className={`p-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition ${
                      manageAction === 'cancel'
                        ? 'bg-rose-50 border-rose-400 text-rose-900 ring-2 ring-rose-400/30'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <X className="w-3.5 h-3.5 text-rose-600" />
                    <span>Cancel Order</span>
                  </button>
                </div>
              </div>


              {manageAction === 'reschedule' && (
                <div className="grid grid-cols-2 gap-3 p-3 bg-purple-50/50 rounded-2xl border border-purple-100">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">New Delivery Date *</label>
                    <input
                      type="date"
                      required
                      value={manageDate}
                      onChange={(e) => setManageDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold bg-white focus:outline-none focus:border-[#5a00b8]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Preferred Time Window</label>
                    <input
                      type="time"
                      value={manageTime}
                      onChange={(e) => setManageTime(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white focus:outline-none focus:border-[#5a00b8]"
                    />
                  </div>
                </div>
              )}


              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Reason / Operational Notes {manageAction === 'cancel' || manageAction === 'hold' ? '*' : '(Optional)'}
                </label>
                <textarea
                  rows={2}
                  required={manageAction === 'cancel' || manageAction === 'hold'}
                  minLength={manageAction === 'hold' ? 5 : 1}
                  value={manageReason}
                  onChange={(e) => setManageReason(e.target.value)}
                  placeholder={
                    manageAction === 'hold'
                      ? 'Detailed reason required (e.g. Weather hold, customer unreachable, clearance pending)...'
                      : manageAction === 'cancel'
                      ? 'e.g. Requested by customer, address unreachable...'
                      : manageAction === 'reschedule'
                      ? 'e.g. Customer requested delivery tomorrow morning...'
                      : 'e.g. Cleared to resume dispatch...'
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#5a00b8]"
                />
              </div>


              {manageAction === 'hold' && (
                <div className="p-3.5 bg-amber-50 rounded-2xl border border-amber-200 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-amber-950 flex items-center gap-1.5">
                      <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
                      Operator Self-Verification (Required)
                    </span>
                    <button
                      type="button"
                      onClick={handleRequestHoldOtp}
                      disabled={manageOtpSending || manageReason.trim().length < 5}
                      className="px-3 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold text-[11px] disabled:opacity-50 cursor-pointer shadow-xs"
                    >
                      {manageOtpSending ? 'Sending OTP...' : manageOtpSent ? 'Resend Code' : 'Send Security Code'}
                    </button>
                  </div>
                  <p className="text-[11px] text-amber-900 leading-snug">
                    To freeze mission transit, verify your identity with the 6-digit security code sent to your registered email.
                  </p>
                  {manageOtpSent && (
                    <div className="space-y-1 pt-1.5 border-t border-amber-200">
                      <label className="block text-[11px] font-bold text-amber-950 uppercase tracking-wider">
                        Enter 6-Digit Verification Code *
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={6}
                        value={manageOtp}
                        onChange={(e) => setManageOtp(e.target.value.replace(/\D/g, ''))}
                        placeholder="••••••"
                        className="w-full px-3 py-2 rounded-xl border border-amber-300 font-mono font-black text-center text-sm tracking-widest bg-white focus:outline-none focus:border-amber-600"
                      />
                      {manageOtpMessage && (
                        <p className="text-[10px] text-emerald-700 font-bold">{manageOtpMessage}</p>
                      )}
                    </div>
                  )}
                </div>
              )}

              {manageAction === 'cancel' && (
                <div className="p-3 bg-rose-50 rounded-xl border border-rose-200 text-[11px] text-rose-800 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>
                    Cancelling this order will release all reserved fleet drones back to active stock and notify the customer via email.
                  </span>
                </div>
              )}

              {manageError && (
                <p className="text-xs text-rose-600 bg-red-50 p-2.5 rounded-xl border border-red-200 font-medium">
                  {manageError}
                </p>
              )}

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setManagingOrder(null);
                    setManageOtp('');
                    setManageOtpSent(false);
                    setManageOtpMessage('');
                  }}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold cursor-pointer hover:bg-slate-50"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={
                    manageSubmitting ||
                    (manageAction === 'hold' && manageReason.trim().length < 5)
                  }
                  className={`px-5 py-2 rounded-xl text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs disabled:opacity-50 ${
                    manageAction === 'cancel'
                      ? 'bg-rose-600 hover:bg-rose-700'
                      : manageAction === 'hold'
                      ? 'bg-amber-600 hover:bg-amber-700'
                      : 'bg-[#5a00b8] hover:bg-purple-900'
                  }`}
                >
                  {manageSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span className="capitalize">Confirm {manageAction}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}


      {adminTrackingOrder && (
        <div className="fixed inset-0 z-[130] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-3xl w-full max-h-[92vh] overflow-y-auto shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
                  <h3 className="text-lg font-black text-slate-900">
                    Live Flight Radar — #{adminTrackingOrder.order_number || adminTrackingOrder.id}
                  </h3>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">Real-time GPS telemetry, corridor route &amp; mission checkpoints</p>
              </div>
              <button
                onClick={() => setAdminTrackingOrder(null)}
                className="text-slate-400 hover:text-slate-700 p-1.5 rounded-xl hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>


            <div className="space-y-2">
              <CustomerOrderLiveMap order={adminTrackingOrder} />
            </div>


            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Customer / Enterprise</span>
                <p className="font-bold text-slate-900 mt-0.5">{adminTrackingOrder.customer_name || adminTrackingOrder.client_name || 'Client Facility'}</p>
                <p className="text-[11px] text-slate-500 font-mono mt-0.5">{adminTrackingOrder.customer_phone || 'Direct dispatch'}</p>
              </div>

              <div className="p-3 bg-purple-50/50 rounded-2xl border border-purple-100">
                <span className="text-[10px] font-bold text-purple-700 uppercase tracking-wider block">Operational Status</span>
                <p className="font-mono font-bold uppercase text-[#5a00b8] mt-0.5">{adminTrackingOrder.status}</p>
                {adminTrackingOrder.status === 'on-hold' && adminTrackingOrder.hold_reason && (
                  <p className="text-[11px] text-amber-900 font-medium mt-0.5">Hold: {adminTrackingOrder.hold_reason}</p>
                )}
              </div>

              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Hardware Consignment</span>
                <p className="font-semibold text-slate-800 mt-0.5">{adminTrackingOrder.drones_shipped || adminTrackingOrder.package_type || '700RPAV Unit'}</p>
                <p className="text-[11px] text-slate-500 mt-0.5">Carrier: {adminTrackingOrder.carrier || 'IndoFleet Fleet'}</p>
              </div>
            </div>


            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 text-xs space-y-1.5">
              <div className="flex items-start gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200 shrink-0">
                  Origin Hub
                </span>
                <span className="text-slate-700 font-medium">{adminTrackingOrder.pickup_address || 'A-21, Sector 60, Noida, Gautam Buddha Nagar, Uttar Pradesh 201301'}</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md border border-purple-200 shrink-0">
                  Destination
                </span>
                <span className="text-slate-900 font-semibold">{adminTrackingOrder.drop_address || adminTrackingOrder.destination_address || 'Client Landing Base'}</span>
              </div>
            </div>


            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <button
                onClick={() => {
                  const targetId = adminTrackingOrder.id;
                  setAdminTrackingOrder(null);
                  onNavigate('track');
                  window.history.pushState({}, '', `/track?id=${targetId}`);
                }}
                className="px-4 py-2 rounded-xl bg-purple-50 hover:bg-purple-100 text-[#5a00b8] border border-purple-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Open Full Tracking Page</span>
              </button>

              <button
                onClick={() => setAdminTrackingOrder(null)}
                className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer transition shadow-xs"
              >
                Close Radar
              </button>
            </div>
          </div>
        </div>
      )}


      <DroneQRCodeModal
        isOpen={Boolean(selectedQrDrone)}
        onClose={() => setSelectedQrDrone(null)}
        drone={selectedQrDrone}
        onOpenInspection={(droneId) => {
          setSelectedQrDrone(null);
          setSelectedInspectionDroneId(droneId);
          setSelectedInspectionDeliveryId('');
          setShowInspectionModal(true);
        }}
        onNavigate={onNavigate}
      />


      <BulkQrDownloadModal
        isOpen={showBulkQrModal}
        onClose={() => setShowBulkQrModal(false)}
        allDrones={drones}
      />


      <DroneQRScannerModal
        isOpen={showQrScanner}
        onClose={() => setShowQrScanner(false)}
        availableDrones={drones}
        onSelectDroneForInspection={(droneId) => {
          setShowQrScanner(false);
          setSelectedInspectionDroneId(droneId);
          setSelectedInspectionDeliveryId('');
          setShowInspectionModal(true);
        }}
        onSelectDroneForQRLabel={(drone) => {
          setShowQrScanner(false);
          setSelectedQrDrone(drone);
        }}
      />


      <PostDeliveryInspectionModal
        isOpen={showInspectionModal}
        onClose={() => setShowInspectionModal(false)}
        droneId={selectedInspectionDroneId}
        deliveryId={selectedInspectionDeliveryId}
        availableDrones={drones}
        onSuccess={() => {
          fetchData();
          setToastMessage('Airframe condition inspection successfully recorded!');
          setTimeout(() => setToastMessage(''), 4000);
        }}
      />
    </div>
  );
};
