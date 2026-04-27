import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import './styles/global.css';

import LoginPage      from './pages/LoginPage';
import DesktopLayout  from './components/DesktopLayout';
import MobileLayout   from './components/MobileLayout';
import DashboardPage  from './pages/desktop/DashboardPage';
import LeadsPage      from './pages/desktop/LeadsPage';
import EmployeesPage  from './pages/desktop/EmployeesPage';
import SettingsPage   from './pages/desktop/SettingsPage';
import MobileHome     from './pages/mobile/MobileHome';
import MobileLeads    from './pages/mobile/MobileLeads';
import MobileSchedule from './pages/mobile/MobileSchedule';
import MobileProfile  from './pages/mobile/MobileProfile';

const Guard = ({ children }) => {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
};

const AppRoutes = () => {
  const { user } = useAuth();
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <LoginPage />} />

      {isMobile ? (
        <Route path="/" element={<Guard><MobileLayout /></Guard>}>
          <Route index        element={<MobileHome />} />
          <Route path="leads"    element={<MobileLeads />} />
          <Route path="schedule" element={<MobileSchedule />} />
          <Route path="profile"  element={<MobileProfile />} />
        </Route>
      ) : (
        <Route path="/" element={<Guard><DesktopLayout /></Guard>}>
          <Route index           element={<DashboardPage />} />
          <Route path="leads"    element={<LeadsPage />} />
          <Route path="employees"element={<EmployeesPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
      )}

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
