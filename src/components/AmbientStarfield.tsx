import { useEffect, useRef } from 'react';
import { ensureGsapPlugins, gsap, prefersReducedMotion } from '@/src/lib/gsapSetup';
import { wizardingAudio } from '@/src/lib/wizardingAudio';

interface StarDot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  baseAlpha: number;
  phase: number;
  tint: string;
}

interface BokehOrb {
  x: number;
  y: number;
  r: number;
  vy: number;
  driftAmp: number;
  driftSpeed: number;
  phase: number;
  alpha: number;
  rgb: string;
}

interface CloudPuff {
  ox: number;
  oy: number;
  rx: number;
  ry: number;
  shade: number;
}

interface CloudBank {
  x: number;
  y: number;
  speed: number;
  scale: number;
  alpha: number;
  layer: 0 | 1 | 2;
  puffs: CloudPuff[];
}

interface BurstDot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
}

interface RisingEmber {
  x: number;
  y: number;
  r: number;
  vy: number;
  sway: number;
  phase: number;
  alpha: number;
}

interface BoltSegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  width: number;
}

interface LightningBolt {
  segments: BoltSegment[];
  originX: number;
  life: number;
  maxLife: number;
  intensity: number;
  flickerPhase: number;
}

const BOKEH_PALETTE = [
  '234, 193, 108',
  '212, 176, 106',
  '255, 224, 158',
  '134, 160, 232',
  '176, 146, 226',
  '242, 178, 118',
];

const STAR_TINTS = [
  '244, 220, 164',
  '255, 246, 224',
  '208, 220, 252',
  '226, 194, 126',
];

function createCloudBanks(width: number, height: number): CloudBank[] {
  const banks: CloudBank[] = [];
  const layerConfigs: Array<{ count: number; yMin: number; yMax: number; speedMin: number; speedMax: number; alpha: number; scaleMin: number; scaleMax: number }> = [
    // Layer 0: High misty veil clouds
    { count: 5, yMin: 0.04, yMax: 0.32, speedMin: 0.14, speedMax: 0.24, alpha: 0.22, scaleMin: 1.0, scaleMax: 1.45 },
    // Layer 1: Mid billowing storm clouds
    { count: 6, yMin: 0.1, yMax: 0.56, speedMin: 0.28, speedMax: 0.44, alpha: 0.34, scaleMin: 0.9, scaleMax: 1.3 },
    // Layer 2: Faster drifting lower cloud wisps & horizon mist
    { count: 5, yMin: 0.42, yMax: 0.88, speedMin: 0.42, speedMax: 0.65, alpha: 0.22, scaleMin: 1.05, scaleMax: 1.55 },
  ];

  layerConfigs.forEach((cfg, layerIdx) => {
    for (let i = 0; i < cfg.count; i++) {
      const puffCount = 5 + Math.floor(Math.random() * 4);
      const puffs: CloudPuff[] = Array.from({ length: puffCount }, (_, p) => {
        const spread = (p / (puffCount - 1) - 0.5) * 2;
        return {
          ox: spread * (115 + Math.random() * 45),
          oy: (Math.abs(spread) * 18 - 10) + (Math.random() - 0.5) * 24,
          rx: 95 + Math.random() * 75 - Math.abs(spread) * 20,
          ry: 38 + Math.random() * 28 - Math.abs(spread) * 8,
          shade: 0.85 + Math.random() * 0.3,
        };
      });

      banks.push({
        x: (i / cfg.count) * (width + 520) - 260 + (Math.random() - 0.5) * 140,
        y: height * (cfg.yMin + Math.random() * (cfg.yMax - cfg.yMin)),
        speed: cfg.speedMin + Math.random() * (cfg.speedMax - cfg.speedMin),
        scale: cfg.scaleMin + Math.random() * (cfg.scaleMax - cfg.scaleMin),
        alpha: cfg.alpha * (0.85 + Math.random() * 0.3),
        layer: layerIdx as 0 | 1 | 2,
        puffs,
      });
    }
  });

  return banks;
}

function buildForkedBolt(width: number, height: number): { segments: BoltSegment[]; originX: number } {
  const segments: BoltSegment[] = [];
  const originX = width * (0.14 + Math.random() * 0.72);
  let x = originX;
  let y = -12;
  const endY = height * (0.34 + Math.random() * 0.3);

  const growBranch = (
    sx: number,
    sy: number,
    targetY: number,
    stepLen: number,
    spread: number,
    baseWidth: number,
    depth: number,
  ) => {
    let cx = sx;
    let cy = sy;
    let w = baseWidth;
    while (cy < targetY) {
      const nx = cx + (Math.random() - 0.5) * spread;
      const ny = cy + stepLen * (0.72 + Math.random() * 0.56);
      segments.push({ x1: cx, y1: cy, x2: nx, y2: ny, width: Math.max(0.7, w) });

      if (depth < 2 && Math.random() < (depth === 0 ? 0.34 : 0.2)) {
        const dir = Math.random() < 0.5 ? -1 : 1;
        growBranch(
          nx,
          ny,
          Math.min(targetY + height * 0.08, ny + height * (0.09 + Math.random() * 0.14)),
          stepLen * 0.78,
          spread * 0.92,
          w * 0.55,
          depth + 1,
        );
        cx = nx - dir * 2;
      } else {
        cx = nx;
      }
      cy = ny;
      w *= 0.94;
    }
  };

  growBranch(x, y, endY, Math.max(18, height * 0.036), Math.max(28, width * 0.042), 3.1, 0);
  return { segments, originX };
}

