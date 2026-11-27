import React, { useState } from 'react';
import type { IncidentCategory } from '../../types';
import { 
  X, 
  AlertTriangle, 
  Send, 
  Camera,
  ShieldCheck,
  Lock
} from 'lucide-react';
import { 
  obfuscateCoordinates, 
  checkRateLimit, 
  recordReportSubmission, 
  loadPrivacySettings 
} from '../../lib/privacy';

interface ReportDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  selectedLocation: { lat: number; lng: number } | null;
  onSubmit: (report: {
    category: IncidentCategory;
    title: string;
    description: string;
    latitude: number;
    longitude: number;
    severity_level: number;
    photo_url?: string;
  }) => void;
}

export const ReportDrawer: React.FC<ReportDrawerProps> = ({
  isOpen,
  onClose,
  selectedLocation,
  onSubmit,
}) => {
  const [category, setCategory] = useState<IncidentCategory>('WATERLOGGING');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [severity, setSeverity] = useState(4);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [rateError, setRateError] = useState<string | null>(null);

  if (!isOpen) return null;

  const privacySettings = loadPrivacySettings();

  // Handle Photo Upload
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    // Rate Limit Check (anti-spam)
    const rateCheck = checkRateLimit('REPORT');
    if (!rateCheck.allowed) {
      setRateError(rateCheck.reason || 'Report limit reached.');
      return;
    }

    // Base coordinates from map, GPS, or default Bangalore corridor
    const rawLat = selectedLocation ? selectedLocation.lat : 12.9344 + (Math.random() - 0.5) * 0.01;
    const rawLng = selectedLocation ? selectedLocation.lng : 77.6250 + (Math.random() - 0.5) * 0.01;

    // Data Minimization: Obfuscate coordinates to coarse road segment (~110m)
    const { lat, lng } = obfuscateCoordinates(rawLat, rawLng, privacySettings.coarseLocationOnly);

    recordReportSubmission();

    onSubmit({
      category,
      title,
      description,
      latitude: lat,
      longitude: lng,
      severity_level: severity,
      photo_url: photoPreview || undefined,
    });

    setTitle('');
    setDescription('');
    setPhotoPreview(null);
    setRateError(null);
    onClose();
  };

  const categories: { label: string; value: IncidentCategory; icon: string }[] = [
    { label: 'Waterlogging & Flood', value: 'WATERLOGGING', icon: '🌊' },
    { label: 'Road Accident', value: 'ACCIDENT', icon: '💥' },
    { label: 'Heavy Rainfall', value: 'HEAVY_RAIN', icon: '🌧️' },
    { label: 'Road Blockage', value: 'ROAD_BLOCKAGE', icon: '🚧' },
    { label: 'Road Construction', value: 'CONSTRUCTION', icon: '🏗️' },
    { label: 'Fire Incident', value: 'FIRE', icon: '🔥' },
    { label: 'Traffic Congestion', value: 'TRAFFIC', icon: '🚦' },
    { label: 'Pothole / Damage', value: 'POTHOLE', icon: '🕳️' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm transition-opacity">
      <div className="w-full max-w-md bg-gray-900 border-l border-gray-800 h-full p-6 shadow-2xl flex flex-col justify-between text-gray-200 overflow-y-auto">
        <div>
          {/* Header */}
          <div className="flex items-center justify-between border-b border-gray-800 pb-4 mb-4">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="w-5 h-5 text-amber-400" />
              <h2 className="text-base font-bold text-white">Report Road Incident</h2>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white p-1 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {rateError && (
            <div className="mb-4 p-3 bg-rose-950/60 border border-rose-500/40 rounded-xl text-xs text-rose-300">
              {rateError}
            </div>
          )}

          {/* Privacy & Location Minimization Notice */}
          <div className="mb-4 bg-emerald-950/30 border border-emerald-500/30 p-2.5 rounded-xl text-xs flex items-center space-x-2 text-emerald-300">
            <ShieldCheck className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <span className="text-[11px]">
              Location Minimization Active: GPS is snapped to coarse road segments (~110m). Your home or destination is never recorded.
            </span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Category Grid */}
            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                Hazard Category
              </label>
              <div className="grid grid-cols-2 gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat.value}
                    type="button"
                    onClick={() => setCategory(cat.value)}
                    className={`flex items-center space-x-2 p-2.5 rounded-xl border text-xs font-semibold transition ${
                      category === cat.value
                        ? 'bg-blue-600/30 border-blue-500 text-white'
                        : 'bg-gray-800/50 border-gray-700 text-gray-300 hover:bg-gray-800'
                    }`}
                  >
                    <span>{cat.icon}</span>
                    <span className="truncate">{cat.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Title / Road Segment */}
            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">
                Incident Title / Road Segment
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Koramangala 80ft Underpass Submerged"
                className="w-full bg-gray-800 border border-gray-700 rounded-xl p-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
              />
            </div>

            {/* Severity Level Slider */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Disruption Severity (1-5)
                </label>
                <span className="text-xs font-bold text-amber-400">Level {severity}/5</span>
              </div>
              <input
                type="range"
                min="1"
                max="5"
                value={severity}
                onChange={(e) => setSeverity(Number(e.target.value))}
                className="w-full accent-blue-500 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-gray-500 mt-1">
                <span>Minor Puddle</span>
                <span>Partially Passable</span>
                <span>Fully Submerged / Blocked</span>
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">
                Field Observation Details
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Water level is above tire height (~400mm). Small cars stuck, only trucks passing."
                className="w-full bg-gray-800 border border-gray-700 rounded-xl p-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 resize-none"
              />
            </div>

            {/* Optional Photo Attachment */}
            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">
                Optional Evidence Photo
              </label>
              <label className="flex items-center justify-center space-x-2 border border-dashed border-gray-700 hover:border-gray-600 rounded-xl p-3 cursor-pointer transition text-xs text-gray-400 hover:text-white bg-gray-800/40">
                <Camera className="w-4 h-4 text-blue-400" />
                <span>{photoPreview ? 'Change Photo' : 'Upload Hazard Photo'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>

              {photoPreview && (
                <div className="mt-2 rounded-xl overflow-hidden h-24 border border-gray-700 relative">
                  <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setPhotoPreview(null)}
                    className="absolute top-1 right-1 bg-black/70 p-1 rounded-full text-white"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-xl transition text-xs flex items-center justify-center space-x-2 shadow-lg border border-blue-400/40"
              >
                <Send className="w-4 h-4" />
                <span>Submit Anonymous Report</span>
              </button>
            </div>
          </form>
        </div>

        {/* Footer Note */}
        <div className="text-[10px] text-gray-500 border-t border-gray-800 pt-3 text-center flex items-center justify-center space-x-1">
          <Lock className="w-3 h-3 text-emerald-500" />
          <span>Privacy by Design • Verified by Community TrustGrid</span>
        </div>
      </div>
    </div>
  );
};
