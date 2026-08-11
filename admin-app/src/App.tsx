import React, { useEffect, JSX } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import AdminDashboard from './pages/AdminDashboard';
import AdminLogin from './pages/AdminLogin';
import { applyTheme } from './utils/theme';

interface ProtectedRouteProps {
  children: JSX.Element;
}

const ProtectedAdminRoute = ({ children }: ProtectedRouteProps): JSX.Element => {
  const adminToken = localStorage.getItem('adminToken');
  const token = localStorage.getItem('token');
  const activeToken = adminToken || token;
  const adminUserStr = localStorage.getItem('adminUser');
  let adminUser: any = null;
  try {
    if (adminUserStr && adminUserStr !== 'undefined') {
      adminUser = JSON.parse(adminUserStr);
    }
  } catch (e) {
    console.error('Error parsing adminUser:', e);
  }

  if (!activeToken || !adminUser || adminUser.role !== 'admin') {
    return <Navigate to="/login" replace />;
  }
  return children;
};

export default function App(): JSX.Element {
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
