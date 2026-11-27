import type { Incident, RouteOption } from '../types';

/**
 * Calculate distance in meters between two coordinates using the Haversine formula
 */
export function calculateDistanceMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371e3; // Earth radius in meters
  const phi1 = (lat1 * Math.PI) / 180;
  const phi2 = (lat2 * Math.PI) / 180;
  const deltaPhi = ((lat2 - lat1) * Math.PI) / 180;
  const deltaLambda = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}

/**
 * Detect all incidents lying within proximity of a route path
 */
export function findIncidentsAlongRoute(
  routeCoords: [number, number][],
  incidents: Incident[],
  proximityRadiusMeters: number = 400
): Incident[] {
  const activeHazards = incidents.filter(
    (i) => i.status !== 'RESOLVED_EXPIRED' && i.status !== 'REJECTED_FALSE'
  );

  const affected: Incident[] = [];

  for (const hazard of activeHazards) {
    const isNearRoute = routeCoords.some(([lat, lng]) => {
      const dist = calculateDistanceMeters(lat, lng, hazard.latitude, hazard.longitude);
      return dist <= proximityRadiusMeters;
    });

    if (isNearRoute) {
      affected.push(hazard);
    }
  }

  return affected;
}

/**
 * Generates realistic interpolated route waypoints between start and destination
 */
function interpolateRoutePath(
  start: [number, number],
  dest: [number, number],
  steps: number = 8,
  offsetFactor: number = 0
): [number, number][] {
  const [sLat, sLng] = start;
  const [dLat, dLng] = dest;

  const coords: [number, number][] = [start];

  // Perpendicular vector for realistic road curving / detour
  const dX = dLng - sLng;
  const dY = dLat - sLat;
  const length = Math.sqrt(dX * dX + dY * dY);
  const pX = length > 0 ? -dY / length : 0;
  const pY = length > 0 ? dX / length : 0;

  for (let i = 1; i < steps; i++) {
    const fraction = i / steps;
    // Base linear interpolation
    let lat = sLat + fraction * (dLat - sLat);
    let lng = sLng + fraction * (dLng - sLng);

    // Apply curve / detour offset
    if (offsetFactor !== 0) {
      const curve = Math.sin(fraction * Math.PI); // 0 at ends, max at middle
      lat += pY * curve * offsetFactor;
      lng += pX * curve * offsetFactor;
    }

    coords.push([lat, lng]);
  }

  coords.push(dest);
  return coords;
}

/**
 * Route Engine: Generates dynamic Route A (direct) vs Route B (safe bypass)
 * for ANY start and destination coordinates anywhere on the map!
 */
export function calculateDynamicRoutes(
  incidents: Incident[],
  startCoords: [number, number] = [12.9172, 77.6228], // Default: Silk Board
  destCoords: [number, number] = [12.9515, 77.6380],  // Default: Domlur
  destName: string = 'Destination'
): RouteOption[] {
  const directDistanceKm = Math.max(
    0.8,
    Math.round((calculateDistanceMeters(startCoords[0], startCoords[1], destCoords[0], destCoords[1]) / 1000) * 10) / 10
  );

  // Offset magnitude proportional to distance, capped between 0.005 and 0.03 degrees (~500m to 3km)
  const offsetDeg = Math.min(0.025, Math.max(0.006, directDistanceKm * 0.003));

  // Route A: Direct street corridor
  const routeACoords = interpolateRoutePath(startCoords, destCoords, 8, 0.001);

  // Route B: Safe elevated / alternate bypass corridor detouring hazards
  const routeBCoords = interpolateRoutePath(startCoords, destCoords, 10, offsetDeg);

  // Find incidents along each generated path
  const hazardsOnRouteA = findIncidentsAlongRoute(routeACoords, incidents, 600);
  const hazardsOnRouteB = findIncidentsAlongRoute(routeBCoords, incidents, 600);

  const routeABlocked = hazardsOnRouteA.some(
    (h) => (h.status === 'CONFIRMED' && h.severity_level >= 3) || h.precautionary_warning
  );

  const distA = Math.round(directDistanceKm * 1.08 * 10) / 10;
  const distB = Math.round((directDistanceKm * 1.25 + 0.6) * 10) / 10;

  const timeA = routeABlocked
    ? Math.round(distA * 5.2) // Severe flood delay
    : hazardsOnRouteA.length > 0
    ? Math.round(distA * 3.4)
    : Math.max(4, Math.round(distA * 2.2));

  const timeB = Math.max(6, Math.round(distB * 2.1)); // Fluent bypass

  const routeA: RouteOption = {
    id: 'route-direct',
    name: `Direct Corridor to ${destName.split(',')[0]}`,
    distance_km: distA,
    estimated_time_mins: timeA,
    risk_level: routeABlocked ? 'BLOCKED' : hazardsOnRouteA.length > 0 ? 'HIGH' : 'LOW',
    is_recommended: !routeABlocked && hazardsOnRouteA.length === 0,
    hazards_avoided: [],
    hazards_along_route: hazardsOnRouteA,
    coordinates: routeACoords,
  };

  const routeB: RouteOption = {
    id: 'route-bypass',
    name: routeABlocked || hazardsOnRouteA.length > 0
      ? `Safe Flood-Bypass Route`
      : `Alternate Outer Corridor`,
    distance_km: distB,
    estimated_time_mins: timeB,
    risk_level: hazardsOnRouteB.length > 0 ? 'MEDIUM' : 'LOW',
    is_recommended: routeABlocked || hazardsOnRouteA.length > 0,
    hazards_avoided: routeABlocked
      ? ['Submerged Flood Road Hazard Avoided', ...hazardsOnRouteA.map((h) => `${h.category} at ${h.title}`)]
      : hazardsOnRouteA.map((h) => `${h.category} at ${h.title}`),
    hazards_along_route: hazardsOnRouteB,
    coordinates: routeBCoords,
  };

  return [routeB, routeA];
}
