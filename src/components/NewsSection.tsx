import { useState } from 'react';
import { Bookmark, BookmarkCheck, X } from 'lucide-react';
import { Article, ArticleCategory } from '@/src/types/wizarding';
import { ARTICLES } from '@/src/data/wizardingData';

interface NewsSectionProps {
  bookmarkedIds: string[];
  onToggleBookmark: (id: string) => void;
}

const CATEGORIES: ('All' | ArticleCategory)[] = [
  'All',
  'Back to Hogwarts',
  'News',
  'Features',
  'Behind the Scenes',
  'HBO Series',
];

export function NewsSection({ bookmarkedIds, onToggleBookmark }: NewsSectionProps) {
  const [category, setCategory] = useState<'All' | ArticleCategory>('All');
  const [activeArticle, setActiveArticle] = useState<Article | null>(null);

  const filtered = category === 'All' ? ARTICLES : ARTICLES.filter((a) => a.category === category);
  const lead = filtered[0];
  const rest = filtered.slice(1);

  return (
    <section id="news" className="relative z-20 bg-transparent py-10 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div data-reveal className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="text-[11px] font-medium tracking-[0.26em] text-[#D4B06A] uppercase">
              Daily Chronicle
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-[0.05em] text-[#F4F1EA] sm:text-5xl">
              News &amp; Features
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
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
        </div>

        {/* Lead Story */}
        {lead && (
          <article
            data-reveal
            className="glass-panel mt-12 grid overflow-hidden rounded-3xl lg:grid-cols-[1.25fr_1fr]"
          >
            <div className="relative min-h-[18rem] bg-[#121626]">
              {lead.image && (
                <img
                  src={lead.image}
                  alt={lead.title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              )}
            </div>
            <div className="flex flex-col justify-between p-7 sm:p-10">
              <div>
                <p className="text-[11px] font-medium tracking-[0.2em] text-[#D4B06A] uppercase">
                  {lead.category} · {lead.date} · {lead.readTime}
                </p>
                <h3 className="mt-3 font-display text-2xl font-semibold leading-snug text-[#F4F1EA] sm:text-3xl">
                  {lead.title}
                </h3>
                <p className="mt-4 font-serif text-base leading-relaxed text-[#B8BAC6]">
                  {lead.excerpt}
                </p>
              </div>
              <div className="mt-8 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setActiveArticle(lead)}
                  className="glass-pill cursor-pointer rounded-full px-5 py-2.5 font-display text-xs font-semibold tracking-[0.16em] text-[#E6C782] uppercase transition-colors hover:bg-[#192038]"
                >
                  Read Dispatch
                </button>
                <button
                  type="button"
                  onClick={() => onToggleBookmark(lead.id)}
                  aria-label="Bookmark article"
                  className="cursor-pointer p-2 text-[#D4B06A] hover:text-[#F4F1EA]"
                >
                  {bookmarkedIds.includes(lead.id) ? (
                    <BookmarkCheck className="h-5 w-5" />
                  ) : (
                    <Bookmark className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>
          </article>
        )}

        {/* Secondary Grid */}
        {rest.length > 0 && (
          <div data-reveal-group className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {rest.map((article) => {
              const saved = bookmarkedIds.includes(article.id);
              return (
                <article
                  key={article.id}
                  data-reveal-card
                  className="glass-card flex flex-col overflow-hidden rounded-3xl transition-all duration-300 hover:-translate-y-1 hover:border-[#D4B06A]/50"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-[#121626]">
                    {article.image && (
                      <img
                        src={article.image}
                        alt={article.title}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <p className="text-[10px] tracking-[0.18em] text-[#D4B06A] uppercase">
                      {article.category} · {article.readTime}
                    </p>
                    <h3 className="mt-2 font-display text-lg font-semibold leading-snug text-[#F4F1EA]">
                      {article.title}
                    </h3>
                    <p className="mt-2.5 flex-1 font-serif text-sm leading-relaxed text-[#B8BAC6]">
                      {article.excerpt}
                    </p>
                    <div className="mt-5 flex items-center justify-between border-t border-[#D4B06A]/12 pt-4">
                      <button
                        type="button"
                        onClick={() => setActiveArticle(article)}
                        className="cursor-pointer font-display text-[11px] font-semibold tracking-[0.16em] text-[#E6C782] uppercase"
                      >
                        Read Article
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleBookmark(article.id)}
                        aria-label="Bookmark article"
                        className="cursor-pointer text-[#D4B06A] hover:text-[#F4F1EA]"
                      >
                        {saved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Article Reader Modal */}
      {activeArticle && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#06080F]/86 p-4 backdrop-blur-sm"
          onClick={() => setActiveArticle(null)}
        >
          <div
            className="glass-modal animate-modal-in max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-3xl p-6 sm:p-10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <p className="text-[11px] tracking-[0.2em] text-[#D4B06A] uppercase">
                {activeArticle.category} · {activeArticle.date}
              </p>
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                aria-label="Close reader"
                className="cursor-pointer text-[#B8BAC6] hover:text-[#F4F1EA]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <h3 className="mt-3 font-display text-2xl font-semibold text-[#F4F1EA] sm:text-3xl">
              {activeArticle.title}
            </h3>
            <p className="mt-2 text-xs text-[#9EA1AE]">
              By {activeArticle.author} · {activeArticle.readTime}
            </p>
            {activeArticle.image && (
              <div className="mt-6 aspect-[16/9] overflow-hidden rounded-2xl bg-[#121626]">
                <img
                  src={activeArticle.image}
                  alt={activeArticle.title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
            )}
            <blockquote className="my-6 border-y border-[#D4B06A]/22 py-4 font-serif text-lg italic text-[#E6C782]">
              “{activeArticle.pullQuote}”
            </blockquote>
            <div className="space-y-4 font-serif text-base leading-relaxed text-[#D0CEC8]">
              {activeArticle.body.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
