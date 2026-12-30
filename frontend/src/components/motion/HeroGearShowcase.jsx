import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShieldCheck,
  ScanLine,
  Lock,
  MapPin,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  UserCheck,
} from 'lucide-react';
import { EASE_OUT } from './MotionPrimitives';

const FLOW_STEPS = [
  { id: 'id', label: 'ID Verified', icon: UserCheck, color: 'text-indigo-300', bg: 'bg-indigo-500/15 border-indigo-500/35' },
  { id: 'ai', label: 'AI Scan', icon: ScanLine, color: 'text-emerald-300', bg: 'bg-emerald-500/15 border-emerald-500/35' },
  { id: 'escrow', label: 'Escrow', icon: Lock, color: 'text-amber-300', bg: 'bg-amber-500/15 border-amber-500/35' },
  { id: 'zone', label: 'Safe Zone', icon: MapPin, color: 'text-sky-300', bg: 'bg-sky-500/15 border-sky-500/35' },
];

export default function HeroGearShowcase({ items = [], onSelectItem }) {
  // Prefer available items with distinct photos
  const deckItems = items.slice(0, 6);
  const [activeIndex, setActiveIndex] = useState(0);
  const [flowIndex, setFlowIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (deckItems.length <= 1 || paused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % deckItems.length);
    }, 3400);
    return () => clearInterval(timer);
  }, [deckItems.length, paused]);

  useEffect(() => {
    const flowTimer = setInterval(() => {
      setFlowIndex((prev) => (prev + 1) % FLOW_STEPS.length);
    }, 1800);
    return () => clearInterval(flowTimer);
  }, []);

  if (deckItems.length === 0) {
    return (
      <div className="relative w-full aspect-[4/3] rounded-3xl overflow-hidden border border-white/10 bg-brand-panel/70">
        <img
          src="/images/hero-gear.jpg"
          alt="LendTrust featured gear"
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  const total = deckItems.length;
  const current = deckItems[activeIndex % total];
  const prevItem = deckItems[(activeIndex - 1 + total) % total];
  const nextItem = deckItems[(activeIndex + 1) % total];

  const goPrev = (e) => {
    e.stopPropagation();
    setActiveIndex((prev) => (prev - 1 + total) % total);
  };

  const goNext = (e) => {
    e.stopPropagation();
    setActiveIndex((prev) => (prev + 1) % total);
  };

  return (
    <div
      className="relative w-full flex flex-col items-center gap-4 select-none"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Ambient glow matched behind the active item */}
      <div className="absolute top-6 inset-x-8 h-64 rounded-full bg-gradient-to-tr from-brand-primary/30 via-brand-secondary/20 to-brand-accent/25 blur-3xl pointer-events-none" />

      {/* Interactive 3D Fanned Product Card Deck */}
      <div className="relative w-full h-[305px] sm:h-[325px] flex items-center justify-center">
        {/* Back Left Card (clean photo depth, no peeking cut-off text) */}
        {total > 2 && (
          <motion.div
            key={`left-${prevItem.id}`}
            onClick={goPrev}
            initial={false}
            animate={{
              x: -128,
              y: 12,
              scale: 0.82,
              rotate: -9,
              opacity: 0.6,
            }}
            whileHover={{ opacity: 0.9, scale: 0.86, x: -138 }}
            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
            className="hidden sm:block absolute w-[250px] h-[270px] rounded-3xl overflow-hidden border border-white/10 bg-brand-panel shadow-2xl cursor-pointer z-0"
          >
            <img
              src={prevItem.image}
              alt={prevItem.title}
              className="w-full h-full object-cover brightness-75 saturate-90"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#080d1a]/80 via-[#080d1a]/15 to-transparent" />
          </motion.div>
        )}

        {/* Back Right Card (clean photo depth, no peeking cut-off text) */}
        {total > 1 && (
          <motion.div
            key={`right-${nextItem.id}`}
            onClick={goNext}
            initial={false}
            animate={{
              x: 128,
              y: 12,
              scale: 0.82,
              rotate: 9,
              opacity: 0.6,
            }}
            whileHover={{ opacity: 0.9, scale: 0.86, x: 138 }}
            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
            className="hidden sm:block absolute w-[250px] h-[270px] rounded-3xl overflow-hidden border border-white/10 bg-brand-panel shadow-2xl cursor-pointer z-0"
          >
            <img
              src={nextItem.image}
              alt={nextItem.title}
              className="w-full h-full object-cover brightness-75 saturate-90"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#080d1a]/80 via-[#080d1a]/15 to-transparent" />
          </motion.div>
        )}

        {/* Active Center Featured Card (cross-fade with no blank gap) */}
        <AnimatePresence initial={false}>
          <motion.div
            key={current.id}
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: -10 }}
            transition={{ duration: 0.38, ease: EASE_OUT }}
            whileHover={{ y: -5 }}
            onClick={() => onSelectItem?.(current.id)}
            className="absolute z-20 w-full max-w-[335px] rounded-3xl p-[1.5px] glow-border-animated shadow-[0_28px_70px_-15px_rgba(0,0,0,0.9)] cursor-pointer group"
          >
            <div className="rounded-[22.5px] overflow-hidden bg-[#0c1324]">
              {/* Photo */}
              <div className="relative h-[185px] w-full overflow-hidden bg-slate-900">
                <img
                  src={current.image}
                  alt={current.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0c1324] via-transparent to-black/25" />

                {/* Category & Availability */}
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur-md border border-white/15 text-[11px] font-semibold text-white">
                  {current.category}
                </span>
                <span
                  className={`absolute top-3 right-3 px-2.5 py-1 rounded-lg text-[11px] font-bold backdrop-blur-md ${
                    current.availability === 'Available'
                      ? 'bg-emerald-500 text-slate-950'
                      : 'bg-slate-800/90 text-slate-300'
                  }`}
                >
                  {current.availability}
                </span>

                {/* Subtle AI scan line passing gently on hover */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                  <div className="scanner-laser" />
                </div>
              </div>

              {/* Card Content */}
              <div className="p-4 flex flex-col gap-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-outfit text-[15px] font-bold text-white leading-snug line-clamp-1 group-hover:text-indigo-200 transition-colors">
                      {current.title}
                    </h3>
                    <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5 truncate">
                      <MapPin className="w-3.5 h-3.5 text-brand-primary shrink-0" />
                      {current.location.split(',')[0]}
                    </p>
                  </div>
                  <div className="w-8 h-8 rounded-xl bg-brand-primary/15 border border-brand-primary/35 flex items-center justify-center shrink-0 group-hover:bg-brand-primary group-hover:text-white text-indigo-300 transition-colors">
                    <ArrowUpRight className="w-4 h-4" />
                  </div>
                </div>

                <div className="pt-2 border-t border-white/[0.08] flex items-center justify-between">
                  <div>
                    <span className="font-outfit text-lg font-extrabold text-white">
                      ${current.rentalFee}
                    </span>
                    <span className="text-xs text-slate-400"> / day</span>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-brand-accent/15 border border-brand-accent/30 text-[11px] font-bold text-emerald-300">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    {current.ownerTrust}% Trust
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Left / Right Manual Deck Arrows */}
        <button
          onClick={goPrev}
          aria-label="Previous featured item"
          className="absolute left-1 sm:left-2 top-1/2 -translate-y-1/2 z-30 w-9 h-9 rounded-full glass-heavy border border-white/15 flex items-center justify-center text-slate-200 hover:text-white hover:border-brand-primary/60 transition-all shadow-lg"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <button
          onClick={goNext}
          aria-label="Next featured item"
          className="absolute right-1 sm:right-2 top-1/2 -translate-y-1/2 z-30 w-9 h-9 rounded-full glass-heavy border border-white/15 flex items-center justify-center text-slate-200 hover:text-white hover:border-brand-primary/60 transition-all shadow-lg"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Animated Dots Indicator */}
      <div className="flex items-center gap-1.5">
        {deckItems.map((it, idx) => (
          <button
            key={it.id}
            onClick={() => setActiveIndex(idx)}
            aria-label={`Show ${it.title}`}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              idx === activeIndex
                ? 'w-7 bg-gradient-to-r from-brand-primary to-brand-accent'
                : 'w-1.5 bg-slate-600 hover:bg-slate-400'
            }`}
          />
        ))}
      </div>

      {/* Live Animated Lending Protection Pipeline */}
      <div className="w-full max-w-[440px] glass-heavy rounded-2xl p-2.5 border border-white/10 shadow-xl">
        <div className="grid grid-cols-4 gap-1.5">
          {FLOW_STEPS.map((step, idx) => {
            const Icon = step.icon;
            const active = idx === flowIndex;
            const passed = idx < flowIndex;
            return (
              <motion.div
                key={step.id}
                animate={{
                  scale: active ? 1.04 : 1,
                  opacity: active ? 1 : passed ? 0.8 : 0.5,
                }}
                transition={{ duration: 0.3, ease: EASE_OUT }}
                className={`relative rounded-xl py-2 px-1 flex flex-col items-center gap-1 border transition-colors ${
                  active
                    ? `${step.bg} shadow-lg`
                    : 'bg-slate-900/50 border-white/[0.04]'
                }`}
              >
                <Icon className={`w-4 h-4 ${active || passed ? step.color : 'text-slate-500'}`} />
                <span className="text-[10px] font-bold text-slate-100 whitespace-nowrap">
                  {step.label}
                </span>
                {active && (
                  <motion.span
                    layoutId="activeFlowDot"
                    className="w-1 h-1 rounded-full bg-emerald-400"
                  />
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
