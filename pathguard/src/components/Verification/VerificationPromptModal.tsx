import React from 'react';
import type { Incident } from '../../types';
import { getCategoryVerificationQuestions } from '../../lib/incidentClustering';
import { HelpCircle, X, Check, AlertCircle, Ban, HelpCircle as Question } from 'lucide-react';
import confetti from 'canvas-confetti';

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
  if (!incident) return null;

  const { question, subtext } = getCategoryVerificationQuestions(incident.category);

  const handleAnswer = (
    answer: 'YES_CONFIRMED' | 'NO_ROAD_CLEAR' | 'PARTIALLY_AFFECTED' | 'CANNOT_VERIFY'
  ) => {
    onRespond(incident.id, answer);
    if (answer === 'YES_CONFIRMED') {
      confetti({ particleCount: 35, spread: 60, origin: { y: 0.8 } });
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-fadeIn">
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
              Community Road Verification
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

        <p className="text-[11px] text-gray-400 text-center mb-3">
          Your feedback will instantly update the navigation route for all approaching drivers:
        </p>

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
            className="flex items-center justify-center space-x-1.5 p-3 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-400 border border-gray-700 transition active:scale-95"
          >
            <Question className="w-4 h-4" />
            <span>Cannot Verify</span>
          </button>
        </div>
      </div>
    </div>
  );
};
