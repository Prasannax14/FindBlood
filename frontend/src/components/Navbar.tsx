import React, { useState } from 'react';
import { Heart, Bell, AlertTriangle, User as UserIcon, LogOut, Menu, X, PlusCircle, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface NavbarProps {
  currentView: string;
  onNavigate: (view: string) => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onOpenEmergency: () => void;
  onToggleNotifications: () => void;
  unreadCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  onNavigate,
  onOpenAuth,
  onOpenEmergency,
  onToggleNotifications,
  unreadCount,
}) => {
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const getDashboardView = () => {
    if (!user) return 'find-blood';
    switch (user.role) {
      case 'DONOR': return 'donor-dashboard';
      case 'SEEKER': return 'seeker-dashboard';
      case 'HOSPITAL':
      case 'BLOOD_BANK': return 'hospital-dashboard';
      case 'ADMIN': return 'admin-dashboard';
      default: return 'find-blood';
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20 items-center">
          
          {/* Brand Logo */}
          <div 
            onClick={() => onNavigate('landing')} 
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blood-800 via-blood-600 to-blood-500 flex items-center justify-center text-white shadow-lg shadow-blood-500/30 group-hover:scale-105 transition-transform">
              <Heart className="w-7 h-7 fill-white animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-2xl tracking-tight text-slate-900 font-sans">Find<span className="text-blood-600">Blood</span></span>
                <span className="bg-blood-100 text-blood-700 text-[10px] font-bold px-2 py-0.5 rounded-full border border-blood-200 uppercase tracking-wider">Tamil Nadu</span>
              </div>
              <p className="text-xs text-slate-500 font-medium hidden sm:block">Find blood. Save lives.</p>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-1 lg:gap-2">
            <button
              onClick={() => onNavigate('landing')}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${currentView === 'landing' ? 'bg-blood-50 text-blood-700 font-bold' : 'text-slate-600 hover:text-blood-600 hover:bg-slate-50'}`}
            >
              Home
            </button>
            <button
              onClick={() => onNavigate('find-blood')}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors flex items-center gap-1.5 ${currentView === 'find-blood' ? 'bg-blood-50 text-blood-700 font-bold' : 'text-slate-600 hover:text-blood-600 hover:bg-slate-50'}`}
            >
              <Search className="w-4 h-4" />
              Find Blood
            </button>
            <button
              onClick={() => onNavigate('create-request')}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors flex items-center gap-1.5 ${currentView === 'create-request' ? 'bg-blood-50 text-blood-700 font-bold' : 'text-slate-600 hover:text-blood-600 hover:bg-slate-50'}`}
            >
              <PlusCircle className="w-4 h-4" />
              Request Blood
            </button>
            
            {user && (
              <button
                onClick={() => onNavigate(getDashboardView())}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${currentView.includes('dashboard') ? 'bg-blood-50 text-blood-700 font-bold' : 'text-slate-600 hover:text-blood-600 hover:bg-slate-50'}`}
              >
                Dashboard
              </button>
            )}
          </nav>

          {/* Right Action Controls */}
          <div className="hidden md:flex items-center gap-3">
            
            {/* Urgent Emergency Quick Trigger */}
            <button
              onClick={onOpenEmergency}
              className="emergency-pulse flex items-center gap-2 bg-gradient-to-r from-blood-700 via-blood-600 to-red-600 hover:from-blood-800 hover:to-red-700 text-white font-bold text-xs uppercase tracking-wider px-4 py-2.5 rounded-full shadow-md shadow-blood-600/30 transition-all hover:scale-105 active:scale-95"
            >
              <AlertTriangle className="w-4 h-4 animate-bounce" />
              <span>🆘 Urgent Request</span>
            </button>

            {/* Notification Bell */}
            {user && (
              <button
                onClick={onToggleNotifications}
                className="relative p-2.5 text-slate-600 hover:text-blood-600 hover:bg-slate-100 rounded-full transition-colors"
                title="Notifications"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 bg-blood-600 text-white text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center border-2 border-white animate-pulse">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>
            )}

            {/* User Account Controls */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-2.5 p-1.5 pl-3 rounded-full border border-slate-200 hover:border-blood-300 bg-slate-50 hover:bg-slate-100 transition-all"
                >
                  <div className="w-8 h-8 rounded-full bg-blood-600 text-white flex items-center justify-center font-bold text-xs">
                    {user.first_name ? user.first_name[0].toUpperCase() : user.username[0].toUpperCase()}
                  </div>
                  <span className="text-xs font-semibold text-slate-800 max-w-[100px] truncate">{user.first_name || user.username}</span>
                </button>

                {userDropdownOpen && (
                  <div 
                    className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-50 animate-in fade-in slide-in-from-top-2"
                    onMouseLeave={() => setUserDropdownOpen(false)}
                  >
                    <div className="px-4 py-2.5 border-b border-slate-100">
                      <p className="text-xs font-semibold text-slate-900">{user.first_name} {user.last_name}</p>
                      <p className="text-[11px] text-slate-500 font-medium truncate">{user.email}</p>
                      <span className="inline-block mt-1 text-[10px] font-bold px-2 py-0.5 bg-blood-50 text-blood-700 rounded-md uppercase">
                        {user.role_display}
                      </span>
                    </div>

                    <button
                      onClick={() => {
                        onNavigate(getDashboardView());
                        setUserDropdownOpen(false);
                      }}
                      className="w-full text-left px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                    >
                      <UserIcon className="w-4 h-4 text-slate-500" />
                      My Dashboard
                    </button>

                    <button
                      onClick={() => {
                        logout();
                        setUserDropdownOpen(false);
                        onNavigate('landing');
                      }}
                      className="w-full text-left px-4 py-2 text-xs font-medium text-blood-600 hover:bg-blood-50 flex items-center gap-2 border-t border-slate-100 mt-1"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onOpenAuth('login')}
                  className="px-4 py-2 text-xs font-bold text-slate-700 hover:text-blood-600 transition-colors"
                >
                  Log In
                </button>
                <button
                  onClick={() => onOpenAuth('register')}
                  className="bg-blood-600 hover:bg-blood-700 text-white font-bold text-xs px-5 py-2.5 rounded-full shadow-md shadow-blood-600/20 transition-all hover:scale-105"
                >
                  Become Donor / Register
                </button>
              </div>
            )}
          </div>

          {/* Mobile menu hamburger */}
          <div className="flex md:hidden items-center gap-2">
            <button
              onClick={onOpenEmergency}
              className="bg-blood-600 text-white text-[11px] font-bold px-3 py-2 rounded-full"
            >
              🆘 Emergency
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-600 hover:text-slate-900 focus:outline-none"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-slate-200 px-4 pt-3 pb-6 space-y-3">
          <button
            onClick={() => { onNavigate('landing'); setMobileMenuOpen(false); }}
            className="block w-full text-left font-semibold text-slate-700 py-2"
          >
            Home
          </button>
          <button
            onClick={() => { onNavigate('find-blood'); setMobileMenuOpen(false); }}
            className="block w-full text-left font-semibold text-slate-700 py-2"
          >
            Find Blood
          </button>
          <button
            onClick={() => { onNavigate('create-request'); setMobileMenuOpen(false); }}
            className="block w-full text-left font-semibold text-slate-700 py-2"
          >
            Request Blood
          </button>
          {user ? (
            <>
              <button
                onClick={() => { onNavigate(getDashboardView()); setMobileMenuOpen(false); }}
                className="block w-full text-left font-semibold text-blood-600 py-2"
              >
                Dashboard ({user.role_display})
              </button>
              <button
                onClick={() => { logout(); setMobileMenuOpen(false); }}
                className="block w-full text-left font-semibold text-slate-500 py-2"
              >
                Sign Out
              </button>
            </>
          ) : (
            <div className="pt-2 flex flex-col gap-2">
              <button
                onClick={() => { onOpenAuth('login'); setMobileMenuOpen(false); }}
                className="w-full py-2.5 text-center font-bold text-slate-800 bg-slate-100 rounded-xl"
              >
                Log In
              </button>
              <button
                onClick={() => { onOpenAuth('register'); setMobileMenuOpen(false); }}
                className="w-full py-2.5 text-center font-bold text-white bg-blood-600 rounded-xl"
              >
                Register
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
};
