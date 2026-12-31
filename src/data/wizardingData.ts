import {
  Article,
  FactFile,
  HouseId,
  HouseProfile,
  PatronusId,
  PatronusProfile,
  PortkeyGame,
  Quiz,
  SortingQuestion,
  WandResult,
  WaxSealColorId,
} from '@/src/types/wizarding';

export const IMAGES = {
  heroCastle: '/src/assets/images/hero_hogwarts_night_1798705421917.jpg',
  greatHall: '/src/assets/images/ceremony_great_hall_1798705422023.jpg',
  ollivanders: '/src/assets/images/ceremony_ollivanders_wands_1798705421413.jpg',
  patronusLake: '/src/assets/images/ceremony_patronus_lake_1798705421800.jpg',
  hogwartsExpress: '/src/assets/images/news_hogwarts_express_1798705423145.jpg',
  diagonAlley: '/src/assets/images/news_diagon_alley_1798705422643.jpg',
} as const;

export const HOUSES: Record<HouseId, HouseProfile> = {
  gryffindor: {
    id: 'gryffindor',
    name: 'Gryffindor',
    founder: 'Godric Gryffindor',
    animal: 'Lion',
    element: 'Fire',
    commonRoom: 'Gryffindor Tower',
    ghost: 'Nearly Headless Nick',
    colorsLabel: 'Scarlet & Gold',
    accentHex: '#C54A3D',
    secondaryHex: '#E0B96B',
    surfaceTint: 'rgba(197, 74, 61, 0.14)',
    motto: 'Courage when the lanterns dim',
    traits: ['Bravery', 'Chivalry', 'Resolve', 'Daring'],
    description:
      'Gryffindor honours those who step forward before the path is fully lit. Entering 2027 beneath the scarlet banner means choosing bold beginnings over safe hesitation.',
  },
  slytherin: {
    id: 'slytherin',
    name: 'Slytherin',
    founder: 'Salazar Slytherin',
    animal: 'Serpent',
    element: 'Water',
    commonRoom: 'Slytherin Dungeon',
    ghost: 'The Bloody Baron',
    colorsLabel: 'Emerald & Silver',
    accentHex: '#3A9B74',
    secondaryHex: '#BCC5CE',
    surfaceTint: 'rgba(58, 155, 116, 0.14)',
    motto: 'Ambition shaped with poise',
    traits: ['Cunning', 'Resourcefulness', 'Ambition', 'Poise'],
    description:
      'Beneath the Black Lake, Slytherin values sharp foresight and quiet mastery. Step into 2027 with deliberate plans and unwavering grace.',
  },
  ravenclaw: {
    id: 'ravenclaw',
    name: 'Ravenclaw',
    founder: 'Rowena Ravenclaw',
    animal: 'Eagle',
    element: 'Air',
    commonRoom: 'Ravenclaw Tower',
    ghost: 'The Grey Lady',
    colorsLabel: 'Cobalt & Bronze',
    accentHex: '#5084D4',
    secondaryHex: '#C79660',
    surfaceTint: 'rgba(80, 132, 212, 0.14)',
    motto: 'Wit beyond measure is treasure',
    traits: ['Curiosity', 'Intellect', 'Originality', 'Insight'],
    description:
      'High above the winter grounds, Ravenclaw welcomes questions no one else thought to ask. Carry wonder, craft, and lucid thought into 2027.',
  },
  hufflepuff: {
    id: 'hufflepuff',
    name: 'Hufflepuff',
    founder: 'Helga Hufflepuff',
    animal: 'Badger',
    element: 'Earth',
    commonRoom: 'Hufflepuff Basement',
    ghost: 'The Fat Friar',
    colorsLabel: 'Ochre & Charcoal',
    accentHex: '#DFA93F',
    secondaryHex: '#8E8473',
    surfaceTint: 'rgba(223, 169, 63, 0.14)',
    motto: 'Steadfast warmth outlasts winter',
    traits: ['Loyalty', 'Patience', 'Fairness', 'Kindness'],
    description:
      'Close to the kitchens and warm copper hearths, Hufflepuff prizes steady hands and open tables. Welcome 2027 by tending the friendships that matter most.',
  },
};

export const HOUSE_TITLES: Record<HouseId, string> = {
  gryffindor: 'Bearer of the Scarlet Lantern',
  slytherin: 'Keeper of the Emerald Tide',
  ravenclaw: 'Stargazer of the West Tower',
  hufflepuff: 'Warden of the Golden Hearth',
};

