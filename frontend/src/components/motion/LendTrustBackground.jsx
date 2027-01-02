import React, { useEffect, useRef } from 'react';

/**
 * "Night Neighborhood" background for LendTrust.
 *
 * Three depth layers, all rendered on a single canvas:
 *  1. Topographic contour map of the neighborhood (pre-rendered once per resize).
 *  2. A trust network of homes linked to their nearest neighbors, with a few
 *     mint "safe exchange zones" that emit slow radar rings.
 *  3. Honey-colored handover pulses that hop between homes along the network,
 *     lighting the route behind them and pinging the destination on arrival.
 *
 * The pointer acts as a "trust radius" that warms nearby homes, and the layers
 * parallax at different depths. Reduced-motion users get a single static frame.
 */

const HONEY = '240, 180, 80';
const MINT = '95, 212, 190';
const FOG = '169, 183, 188';

function mulberry32(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function createNoise(seed) {
  const rand = mulberry32(seed);
  const size = 256;
  const perm = new Uint8Array(size * 2);
  const values = new Float32Array(size);
  for (let i = 0; i < size; i++) {
    perm[i] = i;
    values[i] = rand();
  }
  for (let i = size - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [perm[i], perm[j]] = [perm[j], perm[i]];
  }
  for (let i = 0; i < size; i++) perm[i + size] = perm[i];

  const lattice = (ix, iy) => values[perm[(ix & 255) + perm[iy & 255]]];
  const smooth = (t) => t * t * (3 - 2 * t);

  const value = (x, y) => {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = smooth(x - ix);
    const fy = smooth(y - iy);
    const a = lattice(ix, iy);
    const b = lattice(ix + 1, iy);
    const c = lattice(ix, iy + 1);
    const d = lattice(ix + 1, iy + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  };

  return (x, y) => value(x, y) * 0.6 + value(x * 2.1, y * 2.1) * 0.28 + value(x * 4.3, y * 4.3) * 0.12;
}

function renderContours(width, height) {
  const off = document.createElement('canvas');
  off.width = Math.ceil(width);
  off.height = Math.ceil(height);
  const ctx = off.getContext('2d');
  if (!ctx) return off;

  const noise = createNoise(7);
  const cell = 12;
  const cols = Math.ceil(width / cell) + 1;
  const rows = Math.ceil(height / cell) + 1;
  const freq = 1 / 340;
  const field = new Float32Array(cols * rows);
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      field[y * cols + x] = noise(x * cell * freq, y * cell * freq);
    }
  }

  const levels = 14;
  const lerp = (a, b, t) => (t - a) / (b - a || 1e-6);

  for (let l = 1; l < levels; l++) {
    const t = 0.18 + (l / levels) * 0.64;
    const major = l % 4 === 0;
    ctx.beginPath();
    ctx.strokeStyle = major ? `rgba(${FOG}, 0.11)` : `rgba(${FOG}, 0.05)`;
    ctx.lineWidth = major ? 1 : 0.8;

    for (let y = 0; y < rows - 1; y++) {
      for (let x = 0; x < cols - 1; x++) {
        const a = field[y * cols + x];
        const b = field[y * cols + x + 1];
        const c = field[(y + 1) * cols + x + 1];
        const d = field[(y + 1) * cols + x];
        const code = (a > t ? 8 : 0) | (b > t ? 4 : 0) | (c > t ? 2 : 0) | (d > t ? 1 : 0);
        if (code === 0 || code === 15) continue;

        const px = x * cell;
        const py = y * cell;
        const top = [px + cell * lerp(a, b, t), py];
        const right = [px + cell, py + cell * lerp(b, c, t)];
        const bottom = [px + cell * lerp(d, c, t), py + cell];
        const left = [px, py + cell * lerp(a, d, t)];

        const seg = (p, q) => {
          ctx.moveTo(p[0], p[1]);
          ctx.lineTo(q[0], q[1]);
        };

        switch (code) {
          case 1: case 14: seg(left, bottom); break;
          case 2: case 13: seg(bottom, right); break;
          case 3: case 12: seg(left, right); break;
          case 4: case 11: seg(top, right); break;
          case 5: seg(left, top); seg(bottom, right); break;
          case 6: case 9: seg(top, bottom); break;
          case 7: case 8: seg(left, top); break;
          case 10: seg(left, bottom); seg(top, right); break;
          default: break;
        }
      }
    }
    ctx.stroke();
  }

  return off;
}

