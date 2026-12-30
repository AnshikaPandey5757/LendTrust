import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  MapPin,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  Cpu,
  Home as HomeIcon,
  Wrench,
  BookOpen,
  LayoutGrid,
  ScanLine,
  Lock,
  UserCheck,
  CheckCircle2,
  Map as MapIcon,
  Shield,
  SlidersHorizontal,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SAFE_MEETUP_ZONES } from '../components/SafeExchangeMap';
import {
  Reveal,
  StaggerGroup,
  StaggerItem,
  AnimatedCounter,
  SpotlightCard,
  EASE_OUT,
} from '../components/motion/MotionPrimitives';
import HeroGearShowcase from '../components/motion/HeroGearShowcase';

const CATEGORY_CARDS = [
  {
    id: 'All',
    label: 'All Gear',
    desc: 'Browse every listing',
    icon: LayoutGrid,
    accent: 'from-indigo-500/20 to-violet-500/10 text-indigo-300 border-indigo-500/25',
  },
  {
    id: 'Electronics',
    label: 'Electronics',
    desc: 'Cameras, VR & tech',
    icon: Cpu,
    accent: 'from-sky-500/20 to-indigo-500/10 text-sky-300 border-sky-500/25',
  },
  {
    id: 'Household',
    label: 'Household',
    desc: 'Tents, care & daily gear',
    icon: HomeIcon,
    accent: 'from-emerald-500/20 to-teal-500/10 text-emerald-300 border-emerald-500/25',
  },
  {
    id: 'Tools',
    label: 'Tools',
    desc: 'DIY & repair kits',
    icon: Wrench,
    accent: 'from-amber-500/20 to-orange-500/10 text-amber-300 border-amber-500/25',
  },
  {
    id: 'Books',
    label: 'Books',
    desc: 'Textbooks & guides',
    icon: BookOpen,
    accent: 'from-violet-500/20 to-fuchsia-500/10 text-violet-300 border-violet-500/25',
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Verify Your Identity',
    desc: 'Build your live Trust Score with phone OTP, college ID, government ID, and selfie matching to unlock higher-value gear.',
    icon: UserCheck,
    color: 'text-indigo-300 bg-indigo-500/15 border-indigo-500/30',
  },
  {
    step: '02',
    title: 'AI Condition Scan & Escrow',
    desc: 'Gemini-powered scans capture a pre-lending digital report while your security deposit stays locked safely in escrow.',
    icon: ScanLine,
    color: 'text-emerald-300 bg-emerald-500/15 border-emerald-500/30',
  },
  {
    step: '03',
    title: 'Meet at a Safe Zone',
    desc: 'Hand over items at CCTV-monitored campus gates, lounges, or public cafés. Return clean to trigger an instant refund.',
    icon: ShieldCheck,
    color: 'text-violet-300 bg-violet-500/15 border-violet-500/30',
  },
];

const LIVE_ACTIVITIES = [
  { name: 'Anshika P.', action: 'returned Keychron K2 · $30 escrow refunded', tag: 'Completed', color: 'text-emerald-300 bg-emerald-500/15 border-emerald-500/30' },
  { name: 'Karan M.', action: 'verified Sony Alpha A7 III via AI Scan (9/10)', tag: 'AI Verified', color: 'text-indigo-300 bg-indigo-500/15 border-indigo-500/30' },
  { name: 'Safe Zone', action: 'CU Main Gate Security · 24/7 CCTV handover active', tag: 'Live Zone', color: 'text-sky-300 bg-sky-500/15 border-sky-500/30' },
  { name: 'Rohan S.', action: 'listed Oculus Quest 2 VR · $20/day', tag: 'New Gear', color: 'text-violet-300 bg-violet-500/15 border-violet-500/30' },
];

