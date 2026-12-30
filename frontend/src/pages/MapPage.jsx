import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  ShieldCheck,
  MapPin,
  X,
  ArrowRight,
  Clock,
  SlidersHorizontal,
  List,
  Map as MapIcon,
  Shield,
  Package,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import SafeExchangeMap, { SAFE_MEETUP_ZONES } from '../components/SafeExchangeMap';
import { EASE_OUT } from '../components/motion/MotionPrimitives';

const CATEGORIES = ['All', 'Electronics', 'Household', 'Tools', 'Books'];

export default function MapPage({ onSelectItem }) {
  const { items } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [showSafeZones, setShowSafeZones] = useState(true);
  const [sidebarTab, setSidebarTab] = useState('items'); // 'items' | 'zones'
  const [selectedMapItemId, setSelectedMapItemId] = useState(null);
  const [selectedZone, setSelectedZone] = useState(null);
  const [mobileView, setMobileView] = useState('map'); // 'map' | 'list'

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      const matchesCategory =
        selectedCategory === 'All' ||
        item.category.toLowerCase() === selectedCategory.toLowerCase();
      const matchesAvailability = !onlyAvailable || item.availability === 'Available';
      return matchesSearch && matchesCategory && matchesAvailability;
    });
  }, [items, searchQuery, selectedCategory, onlyAvailable]);

  const activePreviewItem = useMemo(
    () => items.find((i) => i.id === selectedMapItemId) || null,
    [items, selectedMapItemId]
  );

  const handlePinSelect = (id) => {
    setSelectedZone(null);
    setSelectedMapItemId(id);
  };

  const handleZoneSelect = (zone) => {
    setSelectedMapItemId(null);
    setSelectedZone(zone);
  };

  const clearSelection = () => {
    setSelectedMapItemId(null);
    setSelectedZone(null);
  };

  return (
    <div className="relative w-full h-[calc(100vh-68px)] min-h-[600px] flex flex-col lg:flex-row overflow-hidden bg-brand-dark">
      {/* Left Discovery Sidebar */}
      <aside
        className={`${
          mobileView === 'list' ? 'flex' : 'hidden'
        } lg:flex flex-col w-full lg:w-[380px] xl:w-[410px] h-full shrink-0 border-r border-brand-border/50 bg-[#0b1120] z-20`}
      >
        {/* Sidebar Header */}
        <div className="p-4 border-b border-brand-border/40 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-outfit text-lg font-bold text-white flex items-center gap-2">
                Explore Map
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-brand-accent/10 border border-brand-accent/25 text-[10px] font-semibold text-brand-accent">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-accent animate-pulse" />
                  Live
                </span>
              </h1>
              <p className="text-xs text-slate-400 mt-0.5">
                {filteredItems.length} listings · {SAFE_MEETUP_ZONES.length} verified safe zones
              </p>
            </div>
            <button
              onClick={() => setShowSafeZones((v) => !v)}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-all flex items-center gap-1.5 ${
                showSafeZones
                  ? 'bg-brand-accent/15 border-brand-accent/40 text-brand-accent'
                  : 'bg-slate-800/50 border-slate-700/60 text-slate-400 hover:text-slate-200'
              }`}
              title="Toggle Safe Meetup Zones"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Zones
            </button>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search items, campus blocks, societies..."
              className="w-full bg-slate-900/90 border border-brand-border/70 rounded-xl pl-9 pr-8 py-2.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-primary transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-200"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Segmented Switch: Items vs Safe Zones */}
          <div className="relative grid grid-cols-2 p-1 rounded-xl bg-slate-900/80 border border-brand-border/50">
            {[
              { id: 'items', label: `Nearby Items (${filteredItems.length})`, icon: Package },
              { id: 'zones', label: `Safe Zones (${SAFE_MEETUP_ZONES.length})`, icon: Shield },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = sidebarTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setSidebarTab(tab.id)}
                  className={`relative z-10 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                    active ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {active && (
                    <motion.div
                      layoutId="mapSidebarTab"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-lg bg-brand-primary/25 border border-brand-primary/40 -z-10"
                    />
                  )}
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Sidebar List */}
        <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-2.5">
          <AnimatePresence mode="wait">
            {sidebarTab === 'items' ? (
              <motion.div
                key="sidebar-items"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22, ease: EASE_OUT }}
                className="flex flex-col gap-2.5"
              >
                {filteredItems.length === 0 ? (
                  <div className="py-12 px-4 text-center rounded-xl border border-dashed border-brand-border/70 bg-brand-panel/30">
                    <Sparkles className="w-6 h-6 text-slate-600 mx-auto mb-2" />
                    <p className="text-sm font-semibold text-slate-300">No items match your filter</p>
                    <p className="text-xs text-slate-500 mt-1">Try resetting your search or category.</p>
                  </div>
                ) : (
                  filteredItems.map((item) => {
                    const isSelected = selectedMapItemId === item.id;
                    return (
                      <motion.button
                        layout
                        key={item.id}
                        onClick={() => {
                          handlePinSelect(item.id);
                          setMobileView('map');
                        }}
                        whileHover={{ x: 2 }}
                        className={`w-full text-left flex gap-3 p-2.5 rounded-xl border transition-all ${
                          isSelected
                            ? 'bg-brand-primary/15 border-brand-primary/60 shadow-[0_0_24px_-6px_rgba(99,102,241,0.5)]'
                            : 'bg-brand-panel/70 border-brand-border/50 hover:border-brand-primary/35 hover:bg-brand-panelLight/50'
                        }`}
                      >
                        <div className="relative w-24 h-20 rounded-lg overflow-hidden shrink-0 bg-slate-900">
                          <img
                            src={item.image}
                            alt={item.title}
                            className="w-full h-full object-cover"
                          />
                          <span
                            className={`absolute bottom-1 left-1 px-1.5 py-0.5 rounded text-[9px] font-bold ${
                              item.availability === 'Available'
                                ? 'bg-emerald-500/90 text-slate-950'
                                : 'bg-slate-800/90 text-slate-300'
                            }`}
                          >
                            {item.availability}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                          <div>
                            <p className="text-xs font-bold text-slate-100 truncate">{item.title}</p>
                            <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5 truncate">
                              <MapPin className="w-3 h-3 text-slate-500 shrink-0" />
                              {item.location.split(',')[0]}
                            </p>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-extrabold text-brand-primary font-outfit">
                              ${item.rentalFee}
                              <span className="text-[10px] font-medium text-slate-400">/day</span>
                            </span>
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-brand-accent bg-brand-accent/10 border border-brand-accent/20 px-1.5 py-0.5 rounded-full">
                              <ShieldCheck className="w-3 h-3" />
                              {item.ownerTrust}%
                            </span>
                          </div>
                        </div>
                      </motion.button>
                    );
                  })
                )}
              </motion.div>
            ) : (
              <motion.div
                key="sidebar-zones"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22, ease: EASE_OUT }}
                className="flex flex-col gap-2.5"
              >
                {SAFE_MEETUP_ZONES.map((zone) => {
                  const isSelected = selectedZone?.id === zone.id;
                  return (
                    <motion.button
                      key={zone.id}
                      onClick={() => {
                        setShowSafeZones(true);
                        handleZoneSelect(zone);
                        setMobileView('map');
                      }}
                      whileHover={{ x: 2 }}
                      className={`w-full text-left p-3.5 rounded-xl border transition-all ${
                        isSelected
                          ? 'bg-brand-accent/15 border-brand-accent/55 shadow-[0_0_24px_-6px_rgba(16,185,129,0.45)]'
                          : 'bg-brand-panel/70 border-brand-border/50 hover:border-brand-accent/35 hover:bg-brand-panelLight/50'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-lg bg-brand-accent/15 border border-brand-accent/30 flex items-center justify-center shrink-0">
                            <ShieldCheck className="w-4 h-4 text-brand-accent" />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-slate-100">{zone.name}</p>
                            <p className="text-[11px] text-brand-accent font-medium flex items-center gap-1 mt-0.5">
                              <Clock className="w-3 h-3" /> {zone.hours}
                            </p>
                          </div>
                        </div>
                        <span className="text-[9px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded bg-brand-accent/10 border border-brand-accent/25 text-brand-accent shrink-0">
                          {zone.tag}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-2 leading-relaxed">{zone.desc}</p>
                    </motion.button>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </aside>

      {/* Main Map Area */}
      <div
        className={`${
          mobileView === 'map' ? 'flex' : 'hidden'
        } lg:flex relative flex-1 h-full`}
      >
        <SafeExchangeMap
          items={filteredItems}
          selectedItemId={selectedMapItemId}
          onSelectItem={handlePinSelect}
          selectedZoneId={selectedZone?.id || null}
          onSelectZone={handleZoneSelect}
          showSafeZones={showSafeZones}
          filterCategory={selectedCategory}
        />

        {/* Floating Top Filter Toolbar */}
        <div className="absolute top-4 left-4 right-4 z-[500] flex flex-wrap items-center justify-between gap-2 pointer-events-none">
          <div className="pointer-events-auto flex items-center gap-1.5 glass-heavy rounded-2xl p-1.5 shadow-2xl overflow-x-auto max-w-full scrollbar-none">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`relative px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                    active ? 'text-white' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.div
                      layoutId="mapCategoryPill"
                      transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-brand-primary glow-primary -z-10"
                    />
                  )}
                  {cat}
                </button>
              );
            })}
          </div>

          <button
            onClick={() => setOnlyAvailable((v) => !v)}
            className={`pointer-events-auto flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold glass-heavy shadow-xl transition-all ${
              onlyAvailable
                ? 'border-brand-accent/60 text-brand-accent'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Available Only
          </button>
        </div>

        {/* Floating Selected Item or Zone Preview Card */}
        <AnimatePresence>
          {activePreviewItem && (
            <motion.div
              key="item-preview"
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.96 }}
              transition={{ duration: 0.28, ease: EASE_OUT }}
              className="absolute bottom-20 lg:bottom-6 left-4 right-4 sm:right-auto sm:w-[360px] z-[600] glass-heavy rounded-2xl border border-brand-primary/35 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.85)] overflow-hidden"
            >
              <div className="relative h-36 w-full bg-slate-900">
                <img
                  src={activePreviewItem.image}
                  alt={activePreviewItem.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0a0f1c] via-transparent to-black/30" />
                <button
                  onClick={clearSelection}
                  className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-black/60 backdrop-blur flex items-center justify-center text-slate-200 hover:bg-black/80 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
                <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-black/60 backdrop-blur border border-white/10 text-slate-200">
                  {activePreviewItem.category}
                </span>
                <span
                  className={`absolute bottom-2.5 left-3 px-2 py-0.5 rounded-md text-[10px] font-bold ${
                    activePreviewItem.availability === 'Available'
                      ? 'bg-emerald-500 text-slate-950'
                      : 'bg-slate-700 text-slate-200'
                  }`}
                >
                  {activePreviewItem.availability}
                </span>
              </div>

              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-outfit text-base font-bold text-white leading-snug">
                      {activePreviewItem.title}
                    </h3>
                    <p className="text-xs text-slate-400 flex items-center gap-1 mt-1">
                      <MapPin className="w-3.5 h-3.5 text-brand-primary shrink-0" />
                      {activePreviewItem.location}
                    </p>
                  </div>
                </div>

                <div className="mt-3 pt-3 border-t border-brand-border/50 flex items-center justify-between text-xs">
                  <div className="flex items-baseline gap-1">
                    <span className="font-outfit text-lg font-extrabold text-brand-primary">
                      ${activePreviewItem.rentalFee}
                    </span>
                    <span className="text-slate-400">/day · ${activePreviewItem.deposit} dep</span>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-brand-accent/10 border border-brand-accent/25 text-brand-accent font-bold text-[11px]">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    {activePreviewItem.ownerTrust}%
                  </span>
                </div>

                <button
                  onClick={() => onSelectItem(activePreviewItem.id)}
                  className="mt-3.5 w-full py-2.5 rounded-xl bg-gradient-to-r from-brand-primary to-brand-secondary text-white text-xs font-bold flex items-center justify-center gap-2 glow-primary btn-sheen transition-transform active:scale-[0.98]"
                >
                  View Full Details & Borrow
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}

          {selectedZone && (
            <motion.div
              key="zone-preview"
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.96 }}
              transition={{ duration: 0.28, ease: EASE_OUT }}
              className="absolute bottom-20 lg:bottom-6 left-4 right-4 sm:right-auto sm:w-[340px] z-[600] glass-heavy rounded-2xl border border-brand-accent/45 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.85)] p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-brand-accent/15 border border-brand-accent/35 flex items-center justify-center glow-accent">
                    <ShieldCheck className="w-5 h-5 text-brand-accent" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-brand-accent">
                      Verified Safe Meetup Zone
                    </span>
                    <h3 className="font-outfit text-sm font-bold text-white leading-tight">
                      {selectedZone.name}
                    </h3>
                  </div>
                </div>
                <button
                  onClick={clearSelection}
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-slate-300 mt-3 leading-relaxed">{selectedZone.desc}</p>
              <div className="mt-3 pt-3 border-t border-brand-border/50 flex items-center justify-between text-[11px]">
                <span className="text-slate-400 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-brand-accent" /> {selectedZone.hours}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-brand-accent/10 border border-brand-accent/25 text-brand-accent font-semibold">
                  {selectedZone.tag}
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bottom Map Legend (when no card covers it on desktop) */}
        {!activePreviewItem && !selectedZone && (
          <div className="hidden sm:flex items-center gap-4 absolute bottom-5 left-5 z-[500] glass-heavy rounded-xl px-3.5 py-2 text-[11px] text-slate-300 shadow-lg pointer-events-none">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-brand-primary border border-indigo-300" />
              Available Gear
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-brand-accent" />
              Safe Meetup Zone
            </span>
          </div>
        )}
      </div>

      {/* Mobile Floating Toggle (Map <-> List) */}
      <button
        onClick={() => setMobileView((v) => (v === 'map' ? 'list' : 'map'))}
        className="lg:hidden fixed bottom-20 left-1/2 -translate-x-1/2 z-[700] px-5 py-2.5 rounded-full bg-gradient-to-r from-brand-primary to-brand-secondary text-white text-xs font-bold shadow-2xl flex items-center gap-2 glow-primary"
      >
        {mobileView === 'map' ? (
          <>
            <List className="w-4 h-4" /> Show List ({filteredItems.length})
          </>
        ) : (
          <>
            <MapIcon className="w-4 h-4" /> Show Map
          </>
        )}
      </button>
    </div>
  );
}
