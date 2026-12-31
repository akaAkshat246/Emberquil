import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { PatronusId } from '@/src/types/wizarding';
import { PATRONUS_ROUNDS, PATRONUSES, resolvePatronus } from '@/src/data/wizardingData';
import { PatronusGlyph } from '@/src/components/WizardingMarks';
import { ensureGsapPlugins, gsap, prefersReducedMotion } from '@/src/lib/gsapSetup';

interface PatronusModalProps {
  currentPatronus: PatronusId | null;
  onComplete: (patronus: PatronusId) => void;
  onClose: () => void;
}

interface MistParticle {
  angle: number;
  radius: number;
  angularSpeed: number;
  radialSpeed: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  color: string;
  phase: 'swirl' | 'burst' | 'drift';
}

const SILVER_PALETTE = ['#FFFFFF', '#E6F2FF', '#C3DCFB', '#8FBDF2', '#DCEBFF'];

export function PatronusModal({ currentPatronus, onComplete, onClose }: PatronusModalProps) {
  const [step, setStep] = useState(0);
  const [tags, setTags] = useState<string[]>([]);
  const [patronus, setPatronus] = useState<PatronusId | null>(currentPatronus);
  const [casting, setCasting] = useState(!currentPatronus);
  const [castCount, setCastCount] = useState(0);

  const panelRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const glyphRef = useRef<HTMLDivElement | null>(null);
  const haloRef = useRef<HTMLDivElement | null>(null);
  const textRef = useRef<HTMLDivElement | null>(null);

  const choose = (tag: string) => {
    const nextTags = [...tags, tag];
    setTags(nextTags);
    if (step + 1 < PATRONUS_ROUNDS.length) {
      setStep((s) => s + 1);
    } else {
      const id = resolvePatronus(nextTags);
      setPatronus(id);
      setCasting(false);
      setCastCount((c) => c + 1);
      onComplete(id);
    }
  };

  useEffect(() => {
    ensureGsapPlugins();
    if (casting || !patronus || !panelRef.current || !stageRef.current || !canvasRef.current) {
      return;
    }

    const reduced = prefersReducedMotion();
    const panel = panelRef.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let cx = 0;
    let cy = 0;

    const measure = () => {
      const pRect = panel.getBoundingClientRect();
      const sRect = stage.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, pRect.width);
      height = Math.max(1, pRect.height);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cx = sRect.left - pRect.left + sRect.width / 2;
      cy = sRect.top - pRect.top + sRect.height / 2;
    };

    measure();
    window.addEventListener('resize', measure);

    if (reduced) {
      return () => window.removeEventListener('resize', measure);
    }

    const particles: MistParticle[] = [];
    const mistWaves = [
      { r: 16, alpha: 0, lw: 10 },
      { r: 10, alpha: 0, lw: 4 },
    ];

    const spawnSwirl = (count: number) => {
      for (let i = 0; i < count; i++) {
        particles.push({
          angle: Math.random() * Math.PI * 2,
          radius: 75 + Math.random() * 145,
          angularSpeed: 0.055 + Math.random() * 0.05,
          radialSpeed: -1.6 - Math.random() * 1.4,
          size: 2.2 + Math.random() * 4.5,
          alpha: 0.85,
          life: 0,
          maxLife: 48 + Math.random() * 26,
          color: SILVER_PALETTE[Math.floor(Math.random() * SILVER_PALETTE.length)],
          phase: 'swirl',
        });
      }
    };

    const spawnBurst = (count: number) => {
      for (let i = 0; i < count; i++) {
        particles.push({
          angle: Math.random() * Math.PI * 2,
          radius: 8 + Math.random() * 18,
          angularSpeed: (Math.random() - 0.5) * 0.035,
          radialSpeed: 2.2 + Math.random() * 4.4,
          size: 1.8 + Math.random() * 4.2,
          alpha: 1,
          life: 0,
          maxLife: 52 + Math.random() * 38,
          color: SILVER_PALETTE[Math.floor(Math.random() * SILVER_PALETTE.length)],
          phase: 'burst',
        });
      }
    };

    const spawnDrift = () => {
      particles.push({
        angle: Math.random() * Math.PI * 2,
        radius: 36 + Math.random() * 46,
        angularSpeed: 0.012 + Math.random() * 0.012,
        radialSpeed: 0.25 + Math.random() * 0.35,
        size: 1.5 + Math.random() * 2.5,
        alpha: 0.65,
        life: 0,
        maxLife: 70 + Math.random() * 40,
        color: SILVER_PALETTE[Math.floor(Math.random() * SILVER_PALETTE.length)],
        phase: 'drift',
      });
    };

    const renderFrame = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = 'lighter';

      // Expanding silver vapor waves
      mistWaves.forEach((w) => {
        if (w.alpha <= 0.005) return;
        ctx.save();
        ctx.globalAlpha = w.alpha;
        ctx.strokeStyle = '#DCEBFF';
        ctx.lineWidth = w.lw;
        ctx.shadowBlur = 24;
        ctx.shadowColor = '#9EC5F5';
        ctx.beginPath();
        ctx.arc(cx, cy, w.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      });

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life += 1;
        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
          continue;
        }
        p.angle += p.angularSpeed;
        p.radius = Math.max(4, p.radius + p.radialSpeed);
        if (p.phase === 'burst') p.radialSpeed *= 0.962;

        const x = cx + Math.cos(p.angle) * p.radius;
        const y = cy + Math.sin(p.angle) * p.radius * 0.88;
        const prog = p.life / p.maxLife;
        const fade = prog < 0.16 ? prog / 0.16 : Math.pow(1 - prog, 1.3);

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha * fade);
        const grad = ctx.createRadialGradient(x, y, 0, x, y, p.size * 2.2);
        grad.addColorStop(0, p.color);
        grad.addColorStop(1, 'rgba(137, 180, 234, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(x, y, p.size * 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      ctx.globalCompositeOperation = 'source-over';
    };

    const gctx = gsap.context(() => {
      const tl = gsap.timeline();

      // Phase 1: Silver mist swirls inward
      tl.call(() => spawnSwirl(42), [], 0);

      // Phase 2: Patronus guardian erupts outward from the condensed silver vapor
      if (haloRef.current) {
        tl.fromTo(
          haloRef.current,
          { scale: 0.3, opacity: 0 },
          { scale: 1.75, opacity: 0.88, duration: 0.45, ease: 'power3.out' },
          0.32,
        ).to(haloRef.current, { scale: 1.05, opacity: 0.55, duration: 0.85, ease: 'power2.out' }, 0.77);

        gsap.to(haloRef.current, {
          scale: 1.24,
          opacity: 0.78,
          duration: 2.1,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
          delay: 1.65,
        });
      }

      if (glyphRef.current) {
        tl.fromTo(
          glyphRef.current,
          { scale: 0.52, opacity: 0, filter: 'brightness(2.4) blur(6px)' },
          { scale: 1, opacity: 1, filter: 'brightness(1) blur(0px)', duration: 0.82, ease: 'back.out(1.6)' },
          0.32,
        );
      }

      tl.call(() => {
        measure();
        spawnBurst(56);
      }, [], 0.34);

      tl.fromTo(mistWaves[0], { r: 16, alpha: 0.75 }, { r: 168, alpha: 0, duration: 1.1, ease: 'power2.out' }, 0.34);
      tl.fromTo(mistWaves[1], { r: 8, alpha: 0.9 }, { r: 220, alpha: 0, duration: 1.35, ease: 'power2.out' }, 0.42);

      if (textRef.current) {
        tl.fromTo(
          textRef.current.querySelectorAll('[data-patronus-reveal]'),
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.58, stagger: 0.08, ease: 'power2.out' },
          0.52,
        );
      }

      gsap.to(
        {},
        {
          duration: 0.22,
          repeat: -1,
          delay: 1.1,
          onRepeat: () => {
            if (particles.length < 28) spawnDrift();
          },
        },
      );

      gsap.ticker.add(renderFrame);
    }, panelRef);

    return () => {
      window.removeEventListener('resize', measure);
      gsap.ticker.remove(renderFrame);
      gctx.revert();
    };
  }, [casting, patronus, castCount]);

  const round = PATRONUS_ROUNDS[step];
  const profile = patronus ? PATRONUSES[patronus] : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#06080F]/88 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        ref={panelRef}
        className="glass-modal animate-modal-in relative max-h-[92dvh] w-full max-w-2xl overflow-y-auto overflow-x-hidden rounded-3xl border-[#89B4EA]/35 p-5 sm:p-10"
        onClick={(e) => e.stopPropagation()}
      >
        {!casting && profile && (
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20"
          />
        )}

        <div className="relative z-10 flex items-start justify-between gap-4">
          <p className="text-[11px] tracking-[0.24em] text-[#BBD6F8] uppercase">
            {casting ? `Expecto Patronum · Round ${step + 1} / ${PATRONUS_ROUNDS.length}` : 'Guardian Awakened'}
          </p>
          <button type="button" onClick={onClose} aria-label="Close patronus modal" className="cursor-pointer text-[#B8BAC6] hover:text-[#F4F1EA]">
            <X className="h-5 w-5" />
          </button>
        </div>

        {casting ? (
          <div className="relative z-10 mt-6">
            <h3 className="font-display text-2xl font-semibold text-[#F4F1EA] sm:text-3xl">
              {round.prompt}
            </h3>
            <div className="mt-7 grid gap-3">
              {round.choices.map((c) => (
                <button
                  key={c.label}
                  type="button"
                  onClick={() => choose(c.tag)}
                  className="glass-card cursor-pointer rounded-2xl border-[#89B4EA]/25 px-5 py-4 text-left transition-all hover:-translate-y-0.5 hover:border-[#BBD6F8] hover:bg-[#17233B]/80"
                >
                  <span className="block font-display text-base font-semibold text-[#EDF4FF]">
                    {c.label}
                  </span>
                  <span className="mt-0.5 block font-serif text-sm text-[#B8C6DC]">
                    {c.hint}
                  </span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          profile && (
            <div className="relative z-10 mt-6 text-center">
              <div
                ref={stageRef}
                role="button"
                tabIndex={0}
                title="Click guardian to conjure mist again"
                aria-label="Replay Patronus mist animation"
                onClick={() => setCastCount((c) => c + 1)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setCastCount((c) => c + 1);
                  }
                }}
                className="relative mx-auto flex h-36 w-36 cursor-pointer items-center justify-center focus:outline-none"
              >
                <div
                  ref={haloRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-full blur-2xl"
                  style={{
                    background: 'radial-gradient(circle, rgba(235,245,255,0.75) 0%, rgba(137,180,234,0.35) 52%, transparent 74%)',
                  }}
                />
                <div ref={glyphRef} className="relative will-change-transform">
                  <PatronusGlyph patronus={profile.id} className="h-28 w-28" />
                </div>
              </div>

              <div ref={textRef}>
                <p data-patronus-reveal className="mt-2 text-xs tracking-[0.2em] text-[#BBD6F8] uppercase">
                  {profile.rarity} · {profile.nature}
                </p>
                <h3 data-patronus-reveal className="mt-2 font-display text-4xl font-semibold text-[#F4F1EA]">
                  {profile.name}
                </h3>
                <p data-patronus-reveal className="mx-auto mt-3 max-w-md font-serif text-base leading-relaxed text-[#C6D2E3]">
                  {profile.description}
                </p>
                <div data-patronus-reveal className="mt-8 flex justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setStep(0);
                      setTags([]);
                      setCasting(true);
                    }}
                    className="cursor-pointer border border-[#89B4EA]/40 px-5 py-2.5 font-display text-xs tracking-[0.16em] text-[#BBD6F8] uppercase"
                  >
                    Cast Again
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="cursor-pointer bg-[#BBD6F8] px-6 py-2.5 font-display text-xs font-semibold tracking-[0.16em] text-[#090B12] uppercase"
                  >
                    Save Guardian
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
