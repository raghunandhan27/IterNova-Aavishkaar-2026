import React, { useState, useEffect, useRef } from 'react';
import { Search, MapPin, Navigation2, X, Loader2 } from 'lucide-react';
import { searchLocations } from '../../services/geocodingService';
import type { GeocodingResult } from '../../types';

interface LocationSearchBarProps {
  onSelectLocation: (lat: number, lon: number, name: string) => void;
  onUseCurrentLocation: () => void;
  isLocating?: boolean;
}

export const LocationSearchBar: React.FC<LocationSearchBarProps> = ({
  onSelectLocation,
  onUseCurrentLocation,
  isLocating = false,
}) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<GeocodingResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Debounced search on typing
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (query.trim().length < 3) {
      setResults([]);
      setIsOpen(false);
      return;
    }

    setLoading(true);
    debounceRef.current = setTimeout(async () => {
      const data = await searchLocations(query);
      setResults(data);
      setLoading(false);
      setIsOpen(data.length > 0);
    }, 400);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query]);

  const handleSelect = (item: GeocodingResult) => {
    const lat = parseFloat(item.lat);
    const lon = parseFloat(item.lon);
    onSelectLocation(lat, lon, item.display_name);
    setQuery(item.display_name.split(',')[0]);
    setIsOpen(false);
  };

  return (
    <div className="relative w-full max-w-lg z-30">
      <div className="flex items-center bg-gray-900/95 backdrop-blur-xl border border-gray-700/80 rounded-2xl shadow-2xl px-3.5 py-2.5 space-x-2.5">
        <Search className="w-4 h-4 text-gray-400 flex-shrink-0" />

        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => results.length > 0 && setIsOpen(true)}
          placeholder="Search any street, underpass, city or destination..."
          className="w-full bg-transparent text-xs text-white placeholder-gray-500 focus:outline-none"
        />

        {loading && <Loader2 className="w-3.5 h-3.5 text-blue-400 animate-spin flex-shrink-0" />}

        {query && (
          <button
            onClick={() => {
              setQuery('');
              setResults([]);
              setIsOpen(false);
            }}
            className="text-gray-400 hover:text-white p-0.5"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}

        <div className="h-4 w-px bg-gray-700" />

        {/* Use GPS Location Button */}
        <button
          onClick={onUseCurrentLocation}
          title="Use My Current GPS Location"
          className="flex items-center space-x-1 text-[11px] font-semibold text-blue-400 hover:text-blue-300 bg-blue-500/10 hover:bg-blue-500/20 px-2.5 py-1 rounded-xl border border-blue-500/30 transition flex-shrink-0"
        >
          <Navigation2 className={`w-3.5 h-3.5 ${isLocating ? 'animate-spin text-amber-400' : ''}`} />
          <span className="hidden sm:inline">{isLocating ? 'Locating...' : 'GPS'}</span>
        </button>
      </div>

      {/* Autocomplete Dropdown */}
      {isOpen && results.length > 0 && (
        <div className="absolute left-0 right-0 mt-2 bg-gray-900/95 backdrop-blur-xl border border-gray-700 rounded-2xl shadow-2xl overflow-hidden divide-y divide-gray-800/80">
          {results.map((item) => (
            <button
              key={item.place_id}
              onClick={() => handleSelect(item)}
              className="w-full text-left p-3 hover:bg-gray-800/80 transition flex items-start space-x-3 text-xs"
            >
              <MapPin className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" />
              <div>
                <div className="font-bold text-gray-200">
                  {item.display_name.split(',')[0]}
                </div>
                <div className="text-[11px] text-gray-400 line-clamp-1">
                  {item.display_name}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
