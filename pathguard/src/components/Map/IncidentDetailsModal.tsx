import React from 'react';
import type { Incident } from '../../types';
import { 
  X, 
  ThumbsUp, 
  CheckCircle2, 
  Clock,
  Users,
  Lock,
  Ban
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface IncidentDetailsModalProps {
  incident: Incident | null;
  onClose: () => void;
  onVote: (incidentId: string, voteType: 'CONFIRM' | 'REJECT' | 'CLEAR') => void;
}

// Format relative time (e.g., "5 mins ago", "1 hour ago")
function formatTimeAgo(isoString: string): string {
  const elapsed = (Date.now() - new Date(isoString).getTime()) / 1000;
  if (elapsed < 60) return 'Just now';
  const mins = Math.floor(elapsed / 60);
  if (mins < 60) return `${mins} mins ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} hours ago`;
  return `${Math.floor(hours / 24)} days ago`;
}

export const IncidentDetailsModal: React.FC<IncidentDetailsModalProps> = ({
  incident,
  onClose,
  onVote,
}) => {
  if (!incident) return null;

  const handleConfirm = () => {
    onVote(incident.id, 'CONFIRM');
    confetti({ particleCount: 35, spread: 60, origin: { y: 0.8 } });
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'WATERLOGGING': return '🌊';
      case 'ACCIDENT': return '💥';
      case 'HEAVY_RAIN': return '🌧️';
      case 'ROAD_BLOCKAGE': return '🚧';
      case 'CONSTRUCTION': return '🏗️';
      case 'FIRE': return '🔥';
      case 'TRAFFIC': return '🚦';
      default: return '⚠️';
    }
  };

  // Derive aggregated passenger feedback counts
  const confirms = incident.confirmations_count;
  const clears = incident.rejections_count;
  const partials = incident.partial_confirmations_count || 0;
  const cannotVerify = Math.max(0, (incident.duplicate_reports_count || 1) - 1);
  const totalFeedback = confirms + clears + partials + cannotVerify;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-gray-900 border border-gray-700 w-full max-w-md rounded-2xl p-5 shadow-2xl relative text-gray-200">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white p-1 rounded-lg"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Category & Title */}
        <div className="flex items-center space-x-2.5 mb-2">
          <span className="text-2xl">{getCategoryIcon(incident.category)}</span>
          <div>
            <h3 className="text-base font-bold text-white">{incident.title}</h3>
            <div className="flex items-center space-x-2 mt-0.5">
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full inline-block ${
                  incident.status === 'CONFIRMED'
                    ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                    : incident.status === 'PARTIALLY_CONFIRMED'
                    ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                    : 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                }`}
              >
                {incident.status === 'CONFIRMED' ? 'COMMUNITY CONFIRMED' : incident.status}
              </span>
              <span className="text-[11px] text-gray-400 flex items-center space-x-1">
                <Clock className="w-3 h-3 text-gray-500" />
                <span>{formatTimeAgo(incident.created_at)}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Optional Attached Photo */}
        {incident.photo_url && (
          <div className="mt-3 rounded-xl overflow-hidden border border-gray-700 h-36">
            <img src={incident.photo_url} alt="Incident proof" className="w-full h-full object-cover" />
          </div>
        )}

        {/* Description */}
        <p className="text-xs text-gray-300 bg-gray-800/60 p-3 rounded-xl border border-gray-700/60 mt-3 leading-relaxed">
          {incident.description}
        </p>

        {/* Section 10.C: Anonymous Aggregated Verification Results */}
        <div className="mt-3.5 bg-gray-800/80 border border-gray-700/80 rounded-xl p-3">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-1.5 text-xs text-emerald-400 font-semibold">
              <Users className="w-4 h-4" />
              <span>Aggregated Community Feedback</span>
            </div>
            <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full font-bold">
              {totalFeedback} Commuter Votes
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="bg-gray-900/80 p-2 rounded-lg border border-gray-700/60">
              <div className="text-emerald-400 font-bold text-sm">+{confirms}</div>
              <div className="text-[10px] text-gray-400">Confirmed Hazard</div>
            </div>
            <div className="bg-gray-900/80 p-2 rounded-lg border border-gray-700/60">
              <div className="text-rose-400 font-bold text-sm">-{clears}</div>
              <div className="text-[10px] text-gray-400">Reported Clear</div>
            </div>
            {partials > 0 && (
              <div className="bg-gray-900/80 p-2 rounded-lg border border-gray-700/60">
                <div className="text-amber-400 font-bold text-sm">~{partials}</div>
                <div className="text-[10px] text-gray-400">Partially Affected</div>
              </div>
            )}
            <div className="bg-gray-900/80 p-2 rounded-lg border border-gray-700/60">
              <div className="text-cyan-400 font-bold text-sm">{incident.confidence_score}%</div>
              <div className="text-[10px] text-gray-400">TrustGrid Score</div>
            </div>
          </div>

          <div className="mt-2.5 flex items-center space-x-1.5 text-[10px] text-gray-400 border-t border-gray-700/60 pt-2">
            <Lock className="w-3 h-3 text-emerald-400" />
            <span>Privacy Guard: All votes aggregated anonymously. Zero identities or routes stored.</span>
          </div>
        </div>

        {/* Driver Verification Buttons */}
        <div className="mt-4 space-y-2">
          <p className="text-[11px] text-gray-400 text-center font-medium">
            Are you travelling through this road? Submit anonymous verification:
          </p>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={handleConfirm}
              className="flex items-center justify-center space-x-1.5 bg-blue-600 hover:bg-blue-500 text-white font-bold py-2.5 rounded-xl transition text-xs shadow-md"
            >
              <ThumbsUp className="w-3.5 h-3.5" />
              <span>Still Happening</span>
            </button>
            <button
              onClick={() => onVote(incident.id, 'REJECT')}
              className="flex items-center justify-center space-x-1.5 bg-gray-800 hover:bg-gray-700 text-gray-300 font-semibold py-2.5 rounded-xl border border-gray-700 transition text-xs"
            >
              <Ban className="w-3.5 h-3.5" />
              <span>Dispute / False</span>
            </button>
          </div>

          <button
            onClick={() => onVote(incident.id, 'CLEAR')}
            className="w-full flex items-center justify-center space-x-1.5 text-emerald-400 hover:text-emerald-300 bg-emerald-950/20 hover:bg-emerald-950/40 border border-emerald-500/30 py-2 rounded-xl transition text-xs font-semibold"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Report Road Cleared / Drained</span>
          </button>
        </div>
      </div>
    </div>
  );
};
