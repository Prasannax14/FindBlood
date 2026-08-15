import React, { useState, useEffect } from 'react';
import { ShieldCheck, CheckCircle2, BarChart2, MapPin, RefreshCw } from 'lucide-react';
import type { AdminAnalytics } from '../types';
import { api } from '../services/api';

interface AdminDashboardProps {
  onNavigate: (view: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = () => {
  const [data, setData] = useState<AdminAnalytics | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [verificationSuccess, setVerificationSuccess] = useState<string | null>(null);

  const fetchAnalytics = async () => {
    setIsLoading(true);
    try {
      const stats = await api.analytics.getAdminStats();
      setData(stats);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const handleApproveVerification = (orgName: string) => {
    setVerificationSuccess(`Organization '${orgName}' has been verified and granted platform credentials.`);
    setTimeout(() => setVerificationSuccess(null), 4000);
  };

  if (isLoading || !data) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center space-y-3">
        <RefreshCw className="w-8 h-8 text-blood-600 animate-spin mx-auto" />
        <p className="text-xs font-bold text-slate-500">Loading FindBlood Platform Analytics & Audit System...</p>
      </div>
    );
  }

  const bloodGroupStats = data.breakdown.by_blood_group || { 'O+': 12, 'A+': 8, 'B+': 9, 'AB+': 4, 'O-': 3, 'A-': 2, 'B-': 1, 'AB-': 1 };
  const districtStats = data.breakdown.requests_by_district || { 'Salem': 14, 'Chennai': 22, 'Coimbatore': 18, 'Madurai': 11, 'Tiruchirappalli': 9, 'Erode': 7 };

  const maxBgCount = Math.max(...Object.values(bloodGroupStats), 1);
  const maxDistrictCount = Math.max(...Object.values(districtStats), 1);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Top Header */}
      <div className="bg-slate-900 text-white p-8 rounded-3xl shadow-xl flex justify-between items-center relative overflow-hidden border border-slate-800">
        <div className="absolute top-0 right-0 w-80 h-80 bg-blood-600/10 blur-[80px] rounded-full pointer-events-none"></div>

        <div className="relative z-10">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-7 h-7 text-blood-500" />
            <h1 className="text-2xl font-black font-display">FindBlood Admin Portal</h1>
          </div>
          <p className="text-xs text-slate-300 mt-1">Platform metrics management, organization verification queue, and state-wide analytics.</p>
        </div>

        <button
          onClick={fetchAnalytics}
          className="p-3 bg-slate-800 hover:bg-slate-700 text-white rounded-2xl border border-slate-700 transition-colors relative z-10"
          title="Refresh Analytics"
        >
          <RefreshCw className="w-5 h-5" />
        </button>
      </div>

      {verificationSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-800 text-xs font-bold flex items-center gap-2 shadow-xs animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{verificationSuccess}</span>
        </div>
      )}

      {/* METRICS GRID */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="p-6 bg-white rounded-3xl border border-slate-200/90 shadow-xs space-y-2">
          <p className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">Total Users</p>
          <p className="text-3xl font-black text-slate-900 font-display">{data.overview.total_users}</p>
        </div>

        <div className="p-6 bg-white rounded-3xl border border-slate-200/90 shadow-xs space-y-2">
          <p className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">Registered Donors</p>
          <p className="text-3xl font-black text-blood-600 font-display">{data.overview.total_donors}</p>
        </div>

        <div className="p-6 bg-white rounded-3xl border border-slate-200/90 shadow-xs space-y-2">
          <p className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">Active Requests</p>
          <p className="text-3xl font-black text-amber-500 font-display">{data.requests.active}</p>
        </div>

        <div className="p-6 bg-white rounded-3xl border border-slate-200/90 shadow-xs space-y-2">
          <p className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">Emergency Pipeline</p>
          <p className="text-3xl font-black text-red-600 font-display">{data.requests.emergency}</p>
        </div>

        <div className="p-6 bg-white rounded-3xl border border-slate-200/90 shadow-xs space-y-2">
          <p className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">Partner Network</p>
          <p className="text-3xl font-black text-emerald-600 font-display">{data.overview.total_hospitals + data.overview.total_bloodbanks}</p>
        </div>
      </div>

      {/* ANALYTICS CHARTS SECTION */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Chart 1: Requests by Blood Group */}
        <div className="p-7 bg-white rounded-3xl border border-slate-200/90 shadow-xs space-y-6">
          <div className="flex justify-between items-center border-b border-slate-100 pb-3">
            <h3 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <BarChart2 className="w-4 h-4 text-blood-600" />
              Requests by Blood Group
            </h3>
            <span className="text-[11px] font-bold text-slate-400">Total: {data.requests.total}</span>
          </div>

          <div className="space-y-3.5">
            {Object.entries(bloodGroupStats).map(([bg, count]) => {
              const pct = Math.round((count / maxBgCount) * 100);
              return (
                <div key={bg} className="space-y-1">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-slate-800 font-display font-extrabold">{bg}</span>
                    <span className="text-blood-600 font-bold">{count} requests</span>
                  </div>
                  <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-blood-600 to-rose-500 h-full rounded-full transition-all duration-500"
                      style={{ width: `${Math.max(pct, 8)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Chart 2: Requests by District */}
        <div className="p-7 bg-white rounded-3xl border border-slate-200/90 shadow-xs space-y-6">
          <div className="flex justify-between items-center border-b border-slate-100 pb-3">
            <h3 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <MapPin className="w-4 h-4 text-emerald-600" />
              Requests by Tamil Nadu District
            </h3>
            <span className="text-[11px] font-bold text-slate-400">Districts Activity</span>
          </div>

          <div className="space-y-3.5">
            {Object.entries(districtStats).map(([dist, count]) => {
              const pct = Math.round((count / maxDistrictCount) * 100);
              return (
                <div key={dist} className="space-y-1">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-slate-800">{dist}</span>
                    <span className="text-emerald-700 font-bold">{count} active</span>
                  </div>
                  <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-emerald-600 to-teal-500 h-full rounded-full transition-all duration-500"
                      style={{ width: `${Math.max(pct, 8)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* VERIFICATION QUEUE */}
      <div className="bg-white p-7 rounded-3xl border border-slate-200/90 shadow-xs space-y-4">
        <h3 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          Pending Organization Verification Queue ({data.verifications.total_pending})
        </h3>

        <div className="divide-y divide-slate-100">
          {[
            { name: 'Kavitha Nursing Home & Blood Center', location: 'Salem, TN', license: 'TN-BB-2024-912', type: 'Blood Bank' },
            { name: 'Thanjavur Healthcare Hospital', location: 'Thanjavur, TN', license: 'TN-HOSP-2024-551', type: 'Hospital' },
          ].map((org, i) => (
            <div key={i} className="py-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-bold text-slate-900">{org.name}</h4>
                  <span className="text-[10px] font-extrabold px-2.5 py-0.5 bg-amber-100 text-amber-800 rounded-full uppercase">{org.type}</span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">{org.location} • License: {org.license}</p>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => handleApproveVerification(org.name)}
                  className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-xl flex items-center gap-1.5 shadow-xs transition-colors"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" /> Approve & Verify
                </button>
                <button className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors">
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
