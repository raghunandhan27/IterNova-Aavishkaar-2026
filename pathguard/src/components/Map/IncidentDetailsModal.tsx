import React from 'react';
import type { Incident } from '../../types';
import { X, ThumbsUp, ThumbsDown, CheckCircle2, ShieldCheck, Clock } from 'lucide-react';
import confetti from 'canvas-confetti';

interface IncidentDetailsModalProps {
  incident: Incident | null;
  onClose: () => void;
  onVote: (incidentId: string, voteType: 'CONFIRM' | 'REJECT' | 'CLEAR') => void;
}

export const IncidentDetailsModal: React.FC<IncidentDetailsModalProps> = ({
  incident,
  onClose,
  onVote,
}) => {
  if (!incident) return null;

  const handleConfirm = () => {
    onVote(incident.id, 'CONFIRM');
    confetti({ particleCount: 30, spread: 60, origin: { y: 0.8 } });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-gray-900 border border-gray-700 w-full max-w-md rounded-2xl p-5 shadow-2xl relative text-gray-200">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white p-1 rounded-lg"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center space-x-2.5 mb-2">
          <span className="text-2xl">
            {incident.category === 'WATERLOGGING' ? '🌊' : incident.category === 'ACCIDENT' ? '💥' : '⚠️'}
          </span>
          <div>
            <h3 className="text-lg font-bold text-white">{incident.title}</h3>
            <span
              className={`text-[11px] font-bold px-2 py-0.5 rounded-full inline-block ${
                incident.status === 'RESTRICTED'
                  ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                  : incident.status === 'CAUTION'
                  ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                  : 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
              }`}
            >
              {incident.status} CORRIDOR
            </span>
          </div>
        </div>

        {/* Description */}
        <p className="text-sm text-gray-300 bg-gray-800/60 p-3 rounded-xl border border-gray-700/60 mt-3">
          {incident.description}
        </p>

        {/* TrustGrid Scorecard */}
        <div className="mt-4 bg-blue-950/30 border border-blue-500/20 rounded-xl p-3.5">
          <div className="flex justify-between items-center mb-1.5">
            <div className="flex items-center space-x-1.5 text-xs text-blue-300 font-semibold">
              <ShieldCheck className="w-4 h-4 text-blue-400" />
              <span>TrustGrid Credibility Index</span>
            </div>
            <span className="text-lg font-extrabold text-blue-400">{incident.confidence_score}%</span>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-gray-800 h-2 rounded-full overflow-hidden">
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

          <div className="grid grid-cols-2 gap-2 mt-3 text-xs text-gray-400">
            <div>
              Confirmations: <strong className="text-white">{incident.confirmations_count}</strong>
            </div>
            <div>
              Rejections: <strong className="text-white">{incident.rejections_count}</strong>
            </div>
            <div className="flex items-center space-x-1 col-span-2">
              <Clock className="w-3.5 h-3.5 text-gray-400" />
              <span>Last confirmed {new Date(incident.last_confirmed_at).toLocaleTimeString()}</span>
            </div>
          </div>
        </div>

        {/* Verification Actions */}
        <div className="mt-5 space-y-2">
          <p className="text-xs text-gray-400 text-center font-medium">
            Are you near this location? Verify road condition:
          </p>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              onClick={handleConfirm}
              className="flex items-center justify-center space-x-1.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold py-2.5 rounded-xl transition text-xs shadow-md"
            >
              <ThumbsUp className="w-4 h-4" />
              <span>Confirm Hazard</span>
            </button>
            <button
              onClick={() => onVote(incident.id, 'REJECT')}
              className="flex items-center justify-center space-x-1.5 bg-gray-800 hover:bg-gray-700 text-gray-300 font-semibold py-2.5 rounded-xl border border-gray-700 transition text-xs"
            >
              <ThumbsDown className="w-4 h-4" />
              <span>Dispute / Fake</span>
            </button>
          </div>

          <button
            onClick={() => onVote(incident.id, 'CLEAR')}
            className="w-full flex items-center justify-center space-x-1.5 text-emerald-400 hover:text-emerald-300 bg-emerald-950/20 hover:bg-emerald-950/40 border border-emerald-500/30 py-2 rounded-xl transition text-xs font-medium"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Report Road Clear / Drained</span>
          </button>
        </div>
      </div>
    </div>
  );
};
