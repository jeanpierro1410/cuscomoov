import { useEffect, useState, useCallback } from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import LiveTelemetryView from './components/LiveTelemetryView';
import TrafficSignalsView from './components/TrafficSignalsView';
import ParkingView from './components/ParkingView';
import ReportsView from './components/ReportsView';
import AuthView from './components/AuthView';
import NotFound from './components/NotFound';
import ErrorBoundary from './components/ErrorBoundary';
import SkeletonCard from './components/SkeletonCard';
import { TrafficProvider, useTraffic } from './context/TrafficContext';

const SECTIONS = ['dashboard', 'signals', 'parking', 'reports', 'auth'] as const;
type Section = typeof SECTIONS[number];

function AppContent() {
  const {
    operator, signals, alerts, parkingLots,
    handleLogin, handleLogout, handleToggleSignalMode, handleSetLightState,
    handleSetCycleTime, handleTriggerSurge, handleResolveAlert, handleAddAlert,
    handleTriggerLotChange,
  } = useTraffic();

  const [currentSection, setSection] = useState<Section>('dashboard');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 300);
    return () => clearTimeout(t);
  }, []);

  const handleLoginWrapper = useCallback((op: any) => {
    handleLogin(op);
    setSection('dashboard');
  }, [handleLogin]);

  const handleLogoutWrapper = useCallback(() => {
    handleLogout();
    setSection('auth');
  }, [handleLogout]);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) return;
      const map: Record<string, Section> = {
        'd': 'dashboard', 's': 'signals', 'p': 'parking', 'r': 'reports', 'a': 'auth',
      };
      if (e.ctrlKey && map[e.key]) {
        e.preventDefault();
        setSection(map[e.key]);
      }
      if (e.key === 'Escape') {
        setSection('dashboard');
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  // Update document title per section
  useEffect(() => {
    const titles: Record<Section, string> = {
      dashboard: 'Panel en Vivo — CuscoMoov',
      signals: 'Control de Semáforos — CuscoMoov',
      parking: 'Estacionamientos — CuscoMoov',
      reports: 'Reportes — CuscoMoov',
      auth: 'Acceso — CuscoMoov',
    };
    document.title = titles[currentSection] || 'CuscoMoov';
  }, [currentSection]);

  const isValidSection = SECTIONS.includes(currentSection);
  const section = isValidSection ? currentSection : null;

  if (loading) {
    return (
      <div className="bg-[#101412] text-slate-100 font-sans min-h-screen p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {[1,2,3,4].map(i => <SkeletonCard key={i} />)}
        </div>
        <SkeletonCard className="h-[400px]" />
      </div>
    );
  }

  return (
    <div className="bg-[#101412] text-slate-100 font-sans min-h-screen relative overflow-x-hidden selection:bg-[#0f6e56]/40">
      <Header operator={operator} alerts={alerts} setSection={setSection} />

      <div className="flex pt-[48px]">
        <Sidebar
          currentSection={currentSection}
          setSection={setSection}
          operator={operator}
          onLogout={handleLogoutWrapper}
        />

        <main className="flex-1 w-full md:ml-[320px] min-h-[calc(100vh-48px)] p-4 md:p-6 pb-24 md:pb-6 relative z-15">
          {!section && (
            <ErrorBoundary>
              <NotFound onGoHome={() => setSection('dashboard')} />
            </ErrorBoundary>
          )}

          {section === 'dashboard' && (
            <ErrorBoundary>
              <LiveTelemetryView
                alerts={alerts}
                parkingLots={parkingLots}
                onTriggerSurge={handleTriggerSurge}
                onResolveAlert={handleResolveAlert}
                onAddAlert={handleAddAlert}
              />
            </ErrorBoundary>
          )}

          {section === 'signals' && (
            <ErrorBoundary>
              <TrafficSignalsView
                signals={signals}
                onToggleSignalMode={handleToggleSignalMode}
                onSetLightState={handleSetLightState}
                onSetCycleTime={handleSetCycleTime}
              />
            </ErrorBoundary>
          )}

          {section === 'parking' && (
            <ErrorBoundary>
              <ParkingView
                parkingLots={parkingLots}
                onTriggerLotChange={handleTriggerLotChange}
              />
            </ErrorBoundary>
          )}

          {section === 'reports' && (
            <ErrorBoundary>
              <ReportsView />
            </ErrorBoundary>
          )}

          {section === 'auth' && (
            <ErrorBoundary>
              <AuthView onLogin={handleLoginWrapper} />
            </ErrorBoundary>
          )}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <TrafficProvider>
      <AppContent />
    </TrafficProvider>
  );
}
