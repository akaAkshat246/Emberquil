import {
  BookOpen,
  Flame,
  FlaskConical,
  Lock,
  MailQuestion,
  Megaphone,
  Mic,
} from 'lucide-react';
import { WizardingPassport } from '@/src/types/wizarding';
import { LiveMidnightSky } from '@/src/components/LiveMidnightSky';

export type ExperienceModal =
  | null
  | 'wrapped'
  | 'howler'
  | 'candle'
  | 'voice'
  | 'capsule'
  | 'anonymous'
  | 'grimoire';

interface MidnightLanternSectionProps {
  passport: WizardingPassport;
}

export function MidnightLanternSection({ passport }: MidnightLanternSectionProps) {
  return (
    <section id="lanterns" className="relative z-20 bg-transparent py-10 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div data-reveal className="mx-auto max-w-3xl text-center">
          <p className="text-[11px] font-medium tracking-[0.26em] text-[#D4B06A] uppercase">
            Live Midnight Sky · 2027
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-[0.05em] text-[#F4F1EA] sm:text-5xl">
            Floating Wish Lanterns
          </h2>
          <p className="mt-4 font-serif text-lg text-[#C6C9D8]">
            Release your New Year 2027 wish into the live sky. Every lantern rises alongside wishes from around the world and bursts into golden fireworks at midnight.
          </p>
        </div>

        <div data-reveal className="mt-12">
          <LiveMidnightSky defaultAuthor={passport.wizardName} house={passport.house} />
        </div>
      </div>
    </section>
  );
}

interface SpellsPageSectionProps {
  onOpenExperience: (modal: ExperienceModal) => void;
}

export function SpellsPageSection({ onOpenExperience }: SpellsPageSectionProps) {
  const experiences = [
    {
      id: 'wrapped' as const,
      icon: FlaskConical,
      kicker: '5-Tap Quiz',
      title: '2026 Wrapped Potion',
      desc: 'Brew your year into a glowing bottle showing % chaos, % delulu, and % growth — ready for Stories.',
    },
    {
      id: 'howler' as const,
      icon: Megaphone,
      kicker: 'Shake or Tap',
      title: 'Howler Mode',
      desc: 'A trembling red envelope that bursts open and shouts a friendly roast in giant kinetic text.',
    },
    {
      id: 'candle' as const,
      icon: Flame,
      kicker: 'Mic + Tap Fallback',
      title: 'Blow Out the Candle',
      desc: 'Blow into your microphone (or tap the flame) to extinguish candlelight and reveal a hidden wish.',
    },
    {
      id: 'voice' as const,
      icon: Mic,
      kicker: '15-Second Audio',
      title: 'Voice Wax Seal',
      desc: 'Record a 15-second New Year wish that plays aloud the instant the wax seal cracks open.',
    },
    {
      id: 'capsule' as const,
      icon: Lock,
      kicker: 'Opens 1 Jan 2028',
      title: 'Time-Locked Letters',
      desc: 'Write privately to your future self now and return next year when the 2028 lock opens.',
    },
    {
      id: 'anonymous' as const,
      icon: MailQuestion,
      kicker: 'Sign-In · Block & Report',
      title: 'Anonymous Letters',
      desc: 'Send secret wishes with 3 hints so friends guess who sent it — protected by sign-in, block, and report.',
    },
    {
      id: 'grimoire' as const,
      icon: BookOpen,
      kicker: 'Shared Link',
      title: 'Group Grimoire',
      desc: 'Share one link with friends. Each adds a page and a real pressed flower; the book opens at midnight.',
    },
  ];

  return (
    <section id="spells" className="relative z-20 bg-transparent py-10 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div data-reveal className="mx-auto max-w-3xl text-center">
          <p className="text-[11px] font-medium tracking-[0.26em] text-[#D4B06A] uppercase">
            Midnight Rituals · 2027
          </p>
          <h1 className="mt-3 font-display text-3xl font-semibold tracking-[0.05em] text-[#F4F1EA] sm:text-5xl">
            Interactive Spells &amp; Letters
          </h1>
          <p className="mt-4 font-serif text-lg text-[#C6C9D8]">
            Brew your 2026 Wrapped potion, send a shouting Howler, seal a 15-second voice wish, write to your 2028 self, or bind a shared Group Grimoire with friends.
          </p>
        </div>

        <div data-reveal-group className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {experiences.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                data-reveal-card
                type="button"
                onClick={() => onOpenExperience(item.id)}
                className="glass-card group flex cursor-pointer flex-col rounded-3xl p-6 text-left transition-all duration-300 hover:-translate-y-1 hover:border-[#D4B06A]/60 hover:bg-[#131A30]/75"
              >
                <div className="glass-pill inline-flex h-10 w-10 items-center justify-center rounded-2xl text-[#D4B06A]">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="mt-4 text-[10px] tracking-[0.2em] text-[#D4B06A] uppercase">
                  {item.kicker}
                </span>
                <span className="mt-1.5 font-display text-xl font-semibold text-[#F4F1EA]">
                  {item.title}
                </span>
                <span className="mt-2 font-serif text-sm leading-relaxed text-[#C2C6D4]">
                  {item.desc}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
