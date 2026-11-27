import type { IncidentStatus } from '../types';

/**
 * TrustGrid Mathematical Credibility Engine
 * Formula: C = 100 * (0.40 * V + 0.25 * P + 0.20 * F + 0.15 * R)
 */
export function calculateTrustGridScore(
  confirmations: number,
  rejections: number,
  verifierDistanceMeters: number = 100,
  lastConfirmedAt: string,
  reporterReputation: number = 0.6
): { score: number; status: IncidentStatus } {
  // 1. Verification Ratio (V) - Normalized [0, 1]
  const totalVotes = confirmations + rejections;
  const rawV = (confirmations - rejections) / (totalVotes + 1);
  const v = Math.max(0, Math.min(1, rawV));

  // 2. Proximity Score (P) - High within 200m, decays to 0 at 1000m
  const p = Math.max(0, Math.min(1, 1 - (verifierDistanceMeters / 1000)));

  // 3. Freshness Score (F) - Exponential time-decay with 30-minute half-life (lambda = 0.023)
  const elapsedMinutes = Math.max(0, (Date.now() - new Date(lastConfirmedAt).getTime()) / 60000);
  const f = Math.exp(-0.023 * elapsedMinutes);

  // 4. Reporter Reputation Score (R) - Normalized [0, 1]
  const r = Math.max(0, Math.min(1, reporterReputation));

  // Composite TrustGrid Score
  const rawScore = 100 * (0.40 * v + 0.25 * p + 0.20 * f + 0.15 * r);
  const score = Math.round(Math.max(5, Math.min(100, rawScore)));

  // State Transition Thresholds
  let status: IncidentStatus = 'UNVERIFIED';
  if (score >= 70) {
    status = 'RESTRICTED';
  } else if (score >= 35) {
    status = 'CAUTION';
  }

  return { score, status };
}
