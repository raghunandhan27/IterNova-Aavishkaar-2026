import type { GeocodingResult } from '../types';

/**
 * OpenStreetMap Nominatim Geocoding API Service
 * Supports location search, address autocomplete, and reverse geocoding
 */
export async function searchLocations(query: string): Promise<GeocodingResult[]> {
  if (!query || query.trim().length < 3) return [];

  try {
    const encodedQuery = encodeURIComponent(query.trim());
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodedQuery}&limit=5&addressdetails=1`,
      {
        headers: {
          'Accept-Language': 'en',
          'User-Agent': 'PathGuard-DisasterTraffic-Navigator/1.0',
        },
      }
    );

    if (!response.ok) {
      console.warn('Nominatim search error:', response.statusText);
      return [];
    }

    const data: GeocodingResult[] = await response.json();
    return data;
  } catch (err) {
    console.warn('Geocoding search failed:', err);
    return [];
  }
}

/**
 * Reverse geocode coordinates into a human-readable street/area name
 */
export async function reverseGeocode(lat: number, lon: number): Promise<string> {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=16`,
      {
        headers: {
          'Accept-Language': 'en',
          'User-Agent': 'PathGuard-DisasterTraffic-Navigator/1.0',
        },
      }
    );

    if (!response.ok) return `${lat.toFixed(4)}, ${lon.toFixed(4)}`;

    const data = await response.json();
    return data.display_name || `${lat.toFixed(4)}, ${lon.toFixed(4)}`;
  } catch {
    return `${lat.toFixed(4)}, ${lon.toFixed(4)}`;
  }
}
