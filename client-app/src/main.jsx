import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import './i18n';

// Global error tracking reporting to admin portal
function getStoredUserEmail() {
  try {
    const raw = localStorage.getItem('user');
    if (!raw || raw === 'undefined') return 'Guest User';
    const parsed = JSON.parse(raw);
    return parsed?.email || 'Guest User';
  } catch (e) {
    return 'Guest User';
  }
}

window.addEventListener('error', (event) => {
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

window.addEventListener('unhandledrejection', (event) => {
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
  if (document.activeElement && document.activeElement.type === 'number') {
    document.activeElement.blur();
  }
}, { passive: true });

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