export const SORTING_QUESTIONS: SortingQuestion[] = [
  {
    id: 'q1',
    chapter: 'Chapter I · Arrival',
    prompt: 'On the eve of 2027, the castle doors swing wide. Which corner draws your eye first?',
    options: [
      { label: 'The roaring hearth beneath floating fireworks', weights: { gryffindor: 3, hufflepuff: 1 } },
      { label: 'The high astronomical turret open to winter stars', weights: { ravenclaw: 3, gryffindor: 1 } },
      { label: 'The candlelit long table shared with old friends', weights: { hufflepuff: 3, gryffindor: 1 } },
      { label: 'The quiet stone gallery overlooking the frozen lake', weights: { slytherin: 3, ravenclaw: 1 } },
    ],
  },
  {
    id: 'q2',
    chapter: 'Chapter II · Intent',
    prompt: 'Which resolution belongs in your sealed New Year parchment?',
    options: [
      { label: 'Take one leap I have postponed all year', weights: { gryffindor: 3 } },
      { label: 'Master a craft until it looks effortless', weights: { slytherin: 3 } },
      { label: 'Learn a subject far outside my comfort zone', weights: { ravenclaw: 3 } },
      { label: 'Show up steadily for the people I love', weights: { hufflepuff: 3 } },
    ],
  },
  {
    id: 'q3',
    chapter: 'Chapter III · Dusk',
    prompt: 'Four goblets wait on an obsidian table after midnight. Which do you reach for?',
    options: [
      { label: 'Spiced crimson cider shimmering with warm sparks', weights: { gryffindor: 3 } },
      { label: 'Silvery draught misting with cool mint and cedar', weights: { slytherin: 3 } },
      { label: 'Starlit sapphire infusion humming softly in glass', weights: { ravenclaw: 3 } },
      { label: 'Honeyed amber tea fragrant with rosemary', weights: { hufflepuff: 3 } },
    ],
  },
  {
    id: 'q4',
    chapter: 'Chapter IV · Character',
    prompt: 'A friend loses their way in the Forbidden Forest at dusk. What is your instinct?',
    options: [
      { label: 'Light my wand immediately and walk straight in', weights: { gryffindor: 3 } },
      { label: 'Map the likely trail before sending a signal flare', weights: { ravenclaw: 2, slytherin: 2 } },
      { label: 'Gather cloaks, lanterns, and trusted companions', weights: { hufflepuff: 3 } },
      { label: 'Take the high ridge shortcut that saves twenty minutes', weights: { slytherin: 3 } },
    ],
  },
  {
    id: 'q5',
    chapter: 'Chapter V · Craft',
    prompt: 'Which Hogwarts classroom feels most like home?',
    options: [
      { label: 'Defence Against the Dark Arts', weights: { gryffindor: 3 } },
      { label: 'Potions in the vaulted dungeon', weights: { slytherin: 3 } },
      { label: 'Charms or Astronomy at midnight', weights: { ravenclaw: 3 } },
      { label: 'Herbology beside the warm greenhouses', weights: { hufflepuff: 3 } },
    ],
  },
  {
    id: 'q6',
    chapter: 'Chapter VI · Legacy',
    prompt: 'When December 2027 arrives, how do you want the year remembered?',
    options: [
      { label: 'As the year I chose courage over comfort', weights: { gryffindor: 3 } },
      { label: 'As the year my ambitions finally bore fruit', weights: { slytherin: 3 } },
      { label: 'As the year I saw the world more clearly', weights: { ravenclaw: 3 } },
      { label: 'As the year I built something lasting and kind', weights: { hufflepuff: 3 } },
    ],
  },
  {
    id: 'q7',
    chapter: 'Chapter VII · The Hat',
    prompt: 'The Sorting Hat pauses above your brow and whispers one final choice.',
    options: [
      { label: '“Give me a worthy challenge.”', weights: { gryffindor: 3 } },
      { label: '“Give me room to rise.”', weights: { slytherin: 3 } },
      { label: '“Give me truths still hidden.”', weights: { ravenclaw: 3 } },
      { label: '“Give me people worth keeping.”', weights: { hufflepuff: 3 } },
    ],
  },
];

export const WAND_QUESTIONS = [
  {
    id: 'height',
    label: 'Stature',
    prompt: 'First, how would you describe your stature?',
    options: [
      { id: 'short', label: 'Compact & swift' },
      { id: 'avg', label: 'Balanced & measured' },
      { id: 'tall', label: 'Tall & commanding' },
    ],
  },
  {
    id: 'eyes',
    label: 'Gaze',
    prompt: 'Which winter tone best mirrors your eyes or temperament?',
    options: [
      { id: 'amber', label: 'Warm amber & hazel' },
      { id: 'slate', label: 'Steel grey & slate' },
      { id: 'deep', label: 'Deep emerald or ink' },
      { id: 'bright', label: 'Clear sky or frost blue' },
    ],
  },
  {
    id: 'pride',
    label: 'Virtue',
    prompt: 'Which quality carries you strongest into 2027?',
    options: [
      { id: 'courage', label: 'Determination' },
      { id: 'curiosity', label: 'Originality' },
      { id: 'kindness', label: 'Resilience' },
      { id: 'precision', label: 'Imagination' },
    ],
  },
  {
    id: 'hour',
    label: 'Hour',
    prompt: 'When does your finest magic wake?',
    options: [
      { id: 'dawn', label: 'Before first light' },
      { id: 'dusk', label: 'Crimson winter dusk' },
      { id: 'midnight', label: 'The turn of midnight' },
    ],
  },
];

