import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import WhatsAppNotificationBanner from '../components/WhatsAppNotificationBanner';
import { playWhatsAppNotificationSound, triggerBrowserNotification } from '../utils/sound';
import { api } from '../utils/api';

const NotificationContext = createContext();

export function NotificationProvider({ children }) {
  const [activeNotification, setActiveNotification] = useState(null);
  const [soundEnabled, setSoundEnabled] = useState(() => {
    return localStorage.getItem('whatsapp_sound_enabled') !== 'false';
  });
  const getInitialTriggeredKeys = () => {
    try {
      const val = localStorage.getItem('triggered_reminder_keys');
      if (val && val !== 'undefined') return JSON.parse(val);
    } catch (e) {
      console.error('Error parsing triggered_reminder_keys:', e);
    }
    return [];
  };

  const triggeredKeysRef = useRef(new Set(getInitialTriggeredKeys()));

  useEffect(() => {
    localStorage.setItem('whatsapp_sound_enabled', soundEnabled);
  }, [soundEnabled]);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      if (next) {
        playWhatsAppNotificationSound();
      }
      return next;
    });
  }, []);

  const triggerSound = useCallback(() => {
    playWhatsAppNotificationSound();
  }, []);

  const showNotification = useCallback(
    (data) => {
      const id = Date.now() + '-' + Math.random().toString(36).substr(2, 5);
      const newNotif = {
        id,
        sender: data.sender || data.title || 'Smart Health Alert',
        title: data.title || 'New Notification',
        message: data.message || '',
        avatar: data.avatar || null,
        type: data.type || 'medicine', // 'medicine' | 'emergency' | 'doctor'
        link: data.link || '/notifications',
        duration: data.duration || 7000,
        ...data,
      };

      // Play sound immediately on trigger action
      if (soundEnabled && data.sound !== false) {
        playWhatsAppNotificationSound();
      }

      // Flash active notification state to force fresh re-mount & animation
      setActiveNotification(null);
      requestAnimationFrame(() => {
        setActiveNotification(newNotif);
      });

      // Trigger desktop / mobile OS native notification
      triggerBrowserNotification(data.title || data.sender, {
        body: data.message,
        speechText: data.speechText || (data.type === 'medicine' ? `Attention! ${data.title || 'Take your scheduled medicine dose now.'}` : undefined),
        tag: data.tag || `notif_${Date.now()}`,
      });
    },
    [soundEnabled]
  );

  const dismissNotification = useCallback((id) => {
    setActiveNotification((current) => (current?.id === id ? null : current));
  }, []);

  const requestNotificationPermission = useCallback(async () => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      const perm = await Notification.requestPermission();
      return perm;
    }
    return 'denied';
  }, []);

  // Helper to ultra-robustly parse any time string ("06:2534PM", "06:25 PM", "14:25", "2:30pm", "06:25:30 PM") into total minutes from midnight
  const parseTimeToMinutes = (timeStr) => {
    if (!timeStr) return null;
    const clean = String(timeStr).trim().toUpperCase();

    // Match hour (1-2 digits) and minute (2 digits)
    const match = clean.match(/(\d{1,2})[:.](\d{2})/);
    if (!match) return null;

    let hours = parseInt(match[1], 10);
    const minutes = parseInt(match[2], 10);

    const hasPM = clean.includes('PM');
    const hasAM = clean.includes('AM');

    if (hasPM && hours < 12) hours += 12;
    if (hasAM && hours === 12) hours = 0;

    if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null;

    return hours * 60 + minutes;
  };

  // Helper to normalize any date string (DD-MM-YYYY, DD/MM/YYYY, YYYY-MM-DD) to ISO format (YYYY-MM-DD) for accurate date comparisons
  const normalizeDateToISO = (dStr) => {
    if (!dStr) return null;
    const str = String(dStr).trim();
    // Match DD-MM-YYYY or DD/MM/YYYY
    const matchDDMM = str.match(/^(\d{2})[-/](\d{2})[-/](\d{4})$/);
    if (matchDDMM) {
      return `${matchDDMM[3]}-${matchDDMM[2]}-${matchDDMM[1]}`;
    }
    // Match YYYY-MM-DD
    const matchYYYYMM = str.match(/^(\d{4})[-/](\d{2})[-/](\d{2})$/);
    if (matchYYYYMM) {
      return `${matchYYYYMM[1]}-${matchYYYYMM[2]}-${matchYYYYMM[3]}`;
    }
    return str;
  };

  const cachedRemindersRef = useRef([]);

  const syncRemindersCache = useCallback(async () => {
    try {
      const rawUser = localStorage.getItem('user');
      let userIdKey = 'guest_default_user';
      if (rawUser && rawUser !== 'undefined') {
        try {
          const parsedUser = JSON.parse(rawUser);
          if (parsedUser && (parsedUser.email || parsedUser.id)) {
            userIdKey = parsedUser.email || parsedUser.id;
          }
        } catch (e) {}
      }

      const token = localStorage.getItem('token');
      let remData = [];
      if (token) {
        remData = await api.getReminders().catch(() => []);
      }
      const localRem = JSON.parse(localStorage.getItem(`local_medicine_reminders_${userIdKey}`) || '[]');

      const mergedMap = new Map();
      (Array.isArray(remData) ? remData : []).forEach(r => mergedMap.set(r.id || r.name, r));
      (Array.isArray(localRem) ? localRem : []).forEach(r => {
        if (!mergedMap.has(r.id || r.name)) mergedMap.set(r.id || r.name, r);
      });
      cachedRemindersRef.current = Array.from(mergedMap.values());
    } catch (e) {}
  }, []);

  // --- Real-time Background Medicine Reminder Alarm Engine ---
  const checkReminders = useCallback(() => {
    try {
      const allReminders = cachedRemindersRef.current;
      if (!Array.isArray(allReminders) || allReminders.length === 0) return;

      const now = new Date();
      const todayStr = now.toISOString().split('T')[0]; // "2026-08-10"
      const currentMinutes = now.getHours() * 60 + now.getMinutes();

      allReminders.forEach((rem) => {
        const normStart = normalizeDateToISO(rem.startDate);
        const normEnd = normalizeDateToISO(rem.endDate);

        // Enforce active date range: ring every day from startDate to endDate
        if (normStart && todayStr < normStart) return; // Future schedule (hasn't started yet)
        if (normEnd && todayStr > normEnd) return;     // Expired schedule (past end date)

        const times = Array.isArray(rem.times)
          ? rem.times
          : typeof rem.times === 'string'
          ? rem.times.split(',').map((t) => t.trim())
          : [];

        times.forEach((t) => {
          const remMinutes = parseTimeToMinutes(t);
          if (remMinutes !== null && remMinutes === currentMinutes) {
            // Keyed by todayStr so it rings EVERY DAY across the entire course range
            const triggerKey = `${rem.id || rem.name}_${remMinutes}_${todayStr}`;

            if (!triggeredKeysRef.current.has(triggerKey)) {
              triggeredKeysRef.current.add(triggerKey);

              // Persist triggered keys array
              const arr = Array.from(triggeredKeysRef.current);
              if (arr.length > 200) arr.shift(); // keep last 200 keys
              localStorage.setItem('triggered_reminder_keys', JSON.stringify(arr));

              // Ring notification chime, voice alert, and show OS device push popup
              showNotification({
                sender: '💊 Smart Health Reminder',
                title: `Medicine Reminder: ${rem.name} (${rem.dosage || 'Scheduled Dose'})`,
                message: `Time: ${t} — Take your scheduled medicine dose now. Active Course: ${rem.startDate || todayStr} to ${rem.endDate || todayStr}. Notes: ${rem.notes || 'Take post-meal with water.'}`,
                type: 'medicine',
                link: '/dashboard',
                duration: 12000,
                speechText: `Attention! Scheduled medicine dose due now for ${rem.name}, ${rem.dosage || '1 tablet'}. Please take your medication.`,
                tag: `med_${rem.id || 'schedule'}_${todayStr}_${remMinutes}`
              });
            }
          }
        });
      });
    } catch (err) {
      console.error('Error checking scheduled reminders:', err);
    }
  }, [showNotification]);

  // Sync cache on load and event listeners, check clock every second without network requests
  useEffect(() => {
    syncRemindersCache();
    const interval = setInterval(checkReminders, 1000);
    window.addEventListener('reminders_updated', syncRemindersCache);
    window.addEventListener('storage', syncRemindersCache);
    return () => {
      clearInterval(interval);
      window.removeEventListener('reminders_updated', syncRemindersCache);
      window.removeEventListener('storage', syncRemindersCache);
    };
  }, [syncRemindersCache, checkReminders]);


  // Preset quick triggers for testing
  const triggerWhatsAppTest = useCallback(() => {
    showNotification({
      sender: 'Dr. Priyan (Cardiologist)',
      title: 'WhatsApp Consultation Message',
      message: 'Hello! Your recent ECG assessment looks stable. Please take your prescribed medicine after dinner.',
      type: 'doctor',
      link: '/telemedicine',
      avatar: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=150&auto=format&fit=crop&q=80',
    });
  }, [showNotification]);

  const triggerMedicineAlertTest = useCallback(() => {
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    showNotification({
      sender: 'Medicine Schedule Alert',
      title: 'Dose Due: Paracetamol 1 Tablet',
      message: `Scheduled dose due now (${timeStr}). Instructions: Take after food with water.`,
      type: 'medicine',
      link: '/dashboard',
    });
  }, [showNotification]);

  const triggerEmergencyAlertTest = useCallback(() => {
    showNotification({
      sender: 'SOS Emergency System',
      title: 'Critical Health Warning',
      message: 'High risk indicator detected in blood pressure metrics. Emergency contact notified.',
      type: 'emergency',
      link: '/advance',
    });
  }, [showNotification]);

  return (
    <NotificationContext.Provider
      value={{
        activeNotification,
        showNotification,
        dismissNotification,
        requestNotificationPermission,
        soundEnabled,
        toggleSound,
        triggerSound,
        triggerWhatsAppTest,
        triggerMedicineAlertTest,
        triggerEmergencyAlertTest,
        checkReminders,
      }}
    >
      {children}
      {activeNotification && (
        <WhatsAppNotificationBanner
          key={activeNotification.id}
          notification={activeNotification}
          onDismiss={dismissNotification}
          onOpen={(notif) => {
            if (notif.link) {
              window.location.href = notif.link;
            }
          }}
          soundEnabled={soundEnabled}
          toggleSound={toggleSound}
        />
      )}
    </NotificationContext.Provider>
  );
}

export function useNotification() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
}
