import React from 'react';
import type { UserProfile, UserRole } from '../../types';
import { X, LogOut, CheckCircle2, Award, UserCheck } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile | null;
  onSignInWithGoogle: (role: UserRole) => void;
  onSignOut: () => void;
  onSwitchRole: (role: UserRole) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  user,
  onSignInWithGoogle,
  onSignOut,
  onSwitchRole,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="bg-gray-900 border border-gray-700 w-full max-w-md rounded-2xl p-6 shadow-2xl relative text-gray-200">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white p-1 rounded-lg"
        >
          <X className="w-5 h-5" />
        </button>

        {user ? (
          /* User Profile & Account Management */
          <div className="space-y-4">
            <div className="text-center pb-2">
              <div className="w-16 h-16 rounded-full border-2 border-blue-500 overflow-hidden mx-auto shadow-lg mb-2">
                <img
                  src={user.avatar_url || 'https://www.gstatic.com/images/branding/product/2x/avatar_square_blue_120dp.png'}
                  alt={user.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <h3 className="text-lg font-bold text-white">{user.name}</h3>
              <p className="text-xs text-gray-400 font-mono">{user.email}</p>
              <div className="mt-2 inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Google Verified Account</span>
              </div>
            </div>

            {/* Reputation & Role Switcher */}
            <div className="bg-gray-800/60 p-3.5 rounded-xl border border-gray-700 space-y-3">
              <div className="flex justify-between items-center text-xs">
                <span className="text-gray-400 flex items-center space-x-1">
                  <Award className="w-4 h-4 text-amber-400" />
                  <span>TrustGrid Reputation Points:</span>
                </span>
                <span className="font-bold text-amber-400 font-mono text-sm">
                  {user.reputation_points} pts
                </span>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-gray-400 block mb-1.5">
                  Simulate Account Role for Live Demo:
                </label>
                <div className="grid grid-cols-3 gap-1.5 text-[11px]">
                  <button
                    onClick={() => onSwitchRole('COMMUTER')}
                    className={`py-1.5 px-2 rounded-lg font-medium border transition ${
                      user.role === 'COMMUTER'
                        ? 'bg-blue-600 text-white border-blue-400'
                        : 'bg-gray-800 text-gray-300 border-gray-700 hover:bg-gray-700'
                    }`}
                  >
                    🚗 Commuter
                  </button>
                  <button
                    onClick={() => onSwitchRole('AUTHORITY')}
                    className={`py-1.5 px-2 rounded-lg font-medium border transition ${
                      user.role === 'AUTHORITY'
                        ? 'bg-red-600 text-white border-red-400'
                        : 'bg-gray-800 text-gray-300 border-gray-700 hover:bg-gray-700'
                    }`}
                  >
                    🛡️ Authority
                  </button>
                  <button
                    onClick={() => onSwitchRole('DATACENTER')}
                    className={`py-1.5 px-2 rounded-lg font-medium border transition ${
                      user.role === 'DATACENTER'
                        ? 'bg-cyan-600 text-white border-cyan-400'
                        : 'bg-gray-800 text-gray-300 border-gray-700 hover:bg-gray-700'
                    }`}
                  >
                    ⚡ NOC Admin
                  </button>
                </div>
              </div>
            </div>

            {/* Sign Out Button */}
            <button
              onClick={() => {
                onSignOut();
                onClose();
              }}
              className="w-full flex items-center justify-center space-x-2 py-2.5 rounded-xl border border-gray-700 bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs font-semibold transition"
            >
              <LogOut className="w-4 h-4 text-rose-400" />
              <span>Sign Out of Google</span>
            </button>
          </div>
        ) : (
          /* Sign In Screen */
          <div className="space-y-5">
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-600/20 border border-blue-500/30 rounded-2xl flex items-center justify-center mx-auto mb-3">
                <UserCheck className="w-6 h-6 text-blue-400" />
              </div>
              <h3 className="text-lg font-bold text-white">Sign in to PATHGUARD</h3>
              <p className="text-xs text-gray-400 mt-1">
                Authenticate with Google to verify road hazards and access traffic control features.
              </p>
            </div>

            <div className="space-y-2.5">
              {/* Google Sign In Button */}
              <button
                onClick={() => {
                  onSignInWithGoogle('COMMUTER');
                  onClose();
                }}
                className="w-full flex items-center justify-center space-x-3 bg-white hover:bg-gray-100 text-gray-900 font-bold py-3 rounded-xl shadow-lg transition text-xs"
              >
                {/* Official Google G Logo */}
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
                <span>Continue with Google</span>
              </button>

              <div className="relative flex py-2 items-center">
                <div className="flex-grow border-t border-gray-800"></div>
                <span className="flex-shrink mx-3 text-[10px] text-gray-500 uppercase font-mono">
                  Or One-Click Authority Pass
                </span>
                <div className="flex-grow border-t border-gray-800"></div>
              </div>

              <button
                onClick={() => {
                  onSignInWithGoogle('AUTHORITY');
                  onClose();
                }}
                className="w-full flex items-center justify-center space-x-2 bg-red-950/40 hover:bg-red-900/60 border border-red-500/40 text-red-300 font-semibold py-2.5 rounded-xl transition text-xs"
              >
                <span>🛡️ Sign in as Traffic Authority (Official)</span>
              </button>
            </div>

            <p className="text-[10px] text-gray-500 text-center">
              Secured with Supabase Row Level Security & Google OAuth 2.0.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
