import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  useScroll,
  useSpring,
  useInView,
  useMotionValue,
  useMotionTemplate,
  animate,
} from 'framer-motion';

export const EASE_OUT = [0.22, 1, 0.36, 1];

/**
 * Ultra-thin scroll progress bar pinned to the top edge.
 */
export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  return (
    <motion.div
      style={{ scaleX }}
      className="fixed top-0 left-0 right-0 h-[2px] origin-left z-50 bg-gradient-to-r from-brand-primary via-brand-secondary to-brand-accent pointer-events-none"
    />
  );
}

/**
 * Smooth 60fps interactive constellation particle network on HTML5 canvas.
 */
export function ParticleField({ className = '', density = 52 }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId;
    let width = 0;
    let height = 0;
    const pointer = { x: -9999, y: -9999 };

    const palette = [
      'rgba(99, 102, 241, ', // indigo
      'rgba(139, 92, 246, ', // violet
      'rgba(16, 185, 129, ', // emerald
    ];

    let particles = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.parentElement?.getBoundingClientRect();
      width = rect ? rect.width : window.innerWidth;
      height = rect ? rect.height : window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(80, Math.max(28, Math.round((width * height) / (1920 * 1080 / density))));
      particles = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.42,
        vy: (Math.random() - 0.5) * 0.42,
        r: Math.random() * 1.9 + 1.0,
        color: palette[i % palette.length],
        alpha: Math.random() * 0.45 + 0.35,
      }));
    };

    const handleMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
    };

    const handleLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;
        if (p.y < -10) p.y = height + 10;
        if (p.y > height + 10) p.y = -10;

        // Gentle mouse attraction ripple
        const dxm = pointer.x - p.x;
        const dym = pointer.y - p.y;
        const distM = Math.hypot(dxm, dym);
        if (distM < 150 && distM > 0) {
          p.x -= (dxm / distM) * 0.35;
          p.y -= (dym / distM) * 0.35;
          ctx.beginPath();
          ctx.strokeStyle = `rgba(99, 102, 241, ${(1 - distM / 150) * 0.3})`;
          ctx.lineWidth = 0.8;
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(pointer.x, pointer.y);
          ctx.stroke();
        }

        // Connect neighboring particles
        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 130) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(129, 140, 248, ${(1 - dist / 130) * 0.16})`;
            ctx.lineWidth = 0.7;
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
        }

        // Draw glowing dot
        ctx.beginPath();
        ctx.fillStyle = `${p.color}${p.alpha})`;
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(draw);
    };

    resize();
    draw();

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseleave', handleLeave);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseleave', handleLeave);
    };
  }, [density]);

  return (
    <canvas
      ref={canvasRef}
      className={`pointer-events-none absolute inset-0 w-full h-full ${className}`}
    />
  );
}

/**
 * Rich ambient aurora, animated perspective grid, and drifting light beams.
 */
export function AuroraBackground({ className = '', withBeams = true }) {
  return (
    <div className={`pointer-events-none overflow-hidden absolute inset-0 -z-10 ${className}`}>
      {/* Vivid drifting gradient orbs */}
      <div className="absolute -top-36 left-1/4 w-[620px] h-[620px] rounded-full bg-brand-primary/28 blur-[125px] animate-aurora-a" />
      <div className="absolute top-12 right-[8%] w-[520px] h-[520px] rounded-full bg-brand-secondary/24 blur-[125px] animate-aurora-b" />
      <div className="absolute bottom-0 left-[12%] w-[500px] h-[500px] rounded-full bg-brand-accent/18 blur-[130px] animate-aurora-a" />

      {/* Subtle glowing architectural grid */}
      <div className="absolute inset-0 hero-grid-bg opacity-70" />

      {/* Diagonal soft light beams */}
      {withBeams && (
        <div className="absolute inset-0 overflow-hidden">
          <div
            className="absolute left-[18%] top-0 w-[1.5px] h-72 bg-gradient-to-b from-transparent via-indigo-400/60 to-transparent animate-beam"
            style={{ animationDelay: '0s', animationDuration: '6.5s' }}
          />
          <div
            className="absolute left-[52%] top-0 w-[1.5px] h-80 bg-gradient-to-b from-transparent via-emerald-400/50 to-transparent animate-beam"
            style={{ animationDelay: '2.2s', animationDuration: '8s' }}
          />
          <div
            className="absolute left-[82%] top-0 w-[1.5px] h-64 bg-gradient-to-b from-transparent via-violet-400/55 to-transparent animate-beam"
            style={{ animationDelay: '4.1s', animationDuration: '7.2s' }}
          />
        </div>
      )}
    </div>
  );
}

/**
 * Rotating concentric orbital radar rings behind the centered hero.
 */
export function OrbitRings({ className = '' }) {
  return (
    <div
      className={`pointer-events-none flex items-center justify-center absolute inset-0 overflow-hidden -z-10 ${className}`}
    >
      {/* Inner dashed ring */}
      <div className="w-[460px] h-[460px] sm:w-[560px] sm:h-[560px] rounded-full border border-indigo-400/20 border-dashed animate-spin-slow absolute">
        <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-brand-primary shadow-[0_0_16px_4px_rgba(99,102,241,0.85)]" />
        <span className="absolute bottom-6 right-12 w-2 h-2 rounded-full bg-brand-accent shadow-[0_0_12px_3px_rgba(16,185,129,0.85)]" />
      </div>

      {/* Outer subtle ring */}
      <div className="w-[700px] h-[700px] sm:w-[860px] sm:h-[860px] rounded-full border border-emerald-400/12 animate-spin-reverse-slow absolute">
        <span className="absolute top-1/2 -right-1.5 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-brand-secondary shadow-[0_0_16px_4px_rgba(139,92,246,0.85)]" />
        <span className="absolute top-14 left-24 w-2 h-2 rounded-full bg-sky-400 shadow-[0_0_12px_3px_rgba(56,189,248,0.8)]" />
      </div>
    </div>
  );
}

/**
 * Scroll-triggered reveal animation wrapper.
 */
export function Reveal({
  children,
  className = '',
  delay = 0,
  direction = 'up',
  distance = 24,
  once = true,
}) {
  const offsets = {
    up: { y: distance, x: 0 },
    down: { y: -distance, x: 0 },
    left: { x: distance, y: 0 },
    right: { x: -distance, y: 0 },
    none: { x: 0, y: 0 },
  };
  const offset = offsets[direction] || offsets.up;

  return (
    <motion.div
      initial={{ opacity: 0, ...offset, scale: direction === 'scale' ? 0.96 : 1 }}
      whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      viewport={{ once, amount: 'some' }}
      transition={{ duration: 0.6, delay, ease: EASE_OUT }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Staggered grid / list container.
 */
export function StaggerGroup({ children, className = '', stagger = 0.06, delay = 0 }) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 'some' }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: stagger,
            delayChildren: delay,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className = '' }) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 20, scale: 0.97 },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: { duration: 0.5, ease: EASE_OUT },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Smooth animated numeric counter triggered when scrolled into view.
 */
export function AnimatedCounter({ value, suffix = '', prefix = '', duration = 1.4 }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 'some' });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!isInView) return;
    const controls = animate(0, Number(value) || 0, {
      duration,
      ease: EASE_OUT,
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    });
    return () => controls.stop();
  }, [isInView, value, duration]);

  return (
    <span ref={ref}>
      {prefix}
      {display}
      {suffix}
    </span>
  );
}

/**
 * Interactive card with cursor-tracked radial spotlight glow.
 */
export function SpotlightCard({
  children,
  className = '',
  spotlightColor = 'rgba(99, 102, 241, 0.16)',
  onClick,
}) {
  const mouseX = useMotionValue(-300);
  const mouseY = useMotionValue(-300);

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  };

  const handleMouseLeave = () => {
    mouseX.set(-300);
    mouseY.set(-300);
  };

  const background = useMotionTemplate`radial-gradient(280px circle at ${mouseX}px ${mouseY}px, ${spotlightColor}, transparent 75%)`;

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      className={`relative overflow-hidden group ${className}`}
    >
      <motion.div
        className="pointer-events-none absolute -inset-px rounded-[inherit] opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{ background }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}

/**
 * Gentle organic floating animation for hero badges / visual pills.
 */
export function FloatingElement({ children, className = '', yOffset = 10, duration = 4.6, delay = 0 }) {
  return (
    <motion.div
      animate={{ y: [-yOffset / 2, yOffset / 2, -yOffset / 2] }}
      transition={{ duration, repeat: Infinity, ease: 'easeInOut', delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Smooth page / tab transition wrapper used inside AnimatePresence.
 */
export function PageTransition({ children, pageKey, className = '' }) {
  return (
    <motion.div
      key={pageKey}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.3, ease: EASE_OUT }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
