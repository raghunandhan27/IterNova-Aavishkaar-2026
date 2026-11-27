import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import type { Incident, RouteOption, NavigationPoint } from '../../types';
import { Layers } from 'lucide-react';

interface RoadMapProps {
  center: [number, number];
  incidents: Incident[];
  routes: RouteOption[];
  onSelectIncident: (incident: Incident) => void;
  onMapClick?: (lat: number, lng: number) => void;
  origin?: NavigationPoint | null;
  destination?: NavigationPoint | null;
  activeRouteIndex?: number;
}

type MapLayerType = 'google_hybrid' | 'google_roadmap' | 'google_terrain' | 'dark_matter';

function MapViewController({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo(center, 13, { duration: 1.5 });
  }, [center, map]);
  return null;
}

function MapRouteFitter({
  routes,
  destination,
}: {
  routes: RouteOption[];
  destination?: NavigationPoint | null;
}) {
  const map = useMap();
  useEffect(() => {
    if (destination && routes.length > 0) {
      const allPoints: [number, number][] = routes.flatMap((r) => r.coordinates);
      if (allPoints.length > 1) {
        const bounds = L.latLngBounds(allPoints);
        map.fitBounds(bounds, { padding: [60, 60], maxZoom: 15, duration: 1.2 });
      }
    }
  }, [routes, destination, map]);
  return null;
}

function MapClickHandler({ onMapClick }: { onMapClick?: (lat: number, lng: number) => void }) {
  useMapEvents({
    click: (e) => {
      if (onMapClick) {
        onMapClick(e.latlng.lat, e.latlng.lng);
      }
    },
  });
  return null;
}

function getCategoryEmoji(category: string): string {
  switch (category) {
    case 'WATERLOGGING': return '🌊';
    case 'ACCIDENT': return '💥';
    case 'HEAVY_RAIN': return '🌧️';
    case 'ROAD_BLOCKAGE': return '🚧';
    case 'CONSTRUCTION': return '🏗️';
    case 'FIRE': return '🔥';
    case 'TRAFFIC': return '🚦';
    case 'POTHOLE': return '🕳️';
    default: return '⚠️';
  }
}

