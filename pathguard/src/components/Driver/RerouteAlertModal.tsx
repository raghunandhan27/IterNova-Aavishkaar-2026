import React from 'react';
import type { RerouteAlertData } from '../../types';
import { ShieldAlert, ArrowRight, CornerUpRight, CheckCircle2 } from 'lucide-react';

interface RerouteAlertModalProps {
  alertData: RerouteAlertData | null;
  onAccept: () => void;
  onReviewDetails: () => void;
}

export const RerouteAlertModal: React.FC<RerouteAlertModalProps> = ({
  alertData,
  onAccept,
  onReviewDetails,
}) => {
  if (!alertData) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fadeIn">
      <div className="bg-gray-900 border-2 border-red-500 w-full max-w-md rounded-2xl p-6 shadow-2xl relative text-gray-200">
        {/* Urgent Header */}
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-3 bg-red-600/20 text-red-400 border border-red-500/40 rounded-xl animate-pulse">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <div>
            <div className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-red-500/20 text-red-400 border border-red-500/40 uppercase tracking-wider">
              <span>Automatic Reroute Triggered</span>
            </div>
            <h3 className="text-base font-bold text-white mt-1">
              ⚠️ Road Incident Confirmed
            </h3>
          </div>
        </div>

        <p className="text-xs text-gray-300 leading-relaxed mb-4">
          <strong className="text-red-400">{alertData.incident.title}</strong> has been community-verified as impassable. Your active route has been automatically recalculated to prevent vehicle entrapment.
        </p>

        {/* Route Recalculation Comparison Card */}
        <div className="bg-gray-950/80 p-4 rounded-xl border border-gray-800 space-y-2.5 text-xs">
          <div className="flex items-center justify-between pb-2 border-b border-gray-800">
            <span className="text-gray-400">Previous Planned Route:</span>
            <span className="text-rose-400 font-semibold line-through">
              {alertData.previousRouteName}
            </span>
          </div>

          <div className="flex items-center justify-between pb-2 border-b border-gray-800">
            <span className="text-gray-400">Road Status:</span>
            <span className="text-red-400 font-bold bg-red-950/60 px-2 py-0.5 rounded border border-red-500/30">
              {alertData.incident.status}
            </span>
          </div>

          <div className="flex items-center justify-between pb-2 border-b border-gray-800">
            <span className="text-gray-400">Recommended Alternate:</span>
            <span className="text-emerald-400 font-bold flex items-center space-x-1">
              <CornerUpRight className="w-3.5 h-3.5" />
              <span>{alertData.newRouteName}</span>
            </span>
          </div>

          <div className="flex items-center justify-between text-[11px] text-gray-400">
            <span>Route Delta:</span>
            <span className="text-gray-300 font-mono">
              +{alertData.distanceDeltaKm} km • Safe Bypass
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-5 space-y-2">
          <button
            onClick={onAccept}
            className="w-full flex items-center justify-center space-x-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded-xl shadow-lg transition active:scale-95 text-xs"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Accept Recalculated Safe Route</span>
          </button>

          <button
            onClick={onReviewDetails}
            className="w-full flex items-center justify-center space-x-2 py-2 rounded-xl text-gray-400 hover:text-white transition text-xs font-medium"
          >
            <span>Inspect Hazard Details on Map</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
