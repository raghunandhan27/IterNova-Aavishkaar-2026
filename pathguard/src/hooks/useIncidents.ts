import { useState, useEffect } from 'react';
import type { Incident, IncidentCategory, IncidentStatus, RerouteAlertData } from '../types';
import { INITIAL_DEMO_INCIDENTS } from '../data/mockIncidents';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { evaluateIncidentTrustGrid } from '../lib/trustgrid';
import { clusterIncidents } from '../lib/incidentClustering';
import { purgeExpiredData } from '../lib/privacy';

export function useIncidents() {
  const [incidents, setIncidents] = useState<Incident[]>(() => {
    purgeExpiredData();
    const saved = localStorage.getItem('pathguard_incidents');
    return saved ? JSON.parse(saved) : INITIAL_DEMO_INCIDENTS;
  });

  const [activeRerouteAlert, setActiveRerouteAlert] = useState<RerouteAlertData | null>(null);

  // Sync with localStorage
  useEffect(() => {
    localStorage.setItem('pathguard_incidents', JSON.stringify(incidents));
  }, [incidents]);

  // Connect to Supabase Realtime if configured
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    supabase
      .from('incidents')
      .select('*')
      .neq('status', 'RESOLVED_EXPIRED')
      .then(({ data, error }) => {
        if (!error && data && data.length > 0) {
          setIncidents(data as Incident[]);
        }
      });

    const channel = supabase
      .channel('realtime:incidents')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'incidents' },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            setIncidents((prev) => [payload.new as Incident, ...prev]);
          } else if (payload.eventType === 'UPDATE') {
            setIncidents((prev) =>
              prev.map((item) =>
                item.id === payload.new.id ? (payload.new as Incident) : item
              )
            );
          } else if (payload.eventType === 'DELETE') {
            setIncidents((prev) =>
              prev.filter((item) => item.id === payload.old.id)
            );
          }
        }
      )
      .subscribe();

    return () => {
      if (supabase) {
        supabase.removeChannel(channel);
      }
    };
  }, []);

  // Action: Add new report (with immediate deduplication & clustering)
  const addIncident = async (newReport: {
    category: IncidentCategory;
    title: string;
    description: string;
    latitude: number;
    longitude: number;
    severity_level: number;
    photo_url?: string;
  }) => {
    const isUrgent = (newReport.category === 'FIRE' || newReport.category === 'ACCIDENT') && newReport.severity_level >= 4;

    const freshIncident: Incident = {
      id: 'inc-' + Date.now(),
      category: newReport.category,
      title: newReport.title,
      description: newReport.description,
      latitude: newReport.latitude,
      longitude: newReport.longitude,
      severity_level: newReport.severity_level,
      confidence_score: isUrgent ? 55 : 25,
      status: isUrgent ? 'UNDER_VERIFICATION' : 'NEWLY_REPORTED',
      confirmations_count: 1,
      rejections_count: 0,
      partial_confirmations_count: 0,
      duplicate_reports_count: 1,
      precautionary_warning: isUrgent,
      created_at: new Date().toISOString(),
      last_confirmed_at: new Date().toISOString(),
      photo_url: newReport.photo_url,
      reported_by: 'You (Active Commuter)',
    };

    setIncidents((prev) => {
      const merged = clusterIncidents([freshIncident, ...prev]);
      return merged;
    });

    // If urgent safety risk, immediately trigger reroute alert
    if (isUrgent) {
      setActiveRerouteAlert({
        incident: freshIncident,
        previousRouteName: 'Direct Highway Corridor',
        newRouteName: 'Elevated Agara Bypass (Safe)',
        previousTravelTimeMins: 42,
        newTravelTimeMins: 16,
        distanceDeltaKm: 1.7,
        reason: 'Urgent Life-Safety Hazard (Fire/Major Collision)',
      });
    }

    if (isSupabaseConfigured && supabase) {
      await supabase.from('incidents').insert([freshIncident]);
    }

    return freshIncident;
  };

  // Action: Multi-Choice Community Verification Response
  const respondToVerification = async (
    incidentId: string,
    answer: 'YES_CONFIRMED' | 'NO_ROAD_CLEAR' | 'PARTIALLY_AFFECTED' | 'CANNOT_VERIFY'
  ) => {
    if (answer === 'CANNOT_VERIFY') return;

    setIncidents((prev) =>
      prev.map((inc) => {
        if (inc.id !== incidentId) return inc;

        const newConfirms = inc.confirmations_count + (answer === 'YES_CONFIRMED' ? 1 : 0);
        const newRejects = inc.rejections_count + (answer === 'NO_ROAD_CLEAR' ? 1 : 0);
        const newPartials = inc.partial_confirmations_count + (answer === 'PARTIALLY_AFFECTED' ? 1 : 0);
        const lastConfirmedAt = answer === 'YES_CONFIRMED' || answer === 'PARTIALLY_AFFECTED'
          ? new Date().toISOString()
          : inc.last_confirmed_at;

        // Evaluate with 7-tier TrustGrid Engine
        const evaluation = evaluateIncidentTrustGrid({
          category: inc.category,
          severityLevel: inc.severity_level,
          confirmations: newConfirms,
          rejections: newRejects,
          partialConfirmations: newPartials,
          duplicateReports: inc.duplicate_reports_count || 1,
          verifierDistanceMeters: 80,
          isApproaching: true,
          lastConfirmedAt,
          reporterReputation: 0.8,
        });

        const updated: Incident = {
          ...inc,
          confirmations_count: newConfirms,
          rejections_count: newRejects,
          partial_confirmations_count: newPartials,
          confidence_score: evaluation.score,
          status: evaluation.status,
          precautionary_warning: evaluation.precautionaryWarning,
          last_confirmed_at: lastConfirmedAt,
        };

        // If the incident just became CONFIRMED, trigger automatic route recalculation alert
        if (evaluation.shouldRecalculateRoutes && inc.status !== 'CONFIRMED') {
          setActiveRerouteAlert({
            incident: updated,
            previousRouteName: 'Direct Highway Corridor',
            newRouteName: 'Elevated Agara Bypass (Safe)',
            previousTravelTimeMins: 42,
            newTravelTimeMins: 16,
            distanceDeltaKm: 1.7,
            reason: evaluation.explanation,
          });
        }

        if (isSupabaseConfigured && supabase) {
          supabase
            .from('incidents')
            .update({
              confirmations_count: newConfirms,
              rejections_count: newRejects,
              partial_confirmations_count: newPartials,
              confidence_score: evaluation.score,
              status: evaluation.status,
              last_confirmed_at: lastConfirmedAt,
            })
            .eq('id', incidentId);
        }

        return updated;
      })
    );
  };

  // Action: Authority Override Status
  const setAuthorityStatus = async (
    incidentId: string,
    newStatus: IncidentStatus
  ) => {
    setIncidents((prev) =>
      prev.map((inc) => {
        if (inc.id !== incidentId) return inc;
        const updated: Incident = {
          ...inc,
          status: newStatus,
          confidence_score: newStatus === 'CONFIRMED' ? 99 : newStatus === 'RESOLVED_EXPIRED' ? 0 : inc.confidence_score,
        };
        if (isSupabaseConfigured && supabase) {
          supabase
            .from('incidents')
            .update({
              status: newStatus,
              confidence_score: updated.confidence_score,
            })
            .eq('id', incidentId);
        }
        return updated;
      })
    );
  };

  const resetDemoData = () => {
    setIncidents(INITIAL_DEMO_INCIDENTS);
    setActiveRerouteAlert(null);
    localStorage.setItem('pathguard_incidents', JSON.stringify(INITIAL_DEMO_INCIDENTS));
  };

  return {
    incidents,
    activeRerouteAlert,
    dismissRerouteAlert: () => setActiveRerouteAlert(null),
    addIncident,
    respondToVerification,
    setAuthorityStatus,
    resetDemoData,
  };
}
