import type { IncidentCategory, IncidentStatus } from '../types';

export interface TrustGridInput {
  category: IncidentCategory;
  severityLevel: number;
  confirmations: number;
  rejections: number;
  partialConfirmations: number;
  duplicateReports: number;
  verifierDistanceMeters?: number;
  isApproaching?: boolean;
  lastConfirmedAt: string;
  reporterReputation?: number;
}

export interface TrustGridResult {
  score: number;
  status: IncidentStatus;
  precautionaryWarning: boolean;
  shouldRecalculateRoutes: boolean;
  explanation: string;
}

/**
 * Intelligent Multi-Signal TrustGrid Verification Engine
 * Implements the 7-tier verification lifecycle and dynamic safety triggers.
 */
export function evaluateIncidentTrustGrid(input: TrustGridInput): TrustGridResult {
  const {
    category,
    severityLevel,
    confirmations,
    rejections,
    partialConfirmations,
    duplicateReports = 1,
    verifierDistanceMeters = 100,
    isApproaching = true,
    lastConfirmedAt,
    reporterReputation = 0.6,
  } = input;

  // 1. Verification Ratio (V) with partial-confirmation damping
  const totalVotes = confirmations + rejections + partialConfirmations;
  const netPositive = confirmations + (0.5 * partialConfirmations) - (1.2 * rejections);
  const rawV = netPositive / (totalVotes + 1);
  const v = Math.max(0, Math.min(1, rawV));

  // 2. Proximity & Travel Vector Score (P)
  // Distance penalty + approaching bonus
  const distanceScore = Math.max(0, Math.min(1, 1 - (verifierDistanceMeters / 1200)));
  const approachBonus = isApproaching ? 1.0 : 0.7;
  const p = distanceScore * approachBonus;

  // 3. Freshness Decay (F) with 30-minute half-life (lambda = 0.023)
  const elapsedMinutes = Math.max(0, (Date.now() - new Date(lastConfirmedAt).getTime()) / 60000);
  const f = Math.exp(-0.023 * elapsedMinutes);

  // 4. Reporter Reputation & Duplicate Aggregation (R)
  const duplicateMultiplier = Math.min(1.0, 0.4 + (duplicateReports * 0.15));
  const r = Math.min(1.0, reporterReputation * duplicateMultiplier);

  // Composite Credibility Formula
  const rawScore = 100 * (0.35 * v + 0.25 * p + 0.25 * f + 0.15 * r);
  const score = Math.round(Math.max(0, Math.min(100, rawScore)));

  // Critical Safety Override: FIRE or MAJOR ACCIDENT (Severity >= 4)
  // Immediately issues precautionary safety warning without waiting for community consensus
  const isUrgentHazard = (category === 'FIRE' || category === 'ACCIDENT') && severityLevel >= 4;
  const precautionaryWarning = isUrgentHazard && score < 70;

  // 7-Tier Lifecycle State Machine Transitions
  let status: IncidentStatus = 'NEWLY_REPORTED';
  let shouldRecalculateRoutes = false;
  let explanation = '';

  if (elapsedMinutes > 180 && confirmations === 0) {
    status = 'RESOLVED_EXPIRED';
    explanation = 'Incident expired after 3 hours without active confirmations.';
  } else if (rejections >= 3 && rejections > confirmations * 2) {
    status = 'REJECTED_FALSE';
    explanation = 'Identified as a false or disputed report by multiple commuters.';
  } else if (score >= 70 || (confirmations >= 3 && rejections === 0)) {
    status = 'CONFIRMED';
    shouldRecalculateRoutes = true;
    explanation = 'Community-verified by multiple independent approaching commuters.';
  } else if (score >= 45 || partialConfirmations >= 2) {
    status = 'PARTIALLY_CONFIRMED';
    shouldRecalculateRoutes = severityLevel >= 4;
    explanation = 'Road is partially affected; slow traffic or minor obstruction.';
  } else if (totalVotes > 0) {
    status = 'UNDER_VERIFICATION';
    shouldRecalculateRoutes = precautionaryWarning;
    explanation = 'Active in-app verification survey in progress with nearby drivers.';
  } else if (elapsedMinutes > 10) {
    status = 'AWAITING_VERIFICATION';
    explanation = 'Waiting for nearby drivers to pass through and confirm.';
  } else {
    status = 'NEWLY_REPORTED';
    shouldRecalculateRoutes = precautionaryWarning;
    explanation = 'Recently reported citizen complaint.';
  }

  // Precautionary warning forces rerouting even during initial verification
  if (precautionaryWarning) {
    shouldRecalculateRoutes = true;
    explanation = 'Urgent life-safety warning: precautionary bypass engaged.';
  }

  return {
    score,
    status,
    precautionaryWarning,
    shouldRecalculateRoutes,
    explanation,
  };
}