export function generateWand(answers: Record<string, string>): WandResult {
  const key = `${answers.height}-${answers.eyes}-${answers.pride}-${answers.hour}`;
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = (hash * 31 + key.charCodeAt(i)) % 997;
  }

  const woods: { name: string; tone: string; accent: string; lore: string }[] = [
    {
      name: 'Holly',
      tone: '#6E4C36',
      accent: '#D4B06A',
      lore: 'Rarely chooses the cautious; Holly thrives beside those embarking on a bold spiritual or personal quest.',
    },
    {
      name: 'Elder',
      tone: '#4A392C',
      accent: '#C99B4E',
      lore: 'Storied and demanding, Elder responds to clarity of purpose and refuses ordinary ambitions.',
    },
    {
      name: 'Willow',
      tone: '#87684B',
      accent: '#D9C08C',
      lore: 'Supple and instinctive, Willow is prized for restorative charm work and quiet emotional strength.',
    },
    {
      name: 'Vine',
      tone: '#5F432E',
      accent: '#C7924F',
      lore: 'Sensitive to hidden currents, Vine seeks owners with vision beyond the immediate horizon.',
    },
    {
      name: 'Yew',
      tone: '#583728',
      accent: '#CFA863',
      lore: 'Ancient and fiercely loyal, Yew guards its bearer through dramatic chapters and sweeping change.',
    },
    {
      name: 'Cypress',
      tone: '#785A40',
      accent: '#E2C382',
      lore: 'Traditionally associated with nobility, Cypress pairs naturally with generous, fearless spirits.',
    },
  ];

  const cores = [
    'Phoenix Feather',
    'Dragon Heartstring',
    'Unicorn Tail Hair',
  ];

  const flexibilities = [
    'Unyielding',
    'Reasonably Supple',
    'Pliant',
    'Surprisingly Swishy',
    'Quite Bendy',
    'Hard',
  ];

  const styles: WandResult['handleStyle'][] = ['spiral', 'ringed', 'faceted', 'botanical'];
  const wood = woods[hash % woods.length];
  const core = cores[(hash >> 1) % cores.length];
  const lengthInches = 10 + (hash % 5) * 0.75 + (answers.tall ? 0.5 : 0);

  return {
    wood: wood.name,
    core,
    length: `${lengthInches.toFixed(2).replace(/\.00$/, '')} inches`,
    flexibility: flexibilities[(hash >> 2) % flexibilities.length],
    toneHex: wood.tone,
    accentHex: wood.accent,
    handleStyle: styles[hash % styles.length],
    lore: `${wood.lore} Paired with ${core.toLowerCase()}, it awakens readily during ${answers.hour === 'midnight' ? 'the quiet turn of midnight' : answers.hour === 'dawn' ? 'early winter light' : 'gold-edged twilight'}.`,
  };
}

export const PATRONUS_ROUNDS = [
  {
    id: 'r1',
    prompt: 'Fix your mind on a single memory from the year behind you.',
    choices: [
      { label: 'Still', hint: 'A quiet room where everything finally made sense', tag: 'calm' },
      { label: 'Bright', hint: 'Laughter spilling into the cold night air', tag: 'warm' },
      { label: 'Vast', hint: 'Open water or sky stretching past the horizon', tag: 'wide' },
    ],
  },
  {
    id: 'r2',
    prompt: 'Let the mist rise around your wand tip. What texture does it take?',
    choices: [
      { label: 'Frost', hint: 'Crisp silver lines cutting clean through darkness', tag: 'sharp' },
      { label: 'Feather', hint: 'Weightless drift rising higher with each breath', tag: 'air' },
      { label: 'Ember', hint: 'Steady heat that refuses to flicker out', tag: 'fire' },
    ],
  },
  {
    id: 'r3',
    prompt: 'Speak the incantation with conviction. What form rushes forth?',
    choices: [
      { label: 'Guardian', hint: 'Antlers, broad wings, or a steadfast stride', tag: 'lead' },
      { label: 'Companion', hint: 'Nimble grace built for deep waters and snow', tag: 'swift' },
      { label: 'Seeker', hint: 'Keen eyes slicing through the midnight fog', tag: 'keen' },
    ],
  },
];

