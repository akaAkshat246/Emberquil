import { useEffect, useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import { X } from 'lucide-react';
import { WandResult } from '@/src/types/wizarding';
import { generateWand, WAND_QUESTIONS } from '@/src/data/wizardingData';
import { WandIllustration } from '@/src/components/WizardingMarks';
import { ensureGsapPlugins, gsap, prefersReducedMotion } from '@/src/lib/gsapSetup';

interface WandModalProps {
  currentWand: WandResult | null;
  onComplete: (wand: WandResult) => void;
  onClose: () => void;
}

interface MagicParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  twinklePhase: number;
  shape: 'dot' | 'star' | 'streak' | 'flare';
  angle: number;
  spin: number;
  gravity: number;
  drag: number;
  trail: { x: number; y: number }[];
}

interface ShockwaveRing {
  radius: number;
  alpha: number;
  lineWidth: number;
  color: string;
}

interface ChoiceBurst {
  x: number;
  y: number;
  key: number;
}

function getCorePalette(wand: WandResult): string[] {
  const core = wand.core.toLowerCase();
  if (core.includes('phoenix')) {
    return ['#FFF9E4', '#FFD97A', '#F59E42', '#E25B45', wand.accentHex];
  }
  if (core.includes('dragon')) {
    return ['#FFF5DA', '#F7BE59', '#E25B3F', '#C4322B', wand.accentHex];
  }
  if (core.includes('unicorn')) {
    return ['#FFFFFF', '#E6F2FF', '#B7D7FB', '#F7E7BE', wand.accentHex];
  }
  return ['#FFF8DF', '#EAD08A', '#D4B06A', '#9EC7F5', wand.accentHex];
}

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  rotation: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const rad = i % 2 === 0 ? r * 1.55 : r * 0.38;
    const a = (i * Math.PI) / 4;
    if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
    else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function WandModal({ currentWand, onComplete, onClose }: WandModalProps) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [wand, setWand] = useState<WandResult | null>(currentWand);
  const [selecting, setSelecting] = useState(!currentWand);
  const [burstCount, setBurstCount] = useState(0);
  const [choiceBurst, setChoiceBurst] = useState<ChoiceBurst | null>(null);

  const panelRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const quizCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const flashRef = useRef<HTMLDivElement | null>(null);
  const wandWrapperRef = useRef<HTMLDivElement | null>(null);
  const tipGlowRef = useRef<HTMLDivElement | null>(null);
  const metaRef = useRef<HTMLDivElement | null>(null);

  const pick = (questionId: string, optionId: string, e: MouseEvent<HTMLButtonElement>) => {
    const pRect = panelRef.current?.getBoundingClientRect();
    if (pRect) {
      setChoiceBurst({
        x: e.clientX - pRect.left,
        y: e.clientY - pRect.top,
        key: Date.now(),
      });
    }

    const next = { ...answers, [questionId]: optionId };
    setAnswers(next);
    if (step + 1 < WAND_QUESTIONS.length) {
      window.setTimeout(() => setStep((s) => s + 1), 90);
    } else {
      const result = generateWand(next);
      setWand(result);
      setSelecting(false);
      setBurstCount((c) => c + 1);
      onComplete(result);
    }
  };

  // Subtle spark puff whenever the user selects an option during the ceremony
  useEffect(() => {
    if (!selecting || !choiceBurst || !panelRef.current || !quizCanvasRef.current) return;
    if (prefersReducedMotion()) return;

    const panel = panelRef.current;
    const canvas = quizCanvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pRect = panel.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, pRect.width);
    const height = Math.max(1, pRect.height);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const palette = ['#FFF7DC', '#F2CB70', '#D4B06A', '#C8DCFF'];
    const sparks: MagicParticle[] = Array.from({ length: 22 }, () => {
      const a = Math.random() * Math.PI * 2;
      const spd = 1.2 + Math.random() * 3.6;
      return {
        x: choiceBurst.x,
        y: choiceBurst.y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 0.6,
        life: 0,
        maxLife: 28 + Math.random() * 20,
        size: 1.8 + Math.random() * 2.4,
        color: palette[Math.floor(Math.random() * palette.length)],
        twinklePhase: Math.random() * Math.PI * 2,
        shape: Math.random() > 0.55 ? 'star' : 'dot',
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.16,
        gravity: 0.055,
        drag: 0.94,
        trail: [],
      };
    });

    const tick = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = 'lighter';
      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i];
        p.life += 1;
        if (p.life >= p.maxLife) {
          sparks.splice(i, 1);
          continue;
        }
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.angle += p.spin;
        const t = p.life / p.maxLife;
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - t);
        ctx.fillStyle = p.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = p.color;
        if (p.shape === 'star') {
          drawFourPointStar(ctx, p.x, p.y, p.size * (1 - t * 0.35), p.angle);
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, Math.max(0.6, p.size * (1 - t * 0.4)), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      ctx.globalCompositeOperation = 'source-over';
      if (sparks.length === 0) {
        gsap.ticker.remove(tick);
        ctx.clearRect(0, 0, width, height);
      }
    };

    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
    };
  }, [choiceBurst, selecting]);

  // Grand GSAP magical particle spark emission & wand reveal sequence
  useEffect(() => {
    ensureGsapPlugins();
    if (selecting || !wand || !panelRef.current || !stageRef.current || !canvasRef.current) {
      return;
    }

    const reduced = prefersReducedMotion();
    const panel = panelRef.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const palette = getCorePalette(wand);
    const particles: MagicParticle[] = [];
    const rings: ShockwaveRing[] = [
      { radius: 4, alpha: 0, lineWidth: 3.0, color: '#FFF8DF' },
      { radius: 4, alpha: 0, lineWidth: 2.0, color: palette[1] },
      { radius: 4, alpha: 0, lineWidth: 1.3, color: wand.accentHex },
    ];

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = 0;
    let height = 0;
    let originX = 0;
    let originY = 0;
    let shaftLeftX = 0;

    const measure = () => {
      const pRect = panel.getBoundingClientRect();
      const sRect = stage.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, pRect.width);
      height = Math.max(1, pRect.height);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Wand tip coordinates inside WandIllustration (viewBox 360x64 with xMidYMid meet -> tip at 332, 32)
      const wandEl = wandWrapperRef.current ?? stage;
      const wRect = wandEl.getBoundingClientRect();
      const scale = Math.min(wRect.width / 360, wRect.height / 64);
      const offsetX = (wRect.width - 360 * scale) / 2;
      const offsetY = (wRect.height - 64 * scale) / 2;
      originX = wRect.left - pRect.left + offsetX + 332 * scale;
      originY = wRect.top - pRect.top + offsetY + 32 * scale;
      shaftLeftX = wRect.left - pRect.left + offsetX + 34 * scale;

      if (!Number.isFinite(originX) || !Number.isFinite(originY)) {
        originX = sRect.left - pRect.left + sRect.width * 0.88;
        originY = sRect.top - pRect.top + sRect.height * 0.5;
        shaftLeftX = sRect.left - pRect.left + sRect.width * 0.14;
      }
    };

    measure();
    window.addEventListener('resize', measure);

    if (reduced) {
      return () => {
        window.removeEventListener('resize', measure);
      };
    }

    // Sparks gliding along the wand shaft from handle to tip before erupting
    const spawnShaftTrail = () => {
      const span = Math.max(40, originX - shaftLeftX);
      for (let i = 0; i < 26; i++) {
        const t = i / 25;
        particles.push({
          x: shaftLeftX + span * t,
          y: originY + Math.sin(t * Math.PI * 3) * 14 + (Math.random() - 0.5) * 6,
          vx: 1.4 + t * 2.2,
          vy: (Math.random() - 0.5) * 1.4 - 0.5,
          life: 0,
          maxLife: 24 + Math.random() * 22,
          size: 1.8 + t * 2.2,
          color: palette[i % palette.length],
          twinklePhase: Math.random() * Math.PI * 2,
          shape: i % 3 === 0 ? 'star' : 'dot',
          angle: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 0.18,
          gravity: 0.012,
          drag: 0.96,
          trail: [],
        });
      }
    };

    // High-energy spark eruption radiating outward from the wand tip
    const spawnBurst = (count: number, speedScale: number, wideSpread = false) => {
      for (let i = 0; i < count; i++) {
        const focused = !wideSpread && i < count * 0.68;
        const baseAngle = focused
          ? Math.PI + (Math.random() - 0.5) * 2.1
          : Math.random() * Math.PI * 2;
        const speed = (1.8 + Math.random() * 5.8) * speedScale;
        const roll = Math.random();
        const shape: MagicParticle['shape'] =
          roll > 0.72 ? 'star' : roll > 0.36 ? 'streak' : roll > 0.16 ? 'dot' : 'flare';

        particles.push({
          x: originX + (Math.random() - 0.5) * 8,
          y: originY + (Math.random() - 0.5) * 8,
          vx: Math.cos(baseAngle) * speed,
          vy: Math.sin(baseAngle) * speed - Math.random() * 1.25,
          life: 0,
          maxLife: 48 + Math.random() * 56,
          size:
            shape === 'star'
              ? 3.0 + Math.random() * 4.5
              : shape === 'flare'
                ? 4.0 + Math.random() * 3.8
                : 1.6 + Math.random() * 2.9,
          color: palette[Math.floor(Math.random() * palette.length)],
          twinklePhase: Math.random() * Math.PI * 2,
          shape,
          angle: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 0.18,
          gravity: 0.048,
          drag: 0.966,
          trail: [],
        });
      }
    };

    // Gentle glittering cascade of golden dust falling across the room
    const spawnAmbientMote = () => {
      const fromTip = Math.random() < 0.72;
      particles.push({
        x: fromTip ? originX + (Math.random() - 0.5) * 34 : Math.random() * width,
        y: fromTip ? originY + (Math.random() - 0.5) * 24 : -8,
        vx: (Math.random() - 0.5) * (fromTip ? 1.15 : 0.55),
        vy: fromTip ? -0.55 - Math.random() * 0.9 : 0.45 + Math.random() * 0.75,
        life: 0,
        maxLife: 58 + Math.random() * 46,
        size: 1.3 + Math.random() * 2.5,
        color: palette[Math.floor(Math.random() * palette.length)],
        twinklePhase: Math.random() * Math.PI * 2,
        shape: Math.random() > 0.58 ? 'star' : 'dot',
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.09,
        gravity: fromTip ? -0.008 : 0.008,
        drag: 0.992,
        trail: [],
      });
    };

    const renderFrame = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = 'lighter';

      // Expanding luminous shockwave rings from the wand tip
      rings.forEach((ring) => {
        if (ring.alpha <= 0.005) return;
        ctx.save();
        ctx.globalAlpha = ring.alpha;
        ctx.strokeStyle = ring.color;
        ctx.lineWidth = ring.lineWidth;
        ctx.shadowBlur = 18;
        ctx.shadowColor = ring.color;
        ctx.beginPath();
        ctx.arc(originX, originY, ring.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      });

      // Update & render magical spark particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life += 1;
        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
          continue;
        }

        if (p.shape === 'streak') {
          p.trail.push({ x: p.x, y: p.y });
          if (p.trail.length > 7) p.trail.shift();
        }

        p.x += p.vx;
        p.y += p.vy;
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.angle += p.spin;

        const progress = p.life / p.maxLife;
        const fade = progress < 0.12 ? progress / 0.12 : Math.pow(1 - progress, 1.28);
        const twinkle = 0.68 + 0.32 * Math.sin(p.life * 0.32 + p.twinklePhase);
        const alpha = Math.max(0, Math.min(1, fade * twinkle));

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.strokeStyle = p.color;
        ctx.shadowBlur = p.shape === 'star' || p.shape === 'flare' ? 16 : 10;
        ctx.shadowColor = p.color;

        if (p.shape === 'streak' && p.trail.length > 1) {
          ctx.lineWidth = Math.max(0.85, p.size * 0.7 * (1 - progress * 0.5));
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(p.trail[0].x, p.trail[0].y);
          for (let t = 1; t < p.trail.length; t++) {
            ctx.lineTo(p.trail[t].x, p.trail[t].y);
          }
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(p.x, p.y, Math.max(0.8, p.size * 0.55), 0, Math.PI * 2);
          ctx.fill();
        } else if (p.shape === 'star') {
          drawFourPointStar(ctx, p.x, p.y, p.size * (0.72 + 0.32 * (1 - progress)), p.angle);
        } else if (p.shape === 'flare') {
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 2.2);
          g.addColorStop(0, '#FFFFFF');
          g.addColorStop(0.35, p.color);
          g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 2.2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, Math.max(0.7, p.size * (1 - progress * 0.4)), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      ctx.globalCompositeOperation = 'source-over';
    };

    const driver = gsap.context(() => {
      const tl = gsap.timeline();

      // Wand entrance swing & glint
      if (wandWrapperRef.current) {
        tl.fromTo(
          wandWrapperRef.current,
          { opacity: 0, x: -28, rotation: -4, scale: 0.92 },
          {
            opacity: 1,
            x: 0,
            rotation: 0,
            scale: 1,
            duration: 0.72,
            ease: 'back.out(1.75)',
            onUpdate: measure,
          },
          0,
        );
      }

      // Soft warm flash blooming across the Ollivanders room on ignition
      if (flashRef.current) {
        tl.fromTo(
          flashRef.current,
          { opacity: 0 },
          { opacity: 0.42, duration: 0.14, ease: 'power2.out' },
          0.16,
        ).to(
          flashRef.current,
          { opacity: 0, duration: 0.95, ease: 'power3.out' },
          0.3,
        );
      }

      // Luminous tip flare pulse
      if (tipGlowRef.current) {
        tl.fromTo(
          tipGlowRef.current,
          { scale: 0.28, opacity: 0 },
          { scale: 2.9, opacity: 1, duration: 0.26, ease: 'power3.out' },
          0.16,
        ).to(
          tipGlowRef.current,
          { scale: 1.12, opacity: 0.52, duration: 0.9, ease: 'power2.out' },
          0.42,
        );

        gsap.to(tipGlowRef.current, {
          scale: 1.48,
          opacity: 0.78,
          duration: 1.55,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
          delay: 1.32,
        });
      }

      // Triple expanding shockwave rings driven by GSAP
      tl.fromTo(
        rings[0],
        { radius: 6, alpha: 1 },
        { radius: 155, alpha: 0, duration: 0.85, ease: 'power3.out' },
        0.17,
      )
        .fromTo(
          rings[1],
          { radius: 4, alpha: 0.82 },
          { radius: 245, alpha: 0, duration: 1.18, ease: 'power2.out' },
          0.25,
        )
        .fromTo(
          rings[2],
          { radius: 10, alpha: 0.65 },
          { radius: 330, alpha: 0, duration: 1.4, ease: 'power1.out' },
          0.36,
        );

      // Choreographed spark ribbon + triple-wave burst
      tl.call(() => {
        measure();
        spawnShaftTrail();
      }, [], 0.08);

      tl.call(() => {
        measure();
        spawnBurst(76, 1.08, false);
      }, [], 0.17);

      tl.call(() => {
        spawnBurst(42, 0.88, true);
      }, [], 0.36);

      tl.call(() => {
        spawnBurst(24, 0.62, true);
      }, [], 0.62);

      // Stagger reveal the matched wand title, stats, and lore
      if (metaRef.current) {
        const items = metaRef.current.querySelectorAll('[data-wand-reveal]');
        tl.fromTo(
          items,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.55, stagger: 0.08, ease: 'power2.out' },
          0.28,
        );
      }

      // Continuous shimmering embers drifting from the wand tip and ceiling
      gsap.to(
        {},
        {
          duration: 0.14,
          repeat: -1,
          onRepeat: () => {
            if (particles.length < 48) {
              spawnAmbientMote();
            }
          },
          delay: 0.8,
        },
      );

      gsap.ticker.add(renderFrame);
    }, panelRef);

    return () => {
      window.removeEventListener('resize', measure);
      gsap.ticker.remove(renderFrame);
      driver.revert();
    };
  }, [selecting, wand, burstCount]);

  const q = WAND_QUESTIONS[step];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#06080F]/88 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        ref={panelRef}
        className="glass-modal animate-modal-in relative max-h-[92dvh] w-full max-w-2xl overflow-y-auto overflow-x-hidden rounded-3xl p-5 sm:p-10"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Warm flash overlay when the wand accepts its wizard */}
        {!selecting && wand && (
          <div
            ref={flashRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 opacity-0"
            style={{
              background: `radial-gradient(circle at 76% 36%, #FFF8DE 0%, ${wand.accentHex}88 38%, transparent 74%)`,
            }}
          />
        )}

        {/* Quiz option spark puff canvas */}
        {selecting && (
          <canvas
            ref={quizCanvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20"
          />
        )}

        {/* Grand Reveal GSAP Magical Particle Spark Canvas */}
        {!selecting && wand && (
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20"
          />
        )}

        <div className="relative z-10 flex items-start justify-between gap-4">
          <p className="text-[11px] tracking-[0.24em] text-[#D4B06A] uppercase">
            {selecting ? `Ollivanders · ${step + 1} / ${WAND_QUESTIONS.length}` : 'The Wand Chooses the Wizard'}
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close wand ceremony"
            className="cursor-pointer text-[#B8BAC6] hover:text-[#F4F1EA]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {selecting ? (
          <div className="relative z-10 mt-6">
            <h3 className="font-display text-2xl font-semibold text-[#F4F1EA] sm:text-3xl">
              {q.prompt}
            </h3>
            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              {q.options.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={(e) => pick(q.id, opt.id, e)}
                  className="cursor-pointer border border-[#D4B06A]/22 bg-[#121626] px-5 py-4 text-left font-serif text-base text-[#F4F1EA] transition-colors hover:border-[#D4B06A] hover:bg-[#192038]"
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        ) : (
          wand && (
            <div className="relative z-10 mt-6 text-center">
              <div
                ref={stageRef}
                role="button"
                tabIndex={0}
                title="Click wand to cast sparks"
                aria-label="Replay wand spark burst"
                onClick={() => setBurstCount((c) => c + 1)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setBurstCount((c) => c + 1);
                  }
                }}
                className="relative my-6 cursor-pointer border-y border-[#D4B06A]/20 py-7 focus:outline-none"
              >
                <div
                  ref={wandWrapperRef}
                  className="relative mx-auto aspect-[360/64] w-full max-w-[360px] will-change-transform"
                >
                  <div
                    ref={tipGlowRef}
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-[92.22%] h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full blur-xl"
                    style={{
                      background: `radial-gradient(circle, #FFF8DC 0%, ${wand.accentHex}CC 42%, transparent 72%)`,
                    }}
                  />
                  <WandIllustration wand={wand} className="relative h-full w-full" />
                </div>
                <p className="mt-3 text-[10px] tracking-[0.22em] text-[#9EA4B8] uppercase">
                  Tap the wand to cast sparks again
                </p>
              </div>

              <div ref={metaRef}>
                <h3
                  data-wand-reveal
                  className="font-display text-3xl font-semibold text-[#F4F1EA]"
                >
                  {wand.wood} &amp; {wand.core}
                </h3>
                <p
                  data-wand-reveal
                  className="mt-2 text-xs tracking-[0.18em] text-[#E6C782] uppercase"
                >
                  {wand.length} · {wand.flexibility}
                </p>
                <p
                  data-wand-reveal
                  className="mx-auto mt-4 max-w-lg font-serif text-base leading-relaxed text-[#C6C4BE]"
                >
                  {wand.lore}
                </p>
                <div data-wand-reveal className="mt-8 flex justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setStep(0);
                      setAnswers({});
                      setSelecting(true);
                    }}
                    className="cursor-pointer border border-[#D4B06A]/40 px-5 py-2.5 font-display text-xs tracking-[0.16em] text-[#E6C782] uppercase"
                  >
                    Try Again
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="cursor-pointer bg-[#D4B06A] px-6 py-2.5 font-display text-xs font-semibold tracking-[0.16em] text-[#090B12] uppercase"
                  >
                    Keep in Passport
                  </button>
                </div>
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
}
