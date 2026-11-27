import React, { useState } from 'react';
import type { Incident, IncidentStatus } from '../../types';
import { ShieldAlert, Megaphone } from 'lucide-react';

interface AuthorityDashboardProps {
  incidents: Incident[];
  onSetStatus: (incidentId: string, status: IncidentStatus) => void;
}

export const AuthorityDashboard: React.FC<AuthorityDashboardProps> = ({
  incidents,
  onSetStatus,
}) => {
  const [advisoryText] = useState(
    'MUNICIPAL ADVISORY: Cloudburst detected over Koramangala basin. Underpasses on 80ft road restricted.'
  );
  const [isAdvisoryBroadcasted, setIsAdvisoryBroadcasted] = useState(true);

  return (
    <div className="max-w-7xl mx-auto p-4 space-y-6">
      {/* Emergency Broadcast Banner */}
      {isAdvisoryBroadcasted && (
        <div className="bg-red-950/40 border border-red-500/40 p-4 rounded-2xl flex items-center justify-between text-red-200">
          <div className="flex items-center space-x-3">
            <Megaphone className="w-5 h-5 text-red-400 animate-pulse flex-shrink-0" />
            <span className="text-xs sm:text-sm font-semibold">{advisoryText}</span>
          </div>
          <button
            onClick={() => setIsAdvisoryBroadcasted(false)}
            className="text-xs text-red-400 hover:text-white px-2 py-1 rounded border border-red-500/30 ml-2"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Header and Quick Stats */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center space-x-2">
            <ShieldAlert className="w-6 h-6 text-red-400" />
            <span>Traffic Police & Disaster Management Console</span>
          </h2>
          <p className="text-xs text-gray-400">
            Real-time incident verification, emergency road closures, and municipal advisories.
          </p>
        </div>
      </div>

      {/* Incidents Verification Queue */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="p-4 border-b border-gray-800 flex items-center justify-between">
          <h3 className="font-bold text-sm text-gray-200">Active Incident Verification Queue</h3>
          <span className="text-xs text-gray-400 bg-gray-800 px-2 py-1 rounded-lg">
            {incidents.length} Reported Events
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-gray-300">
            <thead className="bg-gray-800/50 uppercase text-[10px] text-gray-400 font-semibold tracking-wider">
              <tr>
                <th className="p-3.5">Category & Title</th>
                <th className="p-3.5">Severity</th>
                <th className="p-3.5">TrustGrid Confidence</th>
                <th className="p-3.5">Lifecycle Status</th>
                <th className="p-3.5">Community Evidence</th>
                <th className="p-3.5 text-right">Authority Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {incidents.map((incident) => (
                <tr key={incident.id} className="hover:bg-gray-800/30 transition">
                  <td className="p-3.5">
                    <div className="font-bold text-white">{incident.title}</div>
                    <div className="text-[11px] text-gray-400">{incident.description}</div>
                  </td>
                  <td className="p-3.5">
                    <span className="font-bold text-amber-400">Level {incident.severity_level}/5</span>
                  </td>
                  <td className="p-3.5">
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-blue-400">{incident.confidence_score}%</span>
                      <div className="w-16 bg-gray-800 h-1.5 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-blue-500"
                          style={{ width: `${incident.confidence_score}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="p-3.5">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        incident.status === 'CONFIRMED'
                          ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                          : incident.status === 'PARTIALLY_CONFIRMED'
                          ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                          : incident.status === 'UNDER_VERIFICATION'
                          ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                          : incident.status === 'REJECTED_FALSE'
                          ? 'bg-rose-500/20 text-rose-400'
                          : 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                      }`}
                    >
                      {incident.status}
                    </span>
                  </td>
                  <td className="p-3.5">
                    <span className="text-emerald-400 font-semibold">+{incident.confirmations_count}</span>
                    {' / '}
                    <span className="text-amber-400">~{incident.partial_confirmations_count}</span>
                    {' / '}
                    <span className="text-rose-400">-{incident.rejections_count}</span>
                    {incident.duplicate_reports_count > 1 && (
                      <span className="ml-1 text-[10px] text-purple-400">({incident.duplicate_reports_count} merged)</span>
                    )}
                  </td>
                  <td className="p-3.5 text-right space-x-2">
                    <button
                      onClick={() => onSetStatus(incident.id, 'CONFIRMED')}
                      className="px-2.5 py-1.5 bg-red-600/20 hover:bg-red-600 text-red-300 hover:text-white rounded-lg border border-red-500/30 transition text-[11px] font-semibold"
                    >
                      Restrict (Close)
                    </button>
                    <button
                      onClick={() => onSetStatus(incident.id, 'RESOLVED_EXPIRED')}
                      className="px-2.5 py-1.5 bg-emerald-600/20 hover:bg-emerald-600 text-emerald-300 hover:text-white rounded-lg border border-emerald-500/30 transition text-[11px] font-semibold"
                    >
                      Resolve / Clear
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