export const PATRONUSES: Record<PatronusId, PatronusProfile> = {
  stag: {
    id: 'stag',
    name: 'Stag',
    rarity: 'Uncommon',
    nature: 'Protective & Sovereign',
    description: 'Bounding effortlessly through winter mist, the Stag defends those behind it and turns fear into clear resolve.',
  },
  otter: {
    id: 'otter',
    name: 'Otter',
    rarity: 'Rare',
    nature: 'Joyful & Inventive',
    description: 'Bright-eyed and unstoppable in icy currents, the Otter brings levity and sharp intuition to difficult crossings.',
  },
  phoenix: {
    id: 'phoenix',
    name: 'Phoenix',
    rarity: 'Extraordinary',
    nature: 'Renewing & Luminous',
    description: 'A fitting omen for 2027, the silver Phoenix rises stronger from every closed chapter.',
  },
  owl: {
    id: 'owl',
    name: 'Snowy Owl',
    rarity: 'Uncommon',
    nature: 'Watchful & Wise',
    description: 'Silent in flight and faithful across great distance, the Owl sees clearly long before dawn arrives.',
  },
  wolf: {
    id: 'wolf',
    name: 'Wolf',
    rarity: 'Rare',
    nature: 'Loyal & Fierce',
    description: 'Guided by instinct and fierce devotion to its pack, the Wolf thrives through long winter nights.',
  },
  hare: {
    id: 'hare',
    name: 'Mountain Hare',
    rarity: 'Classic',
    nature: 'Agile & Alert',
    description: 'Quick to leap when the season shifts, the Hare balances gentleness with remarkable endurance.',
  },
  fox: {
    id: 'fox',
    name: 'Silver Fox',
    rarity: 'Rare',
    nature: 'Clever & Graceful',
    description: 'Resourceful and quietly charming, the Fox finds elegant paths through tangled puzzles.',
  },
  swan: {
    id: 'swan',
    name: 'Mute Swan',
    rarity: 'Uncommon',
    nature: 'Serene & Devoted',
    description: 'Gliding across dark glass water, the Swan embodies composure, artistic depth, and lasting loyalty.',
  },
};

export function resolvePatronus(tags: string[]): PatronusId {
  const joined = tags.join(':');
  if (joined.includes('fire') && joined.includes('lead')) return 'phoenix';
  if (joined.includes('warm') && joined.includes('swift')) return 'otter';
  if (joined.includes('wide') && joined.includes('keen')) return 'owl';
  if (joined.includes('calm') && joined.includes('lead')) return 'stag';
  if (joined.includes('sharp') && joined.includes('swift')) return 'fox';
  if (joined.includes('wide') && joined.includes('calm')) return 'swan';
  if (joined.includes('fire') && joined.includes('keen')) return 'wolf';
  return 'hare';
}

