import React, { createContext, useContext, useState, useEffect } from 'react';
import type { User, DonorProfile } from '../types';
import { api } from '../services/api';

interface AuthContextType {
  user: User | null;
  donorProfile: DonorProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: any) => Promise<void>;
  register: (userData: any) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  updateDonorProfileState: (profile: DonorProfile) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [donorProfile, setDonorProfile] = useState<DonorProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchProfileData = async (userObj: User) => {
    if (userObj.role === 'DONOR') {
      try {
        const dp = await api.donors.getProfile();
        setDonorProfile(dp);
      } catch (err) {
        setDonorProfile(null);
      }
    } else {
      setDonorProfile(null);
    }
  };

  const refreshUser = async () => {
    const token = localStorage.getItem('access_token');
    if (!token) {
      setUser(null);
      setDonorProfile(null);
      setIsLoading(false);
      return;
    }
    try {
      const u = await api.auth.me();
      setUser(u);
      await fetchProfileData(u);
    } catch (error) {
      console.error('Failed to load user auth:', error);
      api.auth.logout();
      setUser(null);
      setDonorProfile(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  const login = async (credentials: any) => {
    setIsLoading(true);
    const data = await api.auth.login(credentials);
    setUser(data.user);
    await fetchProfileData(data.user);
    setIsLoading(false);
  };

  const register = async (userData: any) => {
    setIsLoading(true);
    const data = await api.auth.register(userData);
    setUser(data.user);
    await fetchProfileData(data.user);
    setIsLoading(false);
  };

  const logout = () => {
    api.auth.logout();
    setUser(null);
    setDonorProfile(null);
  };

  const updateDonorProfileState = (profile: DonorProfile) => {
    setDonorProfile(profile);
  };

  return (
    <AuthContext.Provider value={{
      user,
      donorProfile,
      isAuthenticated: !!user,
      isLoading,
      login,
      register,
      logout,
      refreshUser,
      updateDonorProfileState
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
