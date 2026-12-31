import { useEffect, useRef, useState } from 'react';
import { Download, RotateCcw, X } from 'lucide-react';
import { downloadWrappedStoryPng, WrappedPotionBlend } from '@/src/lib/storyExports';
import { ensureGsapPlugins, gsap, prefersReducedMotion } from '@/src/lib/gsapSetup';

interface WizardWrappedModalProps {
  wizardName: string;
  onClose: () => void;
}

const PROMPTS = [
  {
    q: 'Your overall 2026 main energy was…',
    options: [
      { label: 'Plot twists every Tuesday', chaos: 35, delulu: 10, growth: 5 },
      { label: 'Quiet glow-up era', chaos: 5, delulu: 10, growth: 35 },
      { label: 'Manifesting with zero evidence', chaos: 10, delulu: 35, growth: 5 },
      { label: 'Soft cozy survival', chaos: 10, delulu: 15, growth: 25 },
    ],
  },
  {
    q: 'After midnight, we caught you…',
    options: [
      { label: 'Starting a brand-new obsession', chaos: 30, delulu: 15, growth: 5 },
      { label: 'Re-reading old texts & daydreaming', chaos: 5, delulu: 35, growth: 10 },
      { label: 'Actually journaling & planning', chaos: 5, delulu: 10, growth: 35 },
      { label: 'Making absurdly ambitious lists', chaos: 20, delulu: 20, growth: 10 },
    ],
  },
  {
    q: 'Biggest lesson 2026 quietly taught you:',
    options: [
      { label: 'Say yes first, panic later', chaos: 30, delulu: 10, growth: 10 },
      { label: 'Protect my peace fiercely', chaos: 5, delulu: 5, growth: 40 },
      { label: 'Trust the delusional optimism', chaos: 5, delulu: 35, growth: 10 },
      { label: 'Better friends beat bigger rooms', chaos: 10, delulu: 10, growth: 30 },
    ],
  },
  {
    q: 'Pick a potion ingredient for 2027:',
    options: [
      { label: 'Dragonfire spark', chaos: 35, delulu: 10, growth: 5 },
      { label: 'Unicorn starlight', chaos: 5, delulu: 35, growth: 10 },
      { label: 'Phoenix feather ash', chaos: 10, delulu: 10, growth: 30 },
      { label: 'Silver lake dew', chaos: 10, delulu: 15, growth: 25 },
    ],
  },
  {
    q: 'Your 2027 entrance soundtrack feels like…',
    options: [
      { label: 'Fireworks over the Great Hall', chaos: 25, delulu: 15, growth: 10 },
      { label: 'Snow falling outside a warm window', chaos: 5, delulu: 15, growth: 30 },
      { label: 'Dramatic violin plot-twist reveal', chaos: 25, delulu: 20, growth: 5 },
      { label: 'Confident heel-clicks down the hall', chaos: 15, delulu: 25, growth: 10 },
    ],
  },
];

function computeBlend(totals: { chaos: number; delulu: number; growth: number }): WrappedPotionBlend {
  const sum = Math.max(1, totals.chaos + totals.delulu + totals.growth);
  let chaosPct = Math.round((totals.chaos / sum) * 100);
  let deluluPct = Math.round((totals.delulu / sum) * 100);
  const growthPct = Math.max(5, 100 - chaosPct - deluluPct);
  if (chaosPct + deluluPct + growthPct !== 100) {
    chaosPct += 100 - (chaosPct + deluluPct + growthPct);
  }

  let name = 'Elixir of Main-Character Energy';
  let tagline = 'Equal parts bold leaps, soft hope, and midnight sparkle.';
  if (chaosPct >= deluluPct && chaosPct >= growthPct) {
    name = 'Draught of Unfiltered Chaos';
    tagline = 'You kept everyone guessing—and somehow stuck the landing.';
  } else if (deluluPct >= chaosPct && deluluPct >= growthPct) {
    name = 'Serum of Sacred Delulu';
    tagline = 'If it could happen, you already picked the outfit for it.';
  } else {
    name = 'Tonic of Quiet Comebacks';
    tagline = 'Less noise, stronger boundaries, remarkably bright 2027 ahead.';
  }

  return {
    name,
    tagline,
    segments: [
      { label: 'chaos', pct: chaosPct, color: '#D85A4A' },
      { label: 'delulu', pct: deluluPct, color: '#9D7CE0' },
      { label: 'growth', pct: growthPct, color: '#58B68A' },
    ],
  };
}

