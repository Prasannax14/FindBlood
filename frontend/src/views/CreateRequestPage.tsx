import React, { useState, useEffect } from 'react';
import { PlusCircle, CheckCircle2 } from 'lucide-react';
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
  
  const [patientName, setPatientName] = useState('');
  const [bloodGroup, setBloodGroup] = useState<BloodGroupType>('O+');
  const [unitsRequired, setUnitsRequired] = useState<number>(2);
  const [hospitalName, setHospitalName] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('Salem');
  const [districtId, setDistrictId] = useState<number | undefined>(undefined);
  const [districts, setDistricts] = useState<District[]>([]);
  const [cities, setCities] = useState<City[]>([]);
  const [selectedCityId, setSelectedCityId] = useState<string>('');
  const [requiredDate, setRequiredDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [urgency, setUrgency] = useState<UrgencyLevel>(isEmergencyDefault ? 'EMERGENCY' : 'URGENT');
  const [contactPhone, setContactPhone] = useState(user?.phone_number || '');
  const [notes, setNotes] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    api.locations.getDistricts('Tamil Nadu').then(data => {
      setDistricts(data);
      const salem = data.find(d => d.name === 'Salem');
      if (salem) setDistrictId(salem.id);
    });
  }, []);

  const handleDistrictChange = (dName: string) => {
    setSelectedDistrict(dName);
    const found = districts.find(d => d.name === dName);
    setDistrictId(found ? found.id : undefined);

    if (dName) {
      api.locations.getCities(found?.id, dName).then(setCities).catch(() => setCities([]));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientName || !hospitalName || !selectedDistrict) {
      setErrorMsg('Please fill in all mandatory patient, hospital, and location details.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg('');

    try {
      await api.requests.createRequest({
        patient_name: patientName,
        blood_group: bloodGroup,
        units_required: unitsRequired,
        hospital_name: hospitalName,
        district: districtId,
        city: selectedCityId ? parseInt(selectedCityId) : null,
        required_date: requiredDate,
        urgency: urgency,
        contact_phone: contactPhone,
        notes: notes
      });

      setSuccess(true);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to create blood request. Please check details.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const bloodGroups: BloodGroupType[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  if (success) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-6">
        <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-lg">
          <CheckCircle2 className="w-12 h-12" />
        </div>
        <h2 className="text-3xl font-black text-slate-900">Blood Request Created Successfully!</h2>
        <p className="text-slate-600 text-sm leading-relaxed">
          Matching donors and partner blood banks in <strong className="text-slate-900">{selectedDistrict}</strong> have been notified of your request for <strong className="text-blood-600">{bloodGroup}</strong>.
        </p>

        <div className="p-4 bg-slate-50 rounded-2xl border text-xs text-slate-600 space-y-1">
          <p>Request Status: <span className="font-bold text-blood-600">🟢 SEARCHING</span></p>
          <p>Patient: {patientName} ({unitsRequired} units)</p>
          <p>Hospital: {hospitalName}, {selectedDistrict}</p>
        </div>

        <div className="flex justify-center gap-4">
          <button
            onClick={() => onNavigate('find-blood')}
            className="px-6 py-3 bg-blood-600 text-white font-bold text-xs rounded-xl shadow-md"
          >
            View Available Matches
          </button>
          <button
            onClick={() => { setSuccess(false); setPatientName(''); }}
            className="px-6 py-3 bg-slate-100 text-slate-700 font-bold text-xs rounded-xl"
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
      <div className={`p-6 rounded-3xl text-white shadow-xl flex items-center justify-between ${
        urgency === 'EMERGENCY'
          ? 'bg-gradient-to-r from-red-700 via-blood-700 to-rose-900'
          : 'bg-gradient-to-r from-slate-900 to-blood-950'
      }`}>
        <div>
          <div className="flex items-center gap-2">
            <PlusCircle className="w-6 h-6 text-blood-400" />
            <h1 className="text-2xl font-black font-sans">
              {urgency === 'EMERGENCY' ? '🆘 Emergency Blood Request' : 'Create Blood Request'}
            </h1>
          </div>
          <p className="text-xs text-slate-300 mt-1">
            Fill in the medical requirement details to trigger matching across Tamil Nadu.
          </p>
        </div>
        <span className="text-3xl font-black text-blood-400">🩸</span>
      </div>

      {/* Main Form */}
      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
        
        {errorMsg && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-2xl text-red-700 text-xs font-semibold">
            {errorMsg}
          </div>
        )}

        {/* Urgency Selector */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">Urgency Level</label>
          <div className="grid grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => setUrgency('NORMAL')}
              className={`p-3 rounded-2xl border text-center transition-all ${urgency === 'NORMAL' ? 'border-blue-600 bg-blue-50 text-blue-800 font-bold' : 'border-slate-200 text-slate-600'}`}
            >
              <span className="block text-xs">Normal</span>
              <span className="text-[10px] text-slate-500">2+ Days</span>
            </button>
            <button
              type="button"
              onClick={() => setUrgency('URGENT')}
              className={`p-3 rounded-2xl border text-center transition-all ${urgency === 'URGENT' ? 'border-amber-600 bg-amber-50 text-amber-800 font-bold' : 'border-slate-200 text-slate-600'}`}
            >
              <span className="block text-xs">Urgent</span>
              <span className="text-[10px] text-slate-500">Within 24 Hours</span>
            </button>
            <button
              type="button"
              onClick={() => setUrgency('EMERGENCY')}
              className={`p-3 rounded-2xl border text-center transition-all ${urgency === 'EMERGENCY' ? 'border-blood-600 bg-blood-50 text-blood-800 font-black ring-2 ring-blood-500/20' : 'border-slate-200 text-slate-600'}`}
            >
              <span className="block text-xs text-blood-600">🆘 Emergency</span>
              <span className="text-[10px] text-blood-700 font-bold">Immediate Need</span>
            </button>
          </div>
        </div>

        {/* Blood Group */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">Blood Group Required</label>
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
            {bloodGroups.map((group) => (
              <button
                key={group}
                type="button"
                onClick={() => setBloodGroup(group)}
                className={`py-3 rounded-xl font-black text-xs transition-all ${
                  bloodGroup === group
                    ? 'bg-blood-600 text-white shadow-md'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {group}
              </button>
            ))}
          </div>
        </div>

        {/* Patient Name & Units Required */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Patient / Requester Reference *</label>
            <input
              type="text"
              required
              value={patientName}
              onChange={(e) => setPatientName(e.target.value)}
              placeholder="e.g. M. Saravanan"
              className="w-full px-4 py-2.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blood-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Units Required *</label>
            <input
              type="number"
              min="1"
              max="10"
              required
              value={unitsRequired}
              onChange={(e) => setUnitsRequired(parseInt(e.target.value) || 1)}
              className="w-full px-4 py-2.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blood-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Hospital & Date */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Hospital Name & Address *</label>
            <input
              type="text"
              required
              value={hospitalName}
              onChange={(e) => setHospitalName(e.target.value)}
              placeholder="e.g. Salem Government Medical College & Hospital"
              className="w-full px-4 py-2.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blood-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Required Date *</label>
            <input
              type="date"
              required
              value={requiredDate}
              onChange={(e) => setRequiredDate(e.target.value)}
              className="w-full px-4 py-2.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blood-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Location Selection */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">District (Tamil Nadu) *</label>
            <select
              value={selectedDistrict}
              onChange={(e) => handleDistrictChange(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-blood-500 focus:outline-none"
            >
              {districts.map((d) => (
                <option key={d.id} value={d.name}>{d.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">City / Area</label>
            <select
              value={selectedCityId}
              onChange={(e) => setSelectedCityId(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-blood-500 focus:outline-none"
            >
              <option value="">Select City / Area</option>
              {cities.map((c) => (
                <option key={c.id} value={c.id}>{c.name} {c.area_name ? `(${c.area_name})` : ''}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Contact & Notes */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Emergency Contact Phone Number</label>
          <input
            type="tel"
            value={contactPhone}
            onChange={(e) => setContactPhone(e.target.value)}
            placeholder="+91 98765 43210"
            className="w-full px-4 py-2.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blood-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Additional Medical Notes / Instructions</label>
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g. Surgery scheduled for tomorrow morning. Donors requested to reach Blood Bank directly."
            className="w-full px-4 py-2.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blood-500 focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-4 bg-blood-600 hover:bg-blood-700 text-white font-extrabold text-sm rounded-2xl shadow-xl shadow-blood-600/30 transition-all hover:scale-[1.01] disabled:opacity-50"
        >
          {isSubmitting ? 'Dispatching Request...' : 'Submit Blood Request'}
        </button>

      </form>
    </div>
  );
};
