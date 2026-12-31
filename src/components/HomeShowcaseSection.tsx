import { AppRoute, NavigateFn } from '@/src/lib/routes';
import bouquetCardImg from '@/src/assets/images/bouquet_card_scene_1798724353123.jpg';
import midnightLanternsImg from '@/src/assets/images/midnight_lanterns_scene_1798724352713.jpg';
import ceremoniesImg from '@/src/assets/images/ceremonies_scene_1798724354725.jpg';
import lettersSpellsImg from '@/src/assets/images/letters_spells_scene_1798724355209.jpg';

interface HomeShowcaseSectionProps {
  onNavigate: NavigateFn;
}

interface FeatureRow {
  id: string;
  route: AppRoute;
  image: string;
  alt: string;
  eyebrow: string;
  title: string;
  cue: string;
}

const FEATURES: FeatureRow[] = [
  {
    id: 'bouquet',
    route: '/studio',
    image: bouquetCardImg,
    alt: 'Hand-tied winter flower bouquet beside a wax-sealed parchment wish card',
    eyebrow: 'Bouquet & Wish Card',
    title: 'Hand-Tied Blooms & Letters',
    cue: 'Arrange stems · Write your wish · Seal & share',
  },
  {
    id: 'lanterns',
    route: '/lanterns',
    image: midnightLanternsImg,
    alt: 'Glowing paper sky lanterns rising over a misty lake under stormy night clouds',
    eyebrow: 'Live Midnight Sky',
    title: 'Midnight Lanterns',
    cue: 'Write a wish · Float it live · Light the fireworks',
  },
  {
    id: 'ceremonies',
    route: '/ceremonies',
    image: ceremoniesImg,
    alt: 'Carved wooden wand glowing with faint silver mist inside a candlelit hall',
    eyebrow: 'Great Hall Rituals',
    title: 'Ceremonies',
    cue: 'Sort your house · Match your wand · Cast your Patronus',
  },
  {
    id: 'spells',
    route: '/spells',
    image: lettersSpellsImg,
    alt: 'Vintage parchment letters with wax seals, a glowing potion bottle, candle, and pressed flowers',
    eyebrow: 'Midnight 2027',
    title: 'Letters & Spells',
    cue: 'Howlers · Voice seals · 2028 capsules · Grimoires',
  },
];

export function HomeShowcaseSection({ onNavigate }: HomeShowcaseSectionProps) {
  return (
    <section id="experiences" className="relative z-20 bg-transparent py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="space-y-20 sm:space-y-28">
          {FEATURES.map((item, idx) => {
            const reverse = idx % 2 === 1;
            return (
              <div key={item.id} data-reveal>
                <div
                  className={`grid items-center gap-8 md:grid-cols-12 md:gap-12 ${
                    reverse ? 'md:[&>*:first-child]:order-2' : ''
                  }`}
                >
                  {/* Frameless atmospheric photograph */}
                  <button
                    type="button"
                    onClick={() => onNavigate(item.route)}
                    className="group relative block cursor-pointer overflow-hidden rounded-3xl border border-[#D4B06A]/20 shadow-[0_32px_90px_-28px_rgba(0,0,0,0.82)] transition-colors hover:border-[#D4B06A]/45 md:col-span-7"
                  >
                    <div className="aspect-[16/9] w-full overflow-hidden">
                      <img
                        src={item.image}
                        alt={item.alt}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                      />
                    </div>
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060914]/45 via-transparent to-transparent" />
                  </button>

                  {/* Unboxed, concise editorial copy */}
                  <div className={`md:col-span-5 ${reverse ? 'md:text-right' : 'md:text-left'}`}>
                    <p className="text-[11px] font-medium tracking-[0.26em] text-[#D4B06A] uppercase">
                      {item.eyebrow}
                    </p>
                    <h2 className="mt-3 font-display text-3xl font-semibold leading-tight tracking-[0.04em] text-[#F4F1EA] sm:text-4xl">
                      {item.title}
                    </h2>
                    <p className="mt-4 font-serif text-base text-[#D0D4E2] sm:text-lg">
                      {item.cue}
                    </p>
                    <div className={`mt-7 flex ${reverse ? 'md:justify-end' : 'justify-start'}`}>
                      <button
                        type="button"
                        onClick={() => onNavigate(item.route)}
                        className="inline-flex cursor-pointer items-center gap-2.5 rounded-full bg-[#D4B06A] px-6 py-3 font-display text-xs font-semibold tracking-[0.16em] text-[#090B12] uppercase shadow-[0_10px_28px_-8px_rgba(212,176,106,0.45)] transition-all hover:scale-[1.02] hover:bg-[#E6C782]"
                      >
                        <span>Make for yourself</span>
                      </button>
                    </div>
                  </div>
                </div>

                {idx < FEATURES.length - 1 && <div className="gilt-rule mt-20 sm:mt-28" />}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
