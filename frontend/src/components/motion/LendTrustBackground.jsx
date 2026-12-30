import React, { useEffect } from 'react';
import { motion, useMotionValue, useMotionTemplate, useSpring } from 'framer-motion';

/**
 * Pure-black (#000000) luxury animated background:
 * - Cursor-reactive soft radial spotlight glow
 * - Slow, fluid liquid-aurora light ribbons (Indigo, Violet, Emerald)
 * - Subtle sweeping light curtain beams + gentle ambient shimmer
 */
export default function LendTrustBackground() {
  const rawX = useMotionValue(-600);
  const rawY = useMotionValue(-600);
  const smoothX = useSpring(rawX, { stiffness: 120, damping: 24 });
  const smoothY = useSpring(rawY, { stiffness: 120, damping: 24 });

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

  const cursorSpotlight = useMotionTemplate`radial-gradient(560px circle at ${smoothX}px ${smoothY}px, rgba(99, 102, 241, 0.13), rgba(16, 185, 129, 0.05) 45%, transparent 75%)`;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-black"
    >
      {/* 1. Top Ambient Spotlight Wash */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 80% 50% at 50% -10%, rgba(99, 102, 241, 0.2), transparent 70%)',
        }}
      />

      {/* 2. Fluid Liquid Aurora Waves on Pure Black */}
      <motion.div
        animate={{
          x: ['-6%', '8%', '-6%'],
          y: ['-4%', '6%', '-4%'],
          scale: [1, 1.12, 1],
        }}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -top-48 left-[10%] w-[650px] h-[520px] rounded-full bg-indigo-600/20 blur-[150px]"
      />

      <motion.div
        animate={{
          x: ['6%', '-8%', '6%'],
          y: ['4%', '-6%', '4%'],
          scale: [1.08, 0.96, 1.08],
        }}
        transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-[25%] -right-32 w-[560px] h-[560px] rounded-full bg-emerald-500/14 blur-[155px]"
      />

      <motion.div
        animate={{
          x: ['-5%', '7%', '-5%'],
          y: ['5%', '-5%', '5%'],
          scale: [1, 1.1, 1],
        }}
        transition={{ duration: 24, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -bottom-40 left-[22%] w-[620px] h-[500px] rounded-full bg-violet-600/18 blur-[155px]"
      />

      {/* 3. Interactive Cursor Spotlight Glow */}
      <motion.div className="absolute inset-0" style={{ background: cursorSpotlight }} />

      {/* 4. Subtle Vertical Light-Curtain Shimmer Streaks */}
      <div className="absolute inset-0 overflow-hidden opacity-40">
        <div
          className="absolute left-[20%] top-0 w-px h-80 bg-gradient-to-b from-transparent via-indigo-400/50 to-transparent animate-beam"
          style={{ animationDelay: '0s', animationDuration: '9s' }}
        />
        <div
          className="absolute left-[50%] top-0 w-px h-96 bg-gradient-to-b from-transparent via-emerald-400/40 to-transparent animate-beam"
          style={{ animationDelay: '3s', animationDuration: '11s' }}
        />
        <div
          className="absolute left-[80%] top-0 w-px h-72 bg-gradient-to-b from-transparent via-violet-400/45 to-transparent animate-beam"
          style={{ animationDelay: '5.5s', animationDuration: '10s' }}
        />
      </div>

      {/* 5. Fine Noise / Matte Depth Vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_45%,rgba(0,0,0,0.65)_100%)]" />
    </div>
  );
}
