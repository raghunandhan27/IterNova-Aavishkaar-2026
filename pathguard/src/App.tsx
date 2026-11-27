import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { DriverView } from './components/Driver/DriverView';
import { AuthorityDashboard } from './components/Authority/AuthorityDashboard';
import { DataCenterView } from './components/DataCenter/DataCenterView';
import { IncidentDetailsModal } from './components/Map/IncidentDetailsModal';
import { ReportDrawer } from './components/Reporting/ReportDrawer';
import { AuthModal } from './components/Auth/AuthModal';
import { useIncidents } from './hooks/useIncidents';
import { useAuth } from './hooks/useAuth';
import { calculateDynamicRoutes } from './lib/routing';
import type { Incident } from './types';

export function App() {
  const [isReportDrawerOpen, setIsReportDrawerOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);

  const {
    incidents,
    addIncident,
    voteIncident,
    setAuthorityStatus,
    resetDemoData,
  } = useIncidents();

  const {
    user,
    signInWithGoogle,
    switchRole,
    signOut,
  } = useAuth();

  // Dynamic routes based on active incidents
  const routes = calculateDynamicRoutes(incidents);
  const activeHazardsCount = incidents.filter((i) => i.status !== 'RESOLVED').length;

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-950 text-gray-100 flex flex-col font-sans">
        {/* Top Header with Google Profile and 3 Portal Switchers */}
        <Navbar
          activeHazardsCount={activeHazardsCount}
          onResetDemo={resetDemoData}
          user={user}
          onOpenAuthModal={() => setIsAuthModalOpen(true)}
        />

        {/* Dynamic Route Viewports */}
        <main className="flex-1 p-3 max-w-7xl mx-auto w-full">
          <Routes>
            {/* 1. Driver & Commuter Heads-Up Navigation PWA */}
            <Route
              path="/driver"
              element={
                <DriverView
                  incidents={incidents}
                  routes={routes}
                  onOpenReportDrawer={() => setIsReportDrawerOpen(true)}
                  onSelectIncident={(incident) => setSelectedIncident(incident)}
                />
              }
            />

            {/* 2. Municipal Road Department & Traffic Police Command Portal */}
            <Route
              path="/authority"
              element={
                <AuthorityDashboard
                  incidents={incidents}
                  onSetStatus={setAuthorityStatus}
                />
              }
            />

            {/* 3. Platform Data Center & Telemetry Operations Center (NOC) */}
            <Route
              path="/datacenter"
              element={<DataCenterView incidents={incidents} />}
            />

            {/* Default Route redirects to Driver PWA */}
            <Route path="*" element={<Navigate to="/driver" replace />} />
          </Routes>
        </main>

        {/* Global Incident Verification Modal */}
        <IncidentDetailsModal
          incident={selectedIncident}
          onClose={() => setSelectedIncident(null)}
          onVote={(id, vote) => {
            voteIncident(id, vote);
            setSelectedIncident(null);
          }}
        />

        {/* Google Authentication & Role Management Modal */}
        <AuthModal
          isOpen={isAuthModalOpen}
          onClose={() => setIsAuthModalOpen(false)}
          user={user}
          onSignInWithGoogle={signInWithGoogle}
          onSignOut={signOut}
          onSwitchRole={switchRole}
        />

        {/* Slide-Over Quick Hazard Reporting Drawer */}
        <ReportDrawer
          isOpen={isReportDrawerOpen}
          onClose={() => setIsReportDrawerOpen(false)}
          onSubmit={(newReport) => {
            addIncident(newReport);
          }}
        />
      </div>
    </BrowserRouter>
  );
}

export default App;
