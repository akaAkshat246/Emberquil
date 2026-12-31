import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Menu, X } from 'lucide-react';
import { ActiveModal, WizardingPassport } from '@/src/types/wizarding';
import { AppRoute, NavigateFn } from '@/src/lib/routes';
import { HOUSES } from '@/src/data/wizardingData';
import { LightningEmblem } from '@/src/components/WizardingMarks';
import { AmbienceControl } from '@/src/components/AmbienceControl';

interface HeaderProps {
  currentRoute: AppRoute;
  passport: WizardingPassport;
  onNavigate: NavigateFn;
  onOpenModal: (modal: ActiveModal) => void;
  onTriggerLightning: () => void;
}

const DISCOVER_ITEMS: Array<{
  label: string;
  note: string;
  route?: AppRoute;
  action?: ActiveModal;
}> = [
  { label: 'News & Features', route: '/news', note: 'Daily Chronicle dispatches for 2027' },
  { label: 'Quizzes & Poll', route: '/quizzes', note: 'Earn House Points & vote for NYE' },
  { label: 'Portkey Games', route: '/games', note: 'Explore interactive wizarding worlds' },
  { label: 'Fact Files', route: '/fact-files', note: 'Search characters, spells & artifacts' },
  { label: 'Sorting Ceremony', action: 'sorting', note: 'Discover your Hogwarts house' },
  { label: 'The Owlery Dispatch', action: 'owlery', note: 'Seal a 2027 parchment letter' },
];

export function Header({
  currentRoute,
  passport,
  onNavigate,
  onOpenModal,
  onTriggerLightning,
}: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [discoverOpen, setDiscoverOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const discoverRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (discoverRef.current && !discoverRef.current.contains(e.target as Node)) {
        setDiscoverOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const houseAccent = passport.house ? HOUSES[passport.house].accentHex : '#D4B06A';

  const go = (route: AppRoute, hash?: string) => {
    setDiscoverOpen(false);
    setMobileOpen(false);
    onNavigate(route, hash);
  };

  const navBtnClass = (active: boolean) =>
    `cursor-pointer whitespace-nowrap text-xs font-medium tracking-[0.16em] uppercase transition-colors hover:text-[#E6C782] ${
      active ? 'text-[#E6C782]' : 'text-[#D8D6CF]'
    }`;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 border-b transition-all duration-300 ${
        scrolled
          ? 'border-[#D4B06A]/18 bg-[#060914]/80 backdrop-blur-md'
          : 'border-transparent bg-gradient-to-b from-[#060914]/72 to-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line Wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            go('/');
          }}
          className="flex shrink-0 items-center gap-2.5 whitespace-nowrap font-display text-lg font-semibold tracking-[0.14em] text-[#F4F1EA] uppercase"
        >
          <LightningEmblem className="h-5 w-5 text-[#D4B06A]" />
          <span>Emberquill</span>
        </a>

        {/* Zone 2: 5 Nav Controls */}
        <nav className="hidden items-center gap-7 lg:flex" aria-label="Primary">
          <button
            type="button"
            onClick={() => go('/studio')}
            className={navBtnClass(currentRoute === '/studio')}
          >
            Studio
          </button>
          <button
            type="button"
            onClick={() => go('/lanterns')}
            className={navBtnClass(currentRoute === '/lanterns')}
          >
            Lanterns
          </button>
          <button
            type="button"
            onClick={() => go('/ceremonies')}
            className={navBtnClass(currentRoute === '/ceremonies')}
          >
            Ceremonies
          </button>
          <button
            type="button"
            onClick={() => go('/spells')}
            className={navBtnClass(currentRoute === '/spells')}
          >
            Spells
          </button>

          <div ref={discoverRef} className="relative">
            <button
              type="button"
              onClick={() => setDiscoverOpen((prev) => !prev)}
              aria-expanded={discoverOpen}
              className={`flex cursor-pointer items-center gap-1 ${navBtnClass(
                currentRoute === '/news' ||
                  currentRoute === '/quizzes' ||
                  currentRoute === '/games' ||
                  currentRoute === '/fact-files',
              )}`}
            >
              <span>Discover</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${discoverOpen ? 'rotate-180' : ''}`}
              />
            </button>

            {discoverOpen && (
              <div className="glass-modal animate-modal-in absolute left-1/2 top-full mt-4 w-[28rem] max-w-[calc(100vw-2rem)] -translate-x-1/2 rounded-2xl p-3.5">
                <div className="grid grid-cols-2 gap-2">
                  {DISCOVER_ITEMS.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => {
                        setDiscoverOpen(false);
                        if (item.action) {
                          onOpenModal(item.action);
                        } else if (item.route) {
                          go(item.route);
                        }
                      }}
                      className={`cursor-pointer rounded-xl border px-3 py-2.5 text-left transition-all hover:border-[#D4B06A]/35 hover:bg-[#161E36]/75 ${
                        item.route && currentRoute === item.route
                          ? 'border-[#D4B06A]/45 bg-[#141B30]/80'
                          : 'border-transparent'
                      }`}
                    >
                      <span className="block font-display text-xs font-semibold tracking-[0.08em] text-[#F4F1EA]">
                        {item.label}
                      </span>
                      <span className="mt-0.5 block text-[11px] leading-snug text-[#9EA4B8]">
                        {item.note}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </nav>

        {/* Zone 3: Sound Icon + Passport Button */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <AmbienceControl onTriggerLightning={onTriggerLightning} />

          <button
            type="button"
            onClick={() => onOpenModal('passport')}
            style={{ borderColor: `${houseAccent}88` }}
            className="glass-pill hidden cursor-pointer items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 font-display text-[11px] font-semibold tracking-[0.16em] text-[#F4F1EA] uppercase transition-all hover:bg-[#1A223D]/80 sm:inline-flex"
          >
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: houseAccent }}
            />
            <span>Passport</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="glass-pill cursor-pointer rounded-xl p-2 text-[#F4F1EA] lg:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation */}
      {mobileOpen && (
        <div className="glass-modal max-h-[calc(100dvh-4rem)] overflow-y-auto rounded-b-2xl border-t-0 px-4 py-5 lg:hidden">
          <div className="flex flex-col gap-3">
            {[
              { label: 'Home', route: '/' as AppRoute },
              { label: 'Bouquet & Wish Card', route: '/studio' as AppRoute },
              { label: 'Midnight Lanterns', route: '/lanterns' as AppRoute },
              { label: 'Ceremonies', route: '/ceremonies' as AppRoute },
              { label: 'Letters & Spells', route: '/spells' as AppRoute },
              { label: 'News & Features', route: '/news' as AppRoute },
              { label: 'Quizzes & Poll', route: '/quizzes' as AppRoute },
              { label: 'Portkey Games', route: '/games' as AppRoute },
              { label: 'Fact Files', route: '/fact-files' as AppRoute },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => go(item.route)}
                className={`cursor-pointer py-1.5 text-left font-display text-xs tracking-[0.16em] uppercase ${
                  currentRoute === item.route ? 'text-[#E6C782]' : 'text-[#E6E3DC]'
                }`}
              >
                {item.label}
              </button>
            ))}
            <div className="gilt-rule my-2" />
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenModal('passport');
              }}
              className="cursor-pointer rounded-full border border-[#D4B06A]/60 bg-[#151C32]/85 px-4 py-2.5 text-center font-display text-xs font-semibold tracking-[0.16em] text-[#E6C782] uppercase"
            >
              Open Wizarding Passport
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