export const ARTICLES: Article[] = [
  {
    id: 'nye-2027-hogwarts',
    title: 'Ringing in 2027 at Hogwarts: Candlelight, Midnight Fireworks, and Fresh Parchment',
    excerpt:
      'As the Great Hall turns its charmed ceiling toward the first clear stars of January 2027, students exchange hand-tied Herbology bouquets and wax-sealed resolutions.',
    category: 'Back to Hogwarts',
    date: '31 December 2026',
    readTime: '4 min read',
    author: 'Hogwarts Archive Editorial',
    image: IMAGES.heroCastle,
    featured: true,
    pullQuote: 'Every fresh year begins best with a warm candle, an unhurried letter, and something living bound in ribbon.',
    body: [
      'Across the highlands, the final evening of 2026 arrives softly. Snow rests along the stone parapets, while hundreds of floating beeswax tapers lift toward a night sky streaked with distant silver constellations.',
      'Inside the Great Hall, long oak tables trade inkpots and revision charts for spiced cider, handwritten greeting cards, and winter bouquets gathered from Professor Sprout’s glasshouses. Gilded evergreen sprigs mingle with holly berry and night-blooming silverbell.',
      'Whether you are stepping into 2027 with a daring new chapter or simply protecting the calm you earned last year, tonight is the moment to record your wish in your Wizarding Passport and seal a note through the Owlery.',
    ],
  },
  {
    id: 'herbology-winter-bouquets',
    title: 'A Greenhouse Guide to New Year Bouquets & Symbolic Stems',
    excerpt:
      'From crimson winter roses to golden calendula, discover how to assemble a bouquet that carries courage, peace, or wonder into 2027.',
    category: 'Features',
    date: '29 December 2026',
    readTime: '5 min read',
    author: 'Mirabel Sprout Notes',
    image: IMAGES.greatHall,
    pullQuote: 'A bouquet chosen by meaning speaks far longer than midnight sparks linger in the air.',
    body: [
      'In wizarding tradition, winter stems are never arranged at random. Silverbell signals quiet reflection, while goldenstar celebrates bright beginnings and daring curiosity.',
      'In the new Bouquet & Greeting Card Studio below, you can bind up to twelve botanical stems into parchment, midnight, crimson, or emerald wraps—then download your arrangement as a crisp keepsake image.',
    ],
  },
  {
    id: 'hogwarts-express-winter',
    title: 'Midnight Departures: Remembering the Finest Winter Journeys on the Express',
    excerpt:
      'Steam clouds, frosted glass compartments, and the familiar rhythm of steel wheels across the Glenfinnan viaduct.',
    category: 'News',
    date: '26 December 2026',
    readTime: '3 min read',
    author: 'King’s Cross Bureau',
    image: IMAGES.hogwartsExpress,
    pullQuote: 'Platform Nine and Three-Quarters has never merely been a train station—it is a threshold between years.',
    body: [
      'Every holiday turn draws travellers back to the scarlet engine. Even in still photographs, warm carriage lamps against deep dusk remind readers of the comfort of returning somewhere beloved.',
      'As 2027 opens, curators have gathered historic timetable sketches and winter station postcards for the Fact Files archive.',
    ],
  },
  {
    id: 'diagon-alley-wax-seals',
    title: 'Inside Diagon Alley’s Stationery Shops During the Final Week of December',
    excerpt:
      'Brass signet stamps, cedar-scented sealing wax, and deckled parchment rolls remain the most sought-after gifts of the season.',
    category: 'Behind the Scenes',
    date: '22 December 2026',
    readTime: '4 min read',
    author: 'Craft & Prop Desk',
    image: IMAGES.diagonAlley,
    pullQuote: 'Slowing down to stamp a wax seal turns a quick wish into an heirloom.',
    body: [
      'Cobblestones glisten after light rain as window displays fill with brass lanterns, quill racks, and crimson wax bars.',
      'Designers note that tactile rituals—signing cards by hand, choosing ribbon colour, keeping a folded keepsake—are why wizarding correspondence still resonates so vividly online.',
    ],
  },
  {
    id: 'hbo-series-winter-notes',
    title: 'A New Decade of Craft: What Sets an Episodic Hogwarts Adaptation Apart',
    excerpt:
      'Long-form storytelling invites deeper focus on quiet corridors, seasonal feasts, and the subtle magic of daily school life.',
    category: 'HBO Series',
    date: '19 December 2026',
    readTime: '4 min read',
    author: 'Screen Chronicle',
    image: IMAGES.ollivanders,
    pullQuote: 'More runtime means more room for snowfall in the courtyard and unhurried dialogue by firelight.',
    body: [
      'When each chapter has room to breathe, Hogwarts stops feeling solely like a backdrop for high stakes and becomes a lived-in home across autumn fog, winter feasts, and spring exams.',
    ],
  },
  {
    id: 'patronus-silver-mist',
    title: 'Casting Light Through Winter Darkness: Notes on the Patronus Charm',
    excerpt:
      'Why choosing one honest memory remains the oldest and truest defence against the cold.',
    category: 'Features',
    date: '15 December 2026',
    readTime: '3 min read',
    author: 'Charms Archive',
    image: IMAGES.patronusLake,
    pullQuote: 'Joy does not deny the dark; it simply refuses to yield the ground to it.',
    body: [
      'At the edge of the Black Lake, silver light dances strongest on quiet winter nights. Visit the Expecto Patronum ceremony above to awaken your guardian for the year ahead.',
    ],
  },
];

