import type { MouseEvent } from 'react';
import { ActiveModal } from '@/src/types/wizarding';
import { AppRoute, NavigateFn } from '@/src/lib/routes';
import { LightningEmblem } from '@/src/components/WizardingMarks';

interface FooterProps {
  currentRoute: AppRoute;
  onNavigate: NavigateFn;
  onOpenModal: (modal: ActiveModal) => void;
}

export function Footer({ currentRoute, onNavigate, onOpenModal }: FooterProps) {
  const handleNav = (e: MouseEvent<HTMLAnchorElement>, route: AppRoute, hash?: string) => {
    e.preventDefault();
    onNavigate(route, hash);
  };

  const linkClass = (active: boolean) =>
    `transition-colors hover:text-[#E6C782] ${active ? 'text-[#E6C782]' : 'text-[#C2C6D4]'}`;

  return (
    <footer className="relative z-10 bg-[#060914]/42 pt-16 pb-24 backdrop-blur-md sm:pb-20">
      <div className="gilt-rule mb-14" />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <a
              href="/"
              onClick={(e) => handleNav(e, '/')}
              className="inline-flex items-center gap-2.5 font-display text-lg font-semibold tracking-[0.14em] text-[#F4F1EA] uppercase"
            >
              <LightningEmblem className="h-5 w-5 text-[#D4B06A]" />
              <span>Emberquill</span>
            </a>
            <p className="mt-4 max-w-sm font-serif text-sm leading-relaxed text-[#A8AEC0]">
              New Year 2027 edition of Emberquill. Craft bespoke bouquets, seal Hogwarts-style wish cards, release floating lanterns, and explore every ceremony on its own dedicated page.
            </p>
            <p className="mt-4 text-xs text-[#A8AEC0]">
              Created by <span className="font-medium text-[#F4F1EA]">Akshat Vats</span> ·{' '}
              <a
                href="mailto:akshatavs1122@gmail.com"
                className="text-[#E6C782] transition-colors hover:underline"
              >
                akshatavs1122@gmail.com
              </a>
            </p>
          </div>

          <div>
            <p className="text-[11px] font-medium tracking-[0.22em] text-[#D4B06A] uppercase">
              Home &amp; Gifts
            </p>
            <nav className="mt-4 flex flex-col items-start gap-2.5 text-sm" aria-label="Home sections">
              <a
                href="/"
                onClick={(e) => handleNav(e, '/')}
                className={linkClass(currentRoute === '/')}
              >
                Home
              </a>
              <a
                href="/studio"
                onClick={(e) => handleNav(e, '/studio')}
                className={linkClass(currentRoute === '/studio')}
              >
                Bouquet &amp; Wish Card
              </a>
              <a
                href="/lanterns"
                onClick={(e) => handleNav(e, '/lanterns')}
                className={linkClass(currentRoute === '/lanterns')}
              >
                Midnight Lanterns
              </a>
              <button
                type="button"
                onClick={() => onOpenModal('passport')}
                className="cursor-pointer text-[#C2C6D4] transition-colors hover:text-[#E6C782]"
              >
                Wizarding Passport
              </button>
            </nav>
          </div>

          <div>
            <p className="text-[11px] font-medium tracking-[0.22em] text-[#D4B06A] uppercase">
              Explore Pages
            </p>
            <nav className="mt-4 flex flex-col items-start gap-2.5 text-sm" aria-label="More pages">
              <a
                href="/ceremonies"
                onClick={(e) => handleNav(e, '/ceremonies')}
                className={linkClass(currentRoute === '/ceremonies')}
              >
                Ceremonies
              </a>
              <a
                href="/spells"
                onClick={(e) => handleNav(e, '/spells')}
                className={linkClass(currentRoute === '/spells')}
              >
                Spells &amp; Letters
              </a>
              <a
                href="/news"
                onClick={(e) => handleNav(e, '/news')}
                className={linkClass(currentRoute === '/news')}
              >
                News &amp; Features
              </a>
              <a
                href="/quizzes"
                onClick={(e) => handleNav(e, '/quizzes')}
                className={linkClass(currentRoute === '/quizzes')}
              >
                Quizzes &amp; Poll
              </a>
              <a
                href="/games"
                onClick={(e) => handleNav(e, '/games')}
                className={linkClass(currentRoute === '/games')}
              >
                Portkey Games
              </a>
              <a
                href="/fact-files"
                onClick={(e) => handleNav(e, '/fact-files')}
                className={linkClass(currentRoute === '/fact-files')}
              >
                Fact Files
              </a>
            </nav>
          </div>
        </div>

        <div className="gilt-rule my-10" />
        <p className="text-center text-xs tracking-[0.12em] text-[#8E95A8]">
          © 2027 Emberquill · Created by Akshat Vats (
          <a
            href="mailto:akshatavs1122@gmail.com"
            className="text-[#C2C6D4] transition-colors hover:text-[#E6C782]"
          >
            akshatavs1122@gmail.com
          </a>
          )
        </p>
      </div>
    </footer>
  );
}
