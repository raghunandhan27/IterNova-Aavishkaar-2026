import React, { useState } from 'react';
import type { Incident, RouteOption } from '../../types';
import { RoadMap } from '../Map/RoadMap';
import { 
  Volume2, 
  VolumeX, 
  AlertTriangle, 
  Plus, 
  CheckCircle2, 
  CornerUpRight 
} from 'lucide-react';

interface DriverViewProps {
  incidents: Incident[];
  routes: RouteOption[];
  onOpenReportDrawer: () => void;
  onSelectIncident: (incident: Incident) => void;
}

export const DriverView: React.FC<DriverViewProps> = ({
  incidents,
  routes,
  onOpenReportDrawer,
  onSelectIncident,
}) => {
  const [audioEnabled, setAudioEnabled] = useState(true);

  const recommendedRoute = routes.find((r) => r.is_recommended) || routes[0];
  const blockedRoute = routes.find((r) => r.risk_level === 'BLOCKED');

  // Trigger synthetic speech warning when user clicks voice test
  const speakWarning = () => {
    if ('speechSynthesis' in window) {
      const msg = new SpeechSynthesisUtterance(
        'Attention driver. Koramangala underpass flooded 420mm. Recalculating route via Agara Elevated Bypass.'
      );
      msg.rate = 1.0;
      window.speechSynthesis.speak(msg);
    }
  };

  return (
    <div className="relative w-full h-[calc(100vh-140px)] rounded-2xl overflow-hidden border border-gray-800 shadow-2xl">
      {/* Background Interactive Map */}
      <RoadMap
        incidents={incidents}
        routes={routes}
        onSelectIncident={onSelectIncident}
      />

      {/* Driver Heads-Up Navigation Card (Top Floating Bar) */}
      <div className="absolute top-4 left-4 right-4 sm:left-6 sm:max-w-md z-20 bg-gray-900/95 backdrop-blur-xl border border-gray-700/80 p-4 rounded-2xl shadow-2xl text-gray-200">
        <div className="flex items-center justify-between border-b border-gray-800 pb-2.5 mb-2.5">
          <div className="flex items-center space-x-2">
            <div className="p-1.5 bg-emerald-500/20 text-emerald-400 rounded-lg">
              <CornerUpRight className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="text-xs text-gray-400 font-medium">In 400m • Take Right Fork</div>
              <div className="text-sm font-bold text-white tracking-tight">
                {recommendedRoute.name}
              </div>
            </div>
          </div>

          {/* Voice Alert Toggle */}
          <button
            onClick={() => {
              setAudioEnabled(!audioEnabled);
              if (!audioEnabled) speakWarning();
            }}
            title="Toggle Voice Alerts"
            className="p-2 bg-gray-800 hover:bg-gray-700 rounded-xl text-gray-300 border border-gray-700 transition"
          >
            {audioEnabled ? (
              <Volume2 className="w-4 h-4 text-emerald-400" />
            ) : (
              <VolumeX className="w-4 h-4 text-gray-500" />
            )}
          </button>
        </div>

        {/* Dynamic Route Safety Comparison */}
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="bg-emerald-950/40 border border-emerald-500/30 p-2.5 rounded-xl">
            <span className="text-[10px] text-emerald-400 font-semibold uppercase block">
              Safe Bypass Route
            </span>
            <div className="text-sm font-bold text-white mt-0.5">
              {recommendedRoute.distance_km} km • {recommendedRoute.estimated_time_mins}m
            </div>
            <span className="text-[10px] text-emerald-300 flex items-center space-x-1 mt-1">
              <CheckCircle2 className="w-3 h-3" />
              <span>Zero Flood Risk</span>
            </span>
          </div>

          <div className="bg-gray-800/80 border border-gray-700/80 p-2.5 rounded-xl opacity-80">
            <span className="text-[10px] text-red-400 font-semibold uppercase block">
              Direct Underpass
            </span>
            <div className="text-sm font-bold text-gray-300 mt-0.5">
              {blockedRoute ? `${blockedRoute.distance_km} km • Severed` : '4.2 km • Normal'}
            </div>
            <span className="text-[10px] text-red-400 flex items-center space-x-1 mt-1">
              <AlertTriangle className="w-3 h-3" />
              <span>Avoided by System</span>
            </span>
          </div>
        </div>
      </div>

      {/* Floating Driver Actions (Bottom) */}
      <div className="absolute bottom-6 left-4 right-4 sm:left-auto sm:right-6 z-20 flex items-center space-x-3">
        {/* Fast Voice Warning Test */}
        <button
          onClick={speakWarning}
          className="flex-1 sm:flex-initial flex items-center justify-center space-x-2 bg-gray-900/90 hover:bg-gray-800 text-gray-200 border border-gray-700 font-bold px-4 py-3.5 rounded-2xl shadow-xl transition backdrop-blur-md text-xs"
        >
          <Volume2 className="w-4 h-4 text-cyan-400" />
          <span>Test Voice Alert</span>
        </button>

        {/* Big Report Hazard FAB */}
        <button
          onClick={onOpenReportDrawer}
          className="flex-1 sm:flex-initial flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-500 text-white font-bold px-5 py-3.5 rounded-2xl shadow-2xl transition hover:scale-105 active:scale-95 border border-blue-400/40 text-sm"
        >
          <Plus className="w-5 h-5" />
          <span>Report Road Hazard</span>
        </button>
      </div>
    </div>
  );
};
