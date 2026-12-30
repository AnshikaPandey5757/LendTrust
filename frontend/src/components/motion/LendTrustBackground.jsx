import React, { useEffect, useRef } from 'react';
import { motion, useMotionValue, useMotionTemplate, useSpring } from 'framer-motion';

/**
 * Pure Jet-Black (#000000) full-page animated background:
 * - True #000000 canvas (zero blue/navy tint)
 * - Crisp, clearly visible 60fps Canvas floating glowing particles & rising light-streak meteors
 * - Interactive cursor spotlight that illuminates nearby particles & dot matrix
 * - Subtle neutral/emerald/violet accent orbs moving smoothly at visible speed
 */
export default function LendTrustBackground() {
  const canvasRef = useRef(null);
  const rawX = useMotionValue(-600);
  const rawY = useMotionValue(-600);
  const smoothX = useSpring(rawX, { stiffness: 160, damping: 26 });
  const smoothY = useSpring(rawY, { stiffness: 160, damping: 26 });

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

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId;
    let width = window.innerWidth;
    let height = window.innerHeight;
    const pointer = { x: -9999, y: -9999 };

    const colors = [
      '255, 255, 255', // crisp white starlight
      '16, 185, 129',  // emerald trust accent
      '167, 139, 250', // soft violet
    ];

    let sparks = [];
    let meteors = [];

    const setup = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // 85 clearly visible drifting bokeh / starlight sparks across the black canvas
      const sparkCount = Math.min(95, Math.max(45, Math.round((width * height) / 16000)));
      sparks = Array.from({ length: sparkCount }, (_, i) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.45,
        vy: -Math.random() * 0.55 - 0.18, // gentle upward drift
        r: Math.random() * 1.9 + 0.8,
        rgb: colors[i % colors.length],
        phase: Math.random() * Math.PI * 2,
        speed: 0.025 + Math.random() * 0.025,
      }));

      // 6 diagonal glowing light-streaks (meteors) gliding smoothly across the black background
      meteors = Array.from({ length: 6 }, (_, i) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        len: 90 + Math.random() * 110,
        speed: 2.2 + Math.random() * 1.8,
        rgb: i % 2 === 0 ? '16, 185, 129' : '167, 139, 250',
        alpha: 0.35 + Math.random() * 0.3,
      }));
    };

    const handleMove = (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    };
    const handleLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      // 1. Drifting glowing sparks
      for (let i = 0; i < sparks.length; i++) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.phase += s.speed;

        if (s.y < -15) {
          s.y = height + 15;
          s.x = Math.random() * width;
        }
        if (s.x < -15) s.x = width + 15;
        if (s.x > width + 15) s.x = -15;

        // Brighten near mouse cursor
        const dist = Math.hypot(pointer.x - s.x, pointer.y - s.y);
        const boost = dist < 180 ? (1 - dist / 180) * 0.55 : 0;
        const alpha = Math.min(1, 0.32 + 0.35 * Math.sin(s.phase) + boost);

        // Soft outer glow
        ctx.beginPath();
        ctx.fillStyle = `rgba(${s.rgb}, ${alpha * 0.22})`;
        ctx.arc(s.x, s.y, s.r * 3.6, 0, Math.PI * 2);
        ctx.fill();

        // Crisp core
        ctx.beginPath();
        ctx.fillStyle = `rgba(${s.rgb}, ${alpha})`;
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Smooth diagonal light-streak meteors
      for (let i = 0; i < meteors.length; i++) {
        const m = meteors[i];
        m.x += m.speed;
        m.y += m.speed * 0.55;

        if (m.x - m.len > width + 80 || m.y - m.len > height + 80) {
          if (Math.random() > 0.5) {
            m.x = Math.random() * width * 0.7;
            m.y = -40;
          } else {
            m.x = -40;
            m.y = Math.random() * height * 0.6;
          }
        }

        const tailX = m.x - m.len;
        const tailY = m.y - m.len * 0.55;
        const grad = ctx.createLinearGradient(tailX, tailY, m.x, m.y);
        grad.addColorStop(0, `rgba(${m.rgb}, 0)`);
        grad.addColorStop(0.75, `rgba(${m.rgb}, ${m.alpha * 0.6})`);
        grad.addColorStop(1, `rgba(255, 255, 255, ${m.alpha})`);

        ctx.beginPath();
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.6;
        ctx.moveTo(tailX, tailY);
        ctx.lineTo(m.x, m.y);
        ctx.stroke();

        // Bright meteor tip
        ctx.beginPath();
        ctx.fillStyle = `rgba(255, 255, 255, ${m.alpha})`;
        ctx.arc(m.x, m.y, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(draw);
    };

    setup();
    draw();

    window.addEventListener('resize', setup);
    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseleave', handleLeave);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', setup);
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseleave', handleLeave);
    };
  }, []);

  const cursorSpotlight = useMotionTemplate`radial-gradient(460px circle at ${smoothX}px ${smoothY}px, rgba(255, 255, 255, 0.065), rgba(16, 185, 129, 0.04) 45%, transparent 75%)`;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-black"
    >
      {/* Subtle crisp dot matrix on pure black */}
      <div
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage: 'radial-gradient(rgba(255, 255, 255, 0.16) 1px, transparent 1px)',
          backgroundSize: '32px 32px',
        }}
      />

      {/* Two subtle moving accent glows (kept compact so the background stays unmistakably pure black) */}
      <motion.div
        animate={{
          x: ['-10%', '15%', '-10%'],
          y: ['-8%', '10%', '-8%'],
        }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -top-32 left-[12%] w-[360px] h-[360px] rounded-full bg-emerald-500/[0.11] blur-[110px]"
      />

      <motion.div
        animate={{
          x: ['12%', '-14%', '12%'],
          y: ['8%', '-10%', '8%'],
        }}
        transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute bottom-[-10%] right-[10%] w-[400px] h-[400px] rounded-full bg-violet-500/[0.12] blur-[120px]"
      />

      {/* Interactive Cursor Spotlight */}
      <motion.div className="absolute inset-0" style={{ background: cursorSpotlight }} />

      {/* Live 60fps Sparks + Diagonal Light-Streak Meteors */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
    </div>
  );
}
