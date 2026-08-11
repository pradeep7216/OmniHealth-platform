import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import './i18n';

// Global error tracking reporting to admin portal
function getStoredUserEmail(): string {
  try {
    const raw = localStorage.getItem('user');
    if (!raw || raw === 'undefined') return 'Guest User';
    const parsed = JSON.parse(raw);
    return parsed?.email || 'Guest User';
  } catch (e) {
    return 'Guest User';
  }
}

window.addEventListener('error', (event: ErrorEvent) => {
  try {
    const errorPayload = {
      message: event.message || (event.error && event.error.message) || 'Unknown Script Error',
      stack: (event.error && event.error.stack) || 'N/A',
      url: window.location.href,
      userAgent: navigator.userAgent,
      userEmail: getStoredUserEmail()
    };
    fetch('/api/admin/errors', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(errorPayload)
    }).catch(() => {});
  } catch (_) {}
});

window.addEventListener('unhandledrejection', (event: PromiseRejectionEvent) => {
  try {
    const errorPayload = {
      message: (event.reason && (event.reason.message || String(event.reason))) || 'Unhandled Promise Rejection',
      stack: (event.reason && event.reason.stack) || 'N/A',
      url: window.location.href,
      userAgent: navigator.userAgent,
      userEmail: getStoredUserEmail()
    };
    fetch('/api/admin/errors', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(errorPayload)
    }).catch(() => {});
  } catch (_) {}
});

// Prevent mouse wheel from changing values on any focused number input globally
document.addEventListener('wheel', () => {
  const activeEl = document.activeElement as HTMLInputElement | null;
  if (activeEl && activeEl.type === 'number') {
    activeEl.blur();
  }
}, { passive: true });

// Register Service Worker for Windows Action Center / OS Device Push Notifications
if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').then((reg) => {
      console.log('✅ Service Worker active for Windows OS Notifications:', reg.scope);
    }).catch((err) => {
      console.warn('Service Worker registration failed:', err);
    });
  });
}

const rootEl = document.getElementById('root');
if (rootEl) {
  ReactDOM.createRoot(rootEl).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}