export function WizardWrappedModal({ wizardName, onClose }: WizardWrappedModalProps) {
  const [step, setStep] = useState(0);
  const [totals, setTotals] = useState({ chaos: 0, delulu: 0, growth: 0 });
  const [blend, setBlend] = useState<WrappedPotionBlend | null>(null);
  const bottleRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    ensureGsapPlugins();
    if (!blend || !bottleRef.current || prefersReducedMotion()) return;
    gsap.from(bottleRef.current, {
      scale: 0.78,
      opacity: 0,
      y: 20,
      duration: 0.75,
      ease: 'back.out(1.7)',
    });
  }, [blend]);

  const pick = (opt: { chaos: number; delulu: number; growth: number }) => {
    const next = {
      chaos: totals.chaos + opt.chaos,
      delulu: totals.delulu + opt.delulu,
      growth: totals.growth + opt.growth,
    };
    setTotals(next);
    if (step + 1 < PROMPTS.length) {
      setStep((s) => s + 1);
    } else {
      setBlend(computeBlend(next));
    }
  };

  const reset = () => {
    setStep(0);
    setTotals({ chaos: 0, delulu: 0, growth: 0 });
    setBlend(null);
  };

  const current = PROMPTS[step];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#06080F]/88 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="glass-modal animate-modal-in max-h-[92dvh] w-full max-w-xl overflow-y-auto rounded-3xl p-5 sm:p-9"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <p className="text-[11px] tracking-[0.24em] text-[#D4B06A] uppercase">
            {blend ? 'Your 2026 Potion' : `2026 Wrapped · Tap ${step + 1} / ${PROMPTS.length}`}
          </p>
          <button type="button" onClick={onClose} aria-label="Close wrapped" className="cursor-pointer text-[#B8BAC6] hover:text-[#F4F1EA]">
            <X className="h-5 w-5" />
          </button>
        </div>

        {!blend ? (
          <div className="mt-5">
            <div className="mb-5 h-1.5 w-full overflow-hidden rounded-full bg-[#1B2136]">
              <div
                className="h-full bg-[#D4B06A] transition-all duration-300"
                style={{ width: `${((step + 1) / PROMPTS.length) * 100}%` }}
              />
            </div>
            <h3 className="font-display text-2xl font-semibold text-[#F4F1EA]">
              {current.q}
            </h3>
            <div className="mt-6 grid gap-3">
              {current.options.map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => pick(opt)}
                  className="glass-card cursor-pointer rounded-2xl px-5 py-3.5 text-left font-serif text-base text-[#F4F1EA] transition-all hover:-translate-y-0.5 hover:border-[#D4B06A] hover:bg-[#192038]/80"
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div ref={bottleRef} className="mt-5 text-center">
            <h3 className="font-display text-2xl font-semibold text-[#F4F1EA] sm:text-3xl">
              {blend.name}
            </h3>
            <p className="mt-1.5 font-serif text-sm italic text-[#C8C4BA]">{blend.tagline}</p>

            {/* Glowing Layered Potion Bottle SVG */}
            <svg viewBox="0 0 260 280" className="mx-auto my-5 h-60 w-56" aria-label="2026 Wrapped Potion Bottle">
              <defs>
                <clipPath id="potionBelly">
                  <circle cx="130" cy="176" r="82" />
                </clipPath>
              </defs>
              {/* Cork & Neck */}
              <rect x="110" y="18" width="40" height="24" rx="4" fill="#9D754A" />
              <rect x="104" y="42" width="52" height="54" fill="rgba(255,255,255,0.06)" stroke="#E6C782" strokeWidth="2.5" />
              {/* Potion Layers */}
              <g clipPath="url(#potionBelly)">
                {(() => {
                  let y = 100;
                  const hTotal = 160;
                  return blend.segments.map((seg) => {
                    const h = (seg.pct / 100) * hTotal;
                    const rect = (
                      <g key={seg.label}>
                        <rect x="40" y={y} width="180" height={h + 2} fill={seg.color} />
                        <text
                          x="130"
                          y={y + h / 2 + 4}
                          textAnchor="middle"
                          fill="#090B12"
                          fontSize="12"
                          fontWeight="700"
                          fontFamily="DM Sans, sans-serif"
                        >
                          {seg.pct}% {seg.label}
                        </text>
                      </g>
                    );
                    y += h;
                    return rect;
                  });
                })()}
              </g>
              <circle cx="130" cy="176" r="82" fill="none" stroke="#E6C782" strokeWidth="3.5" />
              <path d="M84 148 A 62 62 0 0 1 118 112" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="5" strokeLinecap="round" fill="none" />
              {/* Rising bubbles */}
              <circle cx="110" cy="68" r="3" fill="#F4DFA8" opacity="0.7" />
              <circle cx="144" cy="56" r="2" fill="#F4DFA8" opacity="0.6" />
              <circle cx="128" cy="84" r="2.5" fill="#FFFFFF" opacity="0.5" />
            </svg>

            <p className="text-sm font-medium tracking-[0.06em] text-[#E6C782]">
              {blend.segments.map((s) => `${s.pct}% ${s.label}`).join(' · ')}
            </p>

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={reset}
                className="inline-flex cursor-pointer items-center gap-2 border border-[#D4B06A]/40 px-4 py-2.5 font-display text-xs tracking-[0.14em] text-[#E6C782] uppercase"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Re-Brew</span>
              </button>
              <button
                type="button"
                onClick={() => downloadWrappedStoryPng(blend, wizardName)}
                className="inline-flex cursor-pointer items-center gap-2 bg-[#D4B06A] px-5 py-2.5 font-display text-xs font-semibold tracking-[0.14em] text-[#090B12] uppercase"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download 9:16 Story</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
