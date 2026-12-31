export type HouseId = 'gryffindor' | 'slytherin' | 'ravenclaw' | 'hufflepuff';

export interface HouseProfile {
  id: HouseId;
  name: string;
  founder: string;
  animal: string;
  element: string;
  commonRoom: string;
  ghost: string;
  colorsLabel: string;
  accentHex: string;
  secondaryHex: string;
  surfaceTint: string;
  motto: string;
  traits: string[];
  description: string;
}

export interface SortingOption {
  label: string;
  weights: Partial<Record<HouseId, number>>;
}

export interface SortingQuestion {
  id: string;
  chapter: string;
  prompt: string;
  options: SortingOption[];
}

export interface WandResult {
  wood: string;
  core: string;
  length: string;
  flexibility: string;
  toneHex: string;
  accentHex: string;
  handleStyle: 'spiral' | 'ringed' | 'faceted' | 'botanical';
  lore: string;
}

export type PatronusId =
  | 'stag'
  | 'otter'
  | 'phoenix'
  | 'owl'
  | 'wolf'
  | 'hare'
  | 'fox'
  | 'swan';

export interface PatronusProfile {
  id: PatronusId;
  name: string;
  rarity: string;
  nature: string;
  description: string;
}

export type ArticleCategory =
  | 'News'
  | 'Features'
  | 'HBO Series'
  | 'Behind the Scenes'
  | 'Back to Hogwarts';

export interface Article {
  id: string;
  title: string;
  excerpt: string;
  category: ArticleCategory;
  date: string;
  readTime: string;
  author: string;
  image?: string;
  featured?: boolean;
  pullQuote: string;
  body: string[];
}

export interface QuizQuestion {
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Quiz {
  id: string;
  title: string;
  subtitle: string;
  difficulty: 'First Year' | 'O.W.L.' | 'N.E.W.T.';
  pointsPerCorrect: number;
  category: string;
  questions: QuizQuestion[];
}

export interface PortkeyGame {
  id: string;
  title: string;
  studio: string;
  releaseYear: string;
  platforms: string;
  genre: string;
  summary: string;
  highlights: string[];
  accentHex: string;
  image?: string;
}

export type FactCategory = 'Characters' | 'Spells' | 'Creatures' | 'Places' | 'Artifacts';

export interface FactFile {
  id: string;
  accession: string;
  name: string;
  category: FactCategory;
  eraOrType: string;
  shortDesc: string;
  details: { label: string; value: string }[];
  loreNote: string;
}

export type WaxSealColorId = 'crimson' | 'emerald' | 'sapphire' | 'gold' | 'plum';

export interface OwleryLetter {
  id: string;
  recipient: string;
  sender: string;
  title: string;
  message: string;
  sealColor: WaxSealColorId;
  createdAt: string;
}

export interface QuizScoreRecord {
  quizId: string;
  score: number;
  total: number;
  pointsEarned: number;
  completedAt: string;
}

export type BotanicalWrapId = 'parchment' | 'midnight' | 'crimson' | 'emerald' | 'ivory';

export type BouquetArrangementId = 'dome' | 'wildflower' | 'cascade';

export type RibbonBowStyleId = 'satin' | 'trailing' | 'twine';

export interface BouquetPlacement {
  id: string;
  stemId: string;
  x: number; // -140 to 140 relative to center
  y: number; // -170 to 40 relative to tie point
  rotation: number; // degrees
  scale: number; // 0.65 to 1.45
  layer: number;
}

export interface SavedBouquet {
  id: string;
  title: string;
  stems: string[];
  wrap: BotanicalWrapId;
  ribbon: WaxSealColorId;
  note: string;
  createdAt: string;
  arrangement?: BouquetArrangementId;
  bowStyle?: RibbonBowStyleId;
  tissueLiner?: boolean;
  placements?: BouquetPlacement[];
}

export interface SavedGreetingCard {
  id: string;
  headline: string;
  recipient: string;
  sender: string;
  message: string;
  themeId: 'hogwarts' | 'gryffindor' | 'slytherin' | 'ravenclaw' | 'hufflepuff';
  sealColor: WaxSealColorId;
  includeBouquet: boolean;
  createdAt: string;
  address?: string;
  salutation?: string;
  signoff?: string;
  inkStyle?: 'emerald' | 'sepia' | 'house';
}

export interface WizardingPassport {
  wizardName: string;
  title: string;
  house: HouseId | null;
  houseTitle: string | null;
  wand: WandResult | null;
  patronus: PatronusId | null;
  housePoints: number;
  completedQuizzes: Record<string, QuizScoreRecord>;
  bookmarkedArticleIds: string[];
  pollVoteId: string | null;
  owleryLetters: OwleryLetter[];
  wish2027: string;
  bouquets: SavedBouquet[];
  greetingCards: SavedGreetingCard[];
}

export type ActiveModal = null | 'sorting' | 'wand' | 'patronus' | 'owlery' | 'passport';