export const QUIZZES: Quiz[] = [
  {
    id: 'hogwarts-winter-lore',
    title: 'Winter at Hogwarts',
    subtitle: 'Test your knowledge of feasts, charms, and castle traditions.',
    difficulty: 'First Year',
    pointsPerCorrect: 15,
    category: 'Castle Lore',
    questions: [
      {
        prompt: 'Which hall glows with twelve towering frosted trees each winter?',
        options: ['The Great Hall', 'The Trophy Room', 'The Owlery', 'Greenhouse Three'],
        correctIndex: 0,
        explanation: 'Hagrid drags twelve fir trees into the Great Hall each winter season.',
      },
      {
        prompt: 'What bewitches the ceiling of the Great Hall to mirror the winter sky?',
        options: ['A permanent charm', 'Mirrors above the roof', 'Moving portrait frames', 'Candlelight illusions'],
        correctIndex: 0,
        explanation: 'The ceiling is bewitched to reflect the actual sky outside the castle.',
      },
      {
        prompt: 'Which warm beverage is famously served in Hogsmeade during cold months?',
        options: ['Butterbeer', 'Nettle Wine', 'Mandrake Tonic', 'Starlight Fizz'],
        correctIndex: 0,
        explanation: 'Served warm and foaming in The Three Broomsticks, Butterbeer is a winter classic.',
      },
    ],
  },
  {
    id: 'wandlore-essentials',
    title: 'Ollivanders Wandlore',
    subtitle: 'Woods, cores, and the subtle temperaments behind every wand.',
    difficulty: 'O.W.L.',
    pointsPerCorrect: 20,
    category: 'Wandlore',
    questions: [
      {
        prompt: 'Which trio of cores does Garrick Ollivander call the Supreme Cores?',
        options: [
          'Unicorn hair, dragon heartstring, phoenix feather',
          'Kelpie hair, veela hair, troll whisker',
          'Basilisk horn, thunderbird feather, coral',
          'Thestral hair, griffin talon, moonstone',
        ],
        correctIndex: 0,
        explanation: 'Ollivander focused strictly on unicorn tail hair, dragon heartstring, and phoenix feather.',
      },
      {
        prompt: 'Which wand core is celebrated for producing the most consistent magic?',
        options: ['Unicorn tail hair', 'Dragon heartstring', 'Phoenix feather', 'Ash fibre'],
        correctIndex: 0,
        explanation: 'Unicorn hair is least subject to fluctuations and deeply faithful to its owner.',
      },
      {
        prompt: 'Which core typically boasts the greatest power and learns spells fastest?',
        options: ['Dragon heartstring', 'Unicorn hair', 'Silver lime', 'Cedar sap'],
        correctIndex: 0,
        explanation: 'Dragon heartstring wands pack considerable power and form fierce bonds quickly.',
      },
    ],
  },
  {
    id: 'herbology-midnight',
    title: 'Botanical & Charm Mastery',
    subtitle: 'From greenhouse cuttings to protective incantations.',
    difficulty: 'N.E.W.T.',
    pointsPerCorrect: 25,
    category: 'Herbology & Charms',
    questions: [
      {
        prompt: 'Which herb allows a witch or wizard to breathe underwater for an hour?',
        options: ['Gillyweed', 'Moly', 'Asphodel', 'Fluxweed'],
        correctIndex: 0,
        explanation: 'Gillyweed briefly grants webbed hands, feet, and gills when swallowed.',
      },
      {
        prompt: 'Which glowing incantation lights the very tip of a wand?',
        options: ['Lumos', 'Incendio', 'Accio', 'Colloportus'],
        correctIndex: 0,
        explanation: 'Lumos produces a steady guiding light; Nox gently extinguishes it.',
      },
      {
        prompt: 'What protects a castle hearth and calls forth a silver animal guardian?',
        options: ['Expecto Patronum', 'Protego Horribilis', 'Riddikulus', 'Fidelius'],
        correctIndex: 0,
        explanation: 'Sustained by a single joyous memory, Expecto Patronum conjures a corporeal guardian.',
      },
    ],
  },
];

export const DAILY_POLL = {
  id: 'nye-2027-tradition',
  question: 'How are you welcoming New Year 2027 in the Great Hall?',
  options: [
    { id: 'fireworks', label: 'Watching golden fireworks above the lake', baseVotes: 412 },
    { id: 'bouquet', label: 'Arranging a winter Herbology bouquet', baseVotes: 268 },
    { id: 'letters', label: 'Writing wax-sealed Owlery wishes', baseVotes: 309 },
    { id: 'reading', label: 'Quietly reading by the common room fire', baseVotes: 287 },
  ],
};

export const PORTKEY_GAMES: PortkeyGame[] = [
  {
    id: 'hogwarts-legacy',
    title: 'Hogwarts Legacy',
    studio: 'Avalanche Software',
    releaseYear: '2023',
    platforms: 'PS5 · Xbox Series X|S · PC · Switch',
    genre: 'Open-World Action RPG',
    summary:
      'Step into an original nineteenth-century chapter of Hogwarts, roaming snowy courtyards, soaring by broomstick, and shaping your own wizarding path.',
    highlights: ['Open Highland Castle', 'Room of Requirement', 'Broom & Beast Flight'],
    accentHex: '#D4B06A',
    image: IMAGES.heroCastle,
  },
  {
    id: 'quidditch-champions',
    title: 'Harry Potter: Quidditch Champions',
    studio: 'Unbroken Studios',
    releaseYear: '2024',
    platforms: 'PS · Xbox · PC · Switch',
    genre: 'Competitive Aerial Sport',
    summary:
      'Take flight as Chaser, Seeker, Beater, or Keeper across sunlit pitches and lantern-lit stadium tournaments.',
    highlights: ['Four Playable Positions', 'Co-op & Ranked Cups', 'Custom Broom Gear'],
    accentHex: '#5084D4',
    image: IMAGES.hogwartsExpress,
  },
  {
    id: 'magic-awakened',
    title: 'Magic Awakened',
    studio: 'Zen Studio',
    releaseYear: '2023',
    platforms: 'iOS · Android · PC',
    genre: 'Card RPG & Duelling',
    summary:
      'Rendered in storybook ink and watercolour, attend classes, compose spell decks, and duel in the Great Hall.',
    highlights: ['Illustrated Art Direction', 'Spell Deck Strategy', 'Seasonal Galas'],
    accentHex: '#3A9B74',
    image: IMAGES.diagonAlley,
  },
  {
    id: 'mystery',
    title: 'Hogwarts Mystery',
    studio: 'Jam City',
    releaseYear: '2018–Ongoing',
    platforms: 'iOS · Android',
    genre: 'Narrative Adventure',
    summary:
      'Experience seven full school years and beyond, forging friendships, brewing potions, and uncovering vaulted mysteries.',
    highlights: ['Multi-Year Storyline', 'House Pride Events', 'Creatures Reserve'],
    accentHex: '#C54A3D',
    image: IMAGES.greatHall,
  },
];

