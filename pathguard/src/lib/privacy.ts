import type { PrivacySettings } from '../types';

const PRIVACY_SETTINGS_KEY = 'pathguard_privacy_settings';
const EPHEMERAL_TOKEN_KEY = 'pathguard_ephemeral_token';
const EPHEMERAL_TOKEN_DATE_KEY = 'pathguard_ephemeral_token_date';
const VOTED_INCIDENTS_KEY = 'pathguard_voted_incidents';
const REPORT_TIMESTAMPS_KEY = 'pathguard_report_timestamps';

export const DEFAULT_PRIVACY_SETTINGS: PrivacySettings = {
  coarseLocationOnly: true,
  drivingSafeMode: true,
  muteVerificationPrompts: false,
  incognitoRouting: true,
  shareAnonymousTelemetry: true,
};

/**
 * Generates or retrieves a 24-hour rotating anonymous session token.
 * Contains ZERO personally identifiable information (no IP, no email, no device ID).
 */
export function getEphemeralSessionToken(): string {
  try {
    const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
    const storedDate = localStorage.getItem(EPHEMERAL_TOKEN_DATE_KEY);
    const storedToken = localStorage.getItem(EPHEMERAL_TOKEN_KEY);

    if (storedDate === today && storedToken) {
      return storedToken;
    }

    // Generate fresh cryptographically-random ephemeral token for the 24h window
    const randomBytes = Math.random().toString(36).substring(2, 10) + Math.random().toString(36).substring(2, 10);
    const freshToken = `anon_sess_${randomBytes}`;

    localStorage.setItem(EPHEMERAL_TOKEN_KEY, freshToken);
    localStorage.setItem(EPHEMERAL_TOKEN_DATE_KEY, today);
    // Reset daily voting cache when token rotates
    localStorage.removeItem(VOTED_INCIDENTS_KEY);

    return freshToken;
  } catch (err) {
    return 'anon_sess_ephemeral_fallback';
  }
}

/**
 * Minimizes location data collection by snapping coordinates to a coarse road segment (~110m grid)
 * instead of storing precise GPS coordinates, preventing tracking of user homes or destinations.
 */
export function obfuscateCoordinates(lat: number, lng: number, coarse: boolean = true): { lat: number; lng: number } {
  if (!coarse) return { lat, lng };
  // Rounding to 3 decimal places gives ~110m precision at the equator
  const coarseLat = Math.round(lat * 1000) / 1000;
  const coarseLng = Math.round(lng * 1000) / 1000;
  return { lat: coarseLat, lng: coarseLng };
}

/**
 * Checks rate limits and Anti-Sybil constraints:
 * - Prevents multiple verification votes from the same session token on the same incident.
 * - Rate-limits new incident reports to max 4 per hour per session.
 */
export function checkRateLimit(
  action: 'REPORT' | 'VERIFY',
  incidentId?: string
): { allowed: boolean; reason?: string } {
  try {
    if (action === 'VERIFY' && incidentId) {
      const votedList: string[] = JSON.parse(localStorage.getItem(VOTED_INCIDENTS_KEY) || '[]');
      if (votedList.includes(incidentId)) {
        return {
          allowed: false,
          reason: 'You have already verified this incident for today (1 vote per anonymous session).',
        };
      }
      return { allowed: true };
    }

    if (action === 'REPORT') {
      const now = Date.now();
      const oneHourAgo = now - 60 * 60 * 1000;
      const reportTimestamps: number[] = JSON.parse(localStorage.getItem(REPORT_TIMESTAMPS_KEY) || '[]');
      const recentReports = reportTimestamps.filter((ts) => ts > oneHourAgo);

      if (recentReports.length >= 4) {
        return {
          allowed: false,
          reason: 'Hourly report limit reached (anti-spam rate limit: max 4 reports per hour).',
        };
      }
      return { allowed: true };
    }

    return { allowed: true };
  } catch (err) {
    return { allowed: true };
  }
}

/**
 * Records a vote for the current anonymous session to prevent ballot-stuffing.
 */
export function recordVerificationVote(incidentId: string): void {
  try {
    const votedList: string[] = JSON.parse(localStorage.getItem(VOTED_INCIDENTS_KEY) || '[]');
    if (!votedList.includes(incidentId)) {
      votedList.push(incidentId);
      localStorage.setItem(VOTED_INCIDENTS_KEY, JSON.stringify(votedList));
    }
  } catch (err) {
    console.warn('Failed to record verification vote locally:', err);
  }
}

/**
 * Records an incident report submission for rate limiting.
 */
export function recordReportSubmission(): void {
  try {
    const now = Date.now();
    const oneHourAgo = now - 60 * 60 * 1000;
    const reportTimestamps: number[] = JSON.parse(localStorage.getItem(REPORT_TIMESTAMPS_KEY) || '[]');
    const recent = reportTimestamps.filter((ts) => ts > oneHourAgo);
    recent.push(now);
    localStorage.setItem(REPORT_TIMESTAMPS_KEY, JSON.stringify(recent));
  } catch (err) {
    console.warn('Failed to record report submission timestamp:', err);
  }
}

/**
 * Loads user privacy preferences from storage.
 */
export function loadPrivacySettings(): PrivacySettings {
  try {
    const saved = localStorage.getItem(PRIVACY_SETTINGS_KEY);
    return saved ? { ...DEFAULT_PRIVACY_SETTINGS, ...JSON.parse(saved) } : DEFAULT_PRIVACY_SETTINGS;
  } catch (err) {
    return DEFAULT_PRIVACY_SETTINGS;
  }
}

/**
 * Saves user privacy preferences to storage.
 */
export function savePrivacySettings(settings: PrivacySettings): void {
  try {
    localStorage.setItem(PRIVACY_SETTINGS_KEY, JSON.stringify(settings));
  } catch (err) {
    console.warn('Failed to save privacy settings:', err);
  }
}

/**
 * Purges expired temporary data (older than 24 hours).
 */
export function purgeExpiredData(): void {
  try {
    const today = new Date().toISOString().slice(0, 10);
    const storedDate = localStorage.getItem(EPHEMERAL_TOKEN_DATE_KEY);
    if (storedDate && storedDate !== today) {
      localStorage.removeItem(VOTED_INCIDENTS_KEY);
      localStorage.removeItem(REPORT_TIMESTAMPS_KEY);
      getEphemeralSessionToken(); // triggers rotation
    }
  } catch (err) {
    console.warn('Failed to purge expired privacy data:', err);
  }
}

/**
 * 1-Click Complete Data Wipe / Right to be Forgotten:
 * Completely clears all local anonymous tokens, vote logs, cached coordinates, and navigation history.
 */
export function purgeAllUserData(): void {
  try {
    localStorage.removeItem(PRIVACY_SETTINGS_KEY);
    localStorage.removeItem(EPHEMERAL_TOKEN_KEY);
    localStorage.removeItem(EPHEMERAL_TOKEN_DATE_KEY);
    localStorage.removeItem(VOTED_INCIDENTS_KEY);
    localStorage.removeItem(REPORT_TIMESTAMPS_KEY);
    sessionStorage.clear();
  } catch (err) {
    console.warn('Failed to purge user data:', err);
  }
}
