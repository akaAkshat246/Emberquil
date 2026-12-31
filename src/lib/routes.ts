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