function buildNetwork(width, height) {
  const rand = mulberry32(42);
  const spacing = Math.max(120, Math.sqrt((width * height) / 60));
  const nodes = [];
  for (let y = spacing * 0.5; y < height; y += spacing) {
    for (let x = spacing * 0.5; x < width; x += spacing) {
      if (rand() < 0.18) continue;
      nodes.push({
        x: x + (rand() - 0.5) * spacing * 0.8,
        y: y + (rand() - 0.5) * spacing * 0.8,
        r: 1.2 + rand() * 1.4,
        safe: rand() < 0.12,
        phase: rand(),
        flash: 0,
        warmth: 0,
        links: [],
      });
    }
  }

  const edges = [];
  const edgeKey = new Set();
  nodes.forEach((n, i) => {
    const nearest = nodes
      .map((m, j) => ({ j, d: (m.x - n.x) ** 2 + (m.y - n.y) ** 2 }))
      .filter((o) => o.j !== i)
      .sort((p, q) => p.d - q.d)
      .slice(0, 3);
    nearest.forEach(({ j, d }) => {
      if (d > (spacing * 1.9) ** 2) return;
      const key = i < j ? `${i}-${j}` : `${j}-${i}`;
      if (edgeKey.has(key)) return;
      edgeKey.add(key);
      const idx = edges.length;
      const mx = (n.x + nodes[j].x) / 2;
      const my = (n.y + nodes[j].y) / 2;
      const bend = (rand() - 0.5) * 0.35;
      edges.push({
        a: i,
        b: j,
        cx: mx + (nodes[j].y - n.y) * bend,
        cy: my - (nodes[j].x - n.x) * bend,
        heat: 0,
      });
      n.links.push(idx);
      nodes[j].links.push(idx);
    });
  });

  return { nodes, edges };
}

