import React, { useState } from 'react';
import type { Incident } from '../../types';
import { getCategoryVerificationQuestions } from '../../lib/incidentClustering';
import { 
  HelpCircle, 
  X, 
  Check, 
  AlertCircle, 
  Ban, 
  HelpCircle as Question, 
  ShieldCheck, 
  Car,
  AlertTriangle 
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { 
  getEphemeralSessionToken, 
  checkRateLimit, 
  recordVerificationVote, 
  loadPrivacySettings 
} from '../../lib/privacy';

interface VerificationPromptModalProps {
  incident: Incident | null;
  onClose: () => void;
  onRespond: (
    incidentId: string,
    answer: 'YES_CONFIRMED' | 'NO_ROAD_CLEAR' | 'PARTIALLY_AFFECTED' | 'CANNOT_VERIFY'
  ) => void;
}

export const VerificationPromptModal: React.FC<VerificationPromptModalProps> = ({
  incident,
  onClose,
  onRespond,
}) => {
  const [isPassenger, setIsPassenger] = useState(true);
  const [rateLimitError, setRateLimitError] = useState<string | null>(null);

  if (!incident) return null;

  const privacySettings = loadPrivacySettings();
  const ephemeralToken = getEphemeralSessionToken();
  const { question, subtext } = getCategoryVerificationQuestions(incident.category);

  // If user disabled verification notifications in privacy settings
  if (privacySettings.muteVerificationPrompts) {
    return null;
  }

  const handleAnswer = (
    answer: 'YES_CONFIRMED' | 'NO_ROAD_CLEAR' | 'PARTIALLY_AFFECTED' | 'CANNOT_VERIFY'
  ) => {
    // Driving safety check
    if (privacySettings.drivingSafeMode && !isPassenger) {
      alert('Driving Safety Guard: Please verify road conditions only when the vehicle is safely stopped or ask your co-pilot passenger to respond.');
      return;
    }

    // Anti-Sybil Rate Limit Check (1 vote per session per incident)
    const rateCheck = checkRateLimit('VERIFY', incident.id);
    if (!rateCheck.allowed) {
      setRateLimitError(rateCheck.reason || 'Verification already submitted from this anonymous session.');
      return;
    }

    // Record the vote locally
    recordVerificationVote(incident.id);
    onRespond(incident.id, answer);

    if (answer === 'YES_CONFIRMED') {
      confetti({ particleCount: 35, spread: 60, origin: { y: 0.8 } });
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fadeIn">
      <div className="bg-gray-900 border border-blue-500/40 w-full max-w-md rounded-2xl p-6 shadow-2xl relative text-gray-200">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white p-1 rounded-lg"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Icon */}
        <div className="flex items-center space-x-3 mb-3">
          <div className="p-2.5 bg-blue-500/20 text-blue-400 border border-blue-500/30 rounded-xl">
            <HelpCircle className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded-full border border-blue-500/20">
              Zero-Knowledge Verification
            </span>
            <h3 className="text-base font-bold text-white mt-0.5">
              Approaching {incident.title}
            </h3>
          </div>
        </div>

        {/* Dynamic Category-Specific Survey Question */}
        <div className="bg-gray-800/70 p-4 rounded-xl border border-gray-700/80 my-3">
          <p className="text-sm font-bold text-white mb-1">
            {question}
          </p>
          <p className="text-xs text-gray-400">
            {subtext}
          </p>
        </div>

        {/* Driver Safety & Co-Pilot Check (Section 10.F) */}
        <div className="mb-3 p-2.5 rounded-xl bg-gray-800/50 border border-gray-700/60 flex items-center justify-between text-xs">
          <div className="flex items-center space-x-2">
            <Car className="w-4 h-4 text-blue-400" />
            <span className="text-gray-300 font-medium">I am a passenger / Vehicle stopped</span>
          </div>
          <input
            type="checkbox"
            checked={isPassenger}
            onChange={(e) => setIsPassenger(e.target.checked)}
            className="w-4 h-4 text-blue-600 rounded bg-gray-700 border-gray-600 focus:ring-blue-500 focus:ring-offset-gray-900 cursor-pointer"
          />
        </div>

        {rateLimitError && (
          <div className="mb-3 p-2.5 bg-rose-950/60 border border-rose-500/40 rounded-xl text-xs text-rose-300 flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 text-rose-400 flex-shrink-0" />
            <span>{rateLimitError}</span>
          </div>
        )}

        {/* 4 Multi-Choice Micro-Survey Responses */}
        <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
          <button
            onClick={() => handleAnswer('YES_CONFIRMED')}
            className="flex items-center justify-center space-x-1.5 p-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white shadow-lg transition active:scale-95 border border-blue-400/40"
          >
            <Check className="w-4 h-4 text-emerald-300" />
            <span>Yes, Confirmed</span>
          </button>

          <button
            onClick={() => handleAnswer('PARTIALLY_AFFECTED')}
            className="flex items-center justify-center space-x-1.5 p-3 rounded-xl bg-amber-600/20 hover:bg-amber-600/30 text-amber-300 border border-amber-500/40 transition active:scale-95"
          >
            <AlertCircle className="w-4 h-4 text-amber-400" />
            <span>Partially Affected</span>
          </button>

          <button
            onClick={() => handleAnswer('NO_ROAD_CLEAR')}
            className="flex items-center justify-center space-x-1.5 p-3 rounded-xl bg-emerald-950/40 hover:bg-emerald-900/60 text-emerald-300 border border-emerald-500/40 transition active:scale-95"
          >
            <Ban className="w-4 h-4 text-emerald-400" />
            <span>No, Road is Clear</span>
          </button>

          <button
            onClick={() => handleAnswer('CANNOT_VERIFY')}
            className="flex items-center justify-center space-x-1.5 p-3 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-300 border border-gray-700 transition active:scale-95"
          >
            <Question className="w-4 h-4 text-gray-400" />
            <span>Cannot Verify</span>
          </button>
        </div>

        {/* Privacy & Anti-Sybil Guarantee Footnote */}
        <div className="mt-4 pt-3 border-t border-gray-800/80 flex items-center justify-between text-[10px] text-gray-400">
          <div className="flex items-center space-x-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Anonymous Ephemeral ID: <strong className="font-mono text-cyan-300">{ephemeralToken.substring(0, 16)}...</strong></span>
          </div>
          <span className="text-gray-500">Zero GPS Trails Saved</span>
        </div>
      </div>
    </div>
  );
};
