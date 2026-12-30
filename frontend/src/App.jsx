import React, { useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { AppProvider } from './context/AppContext';
import Navbar from './components/Navbar';
import Discovery from './pages/Discovery';
import MapPage from './pages/MapPage';
import ItemDetail from './pages/ItemDetail';
import Dashboard from './pages/Dashboard';
import TrustProfile from './pages/TrustProfile';
import Disputes from './pages/Disputes';
import { ScrollProgressBar, PageTransition } from './components/motion/MotionPrimitives';
import LendTrustBackground from './components/motion/LendTrustBackground';

export default function App() {
  const [activeTab, setActiveTab] = useState('explore');
  const [selectedItemId, setSelectedItemId] = useState(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeTab, selectedItemId]);

  const handleSelectItem = (id) => {
    setSelectedItemId(id);
  };

  const handleBack = () => {
    setSelectedItemId(null);
  };

  const handleGoToTab = (tab) => {
    setSelectedItemId(null);
    setActiveTab(tab);
  };

  const isMapView = !selectedItemId && activeTab === 'map';
  const pageKey = selectedItemId ? `item-${selectedItemId}` : activeTab;

  return (
    <AppProvider>
      <div className="relative flex flex-col min-h-screen text-slate-100 font-sans antialiased overflow-x-hidden">
        {/* Full-page animated LendTrust background (visible behind every section & page) */}
        {!isMapView && <LendTrustBackground />}

        {/* Scroll progress bar (hidden on full-screen map) */}
        {!isMapView && <ScrollProgressBar />}

        {/* Navigation header */}
        <Navbar activeTab={activeTab} setActiveTab={handleGoToTab} />

        {/* Main animated view area */}
        <main className={`relative z-10 flex-1 ${isMapView ? 'pb-0' : 'pb-24 md:pb-16'}`}>
          <AnimatePresence mode="wait">
            <PageTransition pageKey={pageKey}>
              {selectedItemId ? (
                <ItemDetail
                  itemId={selectedItemId}
                  onBack={handleBack}
                  onGoToTab={handleGoToTab}
                />
              ) : (
                <>
                  {activeTab === 'explore' && (
                    <Discovery
                      onSelectItem={handleSelectItem}
                      onOpenMap={() => handleGoToTab('map')}
                      onGoToTab={handleGoToTab}
                    />
                  )}
                  {activeTab === 'map' && <MapPage onSelectItem={handleSelectItem} />}
                  {activeTab === 'dashboard' && (
                    <Dashboard onSelectItem={handleSelectItem} onGoToTab={handleGoToTab} />
                  )}
                  {activeTab === 'verification' && <TrustProfile />}
                  {activeTab === 'disputes' && <Disputes />}
                </>
              )}
            </PageTransition>
          </AnimatePresence>
        </main>

        {/* Global Footer (hidden on dedicated full-screen map view) */}
        {!isMapView && (
          <footer className="relative z-10 border-t border-white/[0.08] py-7 text-xs text-slate-400 bg-[#060a14]/70 backdrop-blur-md mb-14 md:mb-0">
            <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center px-6 gap-3">
              <span>© 2026 LendTrust P2P Network · Built for secure hyperlocal sharing.</span>
              <span className="flex items-center gap-2 text-slate-300">
                <span className="w-2 h-2 rounded-full bg-brand-accent animate-pulse" />
                Escrow Ledger & AI Verification Active
              </span>
            </div>
          </footer>
        )}
      </div>
    </AppProvider>
  );
}