export default function LendTrustBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const PAD = 60;

    let width = 0;
    let height = 0;
    let contours = null;
    let network = { nodes: [], edges: [] };
    let pulses = [];
    let rafId = 0;
    let running = true;
    let lastTime = performance.now();

    const pointer = { x: -9999, y: -9999, tx: 0, ty: 0, px: 0, py: 0 };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      contours = renderContours(width + PAD * 2, height + PAD * 2);
      network = buildNetwork(width + PAD, height + PAD);
      pulses = [];
    };

    const spawnPulse = () => {
      const { nodes, edges } = network;
      if (!edges.length) return;
      let current = Math.floor(Math.random() * nodes.length);
      const route = [];
      const hops = 2 + Math.floor(Math.random() * 3);
      let prevEdge = -1;
      for (let h = 0; h < hops; h++) {
        const options = nodes[current].links.filter((e) => e !== prevEdge);
        if (!options.length) break;
        const edgeIdx = options[Math.floor(Math.random() * options.length)];
        const edge = edges[edgeIdx];
        const next = edge.a === current ? edge.b : edge.a;
        route.push({ edgeIdx, from: current, to: next });
        prevEdge = edgeIdx;
        current = next;
      }
      if (!route.length) return;
      pulses.push({ route, hop: 0, t: 0, speed: 0.45 + Math.random() * 0.35, trail: [] });
    };

    const pointOnEdge = (edge, fromIdx, t) => {
      const { nodes } = network;
      const forward = edge.a === fromIdx;
      const p0 = forward ? nodes[edge.a] : nodes[edge.b];
      const p2 = forward ? nodes[edge.b] : nodes[edge.a];
      const inv = 1 - t;
      return {
        x: inv * inv * p0.x + 2 * inv * t * edge.cx + t * t * p2.x,
        y: inv * inv * p0.y + 2 * inv * t * edge.cy + t * t * p2.y,
      };
    };

    const onMove = (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.tx = (e.clientX / width - 0.5) * 2;
      pointer.ty = (e.clientY / height - 0.5) * 2;
    };
    const onLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
      pointer.tx = 0;
      pointer.ty = 0;
    };
    const onVisibility = () => {
      running = !document.hidden;
      if (running && !reduceMotion) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(frame);
      } else {
        cancelAnimationFrame(rafId);
      }
    };

    const draw = (time, dt) => {
      const { nodes, edges } = network;
      ctx.clearRect(0, 0, width, height);

      pointer.px += (pointer.tx - pointer.px) * Math.min(1, dt * 3);
      pointer.py += (pointer.ty - pointer.py) * Math.min(1, dt * 3);
      const drift = reduceMotion ? 0 : Math.sin(time * 0.00005) * 14;
      const scrollShift = reduceMotion ? 0 : Math.min(window.scrollY * 0.04, PAD * 0.8);

      // Layer 1: contour map (deepest parallax)
      if (contours) {
        ctx.drawImage(
          contours,
          -PAD - pointer.px * 22 + drift,
          -PAD - pointer.py * 22 - scrollShift
        );
      }

      // Layer 2 & 3: network
      const ox = -PAD / 2 - pointer.px * 10;
      const oy = -PAD / 2 - pointer.py * 10 - scrollShift * 0.5;
      ctx.save();
      ctx.translate(ox, oy);

      const localPX = pointer.x - ox;
      const localPY = pointer.y - oy;
      const RADIUS = 200;

      nodes.forEach((n) => {
        const d = Math.hypot(n.x - localPX, n.y - localPY);
        const target = d < RADIUS ? 1 - d / RADIUS : 0;
        n.warmth += (target - n.warmth) * Math.min(1, dt * 4);
        n.flash = Math.max(0, n.flash - dt * 0.9);
      });

      ctx.lineWidth = 1;
      edges.forEach((e) => {
        const a = nodes[e.a];
        const b = nodes[e.b];
        e.heat = Math.max(0, e.heat - dt * 0.35);
        const warm = (a.warmth + b.warmth) / 2;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.quadraticCurveTo(e.cx, e.cy, b.x, b.y);
        ctx.strokeStyle = `rgba(${FOG}, ${0.07 + warm * 0.18})`;
        ctx.stroke();
        if (e.heat > 0.01) {
          ctx.strokeStyle = `rgba(${HONEY}, ${e.heat * 0.45})`;
          ctx.lineWidth = 1.4;
          ctx.stroke();
          ctx.lineWidth = 1;
        }
      });

      nodes.forEach((n) => {
        const color = n.safe ? MINT : n.warmth > 0.05 ? HONEY : FOG;
        const base = n.safe ? 0.75 : 0.35;
        const alpha = Math.min(1, base + n.warmth * 0.6 + n.flash * 0.6);

        if (n.safe && !reduceMotion) {
          const cycle = (time * 0.00022 + n.phase) % 1;
          ctx.beginPath();
          ctx.arc(n.x, n.y, 6 + cycle * 34, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${MINT}, ${(1 - cycle) * 0.28})`;
          ctx.stroke();
        }

        if (n.flash > 0.01) {
          ctx.beginPath();
          ctx.arc(n.x, n.y, 4 + (1 - n.flash) * 22, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${HONEY}, ${n.flash * 0.5})`;
          ctx.stroke();
        }

        if (n.safe || n.warmth > 0.05 || n.flash > 0.01) {
          const glow = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, 14);
          glow.addColorStop(0, `rgba(${color}, ${alpha * 0.35})`);
          glow.addColorStop(1, `rgba(${color}, 0)`);
          ctx.fillStyle = glow;
          ctx.fillRect(n.x - 14, n.y - 14, 28, 28);
        }

        ctx.beginPath();
        ctx.arc(n.x, n.y, n.safe ? n.r + 0.8 : n.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${color}, ${alpha})`;
        ctx.fill();
      });

      // Handover pulses
      if (!reduceMotion) {
        const targetPulses = width < 640 ? 3 : 6;
        if (pulses.length < targetPulses && Math.random() < dt * 1.2) spawnPulse();

        pulses = pulses.filter((p) => {
          const leg = p.route[p.hop];
          const edge = edges[leg.edgeIdx];
          p.t += dt * p.speed;
          edge.heat = Math.max(edge.heat, 0.6);

          if (p.t >= 1) {
            nodes[leg.to].flash = 1;
            p.hop += 1;
            p.t = 0;
            if (p.hop >= p.route.length) return false;
          }

          const cur = p.route[p.hop];
          const pos = pointOnEdge(edges[cur.edgeIdx], cur.from, p.t);
          p.trail.push(pos);
          if (p.trail.length > 18) p.trail.shift();

          for (let i = 1; i < p.trail.length; i++) {
            const k = i / p.trail.length;
            ctx.beginPath();
            ctx.moveTo(p.trail[i - 1].x, p.trail[i - 1].y);
            ctx.lineTo(p.trail[i].x, p.trail[i].y);
            ctx.strokeStyle = `rgba(${HONEY}, ${k * 0.55})`;
            ctx.lineWidth = k * 2.2;
            ctx.stroke();
          }
          ctx.lineWidth = 1;

          const head = ctx.createRadialGradient(pos.x, pos.y, 0, pos.x, pos.y, 10);
          head.addColorStop(0, `rgba(${HONEY}, 0.9)`);
          head.addColorStop(1, `rgba(${HONEY}, 0)`);
          ctx.fillStyle = head;
          ctx.fillRect(pos.x - 10, pos.y - 10, 20, 20);
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, 1.8, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(254, 248, 236, 0.95)';
          ctx.fill();
          return true;
        });
      }

      ctx.restore();
    };

    function frame(now) {
      if (!running) return;
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      draw(now, dt);
      rafId = requestAnimationFrame(frame);
    }

    resize();

    if (reduceMotion) {
      draw(0, 0);
    } else {
      rafId = requestAnimationFrame(frame);
    }

    let resizeTimer;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        resize();
        if (reduceMotion) draw(0, 0);
      }, 150);
    };

    window.addEventListener('resize', onResize);
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      running = false;
      cancelAnimationFrame(rafId);
      clearTimeout(resizeTimer);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-brand-ink">
      {/* Slow atmospheric light: porch-light warmth top-left, cool sea-glass bottom-right */}
      <div className="absolute -top-[20%] -left-[10%] h-[70vh] w-[70vw] rounded-full bg-honey-500/[0.07] blur-[120px] animate-aurora-a" />
      <div className="absolute -bottom-[25%] -right-[10%] h-[70vh] w-[60vw] rounded-full bg-mint-500/[0.06] blur-[120px] animate-aurora-b" />

      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

      {/* Readability vignette keeps the center calm behind content */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(8,16,20,0.55)_0%,rgba(8,16,20,0.15)_55%,rgba(8,16,20,0.75)_100%)]" />
    </div>
  );
}
