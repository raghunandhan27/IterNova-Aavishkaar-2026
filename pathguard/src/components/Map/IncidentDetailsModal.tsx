import React from 'react';
import type { Incident } from '../../types';
import { 
  X, 
  ThumbsUp, 
  CheckCircle2, 
  ShieldCheck, 
  Clock 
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

        {/* TrustGrid Reliability Scorecard */}
        <div className="mt-3.5 bg-blue-950/30 border border-blue-500/20 rounded-xl p-3">
          <div className="flex justify-between items-center mb-1.5">
            <div className="flex items-center space-x-1.5 text-xs text-blue-300 font-semibold">
              <ShieldCheck className="w-4 h-4 text-blue-400" />
              <span>TrustGrid Credibility Score</span>
            </div>
            <span className="text-base font-extrabold text-blue-400">{incident.confidence_score}%</span>
          </div>

          <div className="w-full bg-gray-800 h-1.5 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-500 ${
                incident.confidence_score >= 70
                  ? 'bg-red-500'
                  : incident.confidence_score >= 35
                  ? 'bg-amber-500'
                  : 'bg-yellow-500'
              }`}
              style={{ width: `${incident.confidence_score}%` }}
            />
          </div>

          <div className="grid grid-cols-2 gap-2 mt-2.5 text-[11px] text-gray-400">
            <div>
              Still Happening: <strong className="text-emerald-400">+{incident.confirmations_count}</strong>
            </div>
            <div>
              Disputed: <strong className="text-rose-400">-{incident.rejections_count}</strong>
            </div>
          </div>
        </div>

        {/* Driver Verification Buttons */}
        <div className="mt-4 space-y-2">
          <p className="text-[11px] text-gray-400 text-center font-medium">
            Are you near this road? Help other drivers verify:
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
