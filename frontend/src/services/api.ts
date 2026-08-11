import type {
  User,
  DonorProfile,
  BloodRequest,
  HospitalProfile,
  BloodBankProfile,
  District,
  City,
  MatchDonorResult,
  MatchBloodBankResult,
  NotificationItem,
  AdminAnalytics,
  DonationRecord
} from '../types';

const API_BASE = import.meta.env.VITE_API_URL || '/api';


function getAuthHeader(): Record<string, string> {
  const token = localStorage.getItem('access_token');
  return token ? { 'Authorization': `Bearer ${token}` } : {};
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    const message = errorData.detail || errorData.error || errorData.message || `Request failed with status ${res.status}`;
    throw new Error(message);
  }
  return res.json();
}

export const api = {
  // Auth
  auth: {
    login: async (credentials: any) => {
      const res = await fetch(`${API_BASE}/auth/login/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials)
      });
      const data = await handleResponse<{ user: User; access: string; refresh: string }>(res);
      localStorage.setItem('access_token', data.access);
      localStorage.setItem('refresh_token', data.refresh);
      return data;
    },
    register: async (userData: any) => {
      const res = await fetch(`${API_BASE}/auth/register/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData)
      });
      const data = await handleResponse<{ user: User; access: string; refresh: string; message: string }>(res);
      localStorage.setItem('access_token', data.access);
      localStorage.setItem('refresh_token', data.refresh);
      return data;
    },
    me: async () => {
      const res = await fetch(`${API_BASE}/auth/me/`, {
        headers: getAuthHeader()
      });
      return handleResponse<User>(res);
    },
    resetPassword: async (email: string) => {
      const res = await fetch(`${API_BASE}/auth/reset-password/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      return handleResponse<{ message: string }>(res);
    },
    logout: () => {
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
    }
  },

  // Locations
  locations: {
    getDistricts: async (state = 'Tamil Nadu') => {
      const res = await fetch(`${API_BASE}/locations/districts/?state=${encodeURIComponent(state)}`);
      return handleResponse<District[]>(res);
    },
    getCities: async (districtId?: number, districtName?: string) => {
      let url = `${API_BASE}/locations/cities/`;
      const params = new URLSearchParams();
      if (districtId) params.append('district_id', districtId.toString());
      if (districtName) params.append('district_name', districtName);
      if (params.toString()) url += `?${params.toString()}`;
      const res = await fetch(url);
      return handleResponse<City[]>(res);
    }
  },

  // Donors
  donors: {
    getProfile: async () => {
      const res = await fetch(`${API_BASE}/donors/me/`, { headers: getAuthHeader() });
      return handleResponse<DonorProfile>(res);
    },
    updateProfile: async (data: Partial<DonorProfile>) => {
      const res = await fetch(`${API_BASE}/donors/me/`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
        body: JSON.stringify(data)
      });
      return handleResponse<DonorProfile>(res);
    },
    searchDonors: async (bloodGroup?: string, district?: string) => {
      const params = new URLSearchParams();
      if (bloodGroup) params.append('blood_group', bloodGroup);
      if (district) params.append('district', district);
      const res = await fetch(`${API_BASE}/donors/search/?${params.toString()}`);
      return handleResponse<DonorProfile[]>(res);
    },
    getRecords: async () => {
      const res = await fetch(`${API_BASE}/donors/records/`, { headers: getAuthHeader() });
      return handleResponse<DonationRecord[]>(res);
    }
  },

  // Requests
  requests: {
    getRequests: async (filters?: { blood_group?: string; district?: string; urgency?: string; status?: string }) => {
      const params = new URLSearchParams();
      if (filters?.blood_group) params.append('blood_group', filters.blood_group);
      if (filters?.district) params.append('district', filters.district);
      if (filters?.urgency) params.append('urgency', filters.urgency);
      if (filters?.status) params.append('status', filters.status);
      const res = await fetch(`${API_BASE}/blood-requests/?${params.toString()}`);
      return handleResponse<BloodRequest[]>(res);
    },
    createRequest: async (requestData: any) => {
      const res = await fetch(`${API_BASE}/blood-requests/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
        body: JSON.stringify(requestData)
      });
      return handleResponse<BloodRequest>(res);
    },
    getMyRequests: async () => {
      const res = await fetch(`${API_BASE}/blood-requests/my/`, { headers: getAuthHeader() });
      return handleResponse<BloodRequest[]>(res);
    },
    updateStatus: async (requestId: number, status: string) => {
      const res = await fetch(`${API_BASE}/blood-requests/${requestId}/`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
        body: JSON.stringify({ status })
      });
      return handleResponse<BloodRequest>(res);
    },
    respond: async (requestId: number, responseType: 'CAN_HELP' | 'NOT_AVAILABLE', message?: string) => {
      const res = await fetch(`${API_BASE}/blood-requests/${requestId}/respond/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
        body: JSON.stringify({ response_type: responseType, message })
      });
      return handleResponse<any>(res);
    }
  },

  // Hospitals & Blood Banks
  hospitals: {
    getProfile: async () => {
      const res = await fetch(`${API_BASE}/hospitals/me/`, { headers: getAuthHeader() });
      return handleResponse<{ type: 'hospital' | 'blood_bank'; profile: HospitalProfile | BloodBankProfile }>(res);
    },
    searchHospitals: async (district?: string) => {
      const params = new URLSearchParams();
      if (district) params.append('district', district);
      const res = await fetch(`${API_BASE}/hospitals/search/?${params.toString()}`);
      return handleResponse<HospitalProfile[]>(res);
    },
    searchBloodBanks: async (district?: string, bloodGroup?: string) => {
      const params = new URLSearchParams();
      if (district) params.append('district', district);
      if (bloodGroup) params.append('blood_group', bloodGroup);
      const res = await fetch(`${API_BASE}/hospitals/blood-banks/?${params.toString()}`);
      return handleResponse<BloodBankProfile[]>(res);
    },
    updateInventory: async (items: Array<{ blood_group: string; units_available: number; status: string }>) => {
      const res = await fetch(`${API_BASE}/hospitals/inventory/batch-update/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
        body: JSON.stringify({ inventory: items })
      });
      return handleResponse<any>(res);
    }
  },

  // Matching Engine
  matching: {
    findMatches: async (bloodGroup: string, districtName?: string, urgency = 'NORMAL') => {
      const params = new URLSearchParams({ blood_group: bloodGroup, urgency });
      if (districtName) params.append('district_name', districtName);
      const res = await fetch(`${API_BASE}/matching/?${params.toString()}`);
      return handleResponse<{
        requested_blood_group: string;
        donor_matches: MatchDonorResult[];
        blood_bank_matches: MatchBloodBankResult[];
        total_donors_found: number;
        total_blood_banks_found: number;
      }>(res);
    }
  },

  // Notifications
  notifications: {
    getNotifications: async () => {
      const res = await fetch(`${API_BASE}/notifications/`, { headers: getAuthHeader() });
      return handleResponse<NotificationItem[]>(res);
    },
    markRead: async (id: number) => {
      const res = await fetch(`${API_BASE}/notifications/${id}/read/`, {
        method: 'PATCH',
        headers: getAuthHeader()
      });
      return handleResponse<NotificationItem>(res);
    },
    markAllRead: async () => {
      const res = await fetch(`${API_BASE}/notifications/read-all/`, {
        method: 'POST',
        headers: getAuthHeader()
      });
      return handleResponse<{ message: string }>(res);
    }
  },

  // Analytics
  analytics: {
    getAdminStats: async () => {
      const res = await fetch(`${API_BASE}/admin/analytics/`);
      return handleResponse<AdminAnalytics>(res);
    }
  }
};