export const FACT_FILES: FactFile[] = [
  {
    id: 'ff-great-hall',
    accession: 'ARC-001',
    name: 'The Great Hall',
    category: 'Places',
    eraOrType: 'Hogwarts Architecture',
    shortDesc: 'Heart of the castle where feasts, Sortings, and New Year gatherings shine beneath an enchanted sky.',
    details: [
      { label: 'Founded', value: 'c. 990 AD' },
      { label: 'Lighting', value: 'Floating Beeswax Candles' },
      { label: 'Seating', value: 'Four Long House Tables' },
    ],
    loreNote: 'Its stone flagstones echo every welcome of September and every toast at midnight on 31 December.',
  },
  {
    id: 'ff-expecto',
    accession: 'ARC-002',
    name: 'Expecto Patronum',
    category: 'Spells',
    eraOrType: 'Defensive Charm',
    shortDesc: 'Calls forth a silver guardian sustained by one vivid, joyous memory.',
    details: [
      { label: 'Classification', value: 'Advanced Charm' },
      { label: 'Wandlight', value: 'Silver-White Mist' },
      { label: 'Purpose', value: 'Protection & Messaging' },
    ],
    loreNote: 'Corporeal Patronuses reflect deep facets of character and occasionally shift after great transformation.',
  },
  {
    id: 'ff-elder-wand',
    accession: 'ARC-003',
    name: 'Ollivanders Shop',
    category: 'Places',
    eraOrType: 'Diagon Alley',
    shortDesc: 'Fine wandmakers crafting unique instruments since 382 BC.',
    details: [
      { label: 'Established', value: '382 BC' },
      { label: 'District', value: 'South Side, Diagon Alley' },
      { label: 'Supreme Cores', value: 'Unicorn, Dragon, Phoenix' },
    ],
    loreNote: 'Thousands of narrow boxes climb to the ceiling, waiting patiently for the wizard who awakens them.',
  },
  {
    id: 'ff-lumos',
    accession: 'ARC-004',
    name: 'Lumos Maxima',
    category: 'Spells',
    eraOrType: 'Light Charm',
    shortDesc: 'Illuminates corridors and winter courtyards with bright, steady wandlight.',
    details: [
      { label: 'Incantation', value: 'Lumos' },
      { label: 'Counter', value: 'Nox' },
      { label: 'Effect', value: 'Guiding Beacon' },
    ],
    loreNote: 'Often the very first charm a student reaches for on a dark night.',
  },
  {
    id: 'ff-phoenix',
    accession: 'ARC-005',
    name: 'Phoenix',
    category: 'Creatures',
    eraOrType: 'XXXXX Magical Creature',
    shortDesc: 'Crimson-and-gold bird of rebirth whose song bolsters courage and whose tears mend wounds.',
    details: [
      { label: 'Lifespan', value: 'Cyclical Rebirth' },
      { label: 'Plumage', value: 'Scarlet & Gold' },
      { label: 'Core Use', value: 'Rare Wand Feather' },
    ],
    loreNote: 'An enduring emblem for turning the calendar toward a brand-new year.',
  },
  {
    id: 'ff-time-turner',
    accession: 'ARC-006',
    name: 'Time-Turner',
    category: 'Artifacts',
    eraOrType: 'Ministry Instrument',
    shortDesc: 'Delicate spinning hourglass on a long gold chain governed by strict magical law.',
    details: [
      { label: 'Mechanism', value: 'Revolving Hourglass' },
      { label: 'Housing', value: 'Gold Gimbal Rings' },
      { label: 'Oversight', value: 'Department of Mysteries' },
    ],
    loreNote: 'A reminder that hours spent wisely are far more precious than hours repeated.',
  },
  {
    id: 'ff-hedwig',
    accession: 'ARC-007',
    name: 'Snowy Owl Post',
    category: 'Creatures',
    eraOrType: 'Owlery Messenger',
    shortDesc: 'Silent winter owls renowned for intelligence, endurance, and finding any recipient.',
    details: [
      { label: 'Habitat', value: 'West Tower Owlery' },
      { label: 'Range', value: 'Continental' },
      { label: 'Cargo', value: 'Wax-Sealed Parchment' },
    ],
    loreNote: 'Each New Year’s Eve brings a flurry of parchment notes departing into the frost.',
  },
  {
    id: 'ff-marauders-map',
    accession: 'ARC-008',
    name: 'The Marauder’s Map',
    category: 'Artifacts',
    eraOrType: 'Enchanted Parchment',
    shortDesc: 'An ink-drawn blueprint of Hogwarts revealing hidden corridors and wandering steps.',
    details: [
      { label: 'Surface', value: 'Blank Aged Parchment' },
      { label: 'Reveal', value: 'Homonculous Charm' },
      { label: 'Creators', value: 'Four Hogwarts Students' },
    ],
    loreNote: 'Even a blank sheet holds untold routes once the right words open it.',
  },
  {
    id: 'ff-mcgonagall',
    accession: 'ARC-009',
    name: 'Minerva McGonagall',
    category: 'Characters',
    eraOrType: 'Head of Gryffindor',
    shortDesc: 'Formidable Transfiguration scholar whose brisk wit conceals deep warmth and resolve.',
    details: [
      { label: 'House', value: 'Gryffindor' },
      { label: 'Subject', value: 'Transfiguration' },
      { label: 'Animagus', value: 'Tabby Cat' },
    ],
    loreNote: 'Steadfast guardian of castle tradition across generations of students.',
  },
  {
    id: 'ff-sorting-hat',
    accession: 'ARC-010',
    name: 'The Sorting Hat',
    category: 'Artifacts',
    eraOrType: 'Founder Relic',
    shortDesc: 'Weathered pointed hat holding the combined wisdom of Hogwarts’ four founders.',
    details: [
      { label: 'Owner', value: 'Godric Gryffindor (orig.)' },
      { label: 'Role', value: 'Annual Sorting Ceremony' },
      { label: 'Residence', value: 'Headmaster’s Study' },
    ],
    loreNote: 'It always listens carefully when a student expresses a quiet choice.',
  },
  {
    id: 'ff-alohomora',
    accession: 'ARC-011',
    name: 'Alohomora',
    category: 'Spells',
    eraOrType: 'Unlocking Charm',
    shortDesc: 'Parts latches and gently unlocks closed doors across the wizarding world.',
    details: [
      { label: 'Effect', value: 'Opens Mechanical Locks' },
      { label: 'Counter', value: 'Colloportus' },
      { label: 'Colour', value: 'Warm Gold Spark' },
    ],
    loreNote: 'A fitting charm for opening the doors of 2027.',
  },
  {
    id: 'ff-dumbledore',
    accession: 'ARC-012',
    name: 'Albus Dumbledore',
    category: 'Characters',
    eraOrType: 'Hogwarts Headmaster',
    shortDesc: 'Renowned scholar and defender of hope who prized kindness alongside brilliance.',
    details: [
      { label: 'House', value: 'Gryffindor' },
      { label: 'Patronus', value: 'Phoenix' },
      { label: 'Wisdom', value: 'Light in Dark Times' },
    ],
    loreNote: '“Happiness can be found, even in the darkest of times, if one only remembers to turn on the light.”',
  },
];

