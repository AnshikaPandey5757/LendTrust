import React, { useEffect, useRef } from 'react';

/**
 * Pure Jet-Black (#000000) LendTrust-relevant animated background:
 * Renders a crisp, clearly visible 60fps HTML5 Canvas hyperlocal P2P exchange network:
 * - Subtle neighborhood street-grid on pure #000000 black
 * - Verified Safe-Exchange hubs with clearly visible pulsing emerald/indigo radar rings
 * - Smooth glowing P2P handover pulses traveling along curved routes between nearby peers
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

    // Normalized peer & safe-zone hub coordinates spread across the full viewport
    const HUB_ANCHORS = [
      { rx: 0.1, ry: 0.18, color: '16, 185, 129', safe: true },   // Top-left Safe Zone
      { rx: 0.88, ry: 0.2, color: '99, 102, 241', safe: true },   // Top-right Safe Zone
      { rx: 0.14, ry: 0.56, color: '99, 102, 241', safe: false }, // Mid-left Peer
      { rx: 0.86, ry: 0.58, color: '16, 185, 129', safe: true },  // Mid-right Safe Zone
      { rx: 0.12, ry: 0.86, color: '16, 185, 129', safe: true },  // Bottom-left Safe Zone
      { rx: 0.85, ry: 0.84, color: '139, 92, 246', safe: false }, // Bottom-right Peer
      { rx: 0.48, ry: 0.12, color: '16, 185, 129', safe: false }, // Top-center Peer
      { rx: 0.52, ry: 0.9, color: '99, 102, 241', safe: true },   // Bottom-center Safe Zone
    ];

    // P2P lending / handover routes between hubs
    const ROUTES = [
      { from: 0, to: 6, speed: 0.0038, color: '16, 185, 129' },
      { from: 6, to: 1, speed: 0.0035, color: '99, 102, 241' },
      { from: 0, to: 2, speed: 0.0042, color: '16, 185, 129' },
      { from: 1, to: 3, speed: 0.004, color: '99, 102, 241' },
      { from: 2, to: 4, speed: 0.0036, color: '139, 92, 246' },
      { from: 3, to: 5, speed: 0.0039, color: '16, 185, 129' },
      { from: 4, to: 7, speed: 0.0034, color: '16, 185, 129' },
      { from: 7, to: 5, speed: 0.0037, color: '99, 102, 241' },
      { from: 2, to: 3, speed: 0.0026, color: '16, 185, 129' },
    ];

    const routeState = ROUTES.map((r, i) => ({
      ...r,
      progress: (i * 0.17) % 1,
    }));

    const ringPhases = HUB_ANCHORS.map((_, i) => (i * 0.23) % 1);

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onMove = (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    };
    const onLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
    };

    const getPoint = (idx) => ({
      x: HUB_ANCHORS[idx].rx * width,
      y: HUB_ANCHORS[idx].ry * height,
      ...HUB_ANCHORS[idx],
    });

    const getQuadraticPoint = (p0, cp, p2, t) => {
      const inv = 1 - t;
      return {
        x: inv * inv * p0.x + 2 * inv * t * cp.x + t * t * p2.x,
        y: inv * inv * p0.y + 2 * inv * t * cp.y + t * t * p2.y,
      };
    };

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // 1. Subtle neighborhood street-block grid lines on pure black
      const gridStep = 72;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x <= width; x += gridStep) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      for (let y = 0; y <= height; y += gridStep) {
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();

      // 2. Curved P2P Exchange Routes + Moving Handover Pulses
      for (let i = 0; i < routeState.length; i++) {
        const r = routeState[i];
        r.progress = (r.progress + r.speed) % 1;

        const p0 = getPoint(r.from);
        const p2 = getPoint(r.to);
        const midX = (p0.x + p2.x) / 2;
        const midY = (p0.y + p2.y) / 2;
        const cp = {
          x: midX + (p0.y - p2.y) * 0.14,
          y: midY + (p2.x - p0.x) * 0.14,
        };

        // Base dashed route
        ctx.save();
        ctx.setLineDash([5, 7]);
        ctx.strokeStyle = `rgba(${r.color}, 0.22)`;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.quadraticCurveTo(cp.x, cp.y, p2.x, p2.y);
        ctx.stroke();
        ctx.restore();

        // Glowing trailing arc segment
        const trailSteps = 12;
        for (let s = 0; s < trailSteps; s++) {
          const tA = Math.max(0, r.progress - s * 0.012);
          const tB = Math.max(0, r.progress - (s + 1) * 0.012);
          const ptA = getQuadraticPoint(p0, cp, p2, tA);
          const ptB = getQuadraticPoint(p0, cp, p2, tB);
          const alpha = (1 - s / trailSteps) * 0.75;
          ctx.beginPath();
          ctx.strokeStyle = `rgba(${r.color}, ${alpha})`;
          ctx.lineWidth = 2.4;
          ctx.moveTo(ptA.x, ptA.y);
          ctx.lineTo(ptB.x, ptB.y);
          ctx.stroke();
        }

        // Bright handover pulse dot
        const head = getQuadraticPoint(p0, cp, p2, r.progress);
        ctx.beginPath();
        ctx.fillStyle = `rgba(${r.color}, 0.28)`;
        ctx.arc(head.x, head.y, 9, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.fillStyle = '#ffffff';
        ctx.arc(head.x, head.y, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Safe-Zone Hubs with Expanding Radar Rings
      for (let i = 0; i < HUB_ANCHORS.length; i++) {
        const pt = getPoint(i);
        ringPhases[i] = (ringPhases[i] + 0.0055) % 1;
        const p = ringPhases[i];

        // Primary expanding ring
        const maxR = pt.safe ? 68 : 44;
        const radius = 8 + p * maxR;
        const alpha = (1 - p) * (pt.safe ? 0.65 : 0.42);
        ctx.beginPath();
        ctx.strokeStyle = `rgba(${pt.color}, ${alpha})`;
        ctx.lineWidth = 1.6;
        ctx.arc(pt.x, pt.y, radius, 0, Math.PI * 2);
        ctx.stroke();

        // Secondary offset ring for safe hubs
        if (pt.safe) {
          const p2 = (p + 0.5) % 1;
          ctx.beginPath();
          ctx.strokeStyle = `rgba(${pt.color}, ${(1 - p2) * 0.45})`;
          ctx.lineWidth = 1.2;
          ctx.arc(pt.x, pt.y, 8 + p2 * maxR, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Hub core dot
        ctx.beginPath();
        ctx.fillStyle = `rgba(${pt.color}, 0.25)`;
        ctx.arc(pt.x, pt.y, 11, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.fillStyle = `rgba(${pt.color}, 0.95)`;
        ctx.arc(pt.x, pt.y, 3.6, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Subtle Cursor Proximity Highlight
      if (pointer.x > 0 && pointer.y > 0) {
        const grad = ctx.createRadialGradient(
          pointer.x,
          pointer.y,
          0,
          pointer.x,
          pointer.y,
          260
        );
        grad.addColorStop(0, 'rgba(16, 185, 129, 0.08)');
        grad.addColorStop(0.5, 'rgba(99, 102, 241, 0.04)');
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
      }

      rafId = requestAnimationFrame(render);
    };

    resize();
    render();

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseleave', onLeave);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-black"
    >
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
}
