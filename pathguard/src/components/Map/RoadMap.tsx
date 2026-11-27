import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import type { Incident, RouteOption } from '../../types';
import { AlertCircle, CheckCircle, Navigation, Layers } from 'lucide-react';

interface RoadMapProps {
  incidents: Incident[];
  routes: RouteOption[];
  onSelectIncident: (incident: Incident) => void;
}

type MapLayerType = 'google_hybrid' | 'google_roadmap' | 'google_terrain' | 'dark_matter';

function MapViewController({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, 13);
  }, [center, map]);
  return null;
}

function createCustomMarker(status: string, category: string, confidence: number) {
  let color = '#f59e0b';
  let pulseClass = 'marker-pulse-yellow';

  if (status === 'RESTRICTED') {
    color = '#ef4444';
    pulseClass = 'marker-pulse-red';
  } else if (status === 'UNVERIFIED') {
    color = '#eab308';
    pulseClass = '';
  }

  const iconHtml = `
    <div class="relative flex items-center justify-center">
      <div class="absolute w-8 h-8 rounded-full ${pulseClass}" style="background-color: ${color}; opacity: 0.35;"></div>
      <div class="relative w-7 h-7 rounded-full shadow-lg flex items-center justify-center border-2 border-white text-xs font-bold" style="background-color: ${color}; color: #ffffff;">
        ${category === 'WATERLOGGING' ? '🌊' : category === 'ACCIDENT' ? '💥' : '⚠️'}
      </div>
      <div class="absolute -bottom-4 bg-gray-900 border border-gray-700 text-[10px] text-gray-200 px-1 py-0.2 rounded shadow">
        ${confidence}%
      </div>
    </div>
  `;

  return L.divIcon({
    html: iconHtml,
    className: 'custom-leaflet-marker',
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  });
}

