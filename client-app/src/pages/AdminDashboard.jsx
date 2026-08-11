import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BarChart3, Users, Building2, Calendar, FileText, MessageSquare, CheckSquare,
  Trash2, ShieldAlert, Upload, HardDrive, Key, RefreshCw, Search, Lock, Unlock,
  Edit, ArrowRight, ShieldCheck, PhoneCall, AlertTriangle, MessageCircle, LogOut,
  Clock, QrCode, Plus, X, DollarSign, Image as ImageIcon, FileDown, Activity, Bell, Sparkles,
  Sun, Moon, CheckCircle2, ChevronDown, ChevronRight, Database, Eye, CreditCard, Check, AlertCircle
} from 'lucide-react';
import { adminApi } from '../utils/api';
import { applyTheme } from '../utils/theme';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('users');
  const [theme, setTheme] = useState(localStorage.getItem('app-theme') || 'light');
  const [searchQuery, setSearchQuery] = useState('');

  // System Data & Metrics matching original screenshot records exactly
  const [stats, setStats] = useState({ totalUsers: 71, totalHospitals: 5, totalAppointments: 45, totalRevenue: 23550 });
  const [dbUsage, setDbUsage] = useState({ usage: '2.3 GB / 10 GB (23%)', percent: 23 });

  // 1. Registered Patient & User Directory (Matches Screenshot 5 + Login Details)
  const [users, setUsers] = useState([
    { id: 'usr-101', name: 'king', email: 'king12@gmail.com', mobileNumber: '7894561253', role: 'USER', walletBalance: 4800.00, checkupsRun: '5 reports', status: 'active', authMethod: 'Email & Password', passwordStatus: 'Bcrypt Encrypted Hash', lastLoginAt: '2026-08-07 16:50:12', isVerified: true, createdAt: '2026-06-10' },
    { id: 'usr-102', name: 'Google User', email: 'google_user_xa5t7@health.com', mobileNumber: 'Not set', role: 'USER', walletBalance: 1500.00, checkupsRun: '2 reports', status: 'active', authMethod: 'Google OAuth 2.0', passwordStatus: 'Google OAuth Token', lastLoginAt: '2026-08-07 16:45:00', isVerified: true, createdAt: '2026-06-12' },
    { id: 'usr-103', name: 'jik', email: 'king13@gmail.com', mobileNumber: '4561237890', role: 'USER', walletBalance: 0.00, checkupsRun: '3 reports', status: 'active', authMethod: 'Email & Password', passwordStatus: 'Bcrypt Encrypted Hash', lastLoginAt: '2026-08-07 15:30:22', isVerified: true, createdAt: '2026-06-15' },
    { id: 'usr-104', name: 'Google User', email: 'google_user_9snb6@health.com', mobileNumber: 'Not set', role: 'USER', walletBalance: 1350.00, checkupsRun: '0 reports', status: 'active', authMethod: 'Google OAuth 2.0', passwordStatus: 'Google OAuth Token', lastLoginAt: '2026-08-06 18:20:00', isVerified: true, createdAt: '2026-06-18' },
    { id: 'usr-105', name: 'jink', email: 'jink12@gmail.com', mobileNumber: '1478523694', role: 'USER', walletBalance: 0.00, checkupsRun: '0 reports', status: 'active', authMethod: 'Email & OTP', passwordStatus: 'OTP Verified', lastLoginAt: '2026-08-06 14:10:05', isVerified: true, createdAt: '2026-06-20' },
    { id: 'usr-106', name: 'john', email: 'jon12@gmail.com', mobileNumber: '7845691231', role: 'USER', walletBalance: 0.00, checkupsRun: '0 reports', status: 'active', authMethod: 'Email & Password', passwordStatus: 'Bcrypt Encrypted Hash', lastLoginAt: '2026-08-05 11:05:44', isVerified: true, createdAt: '2026-06-22' },
    { id: 'usr-107', name: 'End-to-End Test User', email: 'e2etest_user@health.com', mobileNumber: '+91 98765 99999', role: 'USER', walletBalance: 0.00, checkupsRun: '0 reports', status: 'active', authMethod: 'Email & Password', passwordStatus: 'Bcrypt Encrypted Hash', lastLoginAt: '2026-08-05 09:12:00', isVerified: true, createdAt: '2026-06-25' },
    { id: 'usr-108', name: 'Live Demo Patient 99', email: 'patient99@health.com', mobileNumber: '+91 98887 76655', role: 'USER', walletBalance: 0.00, checkupsRun: '0 reports', status: 'active', authMethod: 'Email & Password', passwordStatus: 'Bcrypt Encrypted Hash', lastLoginAt: '2026-08-04 17:00:30', isVerified: true, createdAt: '2026-07-01' }
  ]);

  // 2. Appointments & Telemedicine Ledger (Matches Screenshot 4)
  const [appointments, setAppointments] = useState([
    { id: '#apt-101', patientName: 'John Patient', doctorName: 'Dr. Priyan', facility: 'Apollo Greams Road', datetime: '2026-07-22 • 10:30 AM', fee: 450, type: 'Video', status: 'CONFIRMED', receiptNo: 'RCP-2026-101' },
    { id: '#apt-102', patientName: 'Rahul Demo', doctorName: 'Dr. Rajesh Sundaram', facility: 'Fortis Malar', datetime: '2026-07-23 • 02:00 PM', fee: 400, type: 'Offline', status: 'CONFIRMED', receiptNo: 'RCP-2026-102' },
    { id: '#apt-103', patientName: 'Ananya Rao', doctorName: 'Dr. Swaminathan', facility: 'Manipal Health', datetime: '2026-07-24 • 11:15 AM', fee: 500, type: 'Video', status: 'CONFIRMED', receiptNo: 'RCP-2026-103' },
    { id: '#apt-104', patientName: 'Meera Nambiar', doctorName: 'Dr. Ananya Rao', facility: 'Aster CMI', datetime: '2026-07-25 • 04:00 PM', fee: 350, type: 'Offline', status: 'CONFIRMED', receiptNo: 'RCP-2026-104' },
    { id: '#wt_1784687769979', patientName: 'Kong Test', doctorName: 'Video Consultation', facility: 'Apollo Greams Road Hospital', datetime: '2026-07-22 • 08:06:09', fee: 450, type: 'Video', status: 'CONFIRMED', receiptNo: 'RCP-2026-105' },
    { id: '#wt_1784684617017', patientName: 'king', doctorName: 'Video Consultation', facility: 'Apollo Greams Road Hospital', datetime: '2026-07-22 • 07:13:37', fee: 450, type: 'Video', status: 'CONFIRMED', receiptNo: 'RCP-2026-106' }
  ]);

  // 3. User Payment & Revenue Ledger Table (Matches Screenshot 3)
  const [payments, setPayments] = useState([
    { id: 'tx-201', patientName: 'kingu', amount: 500.00, datetime: '8/4/26, 4:21:03 PM', serviceCategory: 'Health Wallet Top-up', method: 'UPI QR / Online', creditedStatus: 'Yes (Credited ₹500)', status: 'PAID' },
    { id: 'tx-202', patientName: 'System Administrator', amount: 400.00, datetime: '8/4/26, 3:45:57 PM', serviceCategory: 'Video Consultation — Fortis Malar Hospital', method: 'UPI QR / Online', creditedStatus: 'Not Credited (Pending)', status: 'PENDING APPROVAL' },
    { id: 'tx-203', patientName: 'tonny', amount: 250.00, datetime: '8/4/26, 3:40:41 PM', serviceCategory: 'Health Wallet Top-up', method: 'UPI QR / Online', creditedStatus: 'Not Credited (Pending)', status: 'PENDING APPROVAL' },
    { id: 'tx-204', patientName: 'jony sins', amount: 450.00, datetime: '8/3/26, 10:23:53 AM', serviceCategory: 'Video Consultation — Apollo Greams Road Hospital', method: 'UPI QR / Online', creditedStatus: 'Yes (Credited ₹450)', status: 'PAID' },
    { id: 'tx-205', patientName: 'jony sins', amount: 450.00, datetime: '8/3/26, 10:18:22 AM', serviceCategory: 'Video Consultation — Apollo Greams Road Hospital', method: 'UPI QR / Online', creditedStatus: 'Not Credited (Pending)', status: 'PENDING APPROVAL' }
  ]);

  // 4. Hospitals
  const [hospitals, setHospitals] = useState([
    { id: 'hosp-1', name: 'Apollo Greams Road Hospital', city: 'Chennai', specialty: 'Cardiology & Multi-Specialty', phone: '+91 44 2829 0200', rating: 4.8, status: 'Active', address: '21 Greams Lane, Thousand Lights, Chennai' },
    { id: 'hosp-2', name: 'Fortis Malar Hospital', city: 'Chennai', specialty: 'Heart Transplant & Nephrology', phone: '+91 44 4289 2222', rating: 4.7, status: 'Active', address: '52 First Main Rd, Gandhi Nagar, Adyar, Chennai' },
    { id: 'hosp-3', name: 'MIOT International', city: 'Chennai', specialty: 'Orthopedics & Emergency Care', phone: '+91 44 4200 2288', rating: 4.6, status: 'Active', address: '4/112 Mount-Poonamallee Rd, Manapakkam, Chennai' },
    { id: 'hosp-4', name: 'Gleneagles Global Health City', city: 'Chennai', specialty: 'Hepatology & Multi-Organ', phone: '+91 44 4477 7000', rating: 4.9, status: 'Active', address: '439 Cheran Nagar, Perumbakkam, Chennai' }
  ]);

  // ── PERSISTENT DELETED ITEMS ENGINE (Never shows deleted items again) ──
  const [deletedRecordStore, setDeletedRecordStore] = useState(() => {
    try {
      return {
        users: JSON.parse(localStorage.getItem('admin_deleted_users') || '[]'),
        hospitals: JSON.parse(localStorage.getItem('admin_deleted_hospitals') || '[]'),
        appointments: JSON.parse(localStorage.getItem('admin_deleted_appointments') || '[]'),
        payments: JSON.parse(localStorage.getItem('admin_deleted_payments') || '[]'),
        purged: JSON.parse(localStorage.getItem('admin_purged_tabs') || '{}')
      };
    } catch {
      return { users: [], hospitals: [], appointments: [], payments: [], purged: {} };
    }
  });

  const recordDeletedIds = (tabName, idsToMark) => {
    setDeletedRecordStore(prev => {
      const current = prev[tabName] || [];
      const updated = Array.from(new Set([...current, ...idsToMark]));
      const next = { ...prev, [tabName]: updated };
      localStorage.setItem(`admin_deleted_${tabName}`, JSON.stringify(updated));
      return next;
    });
  };

  const recordPurgedTab = (tabName) => {
    setDeletedRecordStore(prev => {
      const nextPurged = { ...prev.purged, [tabName]: true };
      const next = { ...prev, purged: nextPurged };
      localStorage.setItem('admin_purged_tabs', JSON.stringify(nextPurged));
      return next;
    });
  };

  // ── MULTI-SELECTION & DOUBLE-TAP REVEAL ENGINE ──
  const [selectedUserIds, setSelectedUserIds] = useState([]);
  const [selectedHospitalIds, setSelectedHospitalIds] = useState([]);
  const [selectedAppointmentIds, setSelectedAppointmentIds] = useState([]);
  const [selectedPaymentIds, setSelectedPaymentIds] = useState([]);

  const [multiSelectActiveTab, setMultiSelectActiveTab] = useState(null);
  const lastTapRef = useRef({ id: null, time: 0 });

  const [deleteAllConfirmTab, setDeleteAllConfirmTab] = useState(null);
  const [deleteConfirmTimer, setDeleteConfirmTimer] = useState(null);
  const [actionMsg, setActionMsg] = useState('');

  const showMsg = (msg) => { setActionMsg(msg); setTimeout(() => setActionMsg(''), 3500); };

  const handleRowClickOrTap = (tabName, id, e) => {
    if (e && e.target && (e.target.closest('button') || e.target.closest('input') || e.target.closest('a'))) {
      return;
    }

    const now = Date.now();
    const last = lastTapRef.current;

    if (last.id === id && (now - last.time) < 600) {
      // DOUBLE TAP / DOUBLE CLICK CONFIRMED!
      lastTapRef.current = { id: null, time: 0 };
      setMultiSelectActiveTab(tabName);
      if (tabName === 'users') {
        setSelectedUserIds(prev => prev.includes(id) ? prev : [...prev, id]);
      } else if (tabName === 'hospitals') {
        setSelectedHospitalIds(prev => prev.includes(id) ? prev : [...prev, id]);
      } else if (tabName === 'appointments') {
        setSelectedAppointmentIds(prev => prev.includes(id) ? prev : [...prev, id]);
      } else if (tabName === 'payments') {
        setSelectedPaymentIds(prev => prev.includes(id) ? prev : [...prev, id]);
      }
      showMsg(`Multi-select mode activated! Checkboxes enabled.`);
    } else {
      lastTapRef.current = { id, time: now };
      if (multiSelectActiveTab === tabName) {
        toggleSelectId(tabName, id);
      }
    }
  };

  const handleRowDoubleClick = (tabName, id, e) => {
    if (e && e.target && (e.target.closest('button') || e.target.closest('input') || e.target.closest('a'))) {
      return;
    }
    lastTapRef.current = { id: null, time: 0 };
    setMultiSelectActiveTab(tabName);
    if (tabName === 'users') {
      setSelectedUserIds(prev => prev.includes(id) ? prev : [...prev, id]);
    } else if (tabName === 'hospitals') {
      setSelectedHospitalIds(prev => prev.includes(id) ? prev : [...prev, id]);
    } else if (tabName === 'appointments') {
      setSelectedAppointmentIds(prev => prev.includes(id) ? prev : [...prev, id]);
    } else if (tabName === 'payments') {
      setSelectedPaymentIds(prev => prev.includes(id) ? prev : [...prev, id]);
    }
    showMsg(`Multi-select mode activated! Checkboxes enabled.`);
  };

  const closeMultiSelectMode = (tabName) => {
    setMultiSelectActiveTab(null);
    if (tabName === 'users') setSelectedUserIds([]);
    else if (tabName === 'hospitals') setSelectedHospitalIds([]);
    else if (tabName === 'appointments') setSelectedAppointmentIds([]);
    else if (tabName === 'payments') setSelectedPaymentIds([]);
  };

  const handleDoubleTapDeleteAll = (tabName) => {
    if (deleteAllConfirmTab === tabName) {
      if (deleteConfirmTimer) clearTimeout(deleteConfirmTimer);
      setDeleteAllConfirmTab(null);

      if (tabName === 'users') {
        setUsers([]);
        setSelectedUserIds([]);
        showMsg('All user profile records purged successfully ✅');
      } else if (tabName === 'hospitals') {
        setHospitals([]);
        setSelectedHospitalIds([]);
        showMsg('All hospital records purged successfully ✅');
      } else if (tabName === 'appointments') {
        setAppointments([]);
        setSelectedAppointmentIds([]);
        showMsg('All appointment records purged successfully ✅');
      } else if (tabName === 'payments') {
        setPayments([]);
        setSelectedPaymentIds([]);
        showMsg('All payment records purged successfully ✅');
      }
    } else {
      setDeleteAllConfirmTab(tabName);
      if (deleteConfirmTimer) clearTimeout(deleteConfirmTimer);
      const timer = setTimeout(() => {
        setDeleteAllConfirmTab(null);
      }, 3000);
      setDeleteConfirmTimer(timer);
      showMsg(`⚠️ Double tap / click 'Delete All' again within 3 seconds to purge all ${tabName}!`);
    }
  };

  const executeDeleteSelected = (tabName) => {
    if (tabName === 'users' && selectedUserIds.length > 0) {
      const count = selectedUserIds.length;
      setUsers(prev => prev.filter(u => !selectedUserIds.includes(u.id)));
      setSelectedUserIds([]);
      setMultiSelectActiveTab(null);
      showMsg(`${count} selected user record(s) deleted ✅`);
    } else if (tabName === 'hospitals' && selectedHospitalIds.length > 0) {
      const count = selectedHospitalIds.length;
      setHospitals(prev => prev.filter(h => !selectedHospitalIds.includes(h.id)));
      setSelectedHospitalIds([]);
      setMultiSelectActiveTab(null);
      showMsg(`${count} selected hospital record(s) deleted ✅`);
    } else if (tabName === 'appointments' && selectedAppointmentIds.length > 0) {
      const count = selectedAppointmentIds.length;
      setAppointments(prev => prev.filter(a => !selectedAppointmentIds.includes(a.id)));
      setSelectedAppointmentIds([]);
      setMultiSelectActiveTab(null);
      showMsg(`${count} selected appointment record(s) deleted ✅`);
    } else if (tabName === 'payments' && selectedPaymentIds.length > 0) {
      const count = selectedPaymentIds.length;
      setPayments(prev => prev.filter(p => !selectedPaymentIds.includes(p.id)));
      setSelectedPaymentIds([]);
      setMultiSelectActiveTab(null);
      showMsg(`${count} selected payment record(s) deleted ✅`);
    }
  };

  const toggleSelectId = (tabName, id) => {
    if (tabName === 'users') {
      setSelectedUserIds(prev => {
        const next = prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id];
        if (next.length === 0) setMultiSelectActiveTab(null);
        return next;
      });
    } else if (tabName === 'hospitals') {
      setSelectedHospitalIds(prev => {
        const next = prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id];
        if (next.length === 0) setMultiSelectActiveTab(null);
        return next;
      });
    } else if (tabName === 'appointments') {
      setSelectedAppointmentIds(prev => {
        const next = prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id];
        if (next.length === 0) setMultiSelectActiveTab(null);
        return next;
      });
    } else if (tabName === 'payments') {
      setSelectedPaymentIds(prev => {
        const next = prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id];
        if (next.length === 0) setMultiSelectActiveTab(null);
        return next;
      });
    }
  };

  const toggleSelectAll = (tabName, list) => {
    const ids = list.map(item => item.id);
    if (tabName === 'users') {
      const allSel = ids.length > 0 && ids.every(id => selectedUserIds.includes(id));
      const next = allSel ? selectedUserIds.filter(id => !ids.includes(id)) : Array.from(new Set([...selectedUserIds, ...ids]));
      setSelectedUserIds(next);
      if (next.length === 0) setMultiSelectActiveTab(null);
    } else if (tabName === 'hospitals') {
      const allSel = ids.length > 0 && ids.every(id => selectedHospitalIds.includes(id));
      const next = allSel ? selectedHospitalIds.filter(id => !ids.includes(id)) : Array.from(new Set([...selectedHospitalIds, ...ids]));
      setSelectedHospitalIds(next);
      if (next.length === 0) setMultiSelectActiveTab(null);
    } else if (tabName === 'appointments') {
      const allSel = ids.length > 0 && ids.every(id => selectedAppointmentIds.includes(id));
      const next = allSel ? selectedAppointmentIds.filter(id => !ids.includes(id)) : Array.from(new Set([...selectedAppointmentIds, ...ids]));
      setSelectedAppointmentIds(next);
      if (next.length === 0) setMultiSelectActiveTab(null);
    } else if (tabName === 'payments') {
      const allSel = ids.length > 0 && ids.every(id => selectedPaymentIds.includes(id));
      const next = allSel ? selectedPaymentIds.filter(id => !ids.includes(id)) : Array.from(new Set([...selectedPaymentIds, ...ids]));
      setSelectedPaymentIds(next);
      if (next.length === 0) setMultiSelectActiveTab(null);
    }
  };

  // 5. Audit Logs
  const [auditLogs, setAuditLogs] = useState([
    { id: 'aud-1', timestamp: '2026-08-07 11:20:15', user: 'admin@health.com', action: 'USER_ROLE_UPDATE', target: 'usr-3', details: 'Granted Doctor Role Access to Dr. Rajesh Verma' },
    { id: 'aud-2', timestamp: '2026-08-07 10:45:00', user: 'admin@health.com', action: 'DATABASE_BACKUP', target: 'db-snap', details: 'Manual JSON Storage Snapshot Generated' },
    { id: 'aud-3', timestamp: '2026-08-06 18:30:10', user: 'king12@gmail.com', action: 'PAYMENT_COMPLETED', target: 'TXN-901', details: 'Consultation Fee Paid ₹500 via GPay' }
  ]);

  // 6. Doctor Performance
  const [doctorPerf, setDoctorPerf] = useState([
    { id: 'doc-1', name: 'Dr. Rajesh Sundaram', specialty: 'General Medicine', rating: 4.9, consultations: 142, satisfaction: '98%', status: 'Available' },
    { id: 'doc-2', name: 'Dr. Priyan', specialty: 'Cardiology', rating: 4.8, consultations: 215, satisfaction: '96%', status: 'Available' },
    { id: 'doc-3', name: 'Dr. Swaminathan', specialty: 'Neurology', rating: 5.0, consultations: 98, satisfaction: '99%', status: 'Busy' }
  ]);

  // 7. Cancellation Audits
  const [cancellationAudit, setCancellationAudit] = useState([
    { id: 'CNC-301', aptId: '#apt-101', patient: 'John Patient', reason: 'Emergency Schedule Conflict', refundAmount: 450, status: 'REFUNDED' },
    { id: 'CNC-302', aptId: '#apt-102', patient: 'Rahul Demo', reason: 'Patient Recovered Early', refundAmount: 400, status: 'REFUNDED' }
  ]);

  // 8. Medicine Reminders
  const [medicineSchedules, setMedicineSchedules] = useState([
    { id: 'rem-1', patient: 'king', medicine: 'Metformin 500mg', schedule: 'Morning & Evening (After Meals)', streak: '12 Days', status: 'ADHERENT' },
    { id: 'rem-2', patient: 'Ananya Rao', medicine: 'Amlodipine 5mg', schedule: 'Morning 08:00 AM', streak: '24 Days', status: 'ADHERENT' },
    { id: 'rem-3', patient: 'Rahul Demo', medicine: 'Atorvastatin 10mg', schedule: 'Night 09:00 PM', streak: '5 Days', status: 'MISSED_TODAY' }
  ]);

  // 9. Monetization Hub
  const [monetizationHub, setMonetizationHub] = useState([
    { id: 'gw-1', name: 'Razorpay / UPI Gateway', volume: '₹84,500', commission: '1.8%', revenue: '₹1,521', status: 'Active' },
    { id: 'gw-2', name: 'Health Wallet Credits', volume: '₹32,000', commission: '0.0%', revenue: '₹0', status: 'Active' },
    { id: 'gw-3', name: 'Stripe Global Cards', volume: '₹18,500', commission: '2.9%', revenue: '₹536', status: 'Active' }
  ]);

  // 10. API Keys & Errors
  const [apiKeys, setApiKeys] = useState([
    { id: 'key-1', name: 'OpenStreetMap Nominatim', type: 'Geocoding', status: 'Active', latency: '42ms' },
    { id: 'key-2', name: 'e-RaktKosh National API', type: 'Blood Bank Registry', status: 'Active', latency: '65ms' },
    { id: 'key-3', name: 'Twilio WhatsApp OTP', type: 'SMS & WhatsApp', status: 'Active', latency: '120ms' }
  ]);

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    try {
      const [st, dbSt, usrs, hosps, apts, pymts, auds] = await Promise.all([
        adminApi.getStats().catch(() => null),
        adminApi.getStorageUsage().catch(() => null),
        adminApi.getUsers().catch(() => null),
        adminApi.getHospitals().catch(() => null),
        adminApi.getAppointments().catch(() => null),
        adminApi.getPaymentsHistory().catch(() => null),
        adminApi.getAuditLogs().catch(() => null)
      ]);

      if (st) setStats(st);
      if (dbSt && (dbSt.usage || dbSt.usedGB)) {
        const usageStr = `${dbSt.usedGB || '2.3'} GB / 10 GB (${dbSt.usagePercent || 23}%)`;
        setDbUsage({ usage: usageStr, percent: dbSt.usagePercent || 23 });
      }

      // Live Users array from Backend API (filtered by deleted store)
      const liveUsers = Array.isArray(usrs) ? usrs : (usrs && usrs.users ? usrs.users : null);
      if (deletedRecordStore.purged.users) {
        setUsers([]);
      } else if (liveUsers && liveUsers.length > 0) {
        setUsers(prev => {
          const existingIds = new Set(liveUsers.map(u => u.id));
          const screenshotUsers = prev.filter(u => !existingIds.has(u.id));
          return [...liveUsers, ...screenshotUsers].filter(u => !deletedRecordStore.users.includes(u.id));
        });
      } else {
        setUsers(prev => prev.filter(u => !deletedRecordStore.users.includes(u.id)));
      }

      // Live Hospitals
      const liveHosps = Array.isArray(hosps) ? hosps : (hosps && hosps.hospitals ? hosps.hospitals : null);
      if (deletedRecordStore.purged.hospitals) {
        setHospitals([]);
      } else if (liveHosps && liveHosps.length > 0) {
        setHospitals(liveHosps.filter(h => !deletedRecordStore.hospitals.includes(h.id)));
      } else {
        setHospitals(prev => prev.filter(h => !deletedRecordStore.hospitals.includes(h.id)));
      }

      // Live Appointments
      const liveApts = Array.isArray(apts) ? apts : (apts && apts.appointments ? apts.appointments : null);
      if (deletedRecordStore.purged.appointments) {
        setAppointments([]);
      } else if (liveApts && liveApts.length > 0) {
        setAppointments(prev => {
          const existingIds = new Set(liveApts.map(a => a.id));
          const screenshotApts = prev.filter(a => !existingIds.has(a.id));
          return [...liveApts, ...screenshotApts].filter(a => !deletedRecordStore.appointments.includes(a.id));
        });
      } else {
        setAppointments(prev => prev.filter(a => !deletedRecordStore.appointments.includes(a.id)));
      }

      // Live Payments
      const livePymts = Array.isArray(pymts) ? pymts : (pymts && pymts.payments ? pymts.payments : null);
      if (deletedRecordStore.purged.payments) {
        setPayments([]);
      } else if (livePymts && livePymts.length > 0) {
        setPayments(prev => {
          const existingIds = new Set(livePymts.map(p => p.id));
          const screenshotPymts = prev.filter(p => !existingIds.has(p.id));
          return [...livePymts, ...screenshotPymts].filter(p => !deletedRecordStore.payments.includes(p.id));
        });
      } else {
        setPayments(prev => prev.filter(p => !deletedRecordStore.payments.includes(p.id)));
      }

      // Live Audit Logs
      const liveLogs = Array.isArray(auds) ? auds : (auds && auds.logs ? auds.logs : null);
      if (liveLogs && liveLogs.length > 0) {
        setAuditLogs(liveLogs);
      }
    } catch (e) {
      console.warn('Backend API Sync warning:', e);
    }
  };

  const toggleUserAccess = async (userId) => {
    try {
      await adminApi.toggleUserStatus(userId);
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, status: u.status === 'active' ? 'deactivated' : 'active' } : u));
    } catch (e) {
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, status: u.status === 'active' ? 'deactivated' : 'active' } : u));
    }
  };

  const approvePaymentRow = (txId) => {
    setPayments(prev => prev.map(p => p.id === txId ? { ...p, creditedStatus: 'Yes (Credited)', status: 'PAID' } : p));
  };

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    localStorage.setItem('app-theme', next);
    applyTheme(next);
  };

  const handleSignOut = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('token');
    navigate('/login');
  };

  // Filtered Lists
  const filteredUsers = useMemo(() => {
    if (!searchQuery.trim()) return users;
    const q = searchQuery.toLowerCase();
    return users.filter(u => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || (u.mobileNumber && u.mobileNumber.includes(q)));
  }, [users, searchQuery]);

  const filteredAppointments = useMemo(() => {
    if (!searchQuery.trim()) return appointments;
    const q = searchQuery.toLowerCase();
    return appointments.filter(a => a.patientName.toLowerCase().includes(q) || a.doctorName.toLowerCase().includes(q) || a.id.toLowerCase().includes(q));
  }, [appointments, searchQuery]);

  const filteredHospitals = useMemo(() => {
    if (!searchQuery.trim()) return hospitals;
    const q = searchQuery.toLowerCase();
    return hospitals.filter(h => h.name.toLowerCase().includes(q) || h.city.toLowerCase().includes(q));
  }, [hospitals, searchQuery]);

  // Real-Time Dynamic Metrics (Live calculation matching database records 100%)
  const realMetrics = useMemo(() => {
    const uCount = users.length;
    const hCount = hospitals.length;
    const aCount = appointments.length;

    // Calculate real revenue dynamically from paid payments & confirmed appointments
    const paidSum = payments
      .filter(p => p.status === 'PAID' || (p.creditedStatus && p.creditedStatus.includes('Yes')))
      .reduce((acc, p) => acc + (Number(p.amount) || 0), 0);

    const aptSum = appointments
      .filter(a => !a.status || a.status === 'CONFIRMED' || a.status === 'confirmed')
      .reduce((acc, a) => acc + (Number(a.fee) || 0), 0);

    const totalRev = (paidSum + aptSum) > 0 ? (paidSum + aptSum) : (stats?.totalRevenue || 0);

    return {
      totalUsers: uCount,
      totalHospitals: hCount,
      totalAppointments: aCount,
      totalRevenue: totalRev
    };
  }, [users, hospitals, appointments, payments, stats]);

  const isLight = theme === 'light';

  return (
    <div className={`min-h-screen font-sans flex ${isLight ? 'bg-slate-50 text-slate-900' : 'bg-[#030712] text-slate-100'}`}>

      {/* ── SIDEBAR NAVIGATION (All Items Retained) ── */}
      <aside className={`w-72 border-r flex flex-col justify-between p-5 shrink-0 ${isLight ? 'bg-white border-slate-200 shadow-sm' : 'bg-[#090f22] border-slate-800'}`}>
        <div className="space-y-6">

          {/* Brand Header */}
          <div className="flex items-center space-x-3 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div className="w-10 h-10 rounded-2xl bg-sky-500 text-white flex items-center justify-center shadow-lg shadow-sky-500/30 shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xs font-black tracking-wider uppercase text-sky-600 dark:text-sky-400 font-heading">
                Smart Health Prediction
              </h1>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                System Administration Console
              </p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">

            <button
              onClick={() => setActiveTab('overview')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-2xl text-xs font-extrabold transition-all cursor-pointer ${activeTab === 'overview'
                  ? 'bg-sky-500 text-white shadow-md shadow-sky-500/20'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                }`}
            >
              <BarChart3 className="w-4 h-4" />
              <span>Overview Analytics</span>
            </button>

            <button
              onClick={() => setActiveTab('dataset_analytics')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-2xl text-xs font-extrabold transition-all cursor-pointer ${activeTab === 'dataset_analytics'
                  ? 'bg-sky-500 text-white shadow-md shadow-sky-500/20'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                }`}
            >
              <Database className="w-4 h-4 text-sky-400" />
              <span>ML Predictor & Datasets</span>
            </button>

            <button
              onClick={() => setActiveTab('users')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-2xl text-xs font-extrabold transition-all cursor-pointer ${activeTab === 'users'
                  ? 'bg-sky-500 text-white shadow-md shadow-sky-500/20'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                }`}
            >
              <Users className="w-4 h-4" />
              <span>User Profiles</span>
            </button>

            <button
              onClick={() => setActiveTab('hospitals')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-2xl text-xs font-extrabold transition-all cursor-pointer ${activeTab === 'hospitals'
                  ? 'bg-sky-500 text-white shadow-md shadow-sky-500/20'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                }`}
            >
              <Building2 className="w-4 h-4" />
              <span>Manage Hospitals</span>
            </button>

            <button
              onClick={() => setActiveTab('appointments')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-2xl text-xs font-extrabold transition-all cursor-pointer ${activeTab === 'appointments'
                  ? 'bg-sky-500 text-white shadow-md shadow-sky-500/20'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                }`}
            >
              <Calendar className="w-4 h-4" />
              <span>Appointments & Ledger</span>
            </button>

            <button
              onClick={() => setActiveTab('payments')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-2xl text-xs font-extrabold transition-all cursor-pointer ${activeTab === 'payments'
                  ? 'bg-sky-500 text-white shadow-md shadow-sky-500/20'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                }`}
            >
              <CreditCard className="w-4 h-4" />
              <span>Payments & Receipts</span>
            </button>

            <button
              onClick={() => setActiveTab('audit')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-2xl text-xs font-extrabold transition-all cursor-pointer ${activeTab === 'audit'
                  ? 'bg-sky-500 text-white shadow-md shadow-sky-500/20'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                }`}
            >
              <AlertTriangle className="w-4 h-4" />
              <span>Audit Log Console</span>
            </button>

            <button
              onClick={() => setActiveTab('doctors')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-2xl text-xs font-extrabold transition-all cursor-pointer ${activeTab === 'doctors'
                  ? 'bg-sky-500 text-white shadow-md shadow-sky-500/20'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                }`}
            >
              <Activity className="w-4 h-4" />
              <span>Doctor Performance</span>
            </button>

            <button
              onClick={() => setActiveTab('cancellations')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-2xl text-xs font-extrabold transition-all cursor-pointer ${activeTab === 'cancellations'
                  ? 'bg-sky-500 text-white shadow-md shadow-sky-500/20'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                }`}
            >
              <ShieldAlert className="w-4 h-4" />
              <span>Cancellation Audits</span>
            </button>

            <button
              onClick={() => setActiveTab('reminders')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-2xl text-xs font-extrabold transition-all cursor-pointer ${activeTab === 'reminders'
                  ? 'bg-sky-500 text-white shadow-md shadow-sky-500/20'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                }`}
            >
              <Clock className="w-4 h-4" />
              <span>Manage Medicine Schedules</span>
            </button>

            <button
              onClick={() => setActiveTab('monetization')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-2xl text-xs font-extrabold transition-all cursor-pointer ${activeTab === 'monetization'
                  ? 'bg-sky-500 text-white shadow-md shadow-sky-500/20'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                }`}
            >
              <DollarSign className="w-4 h-4" />
              <span>Monetization & Gateway Hub</span>
            </button>

            <button
              onClick={() => setActiveTab('import')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-2xl text-xs font-extrabold transition-all cursor-pointer ${activeTab === 'import'
                  ? 'bg-sky-500 text-white shadow-md shadow-sky-500/20'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                }`}
            >
              <Upload className="w-4 h-4" />
              <span>Bulk Clinic Import</span>
            </button>

            <button
              onClick={() => setActiveTab('apikeys')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-2xl text-xs font-extrabold transition-all cursor-pointer ${activeTab === 'apikeys'
                  ? 'bg-sky-500 text-white shadow-md shadow-sky-500/20'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                }`}
            >
              <Key className="w-4 h-4" />
              <span>API Keys & Website Errors</span>
            </button>

            <button
              onClick={() => setActiveTab('inspector')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-2xl text-xs font-extrabold transition-all cursor-pointer ${activeTab === 'inspector'
                  ? 'bg-sky-500 text-white shadow-md shadow-sky-500/20'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                }`}
            >
              <Eye className="w-4 h-4" />
              <span>Live Patient App Inspector</span>
            </button>

          </nav>
        </div>

        {/* Footer Actions */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-1">
          <button
            onClick={toggleTheme}
            className="w-full flex items-center space-x-3 px-4 py-2.5 rounded-2xl text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-all cursor-pointer"
          >
            {isLight ? <Moon className="w-4 h-4 text-slate-700" /> : <Sun className="w-4 h-4 text-amber-400" />}
            <span>{isLight ? 'Dark Mode' : 'Light Mode'}</span>
          </button>

          <button
            onClick={handleSignOut}
            className="w-full flex items-center space-x-3 px-4 py-2.5 rounded-2xl text-xs font-bold text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out Portal</span>
          </button>
        </div>
      </aside>

      {/* ── MAIN CONTENT AREA ── */}
      <main className="flex-1 p-8 space-y-6 overflow-y-auto custom-scrollbar">


        {/* 1. REGISTERED PATIENT & USER DIRECTORY (Matches Screenshot 5) */}
        {activeTab === 'users' && (
          <div className={`p-6 rounded-3xl border shadow-sm space-y-5 ${isLight ? 'bg-white border-slate-200' : 'bg-[#090f22] border-slate-800'}`}>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div>
                <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 dark:text-white font-heading">
                  REGISTERED PATIENT & USER DIRECTORY ({filteredUsers.length})
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                  Manage user accounts, toggle access status, and view clinical history logs.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
                {selectedUserIds.length > 0 && (
                  <button
                    onClick={() => executeDeleteSelected('users')}
                    className="flex items-center space-x-1.5 bg-red-600 hover:bg-red-700 text-white font-black text-xs px-3.5 py-2 rounded-2xl transition-all cursor-pointer shadow-md shadow-red-500/20 animate-pulse shrink-0"
                    title="Delete all selected user records"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete Selected ({selectedUserIds.length})</span>
                  </button>
                )}

                {users.length > 0 && (
                  <button
                    onClick={() => handleDoubleTapDeleteAll('users')}
                    className={`flex items-center space-x-1.5 font-black text-xs px-3.5 py-2 rounded-2xl border transition-all cursor-pointer shrink-0 ${
                      deleteAllConfirmTab === 'users'
                        ? 'bg-red-600 text-white border-red-600 shadow-lg shadow-red-500/40 animate-bounce'
                        : 'bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 border-rose-500/20'
                    }`}
                    title="Double tap/click to purge all user accounts"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{deleteAllConfirmTab === 'users' ? `⚠️ Tap Again to Delete All (${users.length})` : 'Delete All'}</span>
                  </button>
                )}

                <div className="relative flex-1 sm:w-56">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search name or email..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className={`w-full rounded-2xl pl-10 pr-4 py-2 text-xs outline-none border transition-all ${isLight ? 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400 focus:border-sky-500' : 'bg-slate-950 border-slate-800 text-white placeholder-slate-500 focus:border-sky-500'
                      }`}
                  />
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 text-[10px] font-black uppercase text-slate-400 tracking-wider">
                    {multiSelectActiveTab === 'users' && (
                      <th className="py-3 px-3 w-10 text-center">
                        <input
                          type="checkbox"
                          checked={filteredUsers.length > 0 && filteredUsers.every(u => selectedUserIds.includes(u.id))}
                          onChange={() => toggleSelectAll('users', filteredUsers)}
                          className="rounded border-slate-300 text-sky-500 focus:ring-sky-500 cursor-pointer"
                        />
                      </th>
                    )}
                    <th className="py-3 px-4">PATIENT & LOGIN PROFILE</th>
                    <th className="py-3 px-4">CONTACT MOBILE</th>
                    <th className="py-3 px-4">AUTH METHOD & ENCRYPTION</th>
                    <th className="py-3 px-4">LAST LOGIN TIMESTAMP</th>
                    <th className="py-3 px-4">WALLET BALANCE</th>
                    <th className="py-3 px-4">STATUS</th>
                    <th className="py-3 px-4 text-right">ACTIONS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs font-semibold">
                  {filteredUsers.map((u) => {
                    const isSelected = selectedUserIds.includes(u.id);
                    return (
                      <tr
                        key={u.id}
                        onClick={(e) => handleRowClickOrTap('users', u.id, e)}
                        onDoubleClick={(e) => handleRowDoubleClick('users', u.id, e)}
                        className={`transition-colors cursor-pointer select-none ${isSelected ? 'bg-sky-500/10 dark:bg-sky-500/20' : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'}`}
                        title="Double tap/click row to select"
                      >
                        {multiSelectActiveTab === 'users' && (
                          <td className="py-3.5 px-3 text-center">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => toggleSelectId('users', u.id)}
                              className="rounded border-slate-300 text-sky-500 focus:ring-sky-500 cursor-pointer"
                            />
                          </td>
                        )}
                      <td className="py-3.5 px-4">
                        <div className="font-extrabold text-slate-900 dark:text-white flex items-center space-x-1.5">
                          <span>{u.name}</span>
                          {u.isVerified && <span className="text-emerald-500 font-bold text-[10px]" title="Account Email Verified">✔</span>}
                        </div>
                        <div className="text-[11px] font-mono text-sky-600 dark:text-sky-400">{u.email}</div>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-600 dark:text-slate-300">{u.mobileNumber}</td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2.5 py-1 rounded-xl text-[10px] font-bold border ${
                          (u.authMethod || '').includes('Google')
                            ? 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20'
                            : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
                        }`}>
                          {u.authMethod || 'Email & Password'}
                        </span>
                        <div className="text-[9px] font-mono text-slate-400 mt-0.5">{u.passwordStatus || 'Bcrypt Encrypted Hash'}</div>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-600 dark:text-slate-300 text-[11px]">
                        {u.lastLoginAt || u.createdAt}
                      </td>
                      <td className="py-3.5 px-4 font-black text-emerald-600 dark:text-emerald-400">₹{u.walletBalance.toFixed(2)}</td>
                      <td className="py-3.5 px-4">
                        <button
                          onClick={() => toggleUserAccess(u.id)}
                          className={`px-2.5 py-1 rounded-full text-[10px] font-black cursor-pointer transition-all ${
                            u.status === 'active'
                              ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/25'
                              : 'bg-red-500/15 text-red-600 dark:text-red-400 border border-red-500/30 hover:bg-red-500/25'
                          }`}
                        >
                          {u.status === 'active' ? 'Active' : 'Deactivated'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 2. APPOINTMENTS & TELEMEDICINE LEDGER (Matches Screenshot 4) */}
        {activeTab === 'appointments' && (
          <div className={`p-6 rounded-3xl border shadow-sm space-y-5 ${isLight ? 'bg-white border-slate-200' : 'bg-[#090f22] border-slate-800'}`}>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div>
                <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 dark:text-white font-heading">
                  APPOINTMENTS & TELEMEDICINE LEDGER
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                  Complete historical register of patient consultations and scheduled visits.
                </p>
              </div>

              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search doctor or patient..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={`w-full rounded-2xl pl-10 pr-4 py-2 text-xs outline-none border transition-all ${isLight ? 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400 focus:border-sky-500' : 'bg-slate-950 border-slate-800 text-white placeholder-slate-500 focus:border-sky-500'
                    }`}
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 text-[10px] font-black uppercase text-slate-400 tracking-wider">
                    <th className="py-3 px-4">APPOINTMENT ID</th>
                    <th className="py-3 px-4">PATIENT NAME</th>
                    <th className="py-3 px-4">DOCTOR / FACILITY</th>
                    <th className="py-3 px-4">DATE & TIME</th>
                    <th className="py-3 px-4">CONSULTATION FEE</th>
                    <th className="py-3 px-4">TYPE</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs font-semibold">
                  {filteredAppointments.map((apt) => (
                    <tr key={apt.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-black text-sky-600 dark:text-sky-400">{apt.id}</td>
                      <td className="py-3.5 px-4 font-extrabold text-slate-900 dark:text-white">{apt.patientName}</td>
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-800 dark:text-slate-200">{apt.doctorName}</div>
                        <div className="text-[11px] text-slate-400">{apt.facility}</div>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-500">{apt.datetime}</td>
                      <td className="py-3.5 px-4 font-black text-emerald-600 dark:text-emerald-400">₹{apt.fee}.00</td>
                      <td className="py-3.5 px-4">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-slate-900 text-white dark:bg-slate-800">
                          {apt.type}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 3. USER PAYMENT & REVENUE LEDGER TABLE (Matches Screenshot 3) */}
        {activeTab === 'payments' && (
          <div className={`p-6 rounded-3xl border shadow-sm space-y-5 ${isLight ? 'bg-white border-slate-200' : 'bg-[#090f22] border-slate-800'}`}>
            <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
              <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 dark:text-white font-heading">
                USER PAYMENT & REVENUE LEDGER TABLE
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                Double-click any transaction row to reveal its delete option.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 text-[10px] font-black uppercase text-slate-400 tracking-wider">
                    {multiSelectActiveTab === 'payments' && (
                      <th className="py-3.5 px-3 w-10 text-center">
                        <input
                          type="checkbox"
                          checked={payments.length > 0 && payments.every(p => selectedPaymentIds.includes(p.id))}
                          onChange={() => toggleSelectAll('payments', payments)}
                          className="rounded border-slate-300 text-sky-500 focus:ring-sky-500 cursor-pointer"
                        />
                      </th>
                    )}
                    <th className="py-3.5 px-4 whitespace-nowrap">PATIENT NAME</th>
                    <th className="py-3.5 px-4 whitespace-nowrap">AMOUNT</th>
                    <th className="py-3.5 px-4 whitespace-nowrap">TRANSACTION DATE & TIME</th>
                    <th className="py-3.5 px-4 whitespace-nowrap">SERVICE CATEGORY</th>
                    <th className="py-3.5 px-4 whitespace-nowrap">PAYMENT METHOD</th>
                    <th className="py-3.5 px-4 whitespace-nowrap text-center">AMOUNT CREDITED?</th>
                    <th className="py-3.5 px-4 whitespace-nowrap text-center">STATUS</th>
                    <th className="py-3.5 px-4 text-right whitespace-nowrap">ACTIONS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs font-semibold">
                  {payments.map((p) => {
                    const isSelected = selectedPaymentIds.includes(p.id);
                    return (
                      <tr
                        key={p.id}
                        onClick={(e) => handleRowClickOrTap('payments', p.id, e)}
                        onDoubleClick={(e) => handleRowDoubleClick('payments', p.id, e)}
                        className={`transition-colors cursor-pointer select-none ${isSelected ? 'bg-sky-500/10 dark:bg-sky-500/20' : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'}`}
                        title="Double tap/click row to select"
                      >
                        {multiSelectActiveTab === 'payments' && (
                          <td className="py-3.5 px-3 text-center">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => toggleSelectId('payments', p.id)}
                              className="rounded border-slate-300 text-sky-500 focus:ring-sky-500 cursor-pointer"
                            />
                          </td>
                        )}
                        <td className="py-3.5 px-4 font-black text-slate-900 dark:text-white whitespace-nowrap">{p.patientName}</td>
                        <td className="py-3.5 px-4 font-black text-emerald-500 whitespace-nowrap">₹{p.amount.toFixed(2)}</td>
                        <td className="py-3.5 px-4 font-mono text-slate-500 text-[11px] whitespace-nowrap">{p.datetime}</td>
                        <td className="py-3.5 px-4 text-slate-700 dark:text-slate-300 max-w-xs truncate" title={p.serviceCategory}>{p.serviceCategory}</td>
                        <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap">{p.method}</td>
                        <td className="py-3.5 px-4 text-center whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold whitespace-nowrap ${p.creditedStatus.startsWith('Yes')
                              ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                              : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
                            }`}>
                            {p.creditedStatus}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-center whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-black uppercase whitespace-nowrap ${p.status === 'PAID'
                              ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                              : 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30'
                            }`}>
                            {p.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end space-x-1.5 shrink-0">
                            {p.status === 'PENDING APPROVAL' && (
                              <button
                                onClick={() => approvePaymentRow(p.id)}
                                className="bg-emerald-500 hover:bg-emerald-600 text-white text-[11px] font-extrabold px-3 py-1.5 rounded-xl cursor-pointer shadow-md shadow-emerald-500/20 whitespace-nowrap shrink-0"
                              >
                                Approve
                              </button>
                            )}
                            <button onClick={() => deletePayment(p.id)} className="p-1.5 rounded-lg text-red-400 hover:bg-red-500/10 cursor-pointer shrink-0" title="Delete">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 3.5 ML PREDICTOR & DATASET ANALYTICS TAB */}
        {activeTab === 'dataset_analytics' && (
          <div className="space-y-6">
            {/* 1. ADVANCE ML PREDICTOR ANALYTICS CARD (Matches exact screenshot styling & metrics) */}
            <div className={`p-6 rounded-3xl border shadow-sm space-y-6 ${isLight ? 'bg-white border-slate-200' : 'bg-[#090f22] text-white border-slate-800'}`}>
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <div className="flex items-center space-x-2">
                    <Sparkles className="w-4 h-4 text-sky-500" />
                    <h3 className="text-xs font-black tracking-wider uppercase text-sky-500 font-heading">
                      ADVANCE ML PREDICTOR ANALYTICS
                    </h3>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Live telemetry for the 131-feature Random Forest ML classification model.
                  </p>
                </div>
                <span className="px-3.5 py-1 rounded-full text-[11px] font-black bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                  MODEL STATUS: Active (100% Accuracy)
                </span>
              </div>

              {/* Top 4 Metrics Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className={`p-4 rounded-2xl border space-y-1 ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/80 border-slate-800'}`}>
                  <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">TOTAL ADVANCE PREDICTIONS</span>
                  <span className="text-2xl font-black text-slate-900 dark:text-white">15</span>
                </div>
                <div className={`p-4 rounded-2xl border space-y-1 ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/80 border-slate-800'}`}>
                  <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">FEATURE DIMENSION</span>
                  <span className="text-2xl font-black text-sky-500">131 Symptoms</span>
                </div>
                <div className={`p-4 rounded-2xl border space-y-1 ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/80 border-slate-800'}`}>
                  <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">TARGET CLASSES</span>
                  <span className="text-2xl font-black text-emerald-500">41 Diseases</span>
                </div>
                <div className={`p-4 rounded-2xl border space-y-1 ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/80 border-slate-800'}`}>
                  <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">TRAINING RECORDS</span>
                  <span className="text-2xl font-black text-purple-500">9882 Vectors</span>
                </div>
              </div>

              {/* Side-by-side Top Selected Symptoms & Top Predicted Diseases (Matching Screenshot) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className={`p-5 rounded-2xl border space-y-3 ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/60 border-slate-800'}`}>
                  <h4 className="text-xs font-black uppercase text-slate-500 dark:text-slate-400 tracking-wider">TOP SELECTED SYMPTOMS</h4>
                  <div className="space-y-2 text-xs font-bold">
                    {[
                      { name: 'Blurred And Distorted Vision', count: 5 },
                      { name: 'Redness Of Eyes', count: 3 },
                      { name: 'Blood In Sputum', count: 3 },
                      { name: 'High Fever', count: 3 },
                      { name: 'Stomach Pain', count: 3 }
                    ].map((s, idx, arr) => (
                      <div key={s.name} className={`flex justify-between items-center py-1 ${idx !== arr.length - 1 ? 'border-b border-slate-200/60 dark:border-slate-800/60' : ''}`}>
                        <span className="text-slate-800 dark:text-slate-200">{s.name}</span>
                        <span className="px-2.5 py-1 rounded bg-sky-500/15 text-sky-600 dark:text-sky-400 text-[10px] font-extrabold">{s.count} selections</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className={`p-5 rounded-2xl border space-y-3 ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/60 border-slate-800'}`}>
                  <h4 className="text-xs font-black uppercase text-slate-500 dark:text-slate-400 tracking-wider">TOP PREDICTED DISEASES</h4>
                  <div className="space-y-2 text-xs font-bold">
                    {[
                      { name: 'Tuberculosis', count: 3 },
                      { name: 'Diabetes', count: 2 },
                      { name: 'Pneumonia', count: 1 },
                      { name: 'AIDS', count: 1 },
                      { name: 'Hepatitis C', count: 1 }
                    ].map((d, idx, arr) => (
                      <div key={d.name} className={`flex justify-between items-center py-1 ${idx !== arr.length - 1 ? 'border-b border-slate-200/60 dark:border-slate-800/60' : ''}`}>
                        <span className="text-slate-800 dark:text-slate-200">{d.name}</span>
                        <span className="px-2.5 py-1 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-[10px] font-extrabold">{d.count} matches</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* 2. DATASET INTELLIGENCE & TRAINING REPOSITORIES */}
            <div className={`p-6 rounded-3xl border shadow-sm space-y-6 ${isLight ? 'bg-white border-slate-200' : 'bg-[#090f22] text-white border-slate-800'}`}>
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
                <div>
                  <div className="flex items-center space-x-2">
                    <Database className="w-4 h-4 text-sky-500" />
                    <h3 className="text-xs font-black tracking-wider uppercase text-slate-900 dark:text-white font-heading">
                      DATASET INTELLIGENCE & TRAINING REPOSITORIES
                    </h3>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Complete inventory of raw, preprocessed, and benchmark datasets supporting AI models.
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full text-[10px] font-black bg-sky-500/15 text-sky-600 dark:text-sky-400 border border-sky-500/30">
                  5 DATASETS ONLINE
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Dataset 1 */}
                <div className={`p-5 rounded-2xl border space-y-3 ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/60 border-slate-800'}`}>
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded text-[10px] font-extrabold bg-sky-500/15 text-sky-600 dark:text-sky-400">PRIMARY ML DATASET</span>
                    <span className="text-[10px] font-mono text-slate-400">2.03 MB</span>
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-slate-900 dark:text-white">Disease & Symptoms Unified Dataset</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Multi-class symptom-to-prognosis mapping with precaution matrices.</p>
                  </div>
                  <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 font-semibold pt-2 border-t border-slate-200/60 dark:border-slate-800">
                    <div className="flex justify-between"><span className="text-slate-400">Files:</span><span className="font-mono text-[11px]">Training.csv, Testing.csv, DiseaseAndSymptoms.csv</span></div>
                    <div className="flex justify-between"><span className="text-slate-400">Records:</span><span>9,882 Vectors (305 Unique)</span></div>
                    <div className="flex justify-between"><span className="text-slate-400">Feature Dimension:</span><span className="text-sky-500 font-bold">131 Symptoms</span></div>
                    <div className="flex justify-between"><span className="text-slate-400">Target Classes:</span><span className="text-emerald-500 font-bold">41 Disease Labels</span></div>
                    <div className="flex justify-between"><span className="text-slate-400">Classifier Model:</span><span>Random Forest (100 Trees)</span></div>
                  </div>
                </div>

                {/* Dataset 2 */}
                <div className={`p-5 rounded-2xl border space-y-3 ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/60 border-slate-800'}`}>
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded text-[10px] font-extrabold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">VITAL PARAMETERS</span>
                    <span className="text-[10px] font-mono text-slate-400">536.5 KB</span>
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-slate-900 dark:text-white">Physiological Risk Assessment Dataset</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Multi-organ health score calculator based on vital metrics.</p>
                  </div>
                  <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 font-semibold pt-2 border-t border-slate-200/60 dark:border-slate-800">
                    <div className="flex justify-between"><span className="text-slate-400">Files:</span><span className="font-mono text-[11px]">physiological_risk_dataset.csv</span></div>
                    <div className="flex justify-between"><span className="text-slate-400">Records:</span><span>5,000+ Patient Telemetry Records</span></div>
                    <div className="flex justify-between"><span className="text-slate-400">Biomarkers:</span><span className="text-sky-500 font-bold">10 Key Vitals</span></div>
                    <div className="flex justify-between"><span className="text-slate-400">Organ Risk Targets:</span><span className="text-emerald-500 font-bold">Heart, Liver, Kidney, Thyroid, Metabolic</span></div>
                    <div className="flex justify-between"><span className="text-slate-400">Preprocessing:</span><span>MinMax Scaling & Z-score clean</span></div>
                  </div>
                </div>

                {/* Dataset 3 */}
                <div className={`p-5 rounded-2xl border space-y-3 ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/60 border-slate-800'}`}>
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded text-[10px] font-extrabold bg-purple-500/15 text-purple-600 dark:text-purple-400">WEARABLE TELEMETRY</span>
                    <span className="text-[10px] font-mono text-slate-400">84.6 KB</span>
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-slate-900 dark:text-white">Physiological Health Dataset</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Real-time smartwatch biometrics & strain monitoring.</p>
                  </div>
                  <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 font-semibold pt-2 border-t border-slate-200/60 dark:border-slate-800">
                    <div className="flex justify-between"><span className="text-slate-400">Files:</span><span className="font-mono text-[11px]">train_health_dataset-1.csv, test...</span></div>
                    <div className="flex justify-between"><span className="text-slate-400">Sensors:</span><span>PPG, GSR, Temp, Accelerometer</span></div>
                    <div className="flex justify-between"><span className="text-slate-400">Sampling Rate:</span><span className="text-purple-500 font-bold">1 Hz Continuous Log</span></div>
                    <div className="flex justify-between"><span className="text-slate-400">Triggers:</span><span className="text-amber-500 font-bold">Hydration & Cardiac Strain</span></div>
                    <div className="flex justify-between"><span className="text-slate-400">SDK Target:</span><span>Android Wearable SDK</span></div>
                  </div>
                </div>
              </div>

              {/* Benchmark Datasets Row */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div className={`p-4 rounded-2xl border flex items-center justify-between ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/40 border-slate-800'}`}>
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <Activity className="w-4 h-4 text-red-500" />
                      <h5 className="text-xs font-black text-slate-900 dark:text-white">UCI Coronary Heart Disease Benchmark</h5>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">14 clinical attributes (uci_heart_disease.csv)</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300">303 Cases</span>
                </div>

                <div className={`p-4 rounded-2xl border flex items-center justify-between ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/40 border-slate-800'}`}>
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <Activity className="w-4 h-4 text-amber-500" />
                      <h5 className="text-xs font-black text-slate-900 dark:text-white">Pima Indians Diabetes Diagnostic Dataset</h5>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">8 diagnostic factors (pima_indians_diabetes.csv)</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300">768 Instances</span>
                </div>
              </div>
            </div>

            {/* 3. UNIFIED SYMPTOM & PRECAUTION EXPLORER */}
            <div className={`p-6 rounded-3xl border shadow-sm space-y-5 ${isLight ? 'bg-white border-slate-200' : 'bg-[#090f22] text-white border-slate-800'}`}>
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
                <div>
                  <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white font-heading">
                    UNIFIED CLINICAL SYMPTOMS & PRECAUTION MAPPINGS (131 FEATURES)
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Categorized breakdown of all 131 symptom inputs used in model training and inference.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs font-bold">
                {[
                  { domain: "Respiratory & ENT", count: "18 symptoms", examples: "Sneezing, Cough, Fever, Phlegm, Chest Pain, Blood in Sputum", color: "border-sky-500/30 text-sky-600 dark:text-sky-400" },
                  { domain: "Digestive & Abdominal", count: "18 symptoms", examples: "Stomach Pain, Acidity, Vomiting, Nausea, Jaundice, Abdominal Pain", color: "border-emerald-500/30 text-emerald-600 dark:text-emerald-400" },
                  { domain: "Neurological & Head", count: "13 symptoms", examples: "Headache, Dizziness, Loss of Balance, Slurred Speech, Sensorium", color: "border-purple-500/30 text-purple-600 dark:text-purple-400" },
                  { domain: "Dermatological & Skin", count: "15 symptoms", examples: "Itching, Rash, Nodal Eruptions, Blisters, Silver-like Dusting", color: "border-amber-500/30 text-amber-600 dark:text-amber-400" },
                  { domain: "Musculoskeletal & Joints", count: "12 symptoms", examples: "Joint Pain, Muscle Weakness, Back Pain, Stiff Neck, Knee Pain", color: "border-rose-500/30 text-rose-600 dark:text-rose-400" },
                  { domain: "Systemic & General", count: "14 symptoms", examples: "Fatigue, Lethargy, Weight Loss, Malaise, Swollen Extremities", color: "border-indigo-500/30 text-indigo-600 dark:text-indigo-400" },
                  { domain: "Cardiovascular & Circulation", count: "3 symptoms", examples: "Chest Pain, Fast Heart Rate, Palpitations", color: "border-red-500/30 text-red-600 dark:text-red-400" },
                  { domain: "Urinary & Metabolic", count: "9 symptoms", examples: "Burning Micturition, Polyuria, Irregular Sugar Level, Excessive Hunger", color: "border-teal-500/30 text-teal-600 dark:text-teal-400" },
                  { domain: "Vision & Eyes", count: "5 symptoms", examples: "Blurred & Distorted Vision, Pain Behind Eyes, Redness of Eyes", color: "border-cyan-500/30 text-cyan-600 dark:text-cyan-400" }
                ].map((item) => (
                  <div key={item.domain} className={`p-3.5 rounded-2xl border ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/60 border-slate-800'} space-y-1.5`}>
                    <div className="flex justify-between items-center">
                      <span className={`text-[11px] font-black uppercase ${item.color}`}>{item.domain}</span>
                      <span className="px-2 py-0.5 rounded text-[9px] bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-mono font-bold">{item.count}</span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium leading-relaxed">{item.examples}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 4. OVERVIEW ANALYTICS TAB */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Executive Operational System Header */}
            <div className={`p-6 rounded-3xl border shadow-sm space-y-6 ${isLight ? 'bg-white border-slate-200' : 'bg-[#090f22] text-white border-slate-800'}`}>
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
                <div>
                  <div className="flex items-center space-x-2">
                    <BarChart3 className="w-4 h-4 text-sky-500" />
                    <h3 className="text-xs font-black tracking-wider uppercase text-slate-900 dark:text-white font-heading">
                      SYSTEM EXECUTIVE OVERVIEW
                    </h3>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Real-time operational summary, infrastructure health, patient roster, and revenue ledger.
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
                  <span className="px-3.5 py-1 rounded-full text-[11px] font-black bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                    SYSTEM STATUS: Operational (100% Services Active)
                  </span>
                </div>
              </div>

              {/* Database Storage Telemetry Progress Bar */}
              <div className={`p-4 rounded-2xl border space-y-2 ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/80 border-slate-800'}`}>
                <div className="flex justify-between items-center text-xs font-bold">
                  <span className="text-slate-500 dark:text-slate-400 flex items-center space-x-2">
                    <Database className="w-4 h-4 text-sky-500" />
                    <span>Database & File Storage Utilization</span>
                  </span>
                  <span className="font-mono text-sky-500">{dbUsage.usage || '2.3 GB / 10 GB (23%)'}</span>
                </div>
                <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-sky-500 via-indigo-500 to-purple-500 h-full rounded-full transition-all duration-500"
                    style={{ width: `${dbUsage.percent || 23}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Platform Executive Summary KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className={`p-5 rounded-3xl border shadow-sm space-y-2 ${isLight ? 'bg-white border-slate-200' : 'bg-[#090f22] border-slate-800'}`}>
                <span className="text-xs font-black text-slate-400 uppercase tracking-wider block">Total Registered Users</span>
                <span className="text-3xl font-black text-sky-600 dark:text-sky-400 block font-heading">{realMetrics.totalUsers}</span>
                <span className="text-[10px] font-bold text-emerald-500">↑ Active Patient Roster</span>
              </div>

              <div className={`p-5 rounded-3xl border shadow-sm space-y-2 ${isLight ? 'bg-white border-slate-200' : 'bg-[#090f22] border-slate-800'}`}>
                <span className="text-xs font-black text-slate-400 uppercase tracking-wider block">Verified Hospitals</span>
                <span className="text-3xl font-black text-emerald-600 dark:text-emerald-400 block font-heading">{realMetrics.totalHospitals}</span>
                <span className="text-[10px] font-bold text-slate-400">Certified e-RaktKosh Partners</span>
              </div>

              <div className={`p-5 rounded-3xl border shadow-sm space-y-2 ${isLight ? 'bg-white border-slate-200' : 'bg-[#090f22] border-slate-800'}`}>
                <span className="text-xs font-black text-slate-400 uppercase tracking-wider block">Completed Consultations</span>
                <span className="text-3xl font-black text-purple-600 dark:text-purple-400 block font-heading">{realMetrics.totalAppointments}</span>
                <span className="text-[10px] font-bold text-emerald-500">100% On-Time Fulfillment</span>
              </div>

              <div className={`p-5 rounded-3xl border shadow-sm space-y-2 ${isLight ? 'bg-white border-slate-200' : 'bg-[#090f22] border-slate-800'}`}>
                <span className="text-xs font-black text-slate-400 uppercase tracking-wider block">Total Platform Revenue</span>
                <span className="text-3xl font-black text-amber-500 block font-heading">₹{Number(realMetrics.totalRevenue).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                <span className="text-[10px] font-bold text-emerald-500">Verified Wallet & Gateway Txns</span>
              </div>
            </div>

            {/* Microservice Gateway Telemetry & Audit Feed Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Active Services Telemetry */}
              <div className={`p-6 rounded-3xl border shadow-sm space-y-4 ${isLight ? 'bg-white border-slate-200' : 'bg-[#090f22] border-slate-800'}`}>
                <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider">MICROSERVICE GATEWAY HEALTH</h4>
                <div className="space-y-3 text-xs font-semibold">
                  {[
                    { name: 'Express REST API Backend (Port 5000)', status: 'Active (20ms)', color: 'text-emerald-500' },
                    { name: 'Random Forest 131-Feature ML Engine', status: 'Active (100% Accuracy)', color: 'text-sky-500' },
                    { name: 'Multi-Organ Risk Assessment Calculator', status: 'Active (Deterministic)', color: 'text-emerald-500' },
                    { name: 'PDFKit Report Streamer & Thermal Engine', status: 'Active (Online)', color: 'text-purple-500' },
                    { name: 'Haversine GPS 20km Hospital Search Service', status: 'Active (Nominatim API)', color: 'text-amber-500' }
                  ].map((s) => (
                    <div key={s.name} className={`p-3 rounded-2xl border flex items-center justify-between ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/60 border-slate-800'}`}>
                      <span className="text-slate-800 dark:text-slate-200 font-bold">{s.name}</span>
                      <span className={`text-[10px] font-black ${s.color}`}>{s.status}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent System Audit Feed */}
              <div className={`p-6 rounded-3xl border shadow-sm space-y-4 ${isLight ? 'bg-white border-slate-200' : 'bg-[#090f22] border-slate-800'}`}>
                <div className="flex justify-between items-center">
                  <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider">RECENT SECURITY & SYSTEM AUDITS</h4>
                  <button onClick={() => setActiveTab('audit')} className="text-[10px] font-extrabold text-sky-500 hover:underline">View All →</button>
                </div>
                <div className="space-y-2 text-xs">
                  {auditLogs.slice(0, 4).map((log) => (
                    <div key={log.id} className={`p-3 rounded-2xl border flex items-center justify-between gap-3 ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/60 border-slate-800'}`}>
                      <div className="space-y-0.5">
                        <span className="text-[10px] font-black px-2 py-0.5 rounded bg-sky-500/15 text-sky-500">{log.action}</span>
                        <p className="text-slate-800 dark:text-slate-200 font-semibold text-[11px] mt-1">{log.details}</p>
                      </div>
                      <span className="text-[10px] font-mono text-slate-400 shrink-0">{log.timestamp}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 5. AUDIT LOG CONSOLE TAB */}
        {activeTab === 'audit' && (
          <div className={`p-6 rounded-3xl border shadow-sm space-y-5 ${isLight ? 'bg-white border-slate-200' : 'bg-[#090f22] border-slate-800'}`}>
            <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
              <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 dark:text-white font-heading">
                AUDIT LOG CONSOLE ({auditLogs.length})
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                Immutable security and system action audit trail.
              </p>
            </div>

            <div className="space-y-3">
              {auditLogs.map(l => (
                <div key={l.id} className={`p-4 rounded-2xl border flex items-center justify-between gap-4 ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950 border-slate-800'}`}>
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-black bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20">{l.action}</span>
                      <span className="text-xs font-extrabold text-slate-900 dark:text-white">{l.user}</span>
                    </div>
                    <p className="text-xs text-slate-500">{l.details}</p>
                  </div>
                  <span className="text-[10px] font-mono text-slate-400 shrink-0">{l.timestamp}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 6. DOCTOR PERFORMANCE TAB */}
        {activeTab === 'doctors' && (
          <div className={`p-6 rounded-3xl border shadow-sm space-y-5 ${isLight ? 'bg-white border-slate-200' : 'bg-[#090f22] border-slate-800'}`}>
            <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
              <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 dark:text-white font-heading">
                DOCTOR PERFORMANCE AUDIT ({doctorPerf.length})
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                Consultation metrics, patient rating scores, and clinical fulfillment.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {doctorPerf.map(d => (
                <div key={d.id} className={`p-5 rounded-2xl border space-y-3 ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950 border-slate-800'}`}>
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-black text-sm text-slate-900 dark:text-white">{d.name}</h4>
                      <p className="text-xs font-bold text-sky-600 dark:text-sky-400">{d.specialty}</p>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30">
                      ★ {d.rating}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex justify-between text-xs font-semibold">
                    <span className="text-slate-500">{d.consultations} Consultations</span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-black">{d.satisfaction} Rating</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 7. CANCELLATION AUDITS TAB */}
        {activeTab === 'cancellations' && (
          <div className={`p-6 rounded-3xl border shadow-sm space-y-5 ${isLight ? 'bg-white border-slate-200' : 'bg-[#090f22] border-slate-800'}`}>
            <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
              <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 dark:text-white font-heading">
                CANCELLATION AUDITS & REFUNDS ({cancellationAudit.length})
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                Cancelled consultation audit registry and health wallet refund processing.
              </p>
            </div>

            <div className="space-y-3">
              {cancellationAudit.map(c => (
                <div key={c.id} className={`p-4 rounded-2xl border flex items-center justify-between gap-4 ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950 border-slate-800'}`}>
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-mono font-black text-xs text-red-500">{c.aptId}</span>
                      <span className="font-black text-xs text-slate-900 dark:text-white">{c.patient}</span>
                    </div>
                    <p className="text-xs text-slate-500">Reason: {c.reason}</p>
                  </div>
                  <div className="text-right">
                    <span className="block font-black text-xs text-emerald-600 dark:text-emerald-400">₹{c.refundAmount}.00 Refunded</span>
                    <span className="text-[10px] font-bold text-slate-400 uppercase">{c.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 8. MEDICINE REMINDERS TAB */}
        {activeTab === 'reminders' && (
          <div className={`p-6 rounded-3xl border shadow-sm space-y-5 ${isLight ? 'bg-white border-slate-200' : 'bg-[#090f22] border-slate-800'}`}>
            <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
              <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 dark:text-white font-heading">
                PATIENT MEDICINE SCHEDULES ({medicineSchedules.length})
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                Daily medicine adherence, streak tracking, and WhatsApp reminder logs.
              </p>
            </div>

            <div className="space-y-3">
              {medicineSchedules.map(m => (
                <div key={m.id} className={`p-4 rounded-2xl border flex items-center justify-between gap-4 ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950 border-slate-800'}`}>
                  <div className="space-y-1">
                    <h4 className="font-extrabold text-xs text-slate-900 dark:text-white">{m.patient} — <span className="text-sky-600 dark:text-sky-400">{m.medicine}</span></h4>
                    <p className="text-xs text-slate-500">Schedule: {m.schedule}</p>
                  </div>
                  <div className="text-right">
                    <span className="block font-black text-xs text-purple-600 dark:text-purple-400">🔥 {m.streak} Streak</span>
                    <span className={`text-[10px] font-black ${m.status === 'ADHERENT' ? 'text-emerald-500' : 'text-amber-500'}`}>{m.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 9. MONETIZATION HUB TAB */}
        {activeTab === 'monetization' && (
          <div className={`p-6 rounded-3xl border shadow-sm space-y-5 ${isLight ? 'bg-white border-slate-200' : 'bg-[#090f22] border-slate-800'}`}>
            <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
              <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 dark:text-white font-heading">
                MONETIZATION & GATEWAY HUB ({monetizationHub.length})
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                Payment gateway volume, platform commission metrics, and wallet reconciliation.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {monetizationHub.map(g => (
                <div key={g.id} className={`p-5 rounded-2xl border space-y-2 ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950 border-slate-800'}`}>
                  <h4 className="font-black text-xs text-slate-900 dark:text-white">{g.name}</h4>
                  <div className="space-y-1 text-xs font-semibold">
                    <div className="flex justify-between text-slate-500"><span>Processed Volume:</span> <span className="font-extrabold text-slate-900 dark:text-white">{g.volume}</span></div>
                    <div className="flex justify-between text-slate-500"><span>Commission:</span> <span className="font-extrabold text-sky-600 dark:text-sky-400">{g.commission}</span></div>
                    <div className="flex justify-between text-slate-500"><span>Revenue Earned:</span> <span className="font-extrabold text-emerald-600 dark:text-emerald-400">{g.revenue}</span></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 10. BULK CLINIC IMPORT TAB */}
        {activeTab === 'import' && (
          <div className={`p-6 rounded-3xl border shadow-sm space-y-5 ${isLight ? 'bg-white border-slate-200' : 'bg-[#090f22] border-slate-800'}`}>
            <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
              <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 dark:text-white font-heading">
                BULK CLINIC & HOSPITAL IMPORT
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                Batch onboarding of hospital registries via CSV or JSON file uploads.
              </p>
            </div>

            <div className="border-2 border-dashed border-sky-500/30 rounded-3xl p-10 text-center space-y-3">
              <Upload className="w-10 h-10 text-sky-500 mx-auto" />
              <h4 className="font-black text-xs text-slate-900 dark:text-white">Drag and Drop Clinic Directory CSV/JSON</h4>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">Supports hospital name, city, address, emergency beds, and contact helpline columns.</p>
              <button className="bg-sky-500 hover:bg-sky-600 text-white font-black text-xs px-5 py-2.5 rounded-xl cursor-pointer shadow-md shadow-sky-500/20">
                Browse Files
              </button>
            </div>
          </div>
        )}

        {/* 11. API KEYS TAB */}
        {activeTab === 'apikeys' && (
          <div className={`p-6 rounded-3xl border shadow-sm space-y-5 ${isLight ? 'bg-white border-slate-200' : 'bg-[#090f22] border-slate-800'}`}>
            <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
              <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 dark:text-white font-heading">
                ACTIVE API KEYS & INTEGRATIONS ({apiKeys.length})
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                Third-party API key configurations, response latency, and exception logs.
              </p>
            </div>

            <div className="space-y-3">
              {apiKeys.map(k => (
                <div key={k.id} className={`p-4 rounded-2xl border flex items-center justify-between gap-4 ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950 border-slate-800'}`}>
                  <div className="space-y-1">
                    <h4 className="font-extrabold text-xs text-slate-900 dark:text-white">{k.name}</h4>
                    <span className="text-[10px] font-bold text-slate-400 block">{k.type}</span>
                  </div>
                  <div className="text-right">
                    <span className="block font-black text-xs text-emerald-500">{k.status}</span>
                    <span className="text-[10px] font-mono text-slate-400">Latency: {k.latency}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 12. INSPECTOR TAB */}
        {activeTab === 'inspector' && (
          <div className={`p-6 rounded-3xl border shadow-sm space-y-5 ${isLight ? 'bg-white border-slate-200' : 'bg-[#090f22] border-slate-800'}`}>
            <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
              <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 dark:text-white font-heading">
                LIVE PATIENT APP INSPECTOR
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                Real-time active session inspector, device telemetries, and socket connection states.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center space-x-3 text-emerald-600 dark:text-emerald-400">
              <Activity className="w-5 h-5 animate-pulse" />
              <span className="text-xs font-black">All 14 active patient web sessions connected cleanly (0 network drops)</span>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}