interface AmbientStarfieldProps {
  lightningTrigger?: number;
}

export function AmbientStarfield({ lightningTrigger = 0 }: AmbientStarfieldProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const spawnBoltRef = useRef<((intensity?: number) => void) | null>(null);

  useEffect(() => {
    ensureGsapPlugins();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = prefersReducedMotion();
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.25);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const clouds = createCloudBanks(width, height);
    const isMobile = width < 768;

    const orbCount = isMobile ? 8 : Math.min(16, Math.max(10, Math.floor((width * height) / 90000)));
    const orbs: BokehOrb[] = Array.from({ length: orbCount }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 34 + Math.random() * 110,
      vy: -0.12 - Math.random() * 0.24,
      driftAmp: 0.14 + Math.random() * 0.26,
      driftSpeed: 0.35 + Math.random() * 0.55,
      phase: Math.random() * Math.PI * 2,
      alpha: i % 3 === 0 ? 0.08 + Math.random() * 0.08 : 0.045 + Math.random() * 0.06,
      rgb: BOKEH_PALETTE[i % BOKEH_PALETTE.length],
    }));

    const dotCount = isMobile ? 36 : Math.min(72, Math.max(36, Math.floor((width * height) / 22000)));
    const dots: StarDot[] = Array.from({ length: dotCount }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.14,
      vy: -0.04 - Math.random() * 0.12,
      r: 0.75 + Math.random() * 1.9,
      baseAlpha: 0.24 + Math.random() * 0.46,
      phase: Math.random() * Math.PI * 2,
      tint: STAR_TINTS[i % STAR_TINTS.length],
    }));

    const emberCount = isMobile ? 10 : Math.min(24, Math.max(12, Math.floor(width / 64)));
    const embers: RisingEmber[] = Array.from({ length: emberCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.1 + Math.random() * 2.1,
      vy: -0.28 - Math.random() * 0.46,
      sway: 0.3 + Math.random() * 0.65,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.2 + Math.random() * 0.42,
    }));

    const bursts: BurstDot[] = [];
    const bolts: LightningBolt[] = [];
    let skyFlash = 0;
    let skyFlashX = width * 0.5;

    const pointer = { x: -9999, y: -9999 };
    const handleMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    };
    const handleLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
    };

    const spawnBurst = (cx: number, cy: number) => {
      const palette = ['#F9E7B6', '#D4B06A', '#FFF6DF', '#E5B264', '#C4D2FF'];
      const count = 18;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
        const speed = 0.65 + Math.random() * 1.65;
        bursts.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: 64 + Math.random() * 38,
          color: palette[i % palette.length],
        });
      }
    };

    const spawnBolt = (intensity = 0.72 + Math.random() * 0.28) => {
      const { segments, originX } = buildForkedBolt(width, height);
      bolts.push({
        segments,
        originX,
        life: 0,
        maxLife: 24 + Math.random() * 12,
        intensity,
        flickerPhase: Math.random() * Math.PI * 2,
      });
      skyFlash = Math.min(1, skyFlash + 0.56 * intensity);
      skyFlashX = originX;
      wizardingAudio.playThunder(intensity);
    };

    spawnBoltRef.current = spawnBolt;

    let elapsed = 0;
    let nextBurst = 3.2;
    let nextBolt = 2.6;

    const drawClouds = (layer: 0 | 1 | 2) => {
      for (let i = 0; i < clouds.length; i++) {
        const c = clouds[i];
        if (c.layer !== layer) continue;

        if (!reduced) {
          c.x += c.speed;
          const margin = 360 * c.scale;
          if (c.x - margin > width) {
            c.x = -margin;
          }
        }

        // Proximity illumination when lightning flashes nearby
        const distFromFlash = Math.abs(c.x - skyFlashX);
        const flashProx = Math.max(0, 1 - distFromFlash / (width * 0.62));
        const lit = skyFlash * flashProx;

        for (let p = 0; p < c.puffs.length; p++) {
          const puff = c.puffs[p];
          const px = c.x + puff.ox * c.scale;
          const py = c.y + puff.oy * c.scale;
          const rx = puff.rx * c.scale;
          const ry = puff.ry * c.scale;

          ctx.save();
          ctx.translate(px, py);
          ctx.scale(1, ry / rx);

          const baseR = layer === 0 ? 44 : layer === 1 ? 56 : 38;
          const baseG = layer === 0 ? 56 : layer === 1 ? 70 : 50;
          const baseB = layer === 0 ? 96 : layer === 1 ? 114 : 84;

          const r = Math.min(240, Math.round(baseR * puff.shade + lit * 165));
          const g = Math.min(245, Math.round(baseG * puff.shade + lit * 172));
          const b = Math.min(255, Math.round(baseB * puff.shade + lit * 145));
          const a = Math.min(0.68, c.alpha + lit * 0.24);

          const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
          grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${a})`);
          grad.addColorStop(0.55, `rgba(${Math.max(12, r - 18)}, ${Math.max(16, g - 20)}, ${Math.max(28, b - 24)}, ${a * 0.52})`);
          grad.addColorStop(1, 'rgba(14, 20, 40, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(0, 0, rx, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    };

    let lastDraw = 0;
    const renderFrame = () => {
      if (document.hidden) return;
      const now = performance.now();
      if (lastDraw !== 0 && now - lastDraw < 30) return;
      lastDraw = now;
      ctx.clearRect(0, 0, width, height);
      elapsed += 0.032;

      if (!reduced) {
        if (elapsed >= nextBurst) {
          nextBurst = elapsed + 4.8 + Math.random() * 4.5;
          spawnBurst(
            width * (0.12 + Math.random() * 0.76),
            height * (0.1 + Math.random() * 0.58),
          );
        }
        if (elapsed >= nextBolt) {
          nextBolt = elapsed + 4.6 + Math.random() * 5.2;
          spawnBolt();
        }
      }

      // 0. Atmospheric sheet-lightning cloud illumination glow
      if (skyFlash > 0.005) {
        const flashGrad = ctx.createRadialGradient(
          skyFlashX,
          height * 0.14,
          0,
          skyFlashX,
          height * 0.24,
          Math.max(width, height) * 0.82,
        );
        flashGrad.addColorStop(0, `rgba(218, 232, 255, ${skyFlash * 0.52})`);
        flashGrad.addColorStop(0.32, `rgba(146, 174, 245, ${skyFlash * 0.26})`);
        flashGrad.addColorStop(0.7, `rgba(88, 108, 178, ${skyFlash * 0.09})`);
        flashGrad.addColorStop(1, 'rgba(20, 28, 56, 0)');
        ctx.fillStyle = flashGrad;
        ctx.fillRect(0, 0, width, height);
        skyFlash *= 0.885;
      } else {
        skyFlash = 0;
      }

      // 1. Twinkling stars behind moving clouds
      for (let i = 0; i < dots.length; i++) {
        const a = dots[i];
        if (!reduced) {
          a.x += a.vx;
          a.y += a.vy;
          const dxp = a.x - pointer.x;
          const dyp = a.y - pointer.y;
          const distP = Math.hypot(dxp, dyp);
          if (distP > 0 && distP < 130) {
            const push = (130 - distP) * 0.0045;
            a.x += (dxp / distP) * push;
            a.y += (dyp / distP) * push;
          }
          if (a.y < -12) a.y = height + 12;
          if (a.x < -12) a.x = width + 12;
          if (a.x > width + 12) a.x = -12;
        }

        for (let j = i + 1; j < dots.length; j++) {
          const b = dots[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 105) {
            ctx.strokeStyle = `rgba(218, 186, 118, ${(1 - d / 105) * 0.075})`;
            ctx.lineWidth = 0.65;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }

        const twinkle = reduced ? 1 : 0.66 + Math.sin(elapsed * 1.65 + a.phase) * 0.34;
        ctx.fillStyle = `rgba(${a.tint}, ${a.baseAlpha * twinkle})`;
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. High moving cloud layer
      drawClouds(0);

      // 3. Forked Sky Lightning Bolts piercing through the cloud banks
      for (let i = bolts.length - 1; i >= 0; i--) {
        const bolt = bolts[i];
        bolt.life += 1;
        const t = bolt.life / bolt.maxLife;
        if (t >= 1) {
          bolts.splice(i, 1);
          continue;
        }
        const flicker =
          t < 0.25
            ? Math.sin(bolt.life * 2.1 + bolt.flickerPhase) > -0.3
              ? 1
              : 0.35
            : 1 - (t - 0.25) / 0.75;
        const alpha = Math.max(0, flicker * bolt.intensity);

        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        ctx.strokeStyle = `rgba(148, 188, 255, ${alpha * 0.58})`;
        ctx.shadowColor = 'rgba(170, 206, 255, 0.95)';
        ctx.shadowBlur = 28;
        for (const s of bolt.segments) {
          ctx.lineWidth = s.width * 3.8;
          ctx.beginPath();
          ctx.moveTo(s.x1, s.y1);
          ctx.lineTo(s.x2, s.y2);
          ctx.stroke();
        }

        ctx.shadowBlur = 10;
        ctx.strokeStyle = `rgba(244, 248, 255, ${Math.min(1, alpha * 1.15)})`;
        for (const s of bolt.segments) {
          ctx.lineWidth = s.width;
          ctx.beginPath();
          ctx.moveTo(s.x1, s.y1);
          ctx.lineTo(s.x2, s.y2);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 4. Mid billowing storm clouds & fast drifting lower wisps
      drawClouds(1);
      drawClouds(2);

      // 5. Soft drifting luminous bokeh orbs
      ctx.globalCompositeOperation = 'screen';
      for (let i = 0; i < orbs.length; i++) {
        const o = orbs[i];
        if (!reduced) {
          o.y += o.vy;
          o.x += Math.sin(elapsed * o.driftSpeed + o.phase) * o.driftAmp;
          if (o.y < -o.r - 20) {
            o.y = height + o.r + 20;
            o.x = Math.random() * width;
          }
          if (o.x < -o.r - 20) o.x = width + o.r;
          if (o.x > width + o.r + 20) o.x = -o.r;
        }
        const breath = reduced ? 1 : 0.78 + Math.sin(elapsed * 0.7 + o.phase) * 0.22;
        const a = o.alpha * breath;
        const grad = ctx.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.r);
        grad.addColorStop(0, `rgba(${o.rgb}, ${a})`);
        grad.addColorStop(0.55, `rgba(${o.rgb}, ${a * 0.52})`);
        grad.addColorStop(0.86, `rgba(${o.rgb}, ${a * 0.14})`);
        grad.addColorStop(1, `rgba(${o.rgb}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2);
        ctx.fill();

        if (i % 3 === 0) {
          ctx.strokeStyle = `rgba(${o.rgb}, ${a * 0.42})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(o.x, o.y, o.r * 0.72, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.globalCompositeOperation = 'source-over';

      // 6. Rising golden lantern embers
      for (let i = 0; i < embers.length; i++) {
        const e = embers[i];
        if (!reduced) {
          e.y += e.vy;
          e.x += Math.sin(elapsed * 1.2 + e.phase) * e.sway * 0.35;
          if (e.y < -10) {
            e.y = height + 10;
            e.x = Math.random() * width;
          }
        }
        const flicker = reduced ? 1 : 0.62 + Math.sin(elapsed * 3.1 + e.phase) * 0.38;
        const glow = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, e.r * 3.4);
        glow.addColorStop(0, `rgba(255, 232, 168, ${e.alpha * flicker})`);
        glow.addColorStop(1, 'rgba(212, 176, 106, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r * 3.4, 0, Math.PI * 2);
        ctx.fill();
      }

      // 7. Delicate New Year spark blooms
      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        b.x += b.vx;
        b.y += b.vy;
        b.vy += 0.011;
        b.life += 1;
        const t = b.life / b.maxLife;
        if (t >= 1) {
          bursts.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = (1 - t) * 0.62;
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.arc(b.x, b.y, 1.3 + (1 - t) * 1.25, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    renderFrame();
    if (!reduced) {
      gsap.ticker.add(renderFrame);
    }

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerleave', handleLeave);

    return () => {
      spawnBoltRef.current = null;
      gsap.ticker.remove(renderFrame);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerleave', handleLeave);
    };
  }, []);

  useEffect(() => {
    if (lightningTrigger > 0) {
      spawnBoltRef.current?.(0.95);
    }
  }, [lightningTrigger]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[radial-gradient(ellipse_at_18%_12%,#222D56_0%,#101830_44%,#060914_100%)]"
    >
      {/* Slowly breathing ambient aurora washes for a continuous living sky */}
      <div className="celestial-aurora-gold absolute -left-[15%] top-[8%] h-[62vh] w-[62vw] rounded-full bg-[radial-gradient(circle,rgba(218,176,96,0.16)_0%,rgba(218,176,96,0.04)_48%,transparent_72%)]" />
      <div className="celestial-aurora-blue absolute -right-[12%] top-[34%] h-[68vh] w-[58vw] rounded-full bg-[radial-gradient(circle,rgba(104,138,236,0.22)_0%,rgba(116,92,188,0.08)_50%,transparent_74%)]" />
      <div className="celestial-aurora-amber absolute bottom-[-14%] left-[22%] h-[58vh] w-[66vw] rounded-full bg-[radial-gradient(circle,rgba(232,168,94,0.13)_0%,rgba(196,138,72,0.04)_52%,transparent_75%)]" />

      {/* Live Moving Clouds, Forked Lightning, Stars, Bokeh, Embers & Sparks Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
