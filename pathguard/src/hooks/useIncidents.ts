import { useState, useEffect } from 'react';
import type { Incident, IncidentCategory, IncidentStatus } from '../types';
import { INITIAL_DEMO_INCIDENTS } from '../data/mockIncidents';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { calculateTrustGridScore } from '../lib/trustgrid';

export function useIncidents() {
  const [incidents, setIncidents] = useState<Incident[]>(() => {
    const saved = localStorage.getItem('pathguard_incidents');
    return saved ? JSON.parse(saved) : INITIAL_DEMO_INCIDENTS;
  });

  // Sync with localStorage so demo state persists across browser reloads
  useEffect(() => {
    localStorage.setItem('pathguard_incidents', JSON.stringify(incidents));
  }, [incidents]);

  // Connect to Supabase Realtime if credentials exist
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    // Initial fetch from Supabase
    supabase
      .from('incidents')
      .select('*')
      .neq('status', 'RESOLVED')
      .then(({ data, error }) => {
        if (!error && data && data.length > 0) {
          setIncidents(data as Incident[]);
        }
      });

    // Realtime subscription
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

  // Action: Add new report
  const addIncident = async (newReport: {
    category: IncidentCategory;
    title: string;
    description: string;
    latitude: number;
    longitude: number;
    severity_level: number;
  }) => {
    const freshIncident: Incident = {
      id: 'inc-' + Date.now(),
      category: newReport.category,
      title: newReport.title,
      description: newReport.description,
      latitude: newReport.latitude,
      longitude: newReport.longitude,
      severity_level: newReport.severity_level,
      confidence_score: 28,
      status: 'UNVERIFIED',
      confirmations_count: 1,
      rejections_count: 0,
      created_at: new Date().toISOString(),
      last_confirmed_at: new Date().toISOString(),
      reported_by: 'You (Active Commuter)',
    };

    setIncidents((prev) => [freshIncident, ...prev]);

    if (isSupabaseConfigured && supabase) {
      await supabase.from('incidents').insert([freshIncident]);
    }

    return freshIncident;
  };

  // Action: Community Verification Vote (Confirm / Reject / Clear)
  const voteIncident = async (
    incidentId: string,
    voteType: 'CONFIRM' | 'REJECT' | 'CLEAR'
  ) => {
    setIncidents((prev) =>
      prev.map((inc) => {
        if (inc.id !== incidentId) return inc;

        if (voteType === 'CLEAR') {
          return {
            ...inc,
            status: 'RESOLVED',
            confidence_score: 0,
          };
        }

        const newConfirms = inc.confirmations_count + (voteType === 'CONFIRM' ? 1 : 0);
        const newRejects = inc.rejections_count + (voteType === 'REJECT' ? 1 : 0);
        const lastConfirmedAt = voteType === 'CONFIRM' ? new Date().toISOString() : inc.last_confirmed_at;

        const { score, status } = calculateTrustGridScore(
          newConfirms,
          newRejects,
          100,
          lastConfirmedAt,
          0.75
        );

        const updated: Incident = {
          ...inc,
          confirmations_count: newConfirms,
          rejections_count: newRejects,
          confidence_score: score,
          status,
          last_confirmed_at: lastConfirmedAt,
        };

        if (isSupabaseConfigured && supabase) {
          supabase
            .from('incidents')
            .update({
              confirmations_count: newConfirms,
              rejections_count: newRejects,
              confidence_score: score,
              status,
              last_confirmed_at: lastConfirmedAt,
            })
            .eq('id', incidentId);
        }

        return updated;
      })
    );
  };

  // Action: Authority Override (Direct Restriction / Resolution)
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
          confidence_score: newStatus === 'RESTRICTED' ? 99 : newStatus === 'RESOLVED' ? 0 : inc.confidence_score,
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
    localStorage.setItem('pathguard_incidents', JSON.stringify(INITIAL_DEMO_INCIDENTS));
  };

  return {
    incidents,
    addIncident,
    voteIncident,
    setAuthorityStatus,
    resetDemoData,
  };
}
