import { Feather } from 'lucide-react';
import { ActiveModal, WizardingPassport } from '@/src/types/wizarding';
import { HOUSES, IMAGES, PATRONUSES } from '@/src/data/wizardingData';

interface CeremoniesHubProps {
  passport: WizardingPassport;
  onOpenModal: (modal: ActiveModal) => void;
}

export function CeremoniesHub({ passport, onOpenModal }: CeremoniesHubProps) {
  const ceremonies = [
    {
      id: 'sorting' as const,
      eyebrow: 'Great Hall Ritual',
      title: 'Hogwarts Sorting Ceremony',
      image: IMAGES.greatHall,
      status: passport.house ? `Sorted · ${HOUSES[passport.house].name}` : 'Seven Questions',
      desc: 'Answer seven candlelit questions beneath the enchanted ceiling to claim your house banner for 2027.',
      cta: passport.house ? 'Revisit Sorting' : 'Begin Sorting',
    },
    {
      id: 'wand' as const,
      eyebrow: 'Diagon Alley · Est. 382 BC',
      title: 'Ollivanders Wand Ceremony',
      image: IMAGES.ollivanders,
      status: passport.wand ? `${passport.wand.wood} · ${passport.wand.core}` : 'Four Questions',
      desc: 'Let timber, core, and temperament align to reveal the wand crafted for your year ahead.',
      cta: passport.wand ? 'View Wand Match' : 'Enter Ollivanders',
    },
    {
      id: 'patronus' as const,
      eyebrow: 'Black Lake Dusk',
      title: 'Expecto Patronum',
      image: IMAGES.patronusLake,
      status: passport.patronus ? `Guardian · ${PATRONUSES[passport.patronus].name}` : 'Three Rounds',
      desc: 'Gather one honest memory and conjure your silver guardian across the winter lake.',
      cta: passport.patronus ? 'Summon Again' : 'Cast Patronus',
    },
  ];

  return (
    <section id="ceremonies" className="relative z-20 bg-transparent py-10 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div data-reveal className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-medium tracking-[0.26em] text-[#D4B06A] uppercase">
              Interactive Ceremonies
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-[0.05em] text-[#F4F1EA] sm:text-5xl">
              Begin Your Wizarding Record
            </h2>
          </div>
          <p className="max-w-md font-serif text-base text-[#B8BAC6]">
            Every ceremony writes directly to your local Wizarding Passport so your house, wand, and Patronus travel with you.
          </p>
        </div>

        <div data-reveal-group className="mt-12 grid gap-6 md:grid-cols-3">
          {ceremonies.map((item) => (
            <article
              key={item.id}
              data-reveal-card
              className="glass-card group flex flex-col overflow-hidden rounded-3xl transition-all duration-300 hover:-translate-y-1 hover:border-[#D4B06A]/50"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-[#121626]/60">
                <img
                  src={item.image}
                  alt={item.title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0D101B]/90 via-transparent to-transparent" />
              </div>

              <div className="flex flex-1 flex-col p-6">
                <p className="text-[10px] font-medium tracking-[0.22em] text-[#D4B06A] uppercase">
                  {item.eyebrow} · {item.status}
                </p>
                <h3 className="mt-2 font-display text-xl font-semibold text-[#F4F1EA]">
                  {item.title}
                </h3>
                <p className="mt-2.5 flex-1 font-serif text-sm leading-relaxed text-[#B8BAC6]">
                  {item.desc}
                </p>
                <button
                  type="button"
                  onClick={() => onOpenModal(item.id)}
                  className="mt-6 inline-flex cursor-pointer items-center gap-2 font-display text-xs font-semibold tracking-[0.16em] text-[#E6C782] uppercase transition-transform group-hover:translate-x-1"
                >
                  <span>{item.cta}</span>
                </button>
              </div>
            </article>
          ))}
        </div>

        {/* Owlery 2027 Dispatch Banner */}
        <div
          data-reveal
          className="glass-panel mt-10 flex flex-col items-start justify-between gap-6 rounded-3xl p-7 sm:flex-row sm:items-center sm:p-9"
        >
          <div className="max-w-2xl">
            <p className="text-[11px] font-medium tracking-[0.24em] text-[#D4B06A] uppercase">
              New Year 2027 · The Owlery
            </p>
            <h3 className="mt-2 font-display text-2xl font-semibold text-[#F4F1EA] sm:text-3xl">
              Seal a New Year Wish in Warm Wax
            </h3>
            <p className="mt-2 font-serif text-base text-[#B8BAC6]">
              Compose an aged parchment letter for midnight 2027, choose a wax seal, and keep your dispatched notes archived inside your Passport.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenModal('owlery')}
            className="inline-flex shrink-0 cursor-pointer items-center gap-2.5 rounded-full bg-[#D4B06A] px-6 py-3.5 font-display text-xs font-semibold tracking-[0.16em] text-[#090B12] uppercase shadow-[0_10px_28px_-8px_rgba(212,176,106,0.45)] transition-all hover:scale-[1.02] hover:bg-[#E6C782]"
          >
            <Feather className="h-4 w-4" />
            <span>Open Owlery Composer</span>
          </button>
        </div>
      </div>
    </section>
  );
}
