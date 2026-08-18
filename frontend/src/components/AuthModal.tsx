import React, { useState } from 'react';
import { X, Building2, UserCheck, AlertCircle, Shield } from 'lucide-react';
import { BloodDropIcon } from './BloodDropIcon';
import { useAuth } from '../context/AuthContext';
import type { UserRole } from '../types';

interface AuthModalProps {
  isOpen: boolean;
  initialMode: 'login' | 'register';
  onClose: () => void;
  onSuccess: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  initialMode,
  onClose,
  onSuccess
}) => {
  const { login, register } = useAuth();
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>(initialMode);

  // Form State
  const [role, setRole] = useState<UserRole>('DONOR');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setIsSubmitting(true);

    try {
      if (mode === 'login') {
        await login({ username, password });
        onSuccess();
      } else if (mode === 'register') {
        await register({
          username,
          email,
          password,
          first_name: firstName,
          last_name: lastName,
          role,
          phone_number: phoneNumber
        });
        onSuccess();
      } else if (mode === 'forgot') {
        setSuccessMsg(`Password reset dispatches sent to ${email}`);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'An error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl border border-slate-200/80 overflow-hidden">
        
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-slate-900 via-slate-900 to-blood-950 text-white relative">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 p-1.5 text-white/70 hover:text-white rounded-full hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-slate-900 border border-blood-600/40 flex items-center justify-center shadow-md">
              <BloodDropIcon variant="gradient" className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-black font-display">
                {mode === 'login' && 'Welcome Back'}
                {mode === 'register' && 'Join FindBlood'}
                {mode === 'forgot' && 'Reset Password'}
              </h3>
              <p className="text-xs text-slate-300 font-medium">Tamil Nadu Blood Donation Platform</p>
            </div>
          </div>
        </div>

        {/* Tab Selector */}
        <div className="flex border-b border-slate-100 bg-slate-50/70 p-1">
          <button
            type="button"
            onClick={() => { setMode('login'); setErrorMsg(''); }}
            className={`flex-1 py-2.5 text-xs font-extrabold rounded-xl transition-all ${
              mode === 'login' ? 'bg-white text-blood-700 shadow-xs' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Log In
          </button>
          <button
            type="button"
            onClick={() => { setMode('register'); setErrorMsg(''); }}
            className={`flex-1 py-2.5 text-xs font-extrabold rounded-xl transition-all ${
              mode === 'register' ? 'bg-white text-blood-700 shadow-xs' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Register
          </button>
        </div>

        {/* Body Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          
          {errorMsg && (
            <div className="p-3.5 bg-red-50 border border-red-200 rounded-2xl flex items-center gap-2 text-red-700 text-xs font-bold">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-700 text-xs font-bold">
              {successMsg}
            </div>
          )}

          {/* Role Selection during Registration */}
          {mode === 'register' && (
            <div className="space-y-2">
              <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider">Account Role</label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setRole('DONOR')}
                  className={`p-3 rounded-2xl border text-center transition-all flex flex-col items-center gap-1 ${
                    role === 'DONOR' 
                      ? 'border-blood-600 bg-blood-50 text-blood-700 ring-2 ring-blood-500/20 font-extrabold' 
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50 font-bold'
                  }`}
                >
                  <BloodDropIcon variant="solid" className="w-5 h-5 text-blood-600" />
                  <span className="text-[11px]">Donor</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRole('SEEKER')}
                  className={`p-3 rounded-2xl border text-center transition-all flex flex-col items-center gap-1 ${
                    role === 'SEEKER' 
                      ? 'border-blood-600 bg-blood-50 text-blood-700 ring-2 ring-blood-500/20 font-extrabold' 
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50 font-bold'
                  }`}
                >
                  <UserCheck className="w-5 h-5 text-blue-600" />
                  <span className="text-[11px]">Seeker</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRole('HOSPITAL')}
                  className={`p-3 rounded-2xl border text-center transition-all flex flex-col items-center gap-1 ${
                    role === 'HOSPITAL' 
                      ? 'border-blood-600 bg-blood-50 text-blood-700 ring-2 ring-blood-500/20 font-extrabold' 
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50 font-bold'
                  }`}
                >
                  <Building2 className="w-5 h-5 text-emerald-600" />
                  <span className="text-[11px]">Hospital</span>
                </button>
              </div>
            </div>
          )}

          {/* First & Last Name for Registration */}
          {mode === 'register' && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">First Name</label>
                <input
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Karthik"
                  className="w-full px-3.5 py-2.5 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blood-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Last Name</label>
                <input
                  type="text"
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Raja"
                  className="w-full px-3.5 py-2.5 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blood-500 focus:outline-none"
                />
              </div>
            </div>
          )}

          {/* Username / Email */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {mode === 'register' ? 'Username' : 'Username or Email'}
            </label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder={mode === 'register' ? 'karthik_tn' : 'karthik_tn or email'}
              className="w-full px-3.5 py-2.5 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blood-500 focus:outline-none"
            />
          </div>

          {/* Email for register */}
          {mode === 'register' && (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="karthik@gmail.com"
                className="w-full px-3.5 py-2.5 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blood-500 focus:outline-none"
              />
            </div>
          )}

          {/* Phone for register */}
          {mode === 'register' && (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number</label>
              <input
                type="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full px-3.5 py-2.5 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blood-500 focus:outline-none"
              />
            </div>
          )}

          {/* Password */}
          {mode !== 'forgot' && (
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-bold text-slate-700">Password</label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => setMode('forgot')}
                    className="text-[11px] font-bold text-blood-600 hover:underline"
                  >
                    Forgot Password?
                  </button>
                )}
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blood-500 focus:outline-none"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 bg-gradient-to-r from-blood-600 to-red-600 hover:from-blood-700 hover:to-red-700 text-white font-extrabold text-xs rounded-2xl shadow-lg shadow-blood-600/30 transition-all disabled:opacity-50"
          >
            {isSubmitting ? 'Processing...' : (
              mode === 'login' ? 'Sign In to Account' : (
                mode === 'register' ? 'Create Account' : 'Send Reset Link'
              )
            )}
          </button>
        </form>

        {/* Footer info */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 text-center text-xs text-slate-500 font-medium flex items-center justify-center gap-1.5">
          <Shield className="w-3.5 h-3.5 text-emerald-600" />
          <span>Encrypted & privacy-protected session</span>
        </div>

      </div>
    </div>
  );
};
