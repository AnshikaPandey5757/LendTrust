import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

/**
 * Full-page fixed animated background for LendTrust:
 * 1. Smooth morphing indigo / violet / emerald aurora waves across the entire viewport
 * 2. Interactive HTML5 Canvas hyperlocal trust-network mesh (nodes + glowing pulses + cursor reactivity)
 * 3. Subtle architectural perspective grid & animated SVG data-route pulses
 */
export default function LendTrustBackground() {
  const canvasRef = useRef(null);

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

    const nodeColors = [
      '99, 102, 241',  // indigo
      '16, 185, 129',  // emerald
      '139, 92, 246',  // violet
      '56, 189, 248',  // sky
    ];

    let nodes = [];

    const initNodes = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(72, Math.max(32, Math.round((width * height) / 24000)));
      nodes = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.36,
        vy: (Math.random() - 0.5) * 0.36,
        r: Math.random() * 1.8 + 1.1,
        rgb: nodeColors[i % nodeColors.length],
        phase: Math.random() * Math.PI * 2,
      }));
    };

    const onMove = (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    };

    const onLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
    };

    let t = 0;
    const render = () => {
      t += 0.015;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        a.x += a.vx;
        a.y += a.vy;

        if (a.x < -20) a.x = width + 20;
        if (a.x > width + 20) a.x = -20;
        if (a.y < -20) a.y = height + 20;
        if (a.y > height + 20) a.y = -20;

        // Cursor proximity glow & gentle repulsion
        const dxp = pointer.x - a.x;
        const dyp = pointer.y - a.y;
        const distP = Math.hypot(dxp, dyp);
        if (distP < 165 && distP > 0) {
          a.x -= (dxp / distP) * 0.28;
          a.y -= (dyp / distP) * 0.28;
          ctx.beginPath();
          ctx.strokeStyle = `rgba(16, 185, 129, ${(1 - distP / 165) * 0.35})`;
          ctx.lineWidth = 1;
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(pointer.x, pointer.y);
          ctx.stroke();
        }

        // Connect nearby trust nodes
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 145) {
            const alpha = (1 - dist / 145) * 0.18;
            ctx.beginPath();
            ctx.strokeStyle = `rgba(${a.rgb}, ${alpha})`;
            ctx.lineWidth = 0.8;
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }

        // Breathing node halo
        const pulse = 0.55 + 0.35 * Math.sin(t + a.phase);
        ctx.beginPath();
        ctx.fillStyle = `rgba(${a.rgb}, ${pulse * 0.25})`;
        ctx.arc(a.x, a.y, a.r * 3.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.fillStyle = `rgba(${a.rgb}, ${pulse})`;
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(render);
    };

    initNodes();
    render();

    window.addEventListener('resize', initNodes);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseleave', onLeave);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', initNodes);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[#060b16]"
    >
      {/* 1. Morphing Full-Page Aurora Waves */}
      <div className="absolute -top-44 -left-32 w-[680px] h-[680px] rounded-full bg-indigo-600/25 blur-[135px] animate-aurora-a" />
      <div className="absolute top-[20%] -right-40 w-[620px] h-[620px] rounded-full bg-violet-600/22 blur-[140px] animate-aurora-b" />
      <div className="absolute top-[55%] -left-24 w-[560px] h-[560px] rounded-full bg-emerald-500/18 blur-[135px] animate-aurora-a" />
      <div className="absolute -bottom-36 right-[10%] w-[640px] h-[640px] rounded-full bg-sky-500/16 blur-[145px] animate-aurora-b" />

      {/* 2. Subtle Full-Page Grid */}
      <div
        className="absolute inset-0 opacity-[0.22]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(99, 102, 241, 0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(99, 102, 241, 0.14) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
        }}
      />

      {/* 3. Interactive Canvas Trust-Network Constellation */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full opacity-90" />

      {/* 4. Flowing SVG Hyperlocal Route Pulses */}
      <svg
        className="absolute inset-0 w-full h-full opacity-45"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        <defs>
          <linearGradient id="lt-route-indigo" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgba(99,102,241,0)" />
            <stop offset="50%" stopColor="rgba(99,102,241,0.9)" />
            <stop offset="100%" stopColor="rgba(16,185,129,0)" />
          </linearGradient>
          <linearGradient id="lt-route-emerald" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgba(16,185,129,0)" />
            <stop offset="50%" stopColor="rgba(16,185,129,0.9)" />
            <stop offset="100%" stopColor="rgba(139,92,246,0)" />
          </linearGradient>
        </defs>

        <motion.path
          d="M -60 210 L 280 210 L 360 300 L 840 300 L 960 180 L 1520 180"
          stroke="url(#lt-route-indigo)"
          strokeWidth="2"
          strokeDasharray="180 1400"
          initial={{ strokeDashoffset: 1580 }}
          animate={{ strokeDashoffset: 0 }}
          transition={{ duration: 8.5, repeat: Infinity, ease: 'linear' }}
        />

        <motion.path
          d="M -80 640 L 320 640 L 420 530 L 1000 530 L 1120 690 L 1520 690"
          stroke="url(#lt-route-emerald)"
          strokeWidth="2"
          strokeDasharray="200 1500"
          initial={{ strokeDashoffset: 0 }}
          animate={{ strokeDashoffset: 1700 }}
          transition={{ duration: 10.5, repeat: Infinity, ease: 'linear' }}
        />
      </svg>

      {/* Soft vignette for crisp foreground contrast */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,rgba(5,9,18,0.5)_100%)]" />
    </div>
  );
}
