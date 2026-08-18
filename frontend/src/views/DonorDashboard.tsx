import React, { useState, useEffect } from 'react';
import { CheckCircle2, AlertTriangle, ShieldCheck, MapPin, Calendar, Award, ThumbsUp } from 'lucide-react';
import { BloodDropIcon } from '../components/BloodDropIcon';
import { useAuth } from '../context/AuthContext';
import type { DonorProfile, BloodRequest, DonationRecord, AvailabilityStatus } from '../types';
import { api } from '../services/api';

interface DonorDashboardProps {
  onNavigate: (view: string) => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
}

export const DonorDashboard: React.FC<DonorDashboardProps> = ({ onOpenAuth }) => {
  const { user, donorProfile, updateDonorProfileState } = useAuth();
  
  const [profile, setProfile] = useState<DonorProfile | null>(donorProfile);
  const [matchingRequests, setMatchingRequests] = useState<BloodRequest[]>([]);
  const [donationHistory, setDonationHistory] = useState<DonationRecord[]>([]);

  const [responseMsg, setResponseMsg] = useState<string | null>(null);

  useEffect(() => {
    if (donorProfile) {
      setProfile(donorProfile);
    }
  }, [donorProfile]);

  useEffect(() => {
    if (user && user.role === 'DONOR') {
      loadDashboardData();
    }
  }, [user]);

  const loadDashboardData = async () => {
    try {
      const [profData, matchData, histData] = await Promise.all([
        api.donors.getProfile(),
        api.requests.getRequests({ blood_group: donorProfile?.blood_group || 'O+' }),
        api.donors.getRecords()
      ]);

      setProfile(profData);
      updateDonorProfileState(profData);
      setMatchingRequests(matchData);
      setDonationHistory(histData);
    } catch (err) {
      console.error(err);
    }
  };

  const handleStatusChange = async (newStatus: AvailabilityStatus) => {
    try {
      const updated = await api.donors.updateProfile({ availability_status: newStatus });
      setProfile(updated);
      updateDonorProfileState(updated);
      setResponseMsg(`Availability updated to ${newStatus.replace('_', ' ')}`);
      setTimeout(() => setResponseMsg(null), 4000);
    } catch (err: any) {
      alert(err.message || 'Failed to update status');
    }
  };

  const handleDonorResponse = async (requestId: number, responseType: 'CAN_HELP' | 'NOT_AVAILABLE') => {
    try {
      await api.requests.respond(requestId, responseType, 'I am available to donate');
      setResponseMsg(responseType === 'CAN_HELP' ? 'Thank you! Your willingness to help has been sent.' : 'Response noted.');
      loadDashboardData();
      setTimeout(() => setResponseMsg(null), 5000);
    } catch (err: any) {
      alert(err.message || 'Failed to submit response');
    }
  };

  if (!user) {
    return (
      <div className="max-w-md mx-auto py-20 text-center space-y-4 px-4">
        <h2 className="text-2xl font-black text-slate-900 font-display">Donor Dashboard</h2>
        <p className="text-xs text-slate-500">Log in to view active blood requests matching your blood group & manage availability.</p>
        <button onClick={() => onOpenAuth('login')} className="px-6 py-3 bg-blood-600 text-white font-extrabold text-xs rounded-2xl shadow-md">
          Log In as Donor
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* DONOR HERO BANNER */}
      <div className="bg-slate-900 text-white p-8 rounded-3xl shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative overflow-hidden border border-slate-800">
        <div className="absolute top-0 right-0 w-80 h-80 bg-blood-600/10 blur-[80px] rounded-full pointer-events-none"></div>

        <div className="flex items-center gap-4 relative z-10">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blood-700 to-blood-500 text-white flex items-center justify-center font-black text-2xl shadow-lg font-display">
            {profile?.blood_group || 'O+'}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-black font-display">Welcome back, {user.first_name || user.username}</h1>
              {profile?.verification_status === 'VERIFIED' && (
                <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" /> Verified Donor
                </span>
              )}
            </div>
            <p className="text-xs text-slate-300 mt-1 flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-blood-400" /> {profile?.district_name || 'Salem'}, Tamil Nadu
            </p>
          </div>
        </div>

        {/* Availability Toggle */}
        <div className="bg-slate-800/80 backdrop-blur-md p-3.5 rounded-2xl border border-slate-700 space-y-2 w-full md:w-auto relative z-10">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-300 block">Your Availability Status</span>
          <div className="flex gap-2">
            <button
              onClick={() => handleStatusChange('AVAILABLE')}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all ${
                profile?.availability_status === 'AVAILABLE'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'bg-slate-700/60 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-400"></span>Available</span>
            </button>
            <button
              onClick={() => handleStatusChange('TEMPORARILY_UNAVAILABLE')}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all ${
                profile?.availability_status === 'TEMPORARILY_UNAVAILABLE'
                  ? 'bg-amber-600 text-white shadow-md'
                  : 'bg-slate-700/60 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-amber-400"></span>Temp. Unavailable</span>
            </button>
            <button
              onClick={() => handleStatusChange('UNAVAILABLE')}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all ${
                profile?.availability_status === 'UNAVAILABLE'
                  ? 'bg-slate-600 text-white shadow-md'
                  : 'bg-slate-700/60 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-slate-400"></span>Not Available</span>
            </button>
          </div>
        </div>
      </div>

      {responseMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-800 text-xs font-bold flex items-center gap-2.5 shadow-xs animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{responseMsg}</span>
        </div>
      )}

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="p-6 bg-white rounded-3xl border border-slate-200/90 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-blood-50 text-blood-600 flex items-center justify-center border border-blood-100">
            <BloodDropIcon variant="gradient" className="w-6 h-6" />
          </div>
          <div>
            <p className="text-3xl font-black text-slate-900 font-display">{profile?.total_donations || 0}</p>
            <p className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">Donations Logged</p>
          </div>
        </div>

        <div className="p-6 bg-white rounded-3xl border border-slate-200/90 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-3xl font-black text-slate-900 font-display">{matchingRequests.length}</p>
            <p className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">Matching Requests</p>
          </div>
        </div>

        <div className="p-6 bg-white rounded-3xl border border-slate-200/90 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xl font-black text-emerald-600 font-display">VERIFIED</p>
            <p className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">Donor Verification</p>
          </div>
        </div>

        <div className="p-6 bg-white rounded-3xl border border-slate-200/90 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center border border-purple-100">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900">{profile?.last_donation_date || 'None logged'}</p>
            <p className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">Last Recorded</p>
          </div>
        </div>
      </div>

      {/* MATCHING BLOOD REQUESTS SECTION */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-base font-extrabold text-slate-900 font-display flex items-center gap-2">
            <span className="flex items-center gap-2"><BloodDropIcon variant="gradient" className="w-5 h-5" /> Active Requests Matching Your Blood Group ({profile?.blood_group || 'O+'})</span>
          </h2>
          <span className="text-xs text-slate-500 font-medium">Sorted by district proximity & urgency</span>
        </div>

        {matchingRequests.length === 0 ? (
          <div className="p-10 bg-white rounded-3xl border border-slate-200/90 text-center text-slate-500 shadow-xs">
            <p className="text-xs font-bold text-slate-700">No active blood requests matching {profile?.blood_group} in your district right now.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {matchingRequests.map((req) => (
              <div key={req.id} className="p-6 bg-white rounded-3xl border border-slate-200/90 shadow-xs hover:border-blood-300 transition-all flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex justify-between items-start">
                    <span className={`text-[10px] font-extrabold uppercase px-3 py-1 rounded-full ${
                      req.urgency === 'EMERGENCY'
                        ? 'bg-red-100 text-red-700 border border-red-200'
                        : 'bg-amber-100 text-amber-800'
                    }`}>
                      {req.urgency_display}
                    </span>
                    <span className="text-2xl font-black text-blood-600 font-display">{req.blood_group}</span>
                  </div>

                  <h3 className="text-base font-bold text-slate-900 mt-2">{req.patient_name}</h3>
                  <p className="text-xs text-slate-600 font-medium">{req.units_required} unit(s) required at <strong className="text-slate-800">{req.hospital_name}</strong></p>
                  <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" /> {req.district_name}, Tamil Nadu
                  </p>
                  {req.notes && (
                    <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-2xl border border-slate-100 mt-3 italic">"{req.notes}"</p>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 flex gap-2">
                  <button
                    onClick={() => handleDonorResponse(req.id, 'CAN_HELP')}
                    className="flex-1 py-3 bg-blood-600 hover:bg-blood-700 text-white font-extrabold text-xs rounded-xl shadow-md shadow-blood-600/20 flex items-center justify-center gap-1.5 transition-all"
                  >
                    <ThumbsUp className="w-4 h-4" /> I Can Help
                  </button>
                  <button
                    onClick={() => handleDonorResponse(req.id, 'NOT_AVAILABLE')}
                    className="px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-all"
                  >
                    Not Available
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* DONATION HISTORY LOG */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs space-y-4">
        <h3 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-2">
          <Award className="w-4 h-4 text-blood-600" />
          Your Donation Records
        </h3>

        {donationHistory.length === 0 ? (
          <p className="text-xs text-slate-400 italic">No donations logged yet. Completed donations will be recorded here.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {donationHistory.map(rec => (
              <div key={rec.id} className="py-3 flex justify-between items-center text-xs">
                <div>
                  <p className="font-bold text-slate-800">{rec.hospital_name}</p>
                  <p className="text-[11px] text-slate-400">{rec.donation_date}</p>
                </div>
                <span className="font-extrabold text-blood-600 bg-blood-50 px-3 py-1 rounded-full border border-blood-200">
                  {rec.units_donated} Unit(s)
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Medical Eligibility Banner */}
      <div className="p-4 bg-amber-50 border border-amber-200/80 rounded-2xl text-xs text-amber-900 leading-relaxed flex items-start gap-3 shadow-2xs">
        <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div>
          <strong className="block font-extrabold">Medical Eligibility Notice:</strong>
          FindBlood matches voluntary donors with hospital requirements. Blood collection and medical screening eligibility checks are performed directly at hospital blood bank premises by registered health officers.
        </div>
      </div>

    </div>
  );
};
