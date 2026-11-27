export type IncidentCategory = 
  | 'WATERLOGGING' 
  | 'ACCIDENT' 
  | 'ROAD_BLOCKAGE' 
  | 'HEAVY_RAIN' 
  | 'CONSTRUCTION' 
  | 'FIRE' 
  | 'TRAFFIC' 
  | 'POTHOLE' 
  | 'OTHER';

export type IncidentStatus = 
  | 'UNVERIFIED' 
  | 'CAUTION' 
  | 'RESTRICTED' 
  | 'RESOLVED' 
  | 'EXPIRED';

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
  severity_level: number; // 1 to 5
  confidence_score: number; // 0 to 100%
  status: IncidentStatus;
  confirmations_count: number;
  rejections_count: number;
  created_at: string;
  last_confirmed_at: string;
  photo_url?: string;
  reported_by?: string;
  road_name?: string;
}

export interface GeocodingResult {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
  type?: string;
}

export interface RouteOption {
  id: string;
  name: string;
  distance_km: number;
  estimated_time_mins: number;
  risk_level: 'LOW' | 'MEDIUM' | 'HIGH' | 'BLOCKED';
  is_recommended: boolean;
  hazards_avoided: string[];
  hazards_along_route: Incident[];
  coordinates: [number, number][];
}

export interface AuthorityAdvisory {
  id: string;
  title: string;
  corridor: string;
  severity: 'WARNING' | 'CRITICAL' | 'INFO';
  timestamp: string;
}
