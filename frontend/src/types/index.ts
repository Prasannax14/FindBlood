export type UserRole = 'DONOR' | 'SEEKER' | 'HOSPITAL' | 'BLOOD_BANK' | 'ADMIN';

export interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  role: UserRole;
  role_display: string;
  phone_number?: string;
  is_verified: boolean;
  created_at: string;
}

export type BloodGroupType = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';

export type AvailabilityStatus = 'AVAILABLE' | 'TEMPORARILY_UNAVAILABLE' | 'UNAVAILABLE';

export interface DonorProfile {
  id: number;
  user: number;
  username: string;
  full_name: string;
  display_name: string;
  blood_group: BloodGroupType;
  district: number | null;
  district_name: string;
  city: number | null;
  city_name: string;
  area: string;
  availability_status: AvailabilityStatus;
  availability_display: string;
  contact_preference: string;
  last_donation_date?: string;
  total_donations: number;
  verification_status: 'VERIFIED' | 'PENDING' | 'UNVERIFIED';
  bio?: string;
  created_at: string;
  updated_at: string;
}

export interface DonationRecord {
  id: number;
  donor: number;
  hospital_name: string;
  donation_date: string;
  units_donated: number;
  notes?: string;
  created_at: string;
}

export type UrgencyLevel = 'NORMAL' | 'URGENT' | 'EMERGENCY';
export type RequestStatus = 'SEARCHING' | 'DONOR_CONTACTED' | 'DONOR_CONFIRMED' | 'FULFILLED' | 'CANCELLED';

export interface RequestResponseItem {
  id: number;
  blood_request: number;
  donor: number;
  donor_name: string;
  donor_blood_group: string;
  response_type: 'CAN_HELP' | 'NOT_AVAILABLE';
  message?: string;
  created_at: string;
}

export interface BloodRequest {
  id: number;
  requester?: number;
  requester_name?: string;
  patient_name: string;
  blood_group: BloodGroupType;
  units_required: number;
  hospital_name: string;
  district?: number;
  district_name: string;
  city?: number;
  city_name: string;
  area?: string;
  required_date: string;
  urgency: UrgencyLevel;
  urgency_display: string;
  status: RequestStatus;
  status_display: string;
  contact_phone?: string;
  notes?: string;
  responses: RequestResponseItem[];
  response_count: number;
  created_at: string;
  updated_at: string;
}

export interface BloodInventoryItem {
  id: number;
  hospital?: number;
  blood_bank?: number;
  blood_group: BloodGroupType;
  units_available: number;
  status: 'AVAILABLE' | 'CRITICAL' | 'OUT_OF_STOCK';
  last_updated: string;
  last_updated_human: string;
}

export interface HospitalProfile {
  id: number;
  user: number;
  name: string;
  license_number?: string;
  address: string;
  district: number | null;
  district_name: string;
  city: number | null;
  city_name: string;
  phone: string;
  email?: string;
  emergency_helpline?: string;
  verification_status: 'VERIFIED' | 'PENDING' | 'REJECTED';
  inventory: BloodInventoryItem[];
  created_at: string;
}

export interface BloodBankProfile {
  id: number;
  user: number;
  name: string;
  license_number?: string;
  address: string;
  district: number | null;
  district_name: string;
  city: number | null;
  city_name: string;
  phone: string;
  email?: string;
  emergency_helpline?: string;
  verification_status: 'VERIFIED' | 'PENDING' | 'REJECTED';
  inventory: BloodInventoryItem[];
  created_at: string;
}

export interface District {
  id: number;
  state: number;
  state_name: string;
  name: string;
  code?: string;
  cities: City[];
}

export interface City {
  id: number;
  district: number;
  district_name: string;
  name: string;
  area_name?: string;
  pincode?: string;
}

export interface MatchDonorResult {
  donor_id: number;
  donor_name: string;
  display_name: string;
  blood_group: BloodGroupType;
  district_name: string;
  city_name: string;
  availability_status: string;
  verification_status: string;
  match_score: number;
  is_exact_match: boolean;
}

export interface MatchBloodBankResult {
  inventory_id: number;
  organization_name: string;
  organization_type: 'Blood Bank' | 'Hospital';
  blood_group: BloodGroupType;
  units_available: number;
  district_name: string;
  phone: string;
  emergency_helpline?: string;
  last_updated_human: string;
  match_score: number;
}

export interface NotificationItem {
  id: number;
  user: number;
  title: string;
  message: string;
  notification_type: string;
  type_display: string;
  link?: string;
  is_read: boolean;
  created_at: string;
}

export interface AdminAnalytics {
  overview: {
    total_users: number;
    total_donors: number;
    total_seekers: number;
    total_hospitals: number;
    total_bloodbanks: number;
  };
  requests: {
    active: number;
    emergency: number;
    fulfilled: number;
    cancelled: number;
    total: number;
  };
  breakdown: {
    by_blood_group: Record<string, number>;
    requests_by_district: Record<string, number>;
    donors_by_district: Record<string, number>;
  };
  verifications: {
    pending_hospitals: number;
    pending_bloodbanks: number;
    total_pending: number;
  };
}