export const WAX_SEALS: { id: WaxSealColorId; label: string; hex: string; darkHex: string }[] = [
  { id: 'crimson', label: 'Crimson', hex: '#9E3232', darkHex: '#5F1A1A' },
  { id: 'emerald', label: 'Emerald', hex: '#2D6A4F', darkHex: '#183C2C' },
  { id: 'sapphire', label: 'Sapphire', hex: '#2B518B', darkHex: '#172E52' },
  { id: 'gold', label: 'Burnished Gold', hex: '#B8893A', darkHex: '#6F4E18' },
  { id: 'plum', label: 'Night Plum', hex: '#5D3566', darkHex: '#341B3B' },
];

export const DISCOVER_LINKS = [
  { label: 'Bouquet & Card Studio', href: '#studio', note: 'Arrange winter stems & seal a 2027 card' },
  { label: 'Sorting Ceremony', action: 'sorting' as const, note: 'Discover your Hogwarts house' },
  { label: 'Wand Ceremony', action: 'wand' as const, note: 'Visit Ollivanders for your match' },
  { label: 'Patronus Ritual', action: 'patronus' as const, note: 'Awaken your silver guardian' },
  { label: 'The Owlery Dispatch', action: 'owlery' as const, note: 'Seal a 2027 parchment letter' },
  { label: 'Portkey Games', href: '#games', note: 'Explore interactive wizarding worlds' },
];