export const RoadMap: React.FC<RoadMapProps> = ({
  incidents,
  routes,
  onSelectIncident,
}) => {
  const defaultCenter: [number, number] = [12.9344, 77.6322];
  const [activeMapLayer, setActiveMapLayer] = useState<MapLayerType>('google_hybrid');
  const [isLayerMenuOpen, setIsLayerMenuOpen] = useState(false);

  const activeIncidents = incidents.filter((i) => i.status !== 'RESOLVED');

  // Google Maps and Dark Matter Tile Providers
  const mapTileUrls = {
    google_hybrid: {
      url: 'https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}',
      attribution: '&copy; Google Maps Satellite & Hybrid Imagery',
      name: 'Google Satellite Hybrid',
    },
    google_roadmap: {
      url: 'https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}',
      attribution: '&copy; Google Maps Standard Roadmap',
      name: 'Google Roadmap',
    },
    google_terrain: {
      url: 'https://mt1.google.com/vt/lyrs=p&x={x}&y={y}&z={z}',
      attribution: '&copy; Google Maps Terrain & Elevation',
      name: 'Google Terrain',
    },
    dark_matter: {
      url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
      attribution: '&copy; CartoDB Dark Matter &copy; OpenStreetMap',
      name: 'Dark Matter (Night Ops)',
    },
  };

  return (
    <div className="relative w-full h-[calc(100vh-140px)] rounded-xl overflow-hidden border border-gray-800 shadow-2xl">
      <MapContainer
        center={defaultCenter}
        zoom={13}
        scrollWheelZoom={true}
        className="w-full h-full z-10"
      >
        <MapViewController center={defaultCenter} />

        {/* Dynamic Tile Layer (Google Maps vs Dark Matter) */}
        <TileLayer
          key={activeMapLayer}
          attribution={mapTileUrls[activeMapLayer].attribution}
          url={mapTileUrls[activeMapLayer].url}
          maxZoom={20}
        />

        {/* Dynamic Route Polylines */}
        {routes.map((route) => {
          const isBlocked = route.risk_level === 'BLOCKED';
          const isRecommended = route.is_recommended;

          return (
            <Polyline
              key={route.id}
              positions={route.coordinates}
              pathOptions={{
                color: isBlocked ? '#ef4444' : isRecommended ? '#10b981' : '#3b82f6',
                weight: isRecommended ? 6 : 4,
                opacity: isBlocked ? 0.7 : 0.9,
                dashArray: isBlocked ? '8, 8' : undefined,
              }}
            >
              <Popup>
                <div className="p-2 text-xs text-gray-900 font-sans">
                  <p className="font-bold">{route.name}</p>
                  <p>Distance: {route.distance_km} km</p>
                  <p>Est. Time: {route.estimated_time_mins} mins</p>
                  <span
                    className={`inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-semibold text-white ${
                      isBlocked
                        ? 'bg-red-600'
                        : isRecommended
                        ? 'bg-emerald-600'
                        : 'bg-blue-600'
                    }`}
                  >
                    {isBlocked ? 'ROUTE BLOCKED' : isRecommended ? 'RECOMMENDED ROUTE' : 'ALTERNATIVE'}
                  </span>
                </div>
              </Popup>
            </Polyline>
          );
        })}

        {/* Hazard Markers */}
        {activeIncidents.map((incident) => (
          <Marker
            key={incident.id}
            position={[incident.latitude, incident.longitude]}
            icon={createCustomMarker(
              incident.status,
              incident.category,
              incident.confidence_score
            )}
            eventHandlers={{
              click: () => onSelectIncident(incident),
            }}
          >
            <Popup>
              <div className="p-1 min-w-[200px] text-gray-900 font-sans">
                <div className="flex items-center justify-between border-b pb-1 mb-1">
                  <span className="font-bold text-xs uppercase">{incident.category}</span>
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                      incident.status === 'RESTRICTED'
                        ? 'bg-red-100 text-red-800'
                        : incident.status === 'CAUTION'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}
                  >
                    {incident.status}
                  </span>
                </div>
                <p className="text-xs font-semibold">{incident.title}</p>
                <p className="text-[11px] text-gray-600 mt-1">{incident.description}</p>
                <div className="mt-2 pt-1 border-t flex justify-between items-center text-[11px]">
                  <span>TrustGrid: <strong>{incident.confidence_score}%</strong></span>
                  <button
                    onClick={() => onSelectIncident(incident)}
                    className="bg-blue-600 text-white px-2 py-1 rounded text-[10px] hover:bg-blue-700 font-medium"
                  >
                    Verify / Details
                  </button>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* Google Map Layer Switcher Widget (Top Right) */}
      <div className="absolute top-4 right-4 z-20">
        <div className="relative">
          <button
            onClick={() => setIsLayerMenuOpen(!isLayerMenuOpen)}
            className="flex items-center space-x-1.5 bg-gray-900/90 hover:bg-gray-800 text-white px-3 py-2 rounded-xl border border-gray-700 shadow-xl backdrop-blur-md text-xs font-semibold transition"
          >
            <Layers className="w-4 h-4 text-cyan-400" />
            <span>Map Layer: {mapTileUrls[activeMapLayer].name}</span>
          </button>

          {isLayerMenuOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-gray-900/95 border border-gray-700 rounded-xl shadow-2xl p-1.5 space-y-1 backdrop-blur-xl">
              {(Object.keys(mapTileUrls) as MapLayerType[]).map((layerKey) => (
                <button
                  key={layerKey}
                  onClick={() => {
                    setActiveMapLayer(layerKey);
                    setIsLayerMenuOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition flex items-center justify-between ${
                    activeMapLayer === layerKey
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-300 hover:bg-gray-800'
                  }`}
                >
                  <span>{mapTileUrls[layerKey].name}</span>
                  {activeMapLayer === layerKey && <CheckCircle className="w-3.5 h-3.5" />}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Floating Route Status Card (Top Left) */}
      <div className="absolute top-4 left-4 z-20 max-w-sm bg-gray-900/90 backdrop-blur-md p-3.5 rounded-xl border border-gray-700 shadow-xl text-xs">
        <div className="flex items-center space-x-2 text-emerald-400 font-semibold mb-1">
          <Navigation className="w-4 h-4" />
          <span>Active Adaptive Navigation</span>
        </div>
        <p className="text-gray-300 font-medium">Silk Board Junction ➔ Indiranagar</p>

        <div className="mt-2.5 space-y-2">
          {routes.map((r) => (
            <div
              key={r.id}
              className={`p-2 rounded-lg border ${
                r.is_recommended
                  ? 'bg-emerald-950/40 border-emerald-500/40'
                  : r.risk_level === 'BLOCKED'
                  ? 'bg-red-950/40 border-red-500/40 opacity-75'
                  : 'bg-gray-800 border-gray-700'
              }`}
            >
              <div className="flex items-center justify-between font-semibold">
                <span className={r.is_recommended ? 'text-emerald-300' : 'text-gray-300'}>
                  {r.name}
                </span>
                <span className="text-gray-400">{r.distance_km} km • {r.estimated_time_mins}m</span>
              </div>
              {r.hazards_avoided.length > 0 && (
                <div className="flex items-center space-x-1 mt-1 text-[11px] text-emerald-400">
                  <CheckCircle className="w-3.5 h-3.5" />
                  <span>{r.hazards_avoided[0]}</span>
                </div>
              )}
              {r.risk_level === 'BLOCKED' && (
                <div className="flex items-center space-x-1 mt-1 text-[11px] text-red-400">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>Flooded underpass avoided by routing engine</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
