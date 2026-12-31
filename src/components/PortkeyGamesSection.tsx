import { useState } from 'react';
import { X } from 'lucide-react';
import { PortkeyGame } from '@/src/types/wizarding';
import { PORTKEY_GAMES } from '@/src/data/wizardingData';

export function PortkeyGamesSection() {
  const [selected, setSelected] = useState<PortkeyGame | null>(null);

  return (
    <section id="games" className="relative z-20 bg-transparent py-10 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div data-reveal className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-medium tracking-[0.26em] text-[#D4B06A] uppercase">
              Interactive Worlds
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-[0.05em] text-[#F4F1EA] sm:text-5xl">
              Portkey Games
            </h2>
          </div>
          <p className="max-w-md font-serif text-base text-[#B8BAC6]">
            Step inside the castle, fly across lantern-lit pitches, and explore original wizarding stories across console, PC, and mobile.
          </p>
        </div>

        <div data-reveal-group className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {PORTKEY_GAMES.map((game) => (
            <article
              key={game.id}
              data-reveal-card
              className="glass-card group flex flex-col overflow-hidden rounded-3xl transition-all duration-300 hover:-translate-y-1 hover:border-[#D4B06A]/50"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-[#121626]/60">
                {game.image && (
                  <img
                    src={game.image}
                    alt={game.title}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0D101B]/90 via-transparent to-transparent" />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <p className="text-[10px] tracking-[0.18em] text-[#D4B06A] uppercase">
                  {game.releaseYear} · {game.genre}
                </p>
                <h3 className="mt-2 font-display text-lg font-semibold text-[#F4F1EA]">
                  {game.title}
                </h3>
                <p className="mt-2 flex-1 font-serif text-sm leading-relaxed text-[#B8BAC6]">
                  {game.summary}
                </p>
                <button
                  type="button"
                  onClick={() => setSelected(game)}
                  className="mt-5 inline-flex cursor-pointer items-center gap-1.5 font-display text-[11px] font-semibold tracking-[0.16em] text-[#E6C782] uppercase"
                >
                  <span>View Details</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#06080F]/86 p-4 backdrop-blur-sm"
          onClick={() => setSelected(null)}
        >
          <div
            className="glass-modal animate-modal-in max-h-[90dvh] w-full max-w-xl overflow-y-auto rounded-3xl p-5 sm:p-9"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <p className="text-[11px] tracking-[0.2em] text-[#D4B06A] uppercase">
                {selected.studio} · {selected.releaseYear}
              </p>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close game details"
                className="cursor-pointer text-[#B8BAC6] hover:text-[#F4F1EA]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <h3 className="mt-2 font-display text-3xl font-semibold text-[#F4F1EA]">
              {selected.title}
            </h3>
            <p className="mt-1 text-xs text-[#9EA1AE]">
              {selected.genre} · {selected.platforms}
            </p>
            <p className="mt-5 font-serif text-base leading-relaxed text-[#D0CEC8]">
              {selected.summary}
            </p>
            <div className="mt-6 border-t border-[#D4B06A]/18 pt-5">
              <p className="text-[10px] tracking-[0.22em] text-[#D4B06A] uppercase">
                Key Highlights
              </p>
              <div className="mt-2.5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-[#F4F1EA]">
                {selected.highlights.map((h) => (
                  <span key={h}>· {h}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
