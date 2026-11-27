import React, { useState } from 'react';
import type { IncidentCategory } from '../../types';
import { X, AlertTriangle, Send } from 'lucide-react';

interface ReportDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (report: {
    category: IncidentCategory;
    title: string;
    description: string;
    latitude: number;
    longitude: number;
    severity_level: number;
  }) => void;
}

export const ReportDrawer: React.FC<ReportDrawerProps> = ({
  isOpen,
  onClose,
  onSubmit,
}) => {
  const [category, setCategory] = useState<IncidentCategory>('WATERLOGGING');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [severity, setSeverity] = useState(4);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    // Default to an underpass coordinate in Bangalore for demo
    const lat = 12.9344 + (Math.random() - 0.5) * 0.01;
    const lng = 77.6250 + (Math.random() - 0.5) * 0.01;

    onSubmit({
      category,
      title,
      description,
      latitude: lat,
      longitude: lng,
      severity_level: severity,
    });

    setTitle('');
    setDescription('');
    onClose();
  };

  const categories: { label: string; value: IncidentCategory; icon: string }[] = [
    { label: 'Waterlogging', value: 'WATERLOGGING', icon: '🌊' },
    { label: 'Accident', value: 'ACCIDENT', icon: '💥' },
    { label: 'Blockage', value: 'ROAD_BLOCKAGE', icon: '🚧' },
    { label: 'Heavy Rain', value: 'HEAVY_RAIN', icon: '🌧️' },
    { label: 'Pothole', value: 'POTHOLE', icon: '🕳️' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm transition-opacity">
      <div className="w-full max-w-md bg-gray-900 border-l border-gray-800 h-full p-6 shadow-2xl flex flex-col justify-between text-gray-200 overflow-y-auto">
        <div>
          {/* Header */}
          <div className="flex items-center justify-between border-b border-gray-800 pb-4 mb-5">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="w-5 h-5 text-amber-400" />
              <h2 className="text-lg font-bold text-white">Report Road Hazard</h2>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white p-1 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Category Picker */}
            <div>
              <label className="text-xs font-semibold text-gray-400 block mb-2">
                Hazard Category
              </label>
              <div className="grid grid-cols-2 gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat.value}
                    type="button"
                    onClick={() => setCategory(cat.value)}
                    className={`flex items-center space-x-2 p-2.5 rounded-xl border text-xs font-medium transition ${
                      category === cat.value
                        ? 'bg-blue-600/20 border-blue-500 text-blue-300'
                        : 'bg-gray-800/60 border-gray-700/60 text-gray-300 hover:bg-gray-800'
                    }`}
                  >
                    <span>{cat.icon}</span>
                    <span>{cat.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Title */}
            <div>
              <label className="text-xs font-semibold text-gray-400 block mb-1">
                Incident Title
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Koramangala 80ft Underpass Submerged"
                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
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
                <span>Minor (Passable)</span>
                <span>Critical (Impassable)</span>
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="text-xs font-semibold text-gray-400 block mb-1">
                Details & Observation
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe water depth, traffic blockage, or hazards for other commuters..."
                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
              />
            </div>
          </form>
        </div>

        {/* Footer Actions */}
        <div className="border-t border-gray-800 pt-4 mt-6">
          <button
            onClick={handleSubmit}
            className="w-full flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-xl shadow-lg transition text-sm"
          >
            <Send className="w-4 h-4" />
            <span>Broadcast Road Report</span>
          </button>
          <p className="text-[11px] text-gray-500 text-center mt-2">
            Reports enter the TrustGrid network with initial community verification status.
          </p>
        </div>
      </div>
    </div>
  );
};
