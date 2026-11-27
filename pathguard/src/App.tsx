import { useState } from 'react';
import { Navbar } from './components/Navbar';
import { RoadMap } from './components/Map/RoadMap';
import { IncidentDetailsModal } from './components/Map/IncidentDetailsModal';
import { ReportDrawer } from './components/Reporting/ReportDrawer';
import { AuthorityDashboard } from './components/Authority/AuthorityDashboard';
import { useIncidents } from './hooks/useIncidents';
import { calculateDynamicRoutes } from './lib/routing';
import type { Incident } from './types';
import { Plus } from 'lucide-react';

export function App() {
  const [currentMode, setCurrentMode] = useState<'commuter' | 'authority'>('commuter');
  const [isReportDrawerOpen, setIsReportDrawerOpen] = useState(false);
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);

  const {
    incidents,
    addIncident,
    voteIncident,
    setAuthorityStatus,
    resetDemoData,
  } = useIncidents();

  // Dynamic routes based on active incidents
  const routes = calculateDynamicRoutes(incidents);
  const activeHazardsCount = incidents.filter((i) => i.status !== 'RESOLVED').length;

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 flex flex-col font-sans">
      {/* Top Header */}
      <Navbar
        currentMode={currentMode}
        onModeChange={setCurrentMode}
        activeHazardsCount={activeHazardsCount}
        onResetDemo={resetDemoData}
      />

      {/* Main Viewport */}
      <main className="flex-1 p-3 max-w-7xl mx-auto w-full">
        {currentMode === 'commuter' ? (
          <div className="relative">
            {/* Live Leaflet Map with Real-Time Hazards & Adaptive Routes */}
            <RoadMap
              incidents={incidents}
              routes={routes}
              onSelectIncident={(incident) => setSelectedIncident(incident)}
            />

            {/* Floating Action Button for Commuters to Report Hazards */}
            <button
              onClick={() => setIsReportDrawerOpen(true)}
              className="absolute bottom-6 right-6 z-20 flex items-center space-x-2 bg-blue-600 hover:bg-blue-500 text-white font-bold px-4 py-3 rounded-2xl shadow-2xl transition hover:scale-105 active:scale-95 border border-blue-400/40"
            >
              <Plus className="w-5 h-5" />
              <span>Report Hazard</span>
            </button>
          </div>
        ) : (
          /* Authority Console */
          <AuthorityDashboard
            incidents={incidents}
            onSetStatus={setAuthorityStatus}
          />
        )}
      </main>

      {/* Incident Verification Modal */}
      <IncidentDetailsModal
        incident={selectedIncident}
        onClose={() => setSelectedIncident(null)}
        onVote={(id, vote) => {
          voteIncident(id, vote);
          setSelectedIncident(null);
        }}
      />

      {/* Slide-Over Reporting Drawer */}
      <ReportDrawer
        isOpen={isReportDrawerOpen}
        onClose={() => setIsReportDrawerOpen(false)}
        onSubmit={(newReport) => {
          addIncident(newReport);
        }}
      />
    </div>
  );
}

export default App;
