import React, { useState, useEffect } from 'react';
import { Search, MapPin, ShieldCheck, Clock, PhoneCall, Building2, UserCheck, AlertTriangle } from 'lucide-react';
import type { BloodGroupType, District, City, MatchDonorResult, MatchBloodBankResult } from '../types';
import { api } from '../services/api';

interface FindBloodPageProps {
  initialBloodGroup?: BloodGroupType;
  onNavigate: (view: string, params?: Record<string, any>) => void;
  onOpenEmergency: () => void;
}

export const FindBloodPage: React.FC<FindBloodPageProps> = ({
  initialBloodGroup = 'O+',
  onOpenEmergency
}) => {
  const [bloodGroup, setBloodGroup] = useState<BloodGroupType>(initialBloodGroup);
  const [districts, setDistricts] = useState<District[]>([]);
  const [selectedDistrict, setSelectedDistrict] = useState<string>('Salem');
  const [cities, setCities] = useState<City[]>([]);
  const [selectedCity, setSelectedCity] = useState<string>('');
  
  const [donors, setDonors] = useState<MatchDonorResult[]>([]);
  const [bloodBanks, setBloodBanks] = useState<MatchBloodBankResult[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'all' | 'donors' | 'bloodbanks'>('all');
  const [contactSuccess, setContactSuccess] = useState<string | null>(null);

  // Load Tamil Nadu districts on mount
  useEffect(() => {
    api.locations.getDistricts('Tamil Nadu')
      .then((data) => {
        setDistricts(data);
      })
      .catch((err) => console.error(err));
  }, []);

  // Fetch cities when district changes
  useEffect(() => {
    if (selectedDistrict) {
      api.locations.getCities(undefined, selectedDistrict)
        .then((data) => setCities(data))
        .catch(() => setCities([]));
    } else {
      setCities([]);
    }
  }, [selectedDistrict]);

  // Execute Search
  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsLoading(true);
    setContactSuccess(null);

    try {
      const data = await api.matching.findMatches(bloodGroup, selectedDistrict);
      setDonors(data.donor_matches || []);
      setBloodBanks(data.blood_bank_matches || []);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    handleSearch();
  }, [bloodGroup, selectedDistrict]);

  const bloodGroups: BloodGroupType[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  const handleRequestConnect = (donorName: string) => {
    setContactSuccess(`Request connection dispatched to ${donorName}. You will be notified when they accept.`);
    setTimeout(() => setContactSuccess(null), 5000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Top Banner & Quick Emergency */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-gradient-to-r from-slate-900 to-blood-950 text-white p-6 rounded-3xl shadow-xl">
        <div>
          <h1 className="text-3xl font-black font-sans flex items-center gap-2">
            <span>🔎 Find Blood in Tamil Nadu</span>
          </h1>
          <p className="text-xs text-slate-300 mt-1">
            Search active donors and hospital inventories matched by proximity and blood compatibility.
          </p>
        </div>
        <button
          onClick={onOpenEmergency}
          className="emergency-pulse px-5 py-2.5 bg-blood-600 hover:bg-blood-500 text-white font-bold text-xs rounded-full shadow-lg flex items-center gap-2"
        >
          <AlertTriangle className="w-4 h-4 text-amber-300 animate-bounce" />
          <span>Need Emergency Request?</span>
        </button>
      </div>

      {/* SEARCH / FILTER PANEL */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-6">
        <form onSubmit={handleSearch} className="space-y-6">
          
          {/* Blood Group Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Select Blood Group Needed</label>
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
              {bloodGroups.map((group) => (
                <button
                  key={group}
                  type="button"
                  onClick={() => setBloodGroup(group)}
                  className={`py-3 rounded-2xl font-black text-sm transition-all text-center ${
                    bloodGroup === group
                      ? 'bg-blood-600 text-white shadow-md shadow-blood-600/30 scale-105 ring-2 ring-blood-500'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {group}
                </button>
              ))}
            </div>
          </div>

          {/* Location Filters */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Tamil Nadu District</label>
              <select
                value={selectedDistrict}
                onChange={(e) => setSelectedDistrict(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-blood-500 focus:outline-none"
              >
                <option value="">All Tamil Nadu Districts</option>
                {districts.map((d) => (
                  <option key={d.id} value={d.name}>{d.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">City / Area (Optional)</label>
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-blood-500 focus:outline-none"
              >
                <option value="">All Cities in {selectedDistrict || 'District'}</option>
                {cities.map((c) => (
                  <option key={c.id} value={c.name}>{c.name} {c.area_name ? `(${c.area_name})` : ''}</option>
                ))}
              </select>
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                className="w-full py-2.5 bg-blood-600 hover:bg-blood-700 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
              >
                <Search className="w-4 h-4" />
                Find Matching Blood
              </button>
            </div>
          </div>

        </form>
      </div>

      {contactSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-800 text-xs font-semibold flex items-center gap-2 animate-in fade-in">
          <ShieldCheck className="w-5 h-5 text-emerald-600" />
          <span>{contactSuccess}</span>
        </div>
      )}

      {/* FILTER TABS */}
      <div className="flex justify-between items-center border-b border-slate-200 pb-3">
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('all')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${activeTab === 'all' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
          >
            All Results ({donors.length + bloodBanks.length})
          </button>
          <button
            onClick={() => setActiveTab('donors')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${activeTab === 'donors' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
          >
            Individual Donors ({donors.length})
          </button>
          <button
            onClick={() => setActiveTab('bloodbanks')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${activeTab === 'bloodbanks' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
          >
            Hospitals & Blood Banks ({bloodBanks.length})
          </button>
        </div>

        <div className="text-xs text-slate-500 font-medium">
          Matches for <span className="font-bold text-blood-600">{bloodGroup}</span> in <span className="font-bold text-slate-800">{selectedDistrict || 'Tamil Nadu'}</span>
        </div>
      </div>

      {/* RESULTS LIST */}
      {isLoading ? (
        <div className="text-center py-20 text-slate-400 space-y-3">
          <div className="w-8 h-8 border-4 border-blood-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-xs font-semibold">Running location-based matching algorithm...</p>
        </div>
      ) : (
        <div className="space-y-8">
          
          {/* SECTION 1: HOSPITALS & BLOOD BANKS (PRIORITIZED FOR IMMEDIATE UNITS) */}
          {(activeTab === 'all' || activeTab === 'bloodbanks') && bloodBanks.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-sm font-extrabold uppercase text-slate-500 tracking-wider flex items-center gap-2">
                <Building2 className="w-4 h-4 text-emerald-600" />
                Verified Hospital & Blood Bank Inventories
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {bloodBanks.map((item) => (
                  <div key={item.inventory_id} className="p-5 bg-white rounded-3xl border border-slate-200 shadow-sm hover:border-emerald-300 transition-all flex flex-col justify-between space-y-4">
                    <div>
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="inline-block text-[10px] font-bold px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-md uppercase">
                            {item.organization_type}
                          </span>
                          <h4 className="text-base font-bold text-slate-900 mt-1">{item.organization_name}</h4>
                          <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                            <MapPin className="w-3.5 h-3.5 text-slate-400" /> {item.district_name}, Tamil Nadu
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="text-xl font-black text-blood-600">{item.blood_group}</span>
                          <p className="text-xs font-bold text-emerald-600">{item.units_available} units available</p>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-between items-center pt-3 border-t border-slate-100 text-xs">
                      <div className="flex items-center gap-1.5 text-slate-500 text-[11px]">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        <span>Last updated: <strong className="text-slate-700">{item.last_updated_human}</strong></span>
                      </div>
                      <a
                        href={`tel:${item.emergency_helpline || item.phone}`}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-sm"
                      >
                        <PhoneCall className="w-3.5 h-3.5" /> Call Helpline
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SECTION 2: INDIVIDUAL DONORS */}
          {(activeTab === 'all' || activeTab === 'donors') && (
            <div className="space-y-4">
              <h3 className="text-sm font-extrabold uppercase text-slate-500 tracking-wider flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-blood-600" />
                Available Matching Donors ({donors.length})
              </h3>

              {donors.length === 0 ? (
                <div className="p-8 bg-slate-50 rounded-3xl border border-slate-200 text-center text-slate-500 space-y-2">
                  <p className="text-sm font-semibold">No direct donor matches found in {selectedDistrict || 'Tamil Nadu'} for {bloodGroup} right now.</p>
                  <p className="text-xs">You can post an emergency request to alert donors in neighboring districts.</p>
                  <button
                    onClick={onOpenEmergency}
                    className="mt-3 px-5 py-2 bg-blood-600 text-white font-bold text-xs rounded-xl"
                  >
                    Post Emergency Request
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {donors.map((donor) => (
                    <div key={donor.donor_id} className="p-5 bg-white rounded-3xl border border-slate-200 shadow-sm hover:border-blood-300 transition-all flex flex-col justify-between space-y-4">
                      <div>
                        <div className="flex justify-between items-start">
                          <div className="flex items-center gap-2">
                            <div className="w-10 h-10 rounded-2xl bg-blood-100 text-blood-700 font-extrabold text-xs flex items-center justify-center">
                              {donor.blood_group}
                            </div>
                            <div>
                              <h4 className="text-sm font-bold text-slate-900">{donor.display_name}</h4>
                              <p className="text-[11px] text-slate-500 flex items-center gap-1">
                                <MapPin className="w-3.5 h-3.5 text-slate-400" /> {donor.city_name || donor.district_name}
                              </p>
                            </div>
                          </div>
                          {donor.verification_status === 'VERIFIED' && (
                            <span className="text-emerald-600" title="Verified Donor">
                              <ShieldCheck className="w-5 h-5" />
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="flex justify-between text-xs text-slate-600">
                          <span>Status:</span>
                          <span className="font-semibold text-emerald-600">🟢 Available</span>
                        </div>
                        <div className="flex justify-between text-xs text-slate-600">
                          <span>Compatibility Score:</span>
                          <span className="font-bold text-blood-600">{donor.match_score} pts</span>
                        </div>
                      </div>

                      <button
                        onClick={() => handleRequestConnect(donor.display_name)}
                        className="w-full py-2.5 bg-blood-50 hover:bg-blood-100 text-blood-700 font-bold text-xs rounded-xl border border-blood-200 transition-colors"
                      >
                        Request Connection
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>
      )}

    </div>
  );
};
