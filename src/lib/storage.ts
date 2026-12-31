import { WizardingPassport } from '@/src/types/wizarding';

const STORAGE_KEY = 'harrypotter_wizarding_passport_v1';

export const DEFAULT_PASSPORT: WizardingPassport = {
  wizardName: 'Hogwarts Student',
  title: 'First-Year Traveller',
  house: null,
  houseTitle: null,
  wand: null,
  patronus: null,
  housePoints: 0,
  completedQuizzes: {},
  bookmarkedArticleIds: [],
  pollVoteId: null,
  owleryLetters: [],
  wish2027: '',
  bouquets: [],
  greetingCards: [],
};

export function loadPassport(): WizardingPassport {
  if (typeof window === 'undefined') return DEFAULT_PASSPORT;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PASSPORT;
    const parsed = JSON.parse(raw) as Partial<WizardingPassport>;
    return {
      ...DEFAULT_PASSPORT,
      ...parsed,
      completedQuizzes: parsed.completedQuizzes ?? {},
      bookmarkedArticleIds: Array.isArray(parsed.bookmarkedArticleIds)
        ? parsed.bookmarkedArticleIds
        : [],
      owleryLetters: Array.isArray(parsed.owleryLetters) ? parsed.owleryLetters : [],
      bouquets: Array.isArray(parsed.bouquets) ? parsed.bouquets : [],
      greetingCards: Array.isArray(parsed.greetingCards) ? parsed.greetingCards : [],
    };
  } catch {
    return DEFAULT_PASSPORT;
  }
}

export function savePassport(passport: WizardingPassport): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(passport));
  } catch {
    // Ignore storage errors
  }
}

export function resetPassport(): WizardingPassport {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  }
  return { ...DEFAULT_PASSPORT };
}