export default function Discovery({ onSelectItem, onOpenMap, onGoToTab }) {
  const { items, users, currentUser } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [communityScope, setCommunityScope] = useState('All'); // All | CU | Powai
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [activityIdx, setActivityIdx] = useState(0);

  const listingsRef = useRef(null);

  useEffect(() => {
    const t = setInterval(() => {
      setActivityIdx((prev) => (prev + 1) % LIVE_ACTIVITIES.length);
    }, 3600);
    return () => clearInterval(t);
  }, []);

  const scrollToListings = () => {
    listingsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Fixed filtering logic ('chandigarh' instead of outdated 'iit')
  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        (item.tags || []).some((t) => t.toLowerCase().includes(q));

      const matchesCategory =
        selectedCategory === 'All' ||
        item.category.toLowerCase() === selectedCategory.toLowerCase();

      let matchesCommunity = true;
      const loc = (item.location || '').toLowerCase();
      if (communityScope === 'CU') {
        matchesCommunity = loc.includes('chandigarh') || loc.includes('hostel') || loc.includes('campus');
      } else if (communityScope === 'Powai') {
        matchesCommunity = loc.includes('hiranandani') || loc.includes('powai') || loc.includes('plaza');
      }

      const matchesAvail = !onlyAvailable || item.availability === 'Available';
      return matchesSearch && matchesCategory && matchesCommunity && matchesAvail;
    });
  }, [items, searchQuery, selectedCategory, communityScope, onlyAvailable]);

  const availableCount = useMemo(
    () => items.filter((i) => i.availability === 'Available').length,
    [items]
  );

  const categoryCounts = useMemo(() => {
    const counts = { All: items.length };
    items.forEach((item) => {
      const key = item.category;
      counts[key] = (counts[key] || 0) + 1;
    });
    return counts;
  }, [items]);

  const handleQuickSearch = (term) => {
    setSearchQuery(term);
    setSelectedCategory('All');
    scrollToListings();
  };

  const activeActivity = LIVE_ACTIVITIES[activityIdx];

  return (
    <div className="w-full relative">
      {/* ==================== 1. CENTERED HERO SECTION ==================== */}
      <section className="relative pt-8 pb-10 sm:pt-12 sm:pb-14 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto flex flex-col items-center text-center gap-5">
          {/* Live Status Badge */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EASE_OUT }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-accent/15 border border-brand-accent/35 text-xs font-semibold text-emerald-300 backdrop-blur-md shadow-[0_0_24px_-6px_rgba(16,185,129,0.5)]"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-accent opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-accent" />
            </span>
            {availableCount || items.length} items ready near CU Campus & Powai
          </motion.div>

          {/* Centered Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.06, ease: EASE_OUT }}
            className="font-outfit text-4xl sm:text-5xl lg:text-[3.6rem] font-extrabold tracking-tight leading-[1.08] text-white"
          >
            Borrow smart.{' '}
            <span className="text-gradient-animated whitespace-nowrap">Lend safely.</span>
            <br />
            Right next door.
          </motion.h1>

          {/* Centered Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.14, ease: EASE_OUT }}
            className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed"
          >
            Rent cameras, VR headsets, tools, and everyday essentials from verified neighbors —
            protected by live Trust Scores, AI condition scans, and automated escrow.
          </motion.p>

          {/* Centered Search Bar */}
          <motion.form
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.22, ease: EASE_OUT }}
            onSubmit={(e) => {
              e.preventDefault();
              scrollToListings();
            }}
            className="w-full max-w-2xl p-1.5 rounded-2xl glass-heavy border border-white/15 shadow-[0_24px_60px_-15px_rgba(99,102,241,0.35)] flex flex-col sm:flex-row gap-2"
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search cameras, VR, keyboards, tents..."
                className="w-full bg-transparent pl-10 pr-3 py-3 text-sm text-white placeholder-slate-400 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-brand-primary to-brand-secondary text-white text-sm font-bold flex items-center justify-center gap-2 glow-primary btn-sheen transition-transform active:scale-[0.98]"
            >
              Browse Gear
              <ArrowRight className="w-4 h-4" />
            </button>
          </motion.form>

          {/* Centered CTA + Popular Pills */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.28, ease: EASE_OUT }}
            className="flex flex-wrap items-center justify-center gap-2.5 text-xs"
          >
            <button
              onClick={onOpenMap}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-accent/15 hover:bg-brand-accent/25 border border-brand-accent/40 text-emerald-300 font-semibold transition-all backdrop-blur-md"
            >
              <MapIcon className="w-4 h-4" />
              Open Safety Map
            </button>
            <span className="text-slate-500 mx-0.5">Popular:</span>
            {['Camera', 'VR', 'Keyboard', 'Tent'].map((tag) => (
              <button
                key={tag}
                onClick={() => handleQuickSearch(tag)}
                className="px-3 py-1.5 rounded-lg bg-slate-800/65 hover:bg-slate-700/75 border border-white/10 text-slate-200 hover:text-white transition-colors backdrop-blur-sm"
              >
                {tag}
              </button>
            ))}
          </motion.div>

          {/* Centered Live Handover Activity Pill */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.36 }}
            className="w-full max-w-xl h-10 px-4 rounded-full bg-slate-900/70 backdrop-blur-md border border-white/[0.1] flex items-center justify-center gap-2.5 overflow-hidden"
          >
            <span className="w-2 h-2 rounded-full bg-brand-accent animate-pulse shrink-0" />
            <AnimatePresence mode="wait">
              <motion.div
                key={activityIdx}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.28, ease: EASE_OUT }}
                className="flex items-center gap-2 text-xs min-w-0"
              >
                <span
                  className={`px-2 py-0.5 rounded-full border text-[10px] font-bold shrink-0 ${activeActivity.color}`}
                >
                  {activeActivity.tag}
                </span>
                <span className="font-semibold text-white shrink-0">{activeActivity.name}</span>
                <span className="text-slate-300 truncate">{activeActivity.action}</span>
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </div>

        {/* Centered Interactive 3D Real-Gear Card Deck + Protection Pipeline */}
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.22, ease: EASE_OUT }}
          className="max-w-2xl mx-auto mt-8 sm:mt-10"
        >
          <HeroGearShowcase items={items} onSelectItem={onSelectItem} />
        </motion.div>

        {/* ==================== 2. TRUST STATS STRIP ==================== */}
        <StaggerGroup
          stagger={0.08}
          delay={0.12}
          className="max-w-7xl mx-auto mt-10 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4"
        >
          {[
            { label: 'Available Gear', value: availableCount || items.length, suffix: '+', icon: Sparkles, color: 'text-indigo-300' },
            { label: 'Verified Members', value: users.length || 3, suffix: '', icon: UserCheck, color: 'text-emerald-300' },
            { label: 'Safe Meetup Zones', value: SAFE_MEETUP_ZONES.length, suffix: '', icon: MapPin, color: 'text-sky-300' },
            { label: 'Escrow Protected', value: 100, suffix: '%', icon: Lock, color: 'text-amber-300' },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <StaggerItem key={stat.label}>
                <SpotlightCard className="rounded-2xl glass border border-white/[0.09] p-4 sm:p-5 h-full">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-400">{stat.label}</span>
                    <Icon className={`w-4 h-4 ${stat.color}`} />
                  </div>
                  <p className="font-outfit text-2xl sm:text-3xl font-extrabold text-white mt-2">
                    <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                  </p>
                </SpotlightCard>
              </StaggerItem>
            );
          })}
        </StaggerGroup>
      </section>

      {/* ==================== 3. LIVE REAL-GEAR PHOTO REEL MARQUEE ==================== */}
      <section className="relative z-10 border-y border-white/[0.08] bg-[#0a1020]/55 backdrop-blur-md py-5 overflow-hidden">
        <div className="animate-marquee flex items-center gap-4 px-2">
          {[...items, ...items].map((item, idx) => (
            <button
              key={`${item.id}-${idx}`}
              onClick={() => onSelectItem(item.id)}
              className="flex items-center gap-3 p-2 pr-4 rounded-2xl bg-brand-panel/90 border border-white/[0.07] hover:border-brand-primary/50 transition-all shrink-0 text-left group"
            >
              <img
                src={item.image}
                alt={item.title}
                className="w-14 h-12 rounded-xl object-cover bg-slate-900 group-hover:scale-105 transition-transform duration-300"
              />
              <div>
                <p className="text-xs font-bold text-slate-100 whitespace-nowrap max-w-[160px] truncate group-hover:text-indigo-200">
                  {item.title}
                </p>
                <div className="flex items-center gap-2 mt-0.5 text-[11px]">
                  <span className="font-bold text-brand-primary">${item.rentalFee}/day</span>
                  <span className="text-emerald-400 font-semibold flex items-center gap-0.5">
                    <ShieldCheck className="w-3 h-3" /> {item.ownerTrust}%
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* ==================== 4. CATEGORY EXPLORER ==================== */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pt-16 sm:pt-20">
        <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-brand-primary">
              Categories
            </span>
            <h2 className="font-outfit text-2xl sm:text-3xl font-extrabold text-white mt-1">
              Explore by gear type
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 max-w-md">
            Tap any category to filter nearby listings instantly.
          </p>
        </Reveal>

        <StaggerGroup className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
          {CATEGORY_CARDS.map((cat) => {
            const Icon = cat.icon;
            const active = selectedCategory === cat.id;
            const count = categoryCounts[cat.id] || 0;
            return (
              <StaggerItem key={cat.id}>
                <SpotlightCard
                  onClick={() => {
                    setSelectedCategory(cat.id);
                    scrollToListings();
                  }}
                  spotlightColor="rgba(99,102,241,0.22)"
                  className={`cursor-pointer rounded-2xl p-4 sm:p-5 border transition-all duration-300 h-full ${
                    active
                      ? 'bg-brand-primary/15 border-brand-primary/60 shadow-[0_0_30px_-8px_rgba(99,102,241,0.6)] -translate-y-0.5'
                      : 'bg-brand-panel/70 border-brand-border/50 hover:border-brand-primary/35 hover:-translate-y-0.5'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl bg-gradient-to-br border flex items-center justify-center mb-3 ${cat.accent}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex items-center justify-between gap-1">
                    <h3 className="font-outfit text-sm font-bold text-white">{cat.label}</h3>
                    <span className="text-[11px] font-bold text-slate-400">{count}</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">{cat.desc}</p>
                </SpotlightCard>
              </StaggerItem>
            );
          })}
        </StaggerGroup>
      </section>

      {/* ==================== 5. FULL-WIDTH FEATURED LISTINGS ==================== */}
      <section ref={listingsRef} className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pt-16 sm:pt-20 scroll-mt-20">
        <Reveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-7">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-brand-accent">
              Near You
            </span>
            <h2 className="font-outfit text-2xl sm:text-3xl font-extrabold text-white mt-1">
              Featured listings
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Showing <span className="text-white font-semibold">{filteredItems.length}</span>{' '}
              {filteredItems.length === 1 ? 'item' : 'items'} in your network
            </p>
          </div>

          {/* Clean Inline Filter Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={communityScope}
              onChange={(e) => setCommunityScope(e.target.value)}
              className="bg-brand-panel border border-brand-border/70 rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-200 focus:outline-none focus:border-brand-primary transition-colors"
            >
              <option value="All">All Localities</option>
              <option value="CU">Chandigarh University Campus</option>
              <option value="Powai">Powai Societies</option>
            </select>

            <button
              onClick={() => setOnlyAvailable((v) => !v)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition-all ${
                onlyAvailable
                  ? 'bg-brand-accent/15 border-brand-accent/45 text-emerald-300'
                  : 'bg-brand-panel border-brand-border/70 text-slate-300 hover:text-white'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Available Only
            </button>

            <button
              onClick={onOpenMap}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-brand-primary/15 border border-brand-primary/35 text-indigo-300 hover:bg-brand-primary/25 transition-colors flex items-center gap-1.5"
            >
              <MapPin className="w-3.5 h-3.5" />
              View on Map
            </button>
          </div>
        </Reveal>

        {/* Active Filter Pills */}
        {(searchQuery || selectedCategory !== 'All' || communityScope !== 'All' || onlyAvailable) && (
          <div className="flex flex-wrap items-center gap-2 mb-5 text-xs">
            <span className="text-slate-500">Active filters:</span>
            {selectedCategory !== 'All' && (
              <span className="px-2.5 py-1 rounded-full bg-brand-primary/15 border border-brand-primary/30 text-indigo-200 font-medium">
                {selectedCategory}
              </span>
            )}
            {searchQuery && (
              <span className="px-2.5 py-1 rounded-full bg-slate-800 border border-slate-700 text-slate-200 font-medium">
                “{searchQuery}”
              </span>
            )}
            {communityScope !== 'All' && (
              <span className="px-2.5 py-1 rounded-full bg-slate-800 border border-slate-700 text-slate-200 font-medium">
                {communityScope === 'CU' ? 'CU Campus' : 'Powai'}
              </span>
            )}
            {onlyAvailable && (
              <span className="px-2.5 py-1 rounded-full bg-brand-accent/15 border border-brand-accent/30 text-emerald-200 font-medium">
                Available Only
              </span>
            )}
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
                setCommunityScope('All');
                setOnlyAvailable(false);
              }}
              className="text-brand-primary hover:text-indigo-300 font-semibold ml-1"
            >
              Clear all
            </button>
          </div>
        )}

        {/* Spacious 3-Column Card Grid */}
        {filteredItems.length === 0 ? (
          <div className="py-20 px-6 text-center rounded-3xl bg-brand-panel/40 border border-dashed border-brand-border/80">
            <Sparkles className="w-8 h-8 text-slate-600 mx-auto mb-3" />
            <p className="font-outfit text-base font-bold text-slate-200">
              No matching gear found
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Try widening your locality or clearing active filters.
            </p>
          </div>
        ) : (
          <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            <AnimatePresence mode="popLayout">
              {filteredItems.map((item, idx) => {
                const isOwnedByMe = item.ownerId === currentUser?.id;
                return (
                  <motion.div
                    layout
                    key={item.id}
                    initial={{ opacity: 0, y: 18, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.38, delay: Math.min(idx * 0.04, 0.24), ease: EASE_OUT }}
                  >
                    <SpotlightCard
                      onClick={() => onSelectItem(item.id)}
                      className="cursor-pointer rounded-2xl bg-brand-panel border border-brand-border/60 hover:border-brand-primary/45 transition-all duration-300 hover:-translate-y-1 shadow-lg h-full flex flex-col"
                    >
                      <div className="flex flex-col h-full">
                        {/* Image */}
                        <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-900">
                          <img
                            src={item.image}
                            alt={item.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-brand-panel via-transparent to-black/25 pointer-events-none" />

                          <span className="absolute top-3 left-3 px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-black/60 backdrop-blur border border-white/10 text-slate-100">
                            {item.category}
                          </span>

                          <span
                            className={`absolute top-3 right-3 px-2.5 py-1 text-[11px] font-bold rounded-lg backdrop-blur border ${
                              item.availability === 'Available'
                                ? 'bg-emerald-500/90 text-slate-950 border-emerald-300/60'
                                : 'bg-slate-900/85 text-slate-300 border-slate-700'
                            }`}
                          >
                            {item.availability}
                          </span>
                        </div>

                        {/* Body */}
                        <div className="p-5 flex flex-col flex-1 justify-between gap-4">
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <h3 className="font-outfit text-base font-bold text-white group-hover:text-indigo-200 transition-colors leading-snug">
                                {item.title}
                              </h3>
                              {isOwnedByMe && (
                                <span className="text-[10px] font-bold text-violet-300 bg-brand-secondary/15 border border-brand-secondary/30 px-2 py-0.5 rounded-md shrink-0">
                                  Yours
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-400 line-clamp-2 mt-1.5 leading-relaxed">
                              {item.description}
                            </p>
                          </div>

                          <div className="flex flex-col gap-3">
                            {/* Price Row */}
                            <div className="flex items-center justify-between pt-3 border-t border-brand-border/45">
                              <div>
                                <span className="font-outfit text-xl font-extrabold text-white">
                                  ${item.rentalFee}
                                </span>
                                <span className="text-xs text-slate-400"> / day</span>
                              </div>
                              <span className="text-xs text-slate-400">
                                Deposit{' '}
                                <span className="font-bold text-slate-200">${item.deposit}</span>
                              </span>
                            </div>

                            {/* Location + Trust Footer */}
                            <div className="flex items-center justify-between gap-2 text-xs">
                              <span className="text-slate-400 flex items-center gap-1.5 truncate">
                                <MapPin className="w-3.5 h-3.5 text-brand-primary shrink-0" />
                                <span className="truncate">{item.location.split(',')[0]}</span>
                              </span>
                              <span className="inline-flex items-center gap-1 font-bold text-emerald-400 bg-brand-accent/10 border border-brand-accent/25 px-2.5 py-0.5 rounded-full shrink-0">
                                <ShieldCheck className="w-3.5 h-3.5" />
                                {item.ownerTrust}%
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </SpotlightCard>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}
      </section>

      {/* ==================== 6. HOW IT WORKS + AI SPOTLIGHT ==================== */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pt-20 sm:pt-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Steps */}
          <div className="lg:col-span-6">
            <Reveal>
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-brand-primary">
                Built on Trust
              </span>
              <h2 className="font-outfit text-2xl sm:text-3xl font-extrabold text-white mt-1.5">
                How LendTrust keeps every handover safe
              </h2>
              <p className="text-sm text-slate-400 mt-2 max-w-lg leading-relaxed">
                Three automated layers protect both lenders and borrowers — from identity checks to
                instant escrow release.
              </p>
            </Reveal>

            <div className="mt-8 flex flex-col gap-4">
              {HOW_IT_WORKS_STEPS.map((s, idx) => {
                const Icon = s.icon;
                return (
                  <Reveal key={s.step} delay={idx * 0.1} direction="left">
                    <div className="p-4 sm:p-5 rounded-2xl bg-brand-panel/75 border border-brand-border/55 hover:border-brand-primary/35 transition-colors flex items-start gap-4">
                      <div
                        className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 ${s.color}`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-bold text-slate-500 font-outfit">
                            STEP {s.step}
                          </span>
                        </div>
                        <h3 className="font-outfit text-base font-bold text-white mt-0.5">
                          {s.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-400 mt-1 leading-relaxed">
                          {s.desc}
                        </p>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>

          {/* Right AI Scan Visual */}
          <Reveal direction="right" delay={0.1} className="lg:col-span-6">
            <div className="relative rounded-3xl overflow-hidden border border-brand-accent/30 glass-premium shadow-[0_30px_70px_-20px_rgba(16,185,129,0.2)]">
              <img
                src="/images/ai-verify.jpg"
                alt="AI holographic condition verification scan over a camera lens"
                className="w-full aspect-[16/10] object-cover"
              />
              {/* Subtle animated live laser sweep */}
              <div className="absolute inset-0 scanner-grid opacity-55 pointer-events-none" />
              <div className="scanner-laser pointer-events-none" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#080d1a] via-transparent to-transparent pointer-events-none" />

              <div className="absolute bottom-4 left-4 right-4 glass-heavy rounded-2xl p-4 border border-brand-accent/30 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-brand-accent/15 border border-brand-accent/30 flex items-center justify-center">
                    <CheckCircle2 className="w-5 h-5 text-brand-accent" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white">Digital Condition Report</p>
                    <p className="text-[11px] text-slate-400">
                      Zero new defects · Score 10/10 matched
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => onGoToTab?.('verification')}
                  className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-brand-accent/15 border border-brand-accent/35 text-xs font-bold text-emerald-300 hover:bg-brand-accent/25 transition-colors shrink-0"
                >
                  Trust Center <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ==================== 7. SAFE EXCHANGE MAP SPOTLIGHT CTA ==================== */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pt-20 sm:pt-24">
        <Reveal>
          <div className="relative rounded-3xl overflow-hidden border border-brand-border/70 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.85)]">
            <img
              src="/images/safe-zone-banner.jpg"
              alt="Dark isometric neighborhood map with glowing emerald safe exchange zones"
              className="w-full h-[320px] sm:h-[360px] object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#080d1a] via-[#080d1a]/85 to-[#080d1a]/25" />

            <div className="absolute inset-0 p-7 sm:p-12 flex flex-col justify-center max-w-2xl">
              <div className="inline-flex items-center gap-2 w-fit px-3 py-1 rounded-full bg-brand-accent/15 border border-brand-accent/35 text-xs font-semibold text-emerald-300 mb-4">
                <Shield className="w-3.5 h-3.5" />
                {SAFE_MEETUP_ZONES.length} Verified Safe Zones Nearby
              </div>
              <h2 className="font-outfit text-2xl sm:text-4xl font-extrabold text-white leading-tight">
                Explore items & safe meetup spots on the live map
              </h2>
              <p className="text-sm text-slate-300/90 mt-3 leading-relaxed max-w-lg">
                View every available listing alongside CCTV-monitored campus gates, hostel lounges,
                and busy cafés on our dedicated full-screen map.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  onClick={onOpenMap}
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-brand-primary to-brand-secondary text-white text-sm font-bold flex items-center gap-2 glow-primary btn-sheen transition-transform active:scale-[0.98]"
                >
                  <MapIcon className="w-4 h-4" />
                  Launch Interactive Map
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
