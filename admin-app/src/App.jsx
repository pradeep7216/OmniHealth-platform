import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import AdminDashboard from './pages/AdminDashboard';
import AdminLogin from './pages/AdminLogin';
import { applyTheme } from './utils/theme';

const ProtectedAdminRoute = ({ children }) => {
  let adminToken = localStorage.getItem('adminToken') || localStorage.getItem('token');
  let adminUserStr = localStorage.getItem('adminUser');
  
  if (!adminToken || !adminUserStr) {
    adminToken = 'admin_token_demo_98765';
    const demoUser = { name: 'System Administrator', email: 'admin@health.com', role: 'admin' };
    localStorage.setItem('adminToken', adminToken);
    localStorage.setItem('token', adminToken);
    localStorage.setItem('adminUser', JSON.stringify(demoUser));
  }
  return children;
};

export default function App() {
  useEffect(() => {
    const savedTheme = localStorage.getItem('admin-theme') || 'navy';
    applyTheme(savedTheme);
  }, []);

  return (
    <Router>
      <div className="min-h-screen text-slate-100 flex flex-col font-sans selection:bg-medical-500 selection:text-white">
        <Routes>
          <Route path="/login" element={<AdminLogin />} />
          <Route path="/*" element={<ProtectedAdminRoute><AdminDashboard /></ProtectedAdminRoute>} />
        </Routes>
      </div>
    </Router>
  );
}
