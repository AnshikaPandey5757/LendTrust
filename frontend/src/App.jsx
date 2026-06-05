import React, { useState } from 'react';
import { AppProvider } from './context/AppContext';
import Navbar from './components/Navbar';
import Discovery from './pages/Discovery';
import ItemDetail from './pages/ItemDetail';
import Dashboard from './pages/Dashboard';
import TrustProfile from './pages/TrustProfile';
import Disputes from './pages/Disputes';

export default function App() {
  const [activeTab, setActiveTab] = useState('explore');
  const [selectedItemId, setSelectedItemId] = useState(null);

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

  return (
    <AppProvider>
      <div className="flex flex-col min-h-screen bg-brand-dark text-slate-100 font-sans antialiased overflow-x-hidden">
        
        {/* Navigation header */}
        <Navbar 
          activeTab={activeTab} 
          setActiveTab={(tab) => {
            setSelectedItemId(null);
            setActiveTab(tab);
          }} 
        />
        
        {/* Main interactive area */}
        <main className="flex-1 pb-16">
          {selectedItemId ? (
            <ItemDetail
              itemId={selectedItemId}
              onBack={handleBack}
              onGoToTab={handleGoToTab}
            />
          ) : (
            <>
              {activeTab === 'explore' && <Discovery onSelectItem={handleSelectItem} />}
              {activeTab === 'dashboard' && <Dashboard onSelectItem={handleSelectItem} onGoToTab={handleGoToTab} />}
              {activeTab === 'verification' && <TrustProfile />}
              {activeTab === 'disputes' && <Disputes />}
            </>
          )}
        </main>

        {/* Global Footer info bar */}
        <footer className="border-t border-brand-border/40 py-6 text-center text-[10px] text-slate-500 bg-[#060a14]">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center px-6 gap-2">
            <span>© 2026 LendTrust P2P Network. Hackathon Prototype.</span>
            <span className="flex items-center gap-1 text-slate-400">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-accent animate-pulse" />
              Secure Escrow Ledger Operational
            </span>
          </div>
        </footer>

      </div>
    </AppProvider>
  );
}
