import { useEffect, useRef, useState } from 'react';
import { Flower2 } from 'lucide-react';
import { ActiveModal, WizardingPassport } from '@/src/types/wizarding';
import { NavigateFn } from '@/src/lib/routes';
import { HOUSES, IMAGES } from '@/src/data/wizardingData';
import { ensureGsapPlugins, gsap, prefersReducedMotion } from '@/src/lib/gsapSetup';

interface HeroSectionProps {
  passport: WizardingPassport;
  onOpenModal: (modal: ActiveModal) => void;
  onNavigate: NavigateFn;
}

const TARGET_2027 = new Date('2027-01-01T00:00:00').getTime();

function computeCountdown() {
  const diff = TARGET_2027 - Date.now();
  if (diff <= 0) {
    return { arrived: true, days: '00', hours: '00', minutes: '00', seconds: '00' };
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    arrived: false,
    days: pad(days),
    hours: pad(hours),
    minutes: pad(minutes),
    seconds: pad(seconds),
  };
}

export function HeroSection({ passport, onOpenModal, onNavigate }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const castleRef = useRef<HTMLImageElement | null>(null);
  const [countdown, setCountdown] = useState(computeCountdown);

  useEffect(() => {
    const id = window.setInterval(() => setCountdown(computeCountdown()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    ensureGsapPlugins();
    if (!sectionRef.current || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.from('[data-hero-eyebrow]', { y: 18, opacity: 0, duration: 0.7 })
        .from('[data-hero-title]', { y: 28, opacity: 0, duration: 0.9 }, '-=0.45')
        .from('[data-hero-sub]', { y: 18, opacity: 0, duration: 0.7 }, '-=0.55')
        .from('[data-hero-countdown]', { y: 16, opacity: 0, duration: 0.65 }, '-=0.45')
        .from('[data-hero-cta]', { y: 16, opacity: 0, stagger: 0.1, duration: 0.6 }, '-=0.4');

      gsap.to('[data-hero-dot]', {
        opacity: 0.25,
        scale: 0.85,
        duration: 1.1,
        stagger: { each: 0.18, repeat: -1, yoyo: true },
        ease: 'sine.inOut',
      });

      if (castleRef.current) {
        gsap.fromTo(
          castleRef.current,
          { yPercent: -4, scale: 1.04 },
          {
            yPercent: 6,
            scale: 1.1,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top top',
              end: 'bottom top',
              scrub: true,
            },
          },
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const house = passport.house ? HOUSES[passport.house] : null;

  return (
    <section
      id="top"
      ref={sectionRef}
      className="relative flex min-h-screen flex-col justify-center overflow-hidden bg-transparent pt-24"
    >
      {/* Castle backdrop softly masked to dissolve into the living stormy bokeh sky */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden [mask-image:linear-gradient(to_bottom,black_52%,rgba(0,0,0,0.45)_80%,transparent_100%)]">
        <img
          ref={castleRef}
          src={IMAGES.heroCastle}
          alt="Hogwarts Castle illuminated beneath a stormy midnight sky for New Year 2027"
          referrerPolicy="no-referrer"
          decoding="async"
          fetchPriority="high"
          className="absolute -top-[10%] left-0 h-[120%] w-full object-cover object-center opacity-52 mix-blend-screen will-change-transform"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#060914]/38 via-[#060914]/18 to-transparent" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_28%,#060914_96%)] opacity-45" />
      </div>

      {/* Main Content */}
      <div className="relative z-20 mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center px-4 py-14 text-center sm:px-6 lg:px-8">
        <p
          data-hero-eyebrow
          className="mb-5 flex items-center gap-3 text-[11px] font-medium tracking-[0.28em] text-[#D4B06A] uppercase"
        >
          <span data-hero-dot className="inline-block h-1.5 w-1.5 rounded-full bg-[#D4B06A]" />
          <span>New Year 2027 · Emberquill</span>
          <span data-hero-dot className="inline-block h-1.5 w-1.5 rounded-full bg-[#D4B06A]" />
        </p>

        <h1
          data-hero-title
          className="font-display text-3xl font-semibold leading-[1.1] tracking-[0.05em] text-[#F4F1EA] sm:text-6xl sm:tracking-[0.06em] lg:text-[4.4rem]"
        >
          Welcome the Year
          <span className="mt-1 block text-[#E6C782]">Beneath the Castle Stars</span>
        </h1>

        <p
          data-hero-sub
          className="mt-6 max-w-2xl font-serif text-lg leading-relaxed text-[#D0CEC8] sm:text-xl"
        >
          {house
            ? `Sorted into ${house.name}. Ring in 2027 with hand-tied Herbology bouquets, wax-sealed greeting cards, and ceremonies from the Great Hall.`
            : 'Discover your Hogwarts house, awaken a wand and Patronus, and craft bespoke 2027 bouquets and Hogwarts-style greeting cards.'}
        </p>

        {/* Live 2027 Countdown */}
        <div
          data-hero-countdown
          className="glass-panel mt-8 w-full max-w-xl rounded-3xl px-4 py-4 sm:mt-10 sm:w-auto sm:max-w-none sm:px-11 sm:py-6"
        >
          {countdown.arrived ? (
            <p className="font-display text-xl font-semibold tracking-[0.14em] text-[#E6C782] uppercase sm:text-3xl">
              Happy New Year 2027
            </p>
          ) : (
            <div>
              <p className="mb-3 text-[10px] font-medium tracking-[0.2em] text-[#B8BAC6] uppercase sm:tracking-[0.26em]">
                Countdown to Midnight · 1 January 2027
              </p>
              <div className="flex items-center justify-center gap-2.5 sm:gap-7">
                {[
                  { label: 'Days', value: countdown.days },
                  { label: 'Hours', value: countdown.hours },
                  { label: 'Minutes', value: countdown.minutes },
                  { label: 'Seconds', value: countdown.seconds },
                ].map((unit, idx) => (
                  <div key={unit.label} className="flex items-center gap-2.5 sm:gap-7">
                    <div className="min-w-[3rem] text-center sm:min-w-0">
                      <span className="block font-display text-2xl font-semibold tabular-nums text-[#F4F1EA] sm:text-4xl">
                        {unit.value}
                      </span>
                      <span className="mt-1 block text-[9px] tracking-[0.14em] text-[#B8BAC6] uppercase sm:text-[10px] sm:tracking-[0.2em]">
                        {unit.label}
                      </span>
                    </div>
                    {idx < 3 && (
                      <span
                        data-hero-dot
                        className="mb-4 h-1 w-1 rounded-full bg-[#D4B06A] sm:h-1.5 sm:w-1.5"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Hero CTAs */}
        <div className="mt-8 flex w-full max-w-sm flex-col items-center justify-center gap-3 sm:mt-10 sm:w-auto sm:max-w-none sm:flex-row sm:gap-4">
          <button
            data-hero-cta
            type="button"
            onClick={() => onNavigate('/studio')}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-full bg-[#D4B06A] px-7 py-3.5 font-display text-xs font-semibold tracking-[0.18em] text-[#090B12] uppercase shadow-[0_12px_32px_-8px_rgba(212,176,106,0.5)] transition-all hover:scale-[1.02] hover:bg-[#E6C782] sm:w-auto"
          >
            <Flower2 className="h-4 w-4" />
            <span>Make for yourself</span>
          </button>

          <button
            data-hero-cta
            type="button"
            onClick={() => onOpenModal(passport.house ? 'passport' : 'sorting')}
            className="glass-pill inline-flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-full px-7 py-3.5 font-display text-xs font-semibold tracking-[0.18em] text-[#F4F1EA] uppercase transition-all hover:scale-[1.02] hover:border-[#D4B06A] hover:text-[#E6C782] sm:w-auto"
          >
            <span>{passport.house ? 'Open Wizarding Passport' : 'Begin Sorting Ceremony'}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
