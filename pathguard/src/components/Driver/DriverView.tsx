import React, { useState } from 'react';
import type { Incident, RouteOption, NavigationPoint } from '../../types';
import { RoadMap } from '../Map/RoadMap';
import { LocationSearchBar } from './LocationSearchBar';
import { 
  Volume2, 
  AlertTriangle, 
  Plus, 
  CheckCircle2, 
  CornerUpRight, 
  ShieldAlert, 
  ChevronUp, 
  ChevronDown,
  X,
  Navigation
} from 'lucide-react';

interface DriverViewProps {
  incidents: Incident[];
  routes: RouteOption[];
  onOpenReportDrawer: () => void;
  onSelectIncident: (incident: Incident) => void;
  onMapLocationPicked: (lat: number, lng: number) => void;
  mapCenter: [number, number];
  onCenterChange: (center: [number, number]) => void;
  origin: NavigationPoint | null;
  destination: NavigationPoint | null;
  onSelectDestination: (dest: NavigationPoint) => void;
  onClearDestination: () => void;
  onSetOrigin: (orig: NavigationPoint) => void;
}

export const DriverView: React.FC<DriverViewProps> = ({
  incidents,
  routes,
  onOpenReportDrawer,
  onSelectIncident,
  onMapLocationPicked,
  mapCenter,
  onCenterChange,
  origin,
  destination,
  onSelectDestination,
  onClearDestination,
  onSetOrigin,
}) => {
  const [isLocating, setIsLocating] = useState(false);
  const [isNearbyOpen, setIsNearbyOpen] = useState(false);

  const recommendedRoute = routes.find((r) => r.is_recommended) || routes[0];
  const blockedRoute = routes.find((r) => r.risk_level === 'BLOCKED');

  const activeIncidents = incidents.filter((i) => i.status !== 'RESOLVED_EXPIRED');

  // Speech Alert Voice Synthesis
  const speakWarning = () => {
    if ('speechSynthesis' in window) {
      const msg = new SpeechSynthesisUtterance(
        blockedRoute
          ? `Attention driver. Road hazard detected along direct corridor. Recommended safe bypass route is engaged.`
          : `Route navigation active. Destination is ${recommendedRoute.distance_km} kilometers away. Travel time approximately ${recommendedRoute.estimated_time_mins} minutes.`
      );
      msg.rate = 1.0;
      window.speechSynthesis.speak(msg);
    }
  };

  // GPS Current Location Detection
  const handleUseCurrentLocation = () => {
    if ('geolocation' in navigator) {
      setIsLocating(true);
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setIsLocating(false);
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          onCenterChange([lat, lng]);
          onSetOrigin({ lat, lng, name: 'Your Current GPS Position' });
        },
        (err) => {
          setIsLocating(false);
          alert('GPS permission was denied or unavailable. Using default origin corridor.');
          console.warn('Geolocation error:', err);
        },
        { timeout: 8000 }
      );
    }
  };

  return (
    <div className="relative w-full h-[calc(100vh-140px)] rounded-2xl overflow-hidden border border-gray-800 shadow-2xl">
      {/* Background Interactive Map */}
      <RoadMap
        center={mapCenter}
        incidents={incidents}
        routes={routes}
        origin={origin}
        destination={destination}
        onSelectIncident={onSelectIncident}
        onMapClick={(lat, lng) => {
          onMapLocationPicked(lat, lng);
          // Also set as destination if user clicks map directly
          onSelectDestination({
            lat,
            lng,
            name: `Destination (${lat.toFixed(4)}, ${lng.toFixed(4)})`,
          });
        }}
      />

      {/* Top Floating Bar: Location Search Bar */}
      <div className="absolute top-4 left-4 right-16 sm:left-6 sm:max-w-md z-20">
        <LocationSearchBar
          onSelectLocation={(lat, lon, name) => {
            onCenterChange([lat, lon]);
            onSelectDestination({ lat, lng: lon, name });
          }}
          onUseCurrentLocation={handleUseCurrentLocation}
          isLocating={isLocating}
        />
      </div>

      {/* Active Destination Navigation Card */}
      {destination && (
        <div className="absolute top-20 left-4 right-4 sm:left-6 sm:max-w-md z-20 bg-gray-900/95 backdrop-blur-xl border border-blue-500/50 p-3 rounded-2xl shadow-2xl text-gray-200 text-xs animate-fadeIn">
          <div className="flex items-center justify-between border-b border-gray-800 pb-2 mb-2">
            <div className="flex items-center space-x-2">
              <span className="text-base">🏁</span>
              <div className="overflow-hidden">
                <div className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">
                  Active Route to Destination
                </div>
                <div className="text-xs font-bold text-white truncate max-w-[220px]">
                  {destination.name}
                </div>
              </div>
            </div>
            <button
              onClick={onClearDestination}
              className="p-1 text-gray-400 hover:text-white bg-gray-800 hover:bg-gray-700 rounded-lg transition"
              title="Clear Route"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2 text-emerald-400 font-bold">
              <Navigation className="w-3.5 h-3.5 animate-pulse" />
              <span>{recommendedRoute.distance_km} km • ~{recommendedRoute.estimated_time_mins} mins</span>
            </div>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                blockedRoute
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                  : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
              }`}
            >
              {blockedRoute ? '⚠️ Hazard Detour Engaged' : '✅ Clear Path'}
            </span>
          </div>

          {blockedRoute && (
            <div className="mt-2 pt-2 border-t border-gray-800/80 text-[11px] text-amber-300 flex items-center space-x-1.5">
              <ShieldAlert className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
              <span>Direct path obstructed. Safe green bypass route generated automatically.</span>
            </div>
          )}
        </div>
      )}

      {/* Route-Aware Incident Alerts Banner (When hazard detected along path) */}
      {!destination && blockedRoute && (
        <div className="absolute top-20 left-4 right-4 sm:left-6 sm:max-w-md z-20 bg-red-950/90 backdrop-blur-xl border border-red-500/50 p-3 rounded-2xl shadow-2xl text-red-200 text-xs flex items-center justify-between animate-fadeIn">
          <div className="flex items-center space-x-2.5">
            <ShieldAlert className="w-5 h-5 text-red-400 animate-pulse flex-shrink-0" />
            <div>
              <div className="font-bold text-white">Hazard Detected Along Route</div>
              <p className="text-[11px] text-red-300">
                Direct corridor submerged. Rerouting via Agara Bypass (+1.7 km safe).
              </p>
            </div>
          </div>
          <button
            onClick={speakWarning}
            className="p-1.5 bg-red-900/60 hover:bg-red-800 rounded-lg text-white flex-shrink-0 ml-2"
            title="Hear Audio Alert"
          >
            <Volume2 className="w-4 h-4 text-red-300" />
          </button>
        </div>
      )}

      {/* Dynamic Route Guidance Card (Below Search when no destination active) */}
      {!destination && (
        <div className="hidden sm:block absolute top-36 left-6 max-w-sm z-20 bg-gray-900/95 backdrop-blur-xl border border-gray-700/80 p-3.5 rounded-2xl shadow-2xl text-gray-200">
          <div className="flex items-center justify-between border-b border-gray-800 pb-2 mb-2">
            <div className="flex items-center space-x-2">
              <div className="p-1.5 bg-emerald-500/20 text-emerald-400 rounded-lg">
                <CornerUpRight className="w-4 h-4 animate-pulse" />
              </div>
              <div>
                <div className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">
                  Recommended Corridors
                </div>
                <div className="text-xs font-bold text-white">
                  {recommendedRoute.name}
                </div>
              </div>
            </div>
            <span className="text-emerald-400 font-bold text-xs">
              {recommendedRoute.distance_km} km • {recommendedRoute.estimated_time_mins}m
            </span>
          </div>

          <div className="flex items-center space-x-2 text-[11px] text-emerald-400">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Active dynamic rerouting engaged • Zero flood risk</span>
          </div>
        </div>
      )}

      {/* Floating Action Buttons (Bottom Right) */}
      <div className="absolute bottom-6 right-6 z-20 flex items-center space-x-3">
        <button
          onClick={speakWarning}
          className="hidden sm:flex items-center space-x-2 bg-gray-900/90 hover:bg-gray-800 text-gray-200 border border-gray-700 font-bold px-3.5 py-3 rounded-2xl shadow-xl transition backdrop-blur-md text-xs"
        >
          <Volume2 className="w-4 h-4 text-cyan-400" />
          <span>Voice Alert</span>
        </button>

        <button
          onClick={onOpenReportDrawer}
          className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-500 text-white font-bold px-5 py-3.5 rounded-2xl shadow-2xl transition hover:scale-105 active:scale-95 border border-blue-400/40 text-xs sm:text-sm"
        >
          <Plus className="w-5 h-5" />
          <span>Report Hazard</span>
        </button>
      </div>

      {/* Bottom Compact Nearby Incidents Drawer */}
      <div className="absolute bottom-6 left-4 sm:left-6 max-w-xs sm:max-w-sm z-20">
        <div className="bg-gray-900/95 backdrop-blur-xl border border-gray-700 rounded-2xl shadow-2xl overflow-hidden">
          <button
            onClick={() => setIsNearbyOpen(!isNearbyOpen)}
            className="w-full p-2.5 flex items-center justify-between text-xs font-bold text-gray-200 hover:bg-gray-800 transition"
          >
            <div className="flex items-center space-x-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <span>Nearby Road Hazards ({activeIncidents.length})</span>
            </div>
            {isNearbyOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
          </button>

          {isNearbyOpen && (
            <div className="p-2 space-y-1.5 max-h-48 overflow-y-auto divide-y divide-gray-800/80">
              {activeIncidents.map((inc) => (
                <button
                  key={inc.id}
                  onClick={() => onSelectIncident(inc)}
                  className="w-full text-left p-2 hover:bg-gray-800/60 rounded-xl transition flex items-start justify-between text-[11px]"
                >
                  <div>
                    <div className="font-bold text-white truncate max-w-[180px]">{inc.title}</div>
                    <div className="text-gray-400 text-[10px]">{inc.category} • Trust: {inc.confidence_score}%</div>
                  </div>
                  <span
                    className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                      inc.status === 'CONFIRMED'
                        ? 'bg-red-500/20 text-red-400'
                        : inc.status === 'PARTIALLY_CONFIRMED'
                        ? 'bg-amber-500/20 text-amber-400'
                        : 'bg-yellow-500/20 text-yellow-400'
                    }`}
                  >
                    {inc.status}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
