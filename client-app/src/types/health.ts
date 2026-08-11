export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  status: 'active' | 'deactivated';
  mobileNumber?: string;
  isVerified?: boolean;
  walletBalance?: number;
  createdAt?: string;
}

export interface VitalMetrics {
  age?: number;
  gender?: 'Male' | 'Female' | 'Other';
  bmi?: number;
  systolicBp?: number;
  diastolicBp?: number;
  fastingGlucose?: number;
  bodyTemperature?: number;
  heartRate?: number;
  spo2?: number;
}

export interface OrganScore {
  name: string;
  score: number; // 0 - 100
  status: 'Optimal' | 'Good' | 'Caution' | 'At Risk';
  description: string;
}

export interface HealthReport {
  id: string;
  userId: string;
  patientName: string;
  timestamp: string;
  symptoms: string[];
  vitals: VitalMetrics;
  organScores: OrganScore[];
  overallRiskLevel: 'Low' | 'Medium' | 'High' | 'Critical';
  recommendations: {
    dietary: string[];
    lifestyle: string[];
    specialistReferral?: string;
  };
}

export interface Clinic {
  id: string;
  name: string;
  specialty: string;
  address: string;
  lat: number;
  lng: number;
  rating: number;
  fee: number;
  contact: string;
  distanceKm?: number;
}

export interface BloodBank {
  id: string;
  name: string;
  address: string;
  contact: string;
  distance: string;
  groupsAvailable: string[];
  type: string;
}

export interface BloodDonor {
  id: string;
  name: string;
  group: string;
  city: string;
  contact: string;
  status: 'Available' | 'Unavailable';
}

export interface UrgentBloodRequest {
  id: string;
  patientName: string;
  bloodGroup: string;
  units: string;
  hospitalName: string;
  phone: string;
  urgency: string;
  createdAt: string;
}
