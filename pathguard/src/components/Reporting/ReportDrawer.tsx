import React, { useState } from 'react';
import type { IncidentCategory } from '../../types';
import { 
  X, 
  AlertTriangle, 
  Send, 
  MapPin, 
  Camera 
} from 'lucide-react';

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

  if (!isOpen) return null;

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

    // Use map selected location, or GPS coords, or default Bangalore underpass
    const lat = selectedLocation ? selectedLocation.lat : 12.9344 + (Math.random() - 0.5) * 0.01;
    const lng = selectedLocation ? selectedLocation.lng : 77.6250 + (Math.random() - 0.5) * 0.01;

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

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Category Selector */}
            <div>
              <label className="text-xs font-semibold text-gray-400 block mb-2">
                Incident Category
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {categories.map((cat) => (
                  <button
                    key={cat.value}
                    type="button"
                    onClick={() => setCategory(cat.value)}
                    className={`flex items-center space-x-2 p-2 rounded-xl border text-[11px] font-medium transition ${
                      category === cat.value
                        ? 'bg-blue-600/20 border-blue-500 text-blue-300 shadow-sm'
                        : 'bg-gray-800/60 border-gray-700/60 text-gray-300 hover:bg-gray-800'
                    }`}
                  >
                    <span className="text-sm">{cat.icon}</span>
                    <span className="truncate">{cat.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Location Selector */}
            <div className="bg-gray-800/60 p-3 rounded-xl border border-gray-700 text-xs">
              <div className="flex justify-between items-center mb-1.5 font-semibold text-gray-300">
                <span className="flex items-center space-x-1.5">
                  <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Incident Location</span>
                </span>
                <span className="text-[10px] text-emerald-400 font-mono">
                  {selectedLocation
                    ? `${selectedLocation.lat.toFixed(4)}, ${selectedLocation.lng.toFixed(4)}`
                    : 'GPS Auto-Detected'}
                </span>
              </div>
              <p className="text-[11px] text-gray-400">
                {selectedLocation 
                  ? 'Pinned from your map click.'
                  : 'Click on the map anytime to drop a pin, or use current location.'}
              </p>
            </div>

            {/* Incident Title */}
            <div>
              <label className="text-xs font-semibold text-gray-400 block mb-1">
                Incident Title
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Koramangala 80ft Underpass Flooded 400mm"
                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
              />
            </div>

            {/* Severity Level */}
            <div>
              <div className="flex justify-between text-xs font-semibold text-gray-400 mb-1">
                <span>Severity Level</span>
                <span className="text-amber-400 font-bold">Level {severity} / 5</span>
              </div>
              <input
                type="range"
                min="1"
                max="5"
                value={severity}
                onChange={(e) => setSeverity(Number(e.target.value))}
                className="w-full accent-blue-500"
              />
              <div className="flex justify-between text-[10px] text-gray-500 mt-0.5">
                <span>Minor Caution</span>
                <span>Critical (Road Blocked)</span>
              </div>
            </div>

            {/* Short Description */}
            <div>
              <label className="text-xs font-semibold text-gray-400 block mb-1">
                Description & Impact
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Water rising rapidly, vehicles stalling, avoid lower lane..."
                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
              />
            </div>

            {/* Optional Photograph Upload */}
            <div>
              <label className="text-xs font-semibold text-gray-400 block mb-1">
                Photograph (Optional Evidence)
              </label>
              <label className="flex items-center justify-center space-x-2 border-2 border-dashed border-gray-700 hover:border-blue-500 p-3 rounded-xl cursor-pointer bg-gray-800/40 transition">
                <Camera className="w-4 h-4 text-gray-400" />
                <span className="text-xs text-gray-300">
                  {photoPreview ? 'Change Photo' : 'Upload or Take Photo'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>
              {photoPreview && (
                <div className="mt-2 relative rounded-xl overflow-hidden border border-gray-700 h-24">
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
          </form>
        </div>

        {/* Submit Action */}
        <div className="border-t border-gray-800 pt-4 mt-4">
          <button
            onClick={handleSubmit}
            className="w-full flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-xl shadow-lg transition text-xs"
          >
            <Send className="w-4 h-4" />
            <span>Broadcast Road Report</span>
          </button>
          <p className="text-[10px] text-gray-500 text-center mt-2">
            Instant broadcast to nearby drivers and the Municipal Traffic Police.
          </p>
        </div>
      </div>
    </div>
  );
};
