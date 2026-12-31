import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { FactCategory, FactFile } from '@/src/types/wizarding';
import { FACT_FILES } from '@/src/data/wizardingData';

const CATEGORIES: ('All' | FactCategory)[] = [
  'All',
  'Characters',
  'Spells',
  'Creatures',
  'Places',
  'Artifacts',
];

export function FactFilesSection() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'All' | FactCategory>('All');
  const [selected, setSelected] = useState<FactFile | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FACT_FILES.filter((item) => {
      const catOk = category === 'All' || item.category === category;
      const qOk =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.shortDesc.toLowerCase().includes(q) ||
        item.eraOrType.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [query, category]);

  return (
    <section id="fact-files" className="relative z-20 bg-transparent py-10 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div data-reveal className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="text-[11px] font-medium tracking-[0.26em] text-[#D4B06A] uppercase">
              Hogwarts Archive
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-[0.05em] text-[#F4F1EA] sm:text-5xl">
              Fact Files
            </h2>
          </div>

          <div className="relative w-full max-w-xs">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9EA1AE]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search archive..."
              className="glass-input w-full rounded-full py-2.5 pl-10 pr-4 text-sm text-[#F4F1EA] placeholder-[#7B7F8E] outline-none focus:border-[#D4B06A]"
            />
          </div>
        </div>

        <div className="mt-7 flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-[11px] tracking-[0.12em] uppercase transition-all ${
                category === cat
                  ? 'border-[#D4B06A] bg-[#D4B06A] text-[#090B12]'
                  : 'glass-pill text-[#C6C4BE] hover:border-[#D4B06A]/55'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div data-reveal-group className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <button
              key={item.id}
              data-reveal-card
              type="button"
              onClick={() => setSelected(item)}
              className="glass-card flex cursor-pointer flex-col rounded-2xl p-5 text-left transition-all duration-300 hover:-translate-y-0.5 hover:border-[#D4B06A]/50 hover:bg-[#121626]/75"
            >
              <span className="text-[10px] tracking-[0.2em] text-[#D4B06A] uppercase">
                {item.accession} · {item.category}
              </span>
              <span className="mt-2 font-display text-lg font-semibold text-[#F4F1EA]">
                {item.name}
              </span>
              <span className="mt-1.5 font-serif text-sm leading-relaxed text-[#B8BAC6]">
                {item.shortDesc}
              </span>
            </button>
          ))}
        </div>

        {filtered.length === 0 && (
          <p className="mt-10 text-center font-serif text-base text-[#9EA1AE]">
            No archive entries matched your search.
          </p>
        )}
      </div>

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#06080F]/86 p-4 backdrop-blur-sm"
          onClick={() => setSelected(null)}
        >
          <div
            className="glass-modal animate-modal-in max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-3xl p-5 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <p className="text-[11px] tracking-[0.22em] text-[#D4B06A] uppercase">
                {selected.accession} · {selected.category}
              </p>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close entry"
                className="cursor-pointer text-[#B8BAC6] hover:text-[#F4F1EA]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <h3 className="mt-2 font-display text-2xl font-semibold text-[#F4F1EA]">
              {selected.name}
            </h3>
            <p className="mt-1 text-xs text-[#9EA1AE]">{selected.eraOrType}</p>
            <p className="mt-4 font-serif text-base leading-relaxed text-[#D0CEC8]">
              {selected.shortDesc}
            </p>
            <dl className="mt-5 divide-y divide-[#D4B06A]/15 border-y border-[#D4B06A]/15">
              {selected.details.map((d) => (
                <div key={d.label} className="flex justify-between gap-4 py-2.5 text-sm">
                  <dt className="text-[#9EA1AE]">{d.label}</dt>
                  <dd className="text-right font-medium text-[#F4F1EA]">{d.value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-5 font-serif text-sm italic text-[#E6C782]">
              {selected.loreNote}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