function createCustomMarker(status: string, category: string, confidence: number) {
  let color = '#f59e0b';
  let pulseClass = 'marker-pulse-yellow';

  if (status === 'CONFIRMED') {
    color = '#ef4444';
    pulseClass = 'marker-pulse-red';
  } else if (status === 'PARTIALLY_CONFIRMED') {
    color = '#f59e0b';
    pulseClass = 'marker-pulse-yellow';
  } else if (status === 'UNDER_VERIFICATION') {
    color = '#3b82f6';
    pulseClass = 'marker-pulse-yellow';
  } else {
    color = '#eab308';
    pulseClass = '';
  }

  const emoji = getCategoryEmoji(category);

  const iconHtml = `
    <div class="relative flex items-center justify-center">
      <div class="absolute w-8 h-8 rounded-full ${pulseClass}" style="background-color: ${color}; opacity: 0.35;"></div>
      <div class="relative w-7 h-7 rounded-full shadow-lg flex items-center justify-center border-2 border-white text-xs font-bold" style="background-color: ${color}; color: #ffffff;">
        ${emoji}
      </div>
      <div class="absolute -bottom-4 bg-gray-900 border border-gray-700 text-[10px] text-gray-200 px-1 py-0.2 rounded shadow font-mono">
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

function createStartMarker() {
  const iconHtml = `
    <div class="relative flex items-center justify-center">
      <div class="absolute w-8 h-8 rounded-full bg-emerald-500 animate-ping opacity-40"></div>
      <div class="relative w-8 h-8 rounded-full bg-emerald-600 border-2 border-white shadow-2xl flex items-center justify-center text-sm">
        🚗
      </div>
    </div>
  `;
  return L.divIcon({
    html: iconHtml,
    className: 'custom-leaflet-marker',
    iconSize: [32, 32],
    iconAnchor: [16, 16],
  });
}

function createDestinationMarker() {
  const iconHtml = `
    <div class="relative flex items-center justify-center">
      <div class="absolute w-10 h-10 rounded-full bg-red-500 animate-ping opacity-40"></div>
      <div class="relative w-9 h-9 rounded-full bg-rose-600 border-2 border-white shadow-2xl flex items-center justify-center text-base">
        🏁
      </div>
    </div>
  `;
  return L.divIcon({
    html: iconHtml,
    className: 'custom-leaflet-marker',
    iconSize: [36, 36],
    iconAnchor: [18, 18],
  });
}

export const RoadMap: React.FC<RoadMapProps> = ({
  center,
  incidents,
  routes,
  onSelectIncident,
  onMapClick,
  origin,
  destination,
}) => {
  const [activeMapLayer, setActiveMapLayer] = useState<MapLayerType>('google_hybrid');
  const [isLayerMenuOpen, setIsLayerMenuOpen] = useState(false);

  const activeIncidents = incidents.filter(
    (i) => i.status !== 'RESOLVED_EXPIRED' && i.status !== 'REJECTED_FALSE'
  );

  const mapTileUrls = {
    google_hybrid: {
      url: 'https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}',
      attribution: '&copy; Google Maps Satellite & Hybrid',
      name: 'Google Satellite Hybrid',
    },
    google_roadmap: {
      url: 'https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}',
      attribution: '&copy; Google Maps Street View',
      name: 'Google Roadmap',
    },
    google_terrain: {
      url: 'https://mt1.google.com/vt/lyrs=p&x={x}&y={y}&z={z}',
      attribution: '&copy; Google Maps Terrain',
      name: 'Google Terrain',
    },
    dark_matter: {
      url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
      attribution: '&copy; CartoDB &copy; OpenStreetMap',
      name: 'Dark Matter (Night Ops)',
    },
  };

  return (
    <div className="relative w-full h-[calc(100vh-140px)] rounded-2xl overflow-hidden border border-gray-800 shadow-2xl">
      <MapContainer
        center={center}
        zoom={13}
        scrollWheelZoom={true}
        className="w-full h-full z-10"
      >
        <MapViewController center={center} />
        <MapRouteFitter routes={routes} destination={destination} />
        <MapClickHandler onMapClick={onMapClick} />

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
                opacity: isBlocked ? 0.75 : 0.9,
                dashArray: isBlocked ? '8, 8' : undefined,
              }}
            >
              <Popup>
                <div className="p-2 text-xs text-gray-900 font-sans">
                  <p className="font-bold">{route.name}</p>
                  <p>Distance: {route.distance_km} km</p>
                  <p>Estimated Time: {route.estimated_time_mins} mins</p>
                  {route.hazards_along_route.length > 0 && (
                    <div className="mt-1 text-red-600 font-semibold">
                      ⚠️ {route.hazards_along_route.length} hazards affecting path
                    </div>
                  )}
                </div>
              </Popup>
            </Polyline>
          );
        })}

        {/* Origin / Starting Point Marker */}
        {origin && (
          <Marker position={[origin.lat, origin.lng]} icon={createStartMarker()}>
            <Popup>
              <div className="p-1 min-w-[160px] text-gray-900 font-sans text-xs">
                <span className="font-bold text-emerald-700">🚗 Starting Point</span>
                <p className="text-gray-700 mt-0.5">{origin.name}</p>
              </div>
            </Popup>
          </Marker>
        )}

        {/* Destination Marker */}
        {destination && (
          <Marker position={[destination.lat, destination.lng]} icon={createDestinationMarker()}>
            <Popup>
              <div className="p-1 min-w-[180px] text-gray-900 font-sans text-xs">
                <span className="font-bold text-rose-700">🏁 Destination</span>
                <p className="text-gray-800 font-medium mt-0.5">{destination.name}</p>
              </div>
            </Popup>
          </Marker>
        )}

        {/* Incident Markers */}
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
                      incident.status === 'CONFIRMED'
                        ? 'bg-red-100 text-red-800'
                        : incident.status === 'PARTIALLY_CONFIRMED'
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
                    Verify Incident
                  </button>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* Layer Switcher */}
      <div className="absolute top-4 right-4 z-20">
        <div className="relative">
          <button
            onClick={() => setIsLayerMenuOpen(!isLayerMenuOpen)}
            className="flex items-center space-x-1.5 bg-gray-900/90 hover:bg-gray-800 text-white px-3 py-2 rounded-xl border border-gray-700 shadow-xl backdrop-blur-md text-xs font-semibold transition"
          >
            <Layers className="w-4 h-4 text-cyan-400" />
            <span className="hidden sm:inline">{mapTileUrls[activeMapLayer].name}</span>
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
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition ${
                    activeMapLayer === layerKey
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-300 hover:bg-gray-800'
                  }`}
                >
                  {mapTileUrls[layerKey].name}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
