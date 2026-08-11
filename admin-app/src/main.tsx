import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

// Global error tracking reporting to admin portal
window.addEventListener('error', (event: ErrorEvent) => {
  try {
    const errorPayload = {
      message: event.message || (event.error && event.error.message) || 'Unknown Script Error',
      stack: (event.error && event.error.stack) || 'N/A',
      url: window.location.href,
      userAgent: navigator.userAgent,
      userEmail: (() => {
        try {
          const val = localStorage.getItem('user');
          if (val && val !== 'undefined') return JSON.parse(val)?.email || 'Admin User';
        } catch (_) {}
        return 'Admin User';
      })()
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
      userEmail: (() => {
        try {
          const val = localStorage.getItem('user');
          if (val && val !== 'undefined') return JSON.parse(val)?.email || 'Admin User';
        } catch (_) {}
        return 'Admin User';
      })()
    };
    fetch('/api/admin/errors', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(errorPayload)
    }).catch(() => {});
  } catch (_) {}
});

const rootEl = document.getElementById('root');
if (rootEl) {
  ReactDOM.createRoot(rootEl).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}
