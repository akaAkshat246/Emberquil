export type AppRoute =
  | '/'
  | '/studio'
  | '/lanterns'
  | '/ceremonies'
  | '/spells'
  | '/news'
  | '/quizzes'
  | '/games'
  | '/fact-files';

export type NavigateFn = (route: AppRoute, hash?: string) => void;

const VALID_ROUTES = new Set<AppRoute>([
  '/',
  '/studio',
  '/lanterns',
  '/ceremonies',
  '/spells',
  '/news',
  '/quizzes',
  '/games',
  '/fact-files',
]);

export function getRouteFromPath(pathname: string): AppRoute {
  const cleaned = pathname.replace(/\/+$/, '') || '/';
  if (VALID_ROUTES.has(cleaned as AppRoute)) {
    return cleaned as AppRoute;
  }
  return '/';
}

export const SUBPAGE_META: Record<Exclude<AppRoute, '/'>, { eyebrow: string; title: string }> = {
  '/studio': { eyebrow: 'Greenhouse & Stationery Atelier', title: 'Bouquet & Wish Card' },
  '/lanterns': { eyebrow: 'Live Midnight Sky · 2027', title: 'Floating Wish Lanterns' },
  '/ceremonies': { eyebrow: 'Great Hall & Diagon Alley', title: 'Interactive Ceremonies' },
  '/spells': { eyebrow: 'Midnight 2027 Rituals', title: 'Interactive Spells & Letters' },
  '/news': { eyebrow: 'Daily Chronicle', title: 'News & Features' },
  '/quizzes': { eyebrow: 'House Points & Trivia', title: 'Quizzes & New Year Poll' },
  '/games': { eyebrow: 'Interactive Worlds', title: 'Portkey Games' },
  '/fact-files': { eyebrow: 'Hogwarts Archive', title: 'Fact Files' },
};

export const SITE_ORIGIN = 'https://emberquil-eight.vercel.app';

export const ROUTE_SEO: Record<AppRoute, { title: string; description: string }> = {
  '/': {
    title: 'Emberquill — New Year 2027 Wizarding Hub',
    description:
      'Ring in 2027 on Emberquill with a live midnight countdown, floating wish lanterns, customizable real flower bouquets, Hogwarts-style greeting cards, Sorting Ceremony, and interactive spells.',
  },
  '/studio': {
    title: 'Bouquet & Wish Card Studio — Emberquill',
    description:
      'Arrange hand-tied botanical flower bouquets with custom wraps and ribbons, and seal Hogwarts-style New Year 2027 greeting cards in warm wax.',
  },
  '/lanterns': {
    title: 'Midnight Lanterns 2027 — Emberquill',
    description:
      'Release your New Year 2027 wish into the live floating lantern sky and celebrate midnight with interactive fireworks.',
  },
  '/ceremonies': {
    title: 'Interactive Ceremonies — Emberquill',
    description:
      'Discover your Hogwarts house in the Sorting Ceremony, match your wand at Ollivanders, conjure your Patronus, and dispatch Owlery letters.',
  },
  '/spells': {
    title: 'Interactive Spells & Letters — Emberquill',
    description:
      'Brew your 2026 Wrapped potion, send a shouting Howler, seal a 15-second voice wish, write 2028 time-locked letters, and bind a shared Group Grimoire.',
  },
  '/news': {
    title: 'Daily Chronicle News & Features — Emberquill',
    description:
      'Read curated New Year 2027 dispatches, Back to Hogwarts features, and behind-the-scenes wizarding stories.',
  },
  '/quizzes': {
    title: 'Quizzes & New Year Poll — Emberquill',
    description:
      'Test your wizarding knowledge to earn House Points for your Passport and vote in the 2027 New Year community poll.',
  },
  '/games': {
    title: 'Portkey Games — Emberquill',
    description:
      'Explore interactive wizarding worlds, broomstick flights, and castle adventures across console, PC, and mobile.',
  },
  '/fact-files': {
    title: 'Hogwarts Archive & Fact Files — Emberquill',
    description:
      'Search the Emberquill archive of wizarding characters, spells, magical creatures, places, and artifacts.',
  },
};
