import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { DriverView } from './components/Driver/DriverView';
import { AuthorityDashboard } from './components/Authority/AuthorityDashboard';
import { DataCenterView } from './components/DataCenter/DataCenterView';
import { IncidentDetailsModal } from './components/Map/IncidentDetailsModal';
import { ReportDrawer } from './components/Reporting/ReportDrawer';
import { AuthModal } from './components/Auth/AuthModal';
import { VerificationPromptModal } from './components/Verification/VerificationPromptModal';
import { RerouteAlertModal } from './components/Driver/RerouteAlertModal';
import { PrivacyShieldModal } from './components/Privacy/PrivacyShieldModal';
import { useIncidents } from './hooks/useIncidents';
import { useAuth } from './hooks/useAuth';
import { calculateDynamicRoutes } from './lib/routing';
import type { Incident, NavigationPoint } from './types';

export function App() {
  const [isReportDrawerOpen, setIsReportDrawerOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isPrivacyModalOpen, setIsPrivacyModalOpen] = useState(false);
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [verifyingIncident, setVerifyingIncident] = useState<Incident | null>(null);
  const [mapCenter, setMapCenter] = useState<[number, number]>([12.9344, 77.6322]);
  const [selectedLocation, setSelectedLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [origin, setOrigin] = useState<NavigationPoint>({
    lat: 12.9172,
    lng: 77.6228,
    name: 'Silk Board Junction (GPS Origin)',
  });
  const [destination, setDestination] = useState<NavigationPoint | null>(null);

  const {
    incidents,
    activeRerouteAlert,
    dismissRerouteAlert,
    addIncident,
    respondToVerification,
    setAuthorityStatus,
    resetDemoData,
  } = useIncidents();

  const {
    user,
    signInWithGoogle,
    switchRole,
    signOut,
  } = useAuth();

  // Dynamic routes based on active incidents and map location
  const routes = calculateDynamicRoutes(
    incidents,
    [origin.lat, origin.lng],
    destination ? [destination.lat, destination.lng] : [12.9515, 77.6380],
    destination ? destination.name : 'Indiranagar / Domlur Corridor'
  );
  const activeHazardsCount = incidents.filter(
    (i) => i.status !== 'RESOLVED_EXPIRED' && i.status !== 'REJECTED_FALSE'
  ).length;

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-950 text-gray-100 flex flex-col font-sans">
        {/* Top Header with Portal Switcher & Google Profile */}
        <Navbar
          activeHazardsCount={activeHazardsCount}
          onResetDemo={resetDemoData}
          user={user}
          onOpenAuthModal={() => setIsAuthModalOpen(true)}
          onOpenPrivacyModal={() => setIsPrivacyModalOpen(true)}
        />

        {/* Dynamic Route Viewports */}
        <main className="flex-1 p-3 max-w-7xl mx-auto w-full">
          <Routes>
            {/* 1. Driver & Commuter Interactive Navigation PWA */}
            <Route
              path="/driver"
              element={
                <DriverView
                  incidents={incidents}
                  routes={routes}
                  mapCenter={mapCenter}
                  onCenterChange={setMapCenter}
                  onMapLocationPicked={(lat, lng) => setSelectedLocation({ lat, lng })}
                  onOpenReportDrawer={() => setIsReportDrawerOpen(true)}
                  onSelectIncident={(incident) => setSelectedIncident(incident)}
                  origin={origin}
                  destination={destination}
                  onSelectDestination={(dest) => {
                    setDestination(dest);
                    setMapCenter([dest.lat, dest.lng]);
                  }}
                  onClearDestination={() => setDestination(null)}
                  onSetOrigin={setOrigin}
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
            if (vote === 'CLEAR') {
              respondToVerification(id, 'NO_ROAD_CLEAR');
            } else if (vote === 'CONFIRM') {
              respondToVerification(id, 'YES_CONFIRMED');
            } else {
              respondToVerification(id, 'CANNOT_VERIFY');
            }
            setSelectedIncident(null);
          }}
        />

        {/* In-App Approaching Community Verification Survey Modal */}
        <VerificationPromptModal
          incident={verifyingIncident}
          onClose={() => setVerifyingIncident(null)}
          onRespond={(id, answer) => {
            respondToVerification(id, answer);
            setVerifyingIncident(null);
          }}
        />

        {/* Real-Time Automatic Route Recalculation Alert */}
        <RerouteAlertModal
          alertData={activeRerouteAlert}
          onAccept={() => dismissRerouteAlert()}
          onReviewDetails={() => {
            if (activeRerouteAlert) {
              setSelectedIncident(activeRerouteAlert.incident);
              setMapCenter([activeRerouteAlert.incident.latitude, activeRerouteAlert.incident.longitude]);
            }
            dismissRerouteAlert();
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

        {/* Slide-Over Quick Hazard Reporting Drawer with Photo Upload & GPS */}
        <ReportDrawer
          isOpen={isReportDrawerOpen}
          onClose={() => setIsReportDrawerOpen(false)}
          selectedLocation={selectedLocation}
          onSubmit={(newReport) => {
            addIncident(newReport);
            setSelectedLocation(null);
          }}
        />

        {/* Passenger Privacy & Data Protection Safeguards Modal (Section 10) */}
        <PrivacyShieldModal
          isOpen={isPrivacyModalOpen}
          onClose={() => setIsPrivacyModalOpen(false)}
        />
      </div>
    </BrowserRouter>
  );
}

export default App;
