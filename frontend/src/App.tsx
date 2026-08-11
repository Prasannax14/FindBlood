import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { NotificationDrawer } from './components/NotificationDrawer';
import { AuthModal } from './components/AuthModal';

import { LandingPage } from './views/LandingPage';
import { FindBloodPage } from './views/FindBloodPage';
import { CreateRequestPage } from './views/CreateRequestPage';
import { DonorDashboard } from './views/DonorDashboard';
import { SeekerDashboard } from './views/SeekerDashboard';
import { HospitalDashboard } from './views/HospitalDashboard';
import { AdminDashboard } from './views/AdminDashboard';

import type { BloodGroupType, NotificationItem } from './types';
import { api } from './services/api';

const AppContent: React.FC = () => {
  const { user } = useAuth();
  
  const [currentView, setCurrentView] = useState<string>('landing');
  const [viewParams, setViewParams] = useState<Record<string, any>>({});
  
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register'>('login');
  
  const [notificationsOpen, setNotificationsOpen] = useState<boolean>(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  // Fetch notifications for logged-in user
  const fetchNotifications = async () => {
    if (user) {
      try {
        const notifs = await api.notifications.getNotifications();
        setNotifications(notifs);
      } catch (err) {
        // Silent fail
      }
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, [user, currentView]);

  const handleNavigate = (view: string, params?: Record<string, any>) => {
    setCurrentView(view);
    if (params) setViewParams(params);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenAuth = (mode: 'login' | 'register') => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  };

  const handleOpenEmergency = () => {
    handleNavigate('create-request', { emergency: true });
  };

  const unreadCount = notifications.filter(n => !n.is_read).length;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      
      {/* Navigation Bar */}
      <Navbar
        currentView={currentView}
        onNavigate={handleNavigate}
        onOpenAuth={handleOpenAuth}
        onOpenEmergency={handleOpenEmergency}
        onToggleNotifications={() => setNotificationsOpen(true)}
        unreadCount={unreadCount}
      />

      {/* Main Content Router */}
      <main className="flex-1">
        {currentView === 'landing' && (
          <LandingPage
            onNavigate={handleNavigate}
            onOpenAuth={handleOpenAuth}
            onOpenEmergency={handleOpenEmergency}
          />
        )}

        {currentView === 'find-blood' && (
          <FindBloodPage
            initialBloodGroup={viewParams.bloodGroup as BloodGroupType || 'O+'}
            onNavigate={handleNavigate}
            onOpenEmergency={handleOpenEmergency}
          />
        )}

        {currentView === 'create-request' && (
          <CreateRequestPage
            isEmergencyDefault={!!viewParams.emergency}
            onNavigate={handleNavigate}
            onOpenAuth={handleOpenAuth}
          />
        )}

        {currentView === 'donor-dashboard' && (
          <DonorDashboard
            onNavigate={handleNavigate}
            onOpenAuth={handleOpenAuth}
          />
        )}

        {currentView === 'seeker-dashboard' && (
          <SeekerDashboard
            onNavigate={handleNavigate}
            onOpenAuth={handleOpenAuth}
          />
        )}

        {currentView === 'hospital-dashboard' && (
          <HospitalDashboard
            onNavigate={handleNavigate}
            onOpenAuth={handleOpenAuth}
          />
        )}

        {currentView === 'admin-dashboard' && (
          <AdminDashboard
            onNavigate={handleNavigate}
          />
        )}
      </main>

      {/* Footer */}
      <Footer onNavigate={handleNavigate} />

      {/* Modals and Drawers */}
      <AuthModal
        isOpen={authModalOpen}
        initialMode={authModalMode}
        onClose={() => setAuthModalOpen(false)}
        onSuccess={() => {
          setAuthModalOpen(false);
          fetchNotifications();
        }}
      />

      <NotificationDrawer
        isOpen={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
        notifications={notifications}
        onRefresh={fetchNotifications}
        onNavigate={handleNavigate}
      />

    </div>
  );
};

export function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
