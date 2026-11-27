import React, { useState } from 'react';
import { 
  ShieldCheck, 
  X, 
  MapPin, 
  Car, 
  BellOff, 
  Trash2, 
  Lock, 
  RefreshCw, 
  CheckCircle,
  EyeOff,
  Database
} from 'lucide-react';
import type { PrivacySettings } from '../../types';
import { 
  getEphemeralSessionToken, 
  loadPrivacySettings, 
  savePrivacySettings, 
  purgeAllUserData 
} from '../../lib/privacy';

interface PrivacyShieldModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSettingsChange?: (settings: PrivacySettings) => void;
}

export const PrivacyShieldModal: React.FC<PrivacyShieldModalProps> = ({
  isOpen,
  onClose,
  onSettingsChange,
}) => {
  const [settings, setSettings] = useState<PrivacySettings>(loadPrivacySettings());
  const [token, setToken] = useState<string>(getEphemeralSessionToken());
  const [isPurged, setIsPurged] = useState(false);

  if (!isOpen) return null;

  const handleToggle = (key: keyof PrivacySettings) => {
    const updated = { ...settings, [key]: !settings[key] };
    setSettings(updated);
    savePrivacySettings(updated);
    if (onSettingsChange) onSettingsChange(updated);
  };

  const handlePurge = () => {
    if (window.confirm('Erase all local verification logs, cached search locations, and reset your anonymous session token?')) {
      purgeAllUserData();
      setToken(getEphemeralSessionToken());
      setIsPurged(true);
      setTimeout(() => setIsPurged(false), 3000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fadeIn">
      <div className="bg-gray-900 border border-emerald-500/40 w-full max-w-lg rounded-2xl p-6 shadow-2xl relative text-gray-200 max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white p-1 rounded-lg"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-3 bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 rounded-xl">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-lg font-bold text-white">Passenger Privacy & Data Shield</h2>
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                Active
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-0.5">
              Zero-Knowledge Verification • Ephemeral Identity Security
            </p>
          </div>
        </div>

        {/* Core Principle Banner */}
        <div className="bg-emerald-950/40 border border-emerald-500/30 p-3.5 rounded-xl mb-4 text-xs">
          <div className="flex items-center space-x-2 text-emerald-300 font-bold mb-1">
            <Lock className="w-4 h-4 text-emerald-400" />
            <span>Core Principle</span>
          </div>
          <p className="text-gray-300 text-[11px] leading-relaxed">
            <strong>&quot;Verify the incident, not the identity of the passenger.&quot;</strong> Community road feedback is collected without exposing passenger identities, personal information, or live GPS trails to other users or authorities.
          </p>
        </div>

        {/* Active Ephemeral Session Token Status */}
        <div className="bg-gray-800/80 border border-gray-700/80 p-3.5 rounded-xl mb-4 text-xs">
          <div className="flex items-center justify-between mb-1">
            <span className="text-gray-400 flex items-center space-x-1.5">
              <RefreshCw className="w-3.5 h-3.5 text-blue-400" />
              <span>Current Ephemeral Session ID:</span>
            </span>
            <span className="text-[10px] bg-blue-500/10 text-blue-400 border border-blue-500/20 px-2 py-0.5 rounded-full font-mono">
              Rotates in 24h
            </span>
          </div>
          <div className="font-mono text-[11px] text-cyan-300 bg-gray-900/90 p-2 rounded-lg border border-gray-700 truncate select-all">
            {token}
          </div>
          <p className="text-[10px] text-gray-400 mt-1.5">
            Cryptographically decoupled from your email, IP address, device IMEI, and personal profile.
          </p>
        </div>

        {/* Interactive Privacy Controls */}
        <div className="space-y-3 mb-5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">
            Privacy & Driving Safety Safeguards
          </h3>

          {/* Toggle: Coarse Location Obfuscation */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-gray-800/60 border border-gray-700/70">
            <div className="flex items-start space-x-3 pr-2">
              <MapPin className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
              <div>
                <div className="text-xs font-bold text-white">Coarse Road-Segment Snapping (~110m)</div>
                <div className="text-[11px] text-gray-400">
                  Snaps GPS to coarse road blocks. Prevents tracking user homes or exact vehicle parking spots.
                </div>
              </div>
            </div>
            <button
              onClick={() => handleToggle('coarseLocationOnly')}
              className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors ${
                settings.coarseLocationOnly ? 'bg-emerald-600' : 'bg-gray-700'
              }`}
            >
              <div
                className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                  settings.coarseLocationOnly ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Toggle: Safe Driving Mode (Co-pilot check) */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-gray-800/60 border border-gray-700/70">
            <div className="flex items-start space-x-3 pr-2">
              <Car className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" />
              <div>
                <div className="text-xs font-bold text-white">Safe Driving Mode (Co-Pilot Gate)</div>
                <div className="text-[11px] text-gray-400">
                  Suppresses non-urgent prompts while in motion. Requires passenger co-pilot verification.
                </div>
              </div>
            </div>
            <button
              onClick={() => handleToggle('drivingSafeMode')}
              className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors ${
                settings.drivingSafeMode ? 'bg-blue-600' : 'bg-gray-700'
              }`}
            >
              <div
                className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                  settings.drivingSafeMode ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Toggle: Incognito Routing */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-gray-800/60 border border-gray-700/70">
            <div className="flex items-start space-x-3 pr-2">
              <EyeOff className="w-4 h-4 text-amber-400 mt-0.5 flex-shrink-0" />
              <div>
                <div className="text-xs font-bold text-white">Incognito Route Planning</div>
                <div className="text-[11px] text-gray-400">
                  Zero destination search history or trip breadcrumbs are persisted to any server.
                </div>
              </div>
            </div>
            <button
              onClick={() => handleToggle('incognitoRouting')}
              className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors ${
                settings.incognitoRouting ? 'bg-amber-600' : 'bg-gray-700'
              }`}
            >
              <div
                className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                  settings.incognitoRouting ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Toggle: Mute Verification Notifications */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-gray-800/60 border border-gray-700/70">
            <div className="flex items-start space-x-3 pr-2">
              <BellOff className="w-4 h-4 text-purple-400 mt-0.5 flex-shrink-0" />
              <div>
                <div className="text-xs font-bold text-white">Mute Road Verification Prompts</div>
                <div className="text-[11px] text-gray-400">
                  Completely disables in-app verification questions if you prefer silent navigation.
                </div>
              </div>
            </div>
            <button
              onClick={() => handleToggle('muteVerificationPrompts')}
              className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors ${
                settings.muteVerificationPrompts ? 'bg-purple-600' : 'bg-gray-700'
              }`}
            >
              <div
                className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                  settings.muteVerificationPrompts ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* 1-Click GDPR Right to be Forgotten / Purge */}
        <div className="border-t border-gray-800 pt-4 flex items-center justify-between">
          <div>
            <div className="text-xs font-bold text-rose-400 flex items-center space-x-1.5">
              <Database className="w-3.5 h-3.5" />
              <span>Right to Data Erasure</span>
            </div>
            <div className="text-[10px] text-gray-400">
              Wipe all anonymous telemetry tokens & cache
            </div>
          </div>
          <button
            onClick={handlePurge}
            className="flex items-center space-x-1.5 bg-rose-950/40 hover:bg-rose-900/60 text-rose-300 border border-rose-500/40 px-3 py-2 rounded-xl text-xs font-semibold transition active:scale-95"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Purge My Telemetry</span>
          </button>
        </div>

        {isPurged && (
          <div className="mt-3 bg-emerald-950/60 border border-emerald-500/50 p-2.5 rounded-xl text-xs text-emerald-300 flex items-center space-x-2 animate-fadeIn">
            <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <span>All local session logs erased and a fresh ephemeral token was generated!</span>
          </div>
        )}
      </div>
    </div>
  );
};
