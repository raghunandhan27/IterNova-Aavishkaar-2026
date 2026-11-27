import type { Incident, IncidentCategory } from '../types';
import { calculateDistanceMeters } from './routing';

/**
 * Spatial Incident Deduplication and Clustering Engine
 * Groups multiple citizen complaints within proximity (e.g. 150m) of the same category
 * into a single unified incident cluster rather than cluttering the map.
 */
export function clusterIncidents(
  rawIncidents: Incident[],
  clusteringRadiusMeters: number = 150
): Incident[] {
  const clustered: Incident[] = [];
  const processedIds = new Set<string>();

  // Sort by report timestamp descending (newest first)
  const sorted = [...rawIncidents].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );

  for (let i = 0; i < sorted.length; i++) {
    const current = sorted[i];
    if (processedIds.has(current.id)) continue;

    // Start a new cluster with this incident as primary
    const cluster = { ...current };
    processedIds.add(current.id);

    let duplicateCount = 0;
    let extraConfirms = 0;
    let extraRejects = 0;

    // Search for near duplicates in the remaining list
    for (let j = i + 1; j < sorted.length; j++) {
      const candidate = sorted[j];
      if (processedIds.has(candidate.id)) continue;

      // Check category match and geographical proximity
      const isSameCategory = candidate.category === current.category;
      const distance = calculateDistanceMeters(
        current.latitude,
        current.longitude,
        candidate.latitude,
        candidate.longitude
      );

      if (isSameCategory && distance <= clusteringRadiusMeters) {
        duplicateCount += 1;
        extraConfirms += candidate.confirmations_count;
        extraRejects += candidate.rejections_count;
        processedIds.add(candidate.id);
      }
    }

    if (duplicateCount > 0) {
      cluster.duplicate_reports_count = (cluster.duplicate_reports_count || 1) + duplicateCount;
      cluster.confirmations_count += extraConfirms;
      cluster.rejections_count += extraRejects;
      cluster.title = `${cluster.title} (${cluster.duplicate_reports_count} reports merged)`;
    }

    clustered.push(cluster);
  }

  return clustered;
}

/**
 * Category-Specific Dynamic In-App Verification Questions
 */
export function getCategoryVerificationQuestions(category: IncidentCategory): {
  question: string;
  subtext: string;
} {
  switch (category) {
    case 'WATERLOGGING':
      return {
        question: 'Is there waterlogging or flash flooding at this underpass?',
        subtext: 'Can passenger cars pass, or is water depth exceeding wheel height?',
      };
    case 'ACCIDENT':
      return {
        question: 'Is the reported accident still obstructing traffic lanes?',
        subtext: 'Are emergency services clearing the road or is it fully blocked?',
      };
    case 'ROAD_BLOCKAGE':
      return {
        question: 'Is the road blockage (fallen tree, barrier, debris) still active?',
        subtext: 'Can two-wheelers or light vehicles squeeze through?',
      };
    case 'HEAVY_RAIN':
      return {
        question: 'Is zero-visibility heavy rainfall currently affecting this corridor?',
        subtext: 'Is traffic moving normally or reduced to a crawl?',
      };
    case 'CONSTRUCTION':
      return {
        question: 'Is the construction barricade still restricting lanes?',
        subtext: 'Are detour signs directing traffic?',
      };
    case 'FIRE':
      return {
        question: 'URGENT: Is smoke or active fire visible near this road segment?',
        subtext: 'Precautionary bypass is recommended. Can you verify?',
      };
    case 'TRAFFIC':
      return {
        question: 'Is severe bumper-to-bumper standstill traffic still present?',
        subtext: 'Are vehicles moving slowly or completely halted?',
      };
    case 'POTHOLE':
      return {
        question: 'Is the hazardous pothole cluster still dangerous?',
        subtext: 'Has cold-mix asphalt patching been completed?',
      };
    default:
      return {
        question: 'Is this reported road disruption still affecting commuters?',
        subtext: 'Please confirm road passability for approaching drivers.',
      };
  }
}
