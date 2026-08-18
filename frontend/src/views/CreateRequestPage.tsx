import React, { useState, useEffect } from 'react';
import { PlusCircle, CheckCircle2, AlertTriangle, Clock, Siren } from 'lucide-react';
import { BloodDropIcon } from '../components/BloodDropIcon';
import type { BloodGroupType, District, City, UrgencyLevel } from '../types';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

interface CreateRequestPageProps {
  isEmergencyDefault?: boolean;
  onNavigate: (view: string) => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
}

export const CreateRequestPage: React.FC<CreateRequestPageProps> = ({
  isEmergencyDefault = false,
  onNavigate
}) => {
  const { user } = useAuth();
  
  const [urgency, setUrgency] = useState<UrgencyLevel>(isEmergencyDefault ? 'EMERGENCY' : 'NORMAL');
  const [patientName, setPatientName] = useState<string>('');
  const [bloodGroup, setBloodGroup] = useState<BloodGroupType>('O+');
  const [unitsRequired, setUnitsRequired] = useState<number>(1);
  const [districts, setDistricts] = useState<District[]>([]);
  const [selectedDistrict, setSelectedDistrict] = useState<string>('Salem');
  const [districtId, setDistrictId] = useState<number | undefined>(undefined);
  const [cities, setCities] = useState<City[]>([]);
  const [selectedCityId, setSelectedCityId] = useState<string>('');
  const [requiredDate, setRequiredDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [hospitalName, setHospitalName] = useState<string>('');
  const [contactPhone, setContactPhone] = useState<string>(user?.phone_number || '');
  const [notes, setNotes] = useState<string>('');

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [success, setSuccess] = useState<boolean>(false);

  useEffect(() => {
    api.locations.getDistricts('Tamil Nadu')
      .then((data) => {
        setDistricts(data);
        const salem = data.find(d => d.name === 'Salem');
        if (salem) setDistrictId(salem.id);
      })
      .catch((err) => console.error(err));
  }, []);

  const handleDistrictChange = (dName: string) => {
    setSelectedDistrict(dName);
    const found = districts.find(d => d.name === dName);
    setDistrictId(found ? found.id : undefined);

    if (dName) {
      api.locations.getCities(found?.id, dName).then(setCities).catch(() => setCities([]));
    }
  };

  useEffect(() => {
    if (selectedDistrict) {
      api.locations.getCities(undefined, selectedDistrict)
        .then((data) => setCities(data))
        .catch(() => setCities([]));
    }
  }, [selectedDistrict]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsSubmitting(true);

    try {
      await api.requests.createRequest({
        patient_name: patientName,
        blood_group: bloodGroup,
        units_required: Number(unitsRequired),
        district: districtId,
        city: selectedCityId ? parseInt(selectedCityId) : undefined,
        required_date: requiredDate,
        hospital_name: hospitalName,
        contact_phone: contactPhone,
        urgency,
        notes
      });
      setSuccess(true);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to submit request. Please check all fields.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const bloodGroups: BloodGroupType[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  if (success) {
    return (
      <div className="max-w-xl mx-auto py-16 px-4 text-center space-y-6">
        <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/20">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        <h2 className="text-3xl font-black text-slate-900 font-display">Blood Request Created Successfully!</h2>
        <p className="text-slate-600 text-sm leading-relaxed max-w-md mx-auto">
          Matching donors and partner blood banks in <strong className="text-slate-900">{selectedDistrict}</strong> have been notified of your request for <strong className="text-blood-600">{bloodGroup}</strong>.
        </p>

        <div className="p-6 bg-white rounded-3xl border border-slate-200 text-xs text-slate-600 space-y-2 shadow-xs max-w-md mx-auto text-left">
          <div className="flex justify-between items-center border-b border-slate-100 pb-2">
            <span className="font-bold text-slate-800">Status:</span>
            <span className="flex items-center gap-1 font-extrabold text-blood-600 bg-blood-50 px-2.5 py-0.5 rounded-full border border-blood-200"><span className="w-2 h-2 rounded-full bg-emerald-500"></span>ACTIVE MATCHING</span>
          </div>
          <p><span className="font-medium text-slate-500">Patient Reference:</span> <strong className="text-slate-900">{patientName}</strong> ({unitsRequired} units)</p>
          <p><span className="font-medium text-slate-500">Hospital Location:</span> <strong className="text-slate-900">{hospitalName}, {selectedDistrict}</strong></p>
        </div>

        <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
          <button
            onClick={() => onNavigate('find-blood')}
            className="px-6 py-3.5 bg-blood-600 hover:bg-blood-700 text-white font-extrabold text-xs rounded-2xl shadow-md shadow-blood-600/20 transition-all"
          >
            View Available Matches
          </button>
          <button
            onClick={() => { setSuccess(false); setPatientName(''); }}
            className="px-6 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-xs rounded-2xl transition-all"
          >
            Create Another Request
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-8">
      
      {/* Header Banner */}
      <div className={`p-8 rounded-3xl text-white shadow-xl flex items-center justify-between relative overflow-hidden border ${
        urgency === 'EMERGENCY'
          ? 'bg-gradient-to-r from-red-700 via-blood-700 to-rose-900 border-red-500/30'
          : 'bg-slate-900 border-slate-800'
      }`}>
        <div className="relative z-10">
          <div className="flex items-center gap-2">
            <PlusCircle className="w-6 h-6 text-blood-400" />
            <h1 className="text-2xl font-black font-display">
              {urgency === 'EMERGENCY' ? 'Emergency Blood Dispatch Request' : 'Create Blood Request'}
            </h1>
          </div>
          <p className="text-xs text-slate-300 mt-1 max-w-xl">
            Specify patient and hospital details to trigger immediate location-aware matching across Tamil Nadu.
          </p>
        </div>
        <BloodDropIcon variant="gradient" className="w-10 h-10 hidden sm:block" />
      </div>

      {/* Main Form */}
      <form onSubmit={handleSubmit} className="bg-white p-6 sm:p-10 rounded-3xl border border-slate-200/90 shadow-xs space-y-8">
        
        {errorMsg && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-2xl text-red-700 text-xs font-bold flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-600 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* SECTION 1: URGENCY LEVEL */}
        <div className="space-y-3">
          <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider">1. Select Urgency Status</label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => setUrgency('NORMAL')}
              className={`p-4 rounded-2xl border text-left transition-all ${
                urgency === 'NORMAL' 
                  ? 'border-blue-500 bg-blue-50/70 ring-2 ring-blue-500/20' 
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex justify-between items-center">
                <span className="font-bold text-xs text-slate-900">Normal</span>
                <Clock className="w-4 h-4 text-blue-500" />
              </div>
              <span className="block text-[11px] text-slate-500 mt-1">Requirement within 2+ days</span>
            </button>

            <button
              type="button"
              onClick={() => setUrgency('URGENT')}
              className={`p-4 rounded-2xl border text-left transition-all ${
                urgency === 'URGENT' 
                  ? 'border-amber-500 bg-amber-50/70 ring-2 ring-amber-500/20' 
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex justify-between items-center">
                <span className="font-bold text-xs text-slate-900">Urgent</span>
                <AlertTriangle className="w-4 h-4 text-amber-500" />
              </div>
              <span className="block text-[11px] text-slate-500 mt-1">Needed within 24 hours</span>
            </button>

            <button
              type="button"
              onClick={() => setUrgency('EMERGENCY')}
              className={`p-4 rounded-2xl border text-left transition-all ${
                urgency === 'EMERGENCY' 
                  ? 'border-blood-600 bg-blood-50 ring-2 ring-blood-500/30' 
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex justify-between items-center">
                <span className="font-black text-xs text-blood-700 flex items-center gap-1"><Siren className="w-3.5 h-3.5 text-blood-600" /> Emergency</span>
                <span className="w-2.5 h-2.5 rounded-full bg-blood-600"></span>
              </div>
              <span className="block text-[11px] text-blood-600 font-bold mt-1">Immediate dispatch needed</span>
            </button>
          </div>
        </div>

        {/* SECTION 2: BLOOD GROUP & UNITS */}
        <div className="space-y-4 pt-4 border-t border-slate-100">
          <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider">2. Blood Group & Quantity Required</label>
          
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
            {bloodGroups.map((group) => (
              <button
                key={group}
                type="button"
                onClick={() => setBloodGroup(group)}
                className={`py-3.5 rounded-2xl font-black text-xs transition-all ${
                  bloodGroup === group
                    ? 'bg-blood-600 text-white shadow-md font-display'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 font-display'
                }`}
              >
                {group}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Patient / Requester Reference *</label>
              <input
                type="text"
                required
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                placeholder="e.g. M. Saravanan"
                className="w-full px-4 py-3 text-xs font-semibold bg-slate-50 border border-slate-200/90 rounded-2xl focus:ring-2 focus:ring-blood-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Units Required *</label>
              <input
                type="number"
                min="1"
                max="10"
                required
                value={unitsRequired}
                onChange={(e) => setUnitsRequired(parseInt(e.target.value) || 1)}
                className="w-full px-4 py-3 text-xs font-semibold bg-slate-50 border border-slate-200/90 rounded-2xl focus:ring-2 focus:ring-blood-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* SECTION 3: HOSPITAL & LOCATION */}
        <div className="space-y-4 pt-4 border-t border-slate-100">
          <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider">3. Hospital & Location</label>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Hospital Name & Address *</label>
              <input
                type="text"
                required
                value={hospitalName}
                onChange={(e) => setHospitalName(e.target.value)}
                placeholder="e.g. Salem Govt Medical College Hospital"
                className="w-full px-4 py-3 text-xs font-semibold bg-slate-50 border border-slate-200/90 rounded-2xl focus:ring-2 focus:ring-blood-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Required Date *</label>
              <input
                type="date"
                required
                value={requiredDate}
                onChange={(e) => setRequiredDate(e.target.value)}
                className="w-full px-4 py-3 text-xs font-semibold bg-slate-50 border border-slate-200/90 rounded-2xl focus:ring-2 focus:ring-blood-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">District (Tamil Nadu) *</label>
              <select
                value={selectedDistrict}
                onChange={(e) => handleDistrictChange(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200/90 rounded-2xl text-xs font-bold text-slate-800 focus:ring-2 focus:ring-blood-500 focus:outline-none"
              >
                {districts.map((d) => (
                  <option key={d.id} value={d.name}>{d.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">City / Area</label>
              <select
                value={selectedCityId}
                onChange={(e) => setSelectedCityId(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200/90 rounded-2xl text-xs font-bold text-slate-800 focus:ring-2 focus:ring-blood-500 focus:outline-none"
              >
                <option value="">Select City / Area</option>
                {cities.map((c) => (
                  <option key={c.id} value={c.id}>{c.name} {c.area_name ? `(${c.area_name})` : ''}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* SECTION 4: CONTACT & NOTES */}
        <div className="space-y-4 pt-4 border-t border-slate-100">
          <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider">4. Contact Information & Instructions</label>
          
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Emergency Contact Phone Number</label>
            <input
              type="tel"
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              placeholder="+91 98765 43210"
              className="w-full px-4 py-3 text-xs font-semibold bg-slate-50 border border-slate-200/90 rounded-2xl focus:ring-2 focus:ring-blood-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Additional Notes for Donors</label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Please ask for Ward 4 ICU blood bank reception upon arrival."
              className="w-full px-4 py-3 text-xs font-semibold bg-slate-50 border border-slate-200/90 rounded-2xl focus:ring-2 focus:ring-blood-500 focus:outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-4.5 bg-gradient-to-r from-blood-600 to-red-600 hover:from-blood-700 hover:to-red-700 text-white font-extrabold text-sm rounded-2xl shadow-xl shadow-blood-600/30 transition-all disabled:opacity-50"
        >
          {isSubmitting ? 'Dispatching Request to Network...' : 'Submit Blood Request'}
        </button>

      </form>
    </div>
  );
};
