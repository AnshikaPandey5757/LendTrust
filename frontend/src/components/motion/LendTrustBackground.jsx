import React, { useEffect } from 'react';
import { motion, useMotionValue, useMotionTemplate, useSpring } from 'framer-motion';

const PROXIMITY_ZONES = [
  { top: '22%', left: '16%', color: 'rgba(16, 185, 129, 0.28)', core: '#10b981', delay: 0 },
  { top: '34%', left: '84%', color: 'rgba(99, 102, 241, 0.28)', core: '#6366f1', delay: 1.8 },
  { top: '76%', left: '78%', color: 'rgba(16, 185, 129, 0.24)', core: '#10b981', delay: 3.4 },
];

/**
 * Pure-black (#000000) LendTrust-relevant background:
 * - Crisp #000000 base with a subtle neighborhood street/block grid
 * - Gently expanding hyperlocal proximity & safe-zone radius rings
 * - Soft cursor-reactive spotlight illumination
 */
export default function LendTrustBackground() {
  const rawX = useMotionValue(-600);
  const rawY = useMotionValue(-600);
  const smoothX = useSpring(rawX, { stiffness: 140, damping: 24 });
  const smoothY = useSpring(rawY, { stiffness: 140, damping: 24 });

  useEffect(() => {
    const onMove = (e) => {
      rawX.set(e.clientX);
      rawY.set(e.clientY);
    };
    const onLeave = () => {
      rawX.set(-600);
      rawY.set(-600);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseleave', onLeave);
    };
  }, [rawX, rawY]);

  const spotlight = useMotionTemplate`radial-gradient(480px circle at ${smoothX}px ${smoothY}px, rgba(255, 255, 255, 0.045), rgba(16, 185, 129, 0.03) 45%, transparent 75%)`;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-black"
    >
      {/* 1. Minimalist Pure-Black Architectural Grid */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255, 255, 255, 0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.035) 1px, transparent 1px)',
          backgroundSize: '72px 72px',
          maskImage: 'radial-gradient(ellipse 85% 80% at 50% 45%, #000 40%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 85% 80% at 50% 45%, #000 40%, transparent 100%)',
        }}
      />

      {/* 2. Subtle Hyperlocal Proximity / Safe-Zone Radius Rings */}
      {PROXIMITY_ZONES.map((zone, idx) => (
        <div
          key={idx}
          className="absolute -translate-x-1/2 -translate-y-1/2 flex items-center justify-center"
          style={{ top: zone.top, left: zone.left }}
        >
          {[0, 1].map((ring) => (
            <motion.span
              key={ring}
              initial={{ scale: 0.25, opacity: 0.65 }}
              animate={{ scale: 2.8, opacity: 0 }}
              transition={{
                duration: 5.5,
                repeat: Infinity,
                ease: 'easeOut',
                delay: zone.delay + ring * 2.75,
              }}
              style={{ borderColor: zone.color }}
              className="absolute w-36 h-36 rounded-full border"
            />
          ))}
          <span
            style={{ backgroundColor: zone.core, boxShadow: `0 0 14px ${zone.core}` }}
            className="w-2 h-2 rounded-full opacity-75"
          />
        </div>
      ))}

      {/* 3. Subtle Emerald & Indigo Edge Accent Glows (keeps center pure #000000) */}
      <div className="absolute -top-40 right-[8%] w-[380px] h-[380px] rounded-full bg-emerald-500/[0.08] blur-[130px]" />
      <div className="absolute -bottom-40 left-[8%] w-[380px] h-[380px] rounded-full bg-indigo-500/[0.08] blur-[130px]" />

      {/* 4. Cursor-Reactive Spotlight */}
      <motion.div className="absolute inset-0" style={{ background: spotlight }} />
    </div>
  );
}
