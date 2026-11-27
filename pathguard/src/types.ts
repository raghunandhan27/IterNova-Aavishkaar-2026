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
  | 'NEWLY_REPORTED'
  | 'AWAITING_VERIFICATION'
  | 'UNDER_VERIFICATION'
  | 'CONFIRMED'
  | 'PARTIALLY_CONFIRMED'
  | 'REJECTED_FALSE'
  | 'RESOLVED_EXPIRED';

export type UserRole = 'COMMUTER' | 'AUTHORITY' | 'DATACENTER';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar_url?: string;
  role: UserRole;
  reputation_points: number;
}

export interface VerificationResponse {
  id: string;
  incident_id: string;
  user_id?: string;
  ephemeral_token: string; // Anonymous temporary session hash (rotated every 24h)
  answer: 'YES_CONFIRMED' | 'NO_ROAD_CLEAR' | 'PARTIALLY_AFFECTED' | 'CANNOT_VERIFY';
  passable: boolean;
  distance_meters: number;
  is_approaching: boolean;
  is_passenger_confirmed: boolean; // Driver safety check
  timestamp: string;
}

export interface PrivacySettings {
  coarseLocationOnly: boolean; // Snap GPS to ~110m road grid
  drivingSafeMode: boolean; // Mute non-critical prompts while driving
  muteVerificationPrompts: boolean;
  incognitoRouting: boolean; // Do not store search history or routes
  shareAnonymousTelemetry: boolean;
}

export interface AggregatedVerificationSummary {
  confirmationsCount: number;
  rejectionsCount: number;
  partialCount: number;
  cannotVerifyCount: number;
  totalVoters: number;
  ephemeralSessionsCount: number;
  antiSybilPassed: boolean;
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
  partial_confirmations_count: number;
  duplicate_reports_count: number;
  cluster_parent_id?: string;
  created_at: string;
  last_confirmed_at: string;
  photo_url?: string;
  reported_by?: string;
  road_name?: string;
  precautionary_warning: boolean; // Urgent safety warning for fire/major accident
  responses_log?: VerificationResponse[];
}

export interface GeocodingResult {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
  type?: string;
}

export interface NavigationPoint {
  lat: number;
  lng: number;
  name: string;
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

export interface RerouteAlertData {
  incident: Incident;
  previousRouteName: string;
  newRouteName: string;
  previousTravelTimeMins: number;
  newTravelTimeMins: number;
  distanceDeltaKm: number;
  reason: string;
}

export interface AuthorityAdvisory {
  id: string;
  title: string;
  corridor: string;
  severity: 'WARNING' | 'CRITICAL' | 'INFO';
  timestamp: string;
}
