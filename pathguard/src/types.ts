export type IncidentCategory = 
  | 'WATERLOGGING' 
  | 'ACCIDENT' 
  | 'ROAD_BLOCKAGE' 
  | 'HEAVY_RAIN' 
  | 'CONSTRUCTION' 
  | 'POTHOLE';

export type IncidentStatus = 
  | 'UNVERIFIED' 
  | 'CAUTION' 
  | 'RESTRICTED' 
  | 'RESOLVED';

export type UserRole = 'COMMUTER' | 'AUTHORITY' | 'DATACENTER';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar_url?: string;
  role: UserRole;
  reputation_points: number;
}

export interface Incident {
  id: string;
  category: IncidentCategory;
  title: string;
  description: string;
  latitude: number;
  longitude: number;
  severity_level: number;
  confidence_score: number;
  status: IncidentStatus;
  confirmations_count: number;
  rejections_count: number;
  created_at: string;
  last_confirmed_at: string;
  photo_url?: string;
  reported_by?: string;
}

export interface RouteOption {
  id: string;
  name: string;
  distance_km: number;
  estimated_time_mins: number;
  risk_level: 'LOW' | 'MEDIUM' | 'HIGH' | 'BLOCKED';
  is_recommended: boolean;
  hazards_avoided: string[];
  coordinates: [number, number][];
}

export interface AuthorityAdvisory {
  id: string;
  title: string;
  corridor: string;
  severity: 'WARNING' | 'CRITICAL' | 'INFO';
  timestamp: string;
}
