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
 * Detect all incidents lying within proximity (e.g. 400m) of a route path
 */
export function findIncidentsAlongRoute(
  routeCoords: [number, number][],
  incidents: Incident[],
  proximityRadiusMeters: number = 400
): Incident[] {
  const activeHazards = incidents.filter((i) => i.status !== 'RESOLVED_EXPIRED');

  const affected: Incident[] = [];

  for (const hazard of activeHazards) {
    // Check if hazard is within proximity of ANY waypoint in the route path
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
 * Route Engine: Generates dynamic Route A (direct) vs Route B (bypass)
 * evaluating real incidents along the path.
 */
export function calculateDynamicRoutes(
  incidents: Incident[],
  startCoords: [number, number] = [12.9172, 77.6228], // Silk Board
  destCoords: [number, number] = [12.9515, 77.6380]   // Domlur / Indiranagar
): RouteOption[] {
  // Direct Highway Underpass Corridor (Vulnerable Route)
  const routeACoords: [number, number][] = [
    startCoords,
    [12.9249, 77.6275], // St. John's Junction
    [12.9344, 77.6192], // Koramangala Underpass (Flood Spot)
    [12.9430, 77.6225], // Sony World Signal
    destCoords,
  ];

  // Elevated Flyover / Outer Bypass Corridor (Safe Alternate)
  const routeBCoords: [number, number][] = [
    startCoords,
    [12.9195, 77.6410], // HSR 27th Main
    [12.9310, 77.6495], // Agara Flyover (Elevated)
    [12.9445, 77.6470], // Ejipura Elevated Bypass
    destCoords,
  ];

  // Find incidents along each route
  const hazardsOnRouteA = findIncidentsAlongRoute(routeACoords, incidents, 500);
  const hazardsOnRouteB = findIncidentsAlongRoute(routeBCoords, incidents, 500);

  const routeABlocked = hazardsOnRouteA.some(
    (h) => (h.status === 'CONFIRMED' && h.severity_level >= 3) || h.precautionary_warning
  );

  const routeA: RouteOption = {
    id: 'route-direct',
    name: 'Direct Underpass Highway',
    distance_km: 4.2,
    estimated_time_mins: routeABlocked ? 42 : hazardsOnRouteA.length > 0 ? 25 : 12,
    risk_level: routeABlocked ? 'BLOCKED' : hazardsOnRouteA.length > 0 ? 'HIGH' : 'LOW',
    is_recommended: !routeABlocked && hazardsOnRouteA.length === 0,
    hazards_avoided: [],
    hazards_along_route: hazardsOnRouteA,
    coordinates: routeACoords,
  };

  const routeB: RouteOption = {
    id: 'route-bypass',
    name: 'Elevated Agara Bypass Corridor',
    distance_km: 5.9,
    estimated_time_mins: 16,
    risk_level: hazardsOnRouteB.length > 0 ? 'MEDIUM' : 'LOW',
    is_recommended: routeABlocked || hazardsOnRouteA.length > 0,
    hazards_avoided: routeABlocked
      ? ['Severed Underpass Flooding Avoided']
      : hazardsOnRouteA.map((h) => `${h.category} at ${h.title}`),
    hazards_along_route: hazardsOnRouteB,
    coordinates: routeBCoords,
  };

  return [routeB, routeA];
}
