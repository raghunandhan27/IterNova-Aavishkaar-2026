import React, { useState, useEffect } from 'react';
import type { Incident } from '../../types';
import { 
  Activity, 
  Cpu, 
  Database, 
  Terminal, 
  Zap, 
  ShieldCheck, 
  Network, 
  Sliders 
} from 'lucide-react';

interface DataCenterViewProps {
  incidents: Incident[];
}

export const DataCenterView: React.FC<DataCenterViewProps> = ({ incidents }) => {
  const [latency, setLatency] = useState(24);
  const [activePackets, setActivePackets] = useState<
    { id: string; time: string; type: string; payload: string; status: string }[]
  >([]);

  // Simulation parameters for TrustGrid engine tuning
  const [weightV, setWeightV] = useState(0.40);
  const [weightP, setWeightP] = useState(0.25);
  const [weightF, setWeightF] = useState(0.20);
  const [weightR, setWeightR] = useState(0.15);

  // Generate simulated real-time telemetry stream packets
  useEffect(() => {
    const interval = setInterval(() => {
      setLatency(Math.floor(20 + Math.random() * 15));
      const packetTypes = ['GEO_TELEMETRY', 'TRUSTGRID_SYNC', 'EDGE_COST_UPDATE', 'COMMUNITY_VOTE'];
      const randomType = packetTypes[Math.floor(Math.random() * packetTypes.length)];
      const newPacket = {
        id: 'pkt-' + Math.random().toString(36).substring(7),
        time: new Date().toLocaleTimeString(),
        type: randomType,
        payload: `node_id: koramangala_underpass | cost_weight: ${incidents.some(i => i.status === 'CONFIRMED') ? '99999.0' : '3.0'}`,
        status: '200 OK',
      };
      setActivePackets((prev) => [newPacket, ...prev.slice(0, 9)]);
    }, 1800);

    return () => clearInterval(interval);
  }, [incidents]);

  return (
    <div className="space-y-6 text-gray-200">
      {/* Top Banner: Infrastructure Status */}
      <div className="bg-gray-900 border border-cyan-500/30 p-4 rounded-2xl flex flex-wrap items-center justify-between gap-4 shadow-2xl">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-cyan-950/60 border border-cyan-500/40 rounded-xl text-cyan-400">
            <Cpu className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-lg font-bold text-white tracking-wide">
                PATHGUARD NETWORK OPERATIONS CENTER (NOC)
              </h2>
              <span className="bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 text-[10px] px-2 py-0.5 rounded-full font-mono uppercase">
                Data Center v2.4
              </span>
            </div>
            <p className="text-xs text-gray-400">
              Live WebSocket Stream Ingestion • Dynamic Graph Weights • TrustGrid Core Telemetry
            </p>
          </div>
        </div>

        {/* Live Metrics Pills */}
        <div className="flex items-center space-x-3 text-xs font-mono">
          <div className="bg-gray-800/80 px-3 py-1.5 rounded-lg border border-gray-700 flex items-center space-x-2">
            <Activity className="w-4 h-4 text-emerald-400 animate-pulse" />
            <span className="text-gray-400">Socket Latency:</span>
            <span className="text-emerald-400 font-bold">{latency} ms</span>
          </div>
          <div className="bg-gray-800/80 px-3 py-1.5 rounded-lg border border-gray-700 flex items-center space-x-2">
            <Database className="w-4 h-4 text-cyan-400" />
            <span className="text-gray-400">PostGIS State:</span>
            <span className="text-cyan-400 font-bold">SYNCHRONIZED</span>
          </div>
        </div>
      </div>

      {/* Grid: TrustGrid Parameter Tuning & Dynamic Graph Edge Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Panel 1: TrustGrid Algorithm Weight Calibration */}
        <div className="bg-gray-900 border border-gray-800 p-5 rounded-2xl shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-gray-800 pb-3 mb-4">
              <div className="flex items-center space-x-2 text-sm font-bold text-white">
                <Sliders className="w-4 h-4 text-purple-400" />
                <span>TrustGrid Equation Tuner</span>
              </div>
              <span className="text-[10px] bg-purple-500/10 text-purple-400 border border-purple-500/30 px-2 py-0.5 rounded font-mono">
                Live Calibrator
              </span>
            </div>

            <p className="text-xs text-gray-400 mb-4 font-mono leading-relaxed bg-black/40 p-2.5 rounded-xl border border-gray-800">
              C = 100 × ({weightV}·V + {weightP}·P + {weightF}·F + {weightR}·R)
            </p>

            <div className="space-y-3.5 text-xs">
              <div>
                <div className="flex justify-between text-gray-300 font-medium mb-1">
                  <span>Verification Ratio (V)</span>
                  <span className="font-mono text-cyan-400">{weightV}</span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="0.8"
                  step="0.05"
                  value={weightV}
                  onChange={(e) => setWeightV(parseFloat(e.target.value))}
                  className="w-full accent-cyan-500"
                />
              </div>

              <div>
                <div className="flex justify-between text-gray-300 font-medium mb-1">
                  <span>Proximity Weight (P)</span>
                  <span className="font-mono text-emerald-400">{weightP}</span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="0.8"
                  step="0.05"
                  value={weightP}
                  onChange={(e) => setWeightP(parseFloat(e.target.value))}
                  className="w-full accent-emerald-500"
                />
              </div>

              <div>
                <div className="flex justify-between text-gray-300 font-medium mb-1">
                  <span>Freshness Half-Life (F)</span>
                  <span className="font-mono text-amber-400">{weightF}</span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="0.8"
                  step="0.05"
                  value={weightF}
                  onChange={(e) => setWeightF(parseFloat(e.target.value))}
                  className="w-full accent-amber-500"
                />
              </div>

              <div>
                <div className="flex justify-between text-gray-300 font-medium mb-1">
                  <span>Reporter Reputation (R)</span>
                  <span className="font-mono text-purple-400">{weightR}</span>
                </div>
                <input
                  type="range"
                  min="0.05"
                  max="0.5"
                  step="0.05"
                  value={weightR}
                  onChange={(e) => setWeightR(parseFloat(e.target.value))}
                  className="w-full accent-purple-500"
                />
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-gray-800 text-[11px] text-gray-500 flex items-center justify-between">
            <span>Normalized Weight Sum:</span>
            <span className="font-mono text-white font-bold">
              {(weightV + weightP + weightF + weightR).toFixed(2)}
            </span>
          </div>
        </div>

        {/* Panel 2: Real-Time Dynamic Graph Routing Matrix */}
        <div className="bg-gray-900 border border-gray-800 p-5 rounded-2xl shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-gray-800 pb-3 mb-4">
              <div className="flex items-center space-x-2 text-sm font-bold text-white">
                <Network className="w-4 h-4 text-blue-400" />
                <span>Road Graph Edge Cost Matrix</span>
              </div>
              <span className="text-[10px] bg-blue-500/10 text-blue-400 border border-blue-500/30 px-2 py-0.5 rounded font-mono">
                Dijkstra Engine
              </span>
            </div>

            <p className="text-xs text-gray-400 mb-3">
              Real-time traversal cost calculation for Dijkstra graph vertices:
            </p>

            <div className="space-y-2 font-mono text-xs">
              <div className="p-2.5 rounded-xl border bg-gray-950/60 border-gray-800 flex justify-between items-center">
                <div>
                  <div className="font-bold text-gray-200">Silk Board ➔ St. John's</div>
                  <div className="text-[10px] text-gray-500">Distance: 1.2 km | Base: 2.0m</div>
                </div>
                <span className="text-emerald-400 font-bold bg-emerald-950/40 px-2 py-1 rounded border border-emerald-500/30">
                  Cost: 2.0
                </span>
              </div>

              <div className={`p-2.5 rounded-xl border transition-all ${
                incidents.some(i => i.status === 'CONFIRMED')
                  ? 'bg-red-950/40 border-red-500/40'
                  : 'bg-gray-950/60 border-gray-800'
              } flex justify-between items-center`}>
                <div>
                  <div className="font-bold text-gray-200">St. John's ➔ Koramangala Underpass</div>
                  <div className="text-[10px] text-gray-500">
                    {incidents.some(i => i.status === 'CONFIRMED') 
                      ? '⚠️ HAZARD OVERRIDE: FLOODED 420mm' 
                      : 'Distance: 1.8 km | Normal Traffic'}
                  </div>
                </div>
                <span className={`font-bold px-2 py-1 rounded border ${
                  incidents.some(i => i.status === 'CONFIRMED')
                    ? 'text-red-400 bg-red-900/50 border-red-500/50 animate-pulse'
                    : 'text-emerald-400 bg-emerald-950/40 border-emerald-500/30'
                }`}>
                  {incidents.some(i => i.status === 'CONFIRMED') ? 'Cost: 99999.0 (SEVERED)' : 'Cost: 3.0'}
                </span>
              </div>

              <div className="p-2.5 rounded-xl border bg-gray-950/60 border-gray-800 flex justify-between items-center">
                <div>
                  <div className="font-bold text-gray-200">Silk Board ➔ Agara Flyover Bypass</div>
                  <div className="text-[10px] text-gray-500">Distance: 3.4 km | Elevated Road</div>
                </div>
                <span className="text-emerald-400 font-bold bg-emerald-950/40 px-2 py-1 rounded border border-emerald-500/30">
                  Cost: 4.8 (ACTIVE SAFE)
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-gray-800 text-[11px] text-gray-400 flex items-center justify-between">
            <span className="flex items-center space-x-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Anti-Congestion Load Balancing:</span>
            </span>
            <span className="text-emerald-400 font-bold">ENGAGED</span>
          </div>
        </div>

        {/* Panel 3: Live Incident Confidence Distribution */}
        <div className="bg-gray-900 border border-gray-800 p-5 rounded-2xl shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-gray-800 pb-3 mb-4">
              <div className="flex items-center space-x-2 text-sm font-bold text-white">
                <Zap className="w-4 h-4 text-amber-400" />
                <span>Active Incident Telemetry State</span>
              </div>
              <span className="text-[10px] bg-amber-500/10 text-amber-400 border border-amber-500/30 px-2 py-0.5 rounded font-mono">
                {incidents.length} Nodes
              </span>
            </div>

            <div className="space-y-3">
              {incidents.map((incident) => (
                <div key={incident.id} className="bg-gray-950/60 p-3 rounded-xl border border-gray-800">
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-bold text-gray-200 truncate max-w-[180px]">{incident.title}</span>
                    <span className="font-mono text-cyan-400 font-bold">{incident.confidence_score}%</span>
                  </div>
                  <div className="w-full bg-gray-800 h-1.5 rounded-full overflow-hidden mb-2">
                    <div
                      className={`h-full ${
                        incident.status === 'CONFIRMED'
                          ? 'bg-red-500'
                          : incident.status === 'PARTIALLY_CONFIRMED'
                          ? 'bg-amber-500'
                          : 'bg-yellow-500'
                      }`}
                      style={{ width: `${incident.confidence_score}%` }}
                    />
                  </div>
                  <div className="flex justify-between items-center text-[10px] text-gray-500 font-mono">
                    <span>Votes: +{incident.confirmations_count} / -{incident.rejections_count}</span>
                    <span className="uppercase text-gray-400">{incident.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-gray-800 text-[11px] text-gray-500 flex justify-between">
            <span>Decay Half-Life:</span>
            <span className="font-mono text-gray-300">λ = 0.023 (30 mins)</span>
          </div>
        </div>
      </div>

      {/* Passenger Privacy & Data Protection Pipeline Status (Section 10) */}
      <div className="bg-gray-900 border border-emerald-500/30 p-4 rounded-2xl shadow-xl text-xs">
        <div className="flex items-center justify-between border-b border-gray-800 pb-2 mb-3">
          <div className="flex items-center space-x-2 text-emerald-400 font-bold">
            <ShieldCheck className="w-4 h-4" />
            <span>Zero-Knowledge Telemetry Pipeline & Privacy Safeguards</span>
          </div>
          <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded font-mono">
            GDPR & Privacy by Design Enforced
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-gray-300">
          <div className="bg-gray-800/60 p-2.5 rounded-xl border border-gray-700/60">
            <div className="text-[10px] text-gray-400 uppercase font-mono">1. Identifier Stripping</div>
            <div className="text-emerald-400 font-bold mt-0.5">Zero PII Ingested</div>
            <p className="text-[10px] text-gray-400 mt-1">IP addresses, emails, and device fingerprints dropped at edge API gateway.</p>
          </div>

          <div className="bg-gray-800/60 p-2.5 rounded-xl border border-gray-700/60">
            <div className="text-[10px] text-gray-400 uppercase font-mono">2. Spatial Obfuscation</div>
            <div className="text-cyan-400 font-bold mt-0.5">~110m Coarse Road Grid</div>
            <p className="text-[10px] text-gray-400 mt-1">Millimetric GPS tracking snapped to road segment IDs to shield home locations.</p>
          </div>

          <div className="bg-gray-800/60 p-2.5 rounded-xl border border-gray-700/60">
            <div className="text-[10px] text-gray-400 uppercase font-mono">3. Anti-Sybil Validation</div>
            <div className="text-purple-400 font-bold mt-0.5">Ephemeral 24h Tokens</div>
            <p className="text-[10px] text-gray-400 mt-1">One vote per anonymous session token per incident. Coordinated spam rejected.</p>
          </div>

          <div className="bg-gray-800/60 p-2.5 rounded-xl border border-gray-700/60">
            <div className="text-[10px] text-gray-400 uppercase font-mono">4. Auto-Purge Policy</div>
            <div className="text-amber-400 font-bold mt-0.5">24h Data Minimization</div>
            <p className="text-[10px] text-gray-400 mt-1">Temporary verification caches deleted daily. Only aggregated safety records kept.</p>
          </div>
        </div>
      </div>

      {/* Bottom Panel: Live Raw WebSocket Stream Terminal */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden shadow-2xl">
        <div className="p-3.5 bg-gray-950/80 border-b border-gray-800 flex items-center justify-between text-xs font-mono">
          <div className="flex items-center space-x-2 text-cyan-400">
            <Terminal className="w-4 h-4" />
            <span className="font-bold">LIVE WEBSOCKET TELEMETRY EVENT STREAM</span>
          </div>
          <span className="flex items-center space-x-1.5 text-emerald-400 text-[11px]">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span>STREAMING RAW PACKETS</span>
          </span>
        </div>

        <div className="p-4 bg-black/60 font-mono text-[11px] text-gray-400 space-y-1.5 max-h-48 overflow-y-auto">
          {activePackets.map((pkt) => (
            <div key={pkt.id} className="flex items-center justify-between border-b border-gray-800/40 pb-1">
              <div className="flex items-center space-x-3">
                <span className="text-gray-500">{pkt.time}</span>
                <span className="text-cyan-400 font-bold">[{pkt.type}]</span>
                <span className="text-gray-300">{pkt.payload}</span>
              </div>
              <span className="text-emerald-400 font-bold">{pkt.status}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
