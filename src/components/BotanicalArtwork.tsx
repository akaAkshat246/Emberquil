import {
  BotanicalWrapId,
  BouquetArrangementId,
  BouquetPlacement,
  RibbonBowStyleId,
  WaxSealColorId,
} from '@/src/types/wizarding';
import { WAX_SEALS } from '@/src/data/wizardingData';
import { REAL_BOTANICAL_SOURCES, RealBloomTint } from '@/src/lib/botanicalCutouts';

export interface BotanicalStem {
  id: string;
  name: string;
  meaning: string;
  color: string;
  accent: string;
  kind: 'rose' | 'bell' | 'star' | 'berry' | 'fern' | 'tulip' | 'sprig' | 'lotus' | 'olive' | 'cosmos';
  photoSrc: string;
  tint: RealBloomTint;
  tightMask?: boolean;
  defaultScale: number;
  tall?: boolean;
  foliage?: boolean;
  category: 'Focal' | 'Spire' | 'Foliage';
}

export const BOTANICAL_STEMS: BotanicalStem[] = [
  {
    id: 'winter-rose',
    name: 'Crimson Garden Rose',
    meaning: 'Devotion',
    color: '#9A1422',
    accent: '#D87C86',
    kind: 'rose',
    photoSrc: REAL_BOTANICAL_SOURCES.crimsonRose,
    tint: 'none',
    defaultScale: 1.02,
    category: 'Focal',
  },
  {
    id: 'ivory-peony',
    name: 'Ivory Winter Peony',
    meaning: 'Renewal',
    color: '#EAE1D2',
    accent: '#C9AD7E',
    kind: 'lotus',
    photoSrc: REAL_BOTANICAL_SOURCES.ivoryPeony,
    tint: 'none',
    tightMask: true,
    defaultScale: 1.08,
    category: 'Focal',
  },
  {
    id: 'golden-ranunculus',
    name: 'Gold Ranunculus',
    meaning: '2027 Hope',
    color: '#E19A15',
    accent: '#F8D47C',
    kind: 'star',
    photoSrc: REAL_BOTANICAL_SOURCES.goldRanunculus,
    tint: 'none',
    defaultScale: 0.94,
    category: 'Focal',
  },
  {
    id: 'blue-delphinium',
    name: 'Cobalt Delphinium',
    meaning: 'Wonder',
    color: '#2B5EB8',
    accent: '#A9C8F5',
    kind: 'cosmos',
    photoSrc: REAL_BOTANICAL_SOURCES.blueDelphinium,
    tint: 'none',
    defaultScale: 1.15,
    tall: true,
    category: 'Spire',
  },
  {
    id: 'eucalyptus-holly',
    name: 'Eucalyptus & Holly',
    meaning: 'Protection',
    color: '#2F5C3F',
    accent: '#9E2A2B',
    kind: 'berry',
    photoSrc: REAL_BOTANICAL_SOURCES.eucalyptusHolly,
    tint: 'none',
    defaultScale: 1.12,
    foliage: true,
    category: 'Foliage',
  },
  {
    id: 'plum-rose',
    name: 'Plum Velvet Rose',
    meaning: 'Poise',
    color: '#63296B',
    accent: '#C599CB',
    kind: 'tulip',
    photoSrc: REAL_BOTANICAL_SOURCES.crimsonRose,
    tint: 'plum',
    defaultScale: 1.0,
    category: 'Focal',
  },
  {
    id: 'blush-rose',
    name: 'Antique Blush Rose',
    meaning: 'Warmth',
    color: '#C77A84',
    accent: '#F1CDD2',
    kind: 'rose',
    photoSrc: REAL_BOTANICAL_SOURCES.crimsonRose,
    tint: 'blush',
    defaultScale: 0.96,
    category: 'Focal',
  },
  {
    id: 'lavender-delphinium',
    name: 'Twilight Delphinium',
    meaning: 'Curiosity',
    color: '#6B5BA8',
    accent: '#C8BEF0',
    kind: 'bell',
    photoSrc: REAL_BOTANICAL_SOURCES.blueDelphinium,
    tint: 'lavender',
    defaultScale: 1.12,
    tall: true,
    category: 'Spire',
  },
  {
    id: 'champagne-peony',
    name: 'Honey Peony',
    meaning: 'Abundance',
    color: '#D5B783',
    accent: '#F2E3C4',
    kind: 'lotus',
    photoSrc: REAL_BOTANICAL_SOURCES.ivoryPeony,
    tint: 'champagne',
    tightMask: true,
    defaultScale: 1.04,
    category: 'Focal',
  },
  {
    id: 'frosted-eucalyptus',
    name: 'Frosted Silver Sage',
    meaning: 'Serenity',
    color: '#738C82',
    accent: '#C6D8D1',
    kind: 'fern',
    photoSrc: REAL_BOTANICAL_SOURCES.eucalyptusHolly,
    tint: 'frost',
    defaultScale: 1.1,
    foliage: true,
    category: 'Foliage',
  },
];

export const BOUQUET_PRESETS: {
  id: string;
  label: string;
  stems: string[];
  wrap: BotanicalWrapId;
  ribbon: WaxSealColorId;
  arrangement: BouquetArrangementId;
  note: string;
}[] = [
  {
    id: 'great-hall',
    label: 'Great Hall Classic',
    stems: ['eucalyptus-holly', 'blue-delphinium', 'frosted-eucalyptus', 'ivory-peony', 'winter-rose', 'golden-ranunculus', 'eucalyptus-holly'],
    wrap: 'parchment',
    ribbon: 'crimson',
    arrangement: 'dome',
    note: 'Gathered by candlelight for the first morning of 2027.',
  },
  {
    id: 'gryffindor',
    label: 'Gryffindor Hearth',
    stems: ['eucalyptus-holly', 'eucalyptus-holly', 'winter-rose', 'golden-ranunculus', 'winter-rose', 'champagne-peony', 'blush-rose'],
    wrap: 'crimson',
    ribbon: 'gold',
    arrangement: 'dome',
    note: 'Courage and warmth through every chapter of 2027.',
  },
  {
    id: 'slytherin',
    label: 'Slytherin Frost',
    stems: ['frosted-eucalyptus', 'eucalyptus-holly', 'frosted-eucalyptus', 'ivory-peony', 'plum-rose', 'ivory-peony'],
    wrap: 'emerald',
    ribbon: 'gold',
    arrangement: 'cascade',
    note: 'Quiet poise and silver-edged ambition for 2027.',
  },
  {
    id: 'ravenclaw',
    label: 'Ravenclaw Starlight',
    stems: ['frosted-eucalyptus', 'blue-delphinium', 'lavender-delphinium', 'blue-delphinium', 'ivory-peony', 'frosted-eucalyptus', 'ivory-peony'],
    wrap: 'midnight',
    ribbon: 'sapphire',
    arrangement: 'wildflower',
    note: 'Clear winter skies and boundless wonder ahead.',
  },
  {
    id: 'hufflepuff',
    label: 'Hufflepuff Gold',
    stems: ['eucalyptus-holly', 'frosted-eucalyptus', 'champagne-peony', 'golden-ranunculus', 'ivory-peony', 'golden-ranunculus', 'blush-rose'],
    wrap: 'ivory',
    ribbon: 'gold',
    arrangement: 'dome',
    note: 'Steadfast friendship and golden hearthlight in 2027.',
  },
];

export const BOUQUET_WRAPS: {
  id: BotanicalWrapId;
  label: string;
  fill: string;
  light: string;
  shadow: string;
  fold: string;
  stroke: string;
  tagInk: string;
}[] = [
  {
    id: 'parchment',
    label: 'Kraft Parchment',
    fill: '#CFB288',
    light: '#E3CAA5',
    shadow: '#9F8057',
    fold: '#B8986E',
    stroke: '#7E5E36',
    tagInk: '#2F2114',
  },
  {
    id: 'midnight',
    label: 'Midnight Velvet',
    fill: '#182038',
    light: '#263358',
    shadow: '#0E1322',
    fold: '#12192C',
    stroke: '#C9A45C',
    tagInk: '#2F2114',
  },
  {
    id: 'crimson',
    label: 'Crimson Linen',
    fill: '#6E2025',
    light: '#8E2F36',
    shadow: '#431114',
    fold: '#56181C',
    stroke: '#D9AE62',
    tagInk: '#2F2114',
  },
  {
    id: 'emerald',
    label: 'Emerald Silk',
    fill: '#1E4A3A',
    light: '#2D6650',
    shadow: '#112D23',
    fold: '#163B2D',
    stroke: '#C5CFD4',
    tagInk: '#2F2114',
  },
  {
    id: 'ivory',
    label: 'Ivory Cotton',
    fill: '#EDE6D8',
    light: '#F8F4EC',
    shadow: '#C8BFA9',
    fold: '#DAD0BC',
    stroke: '#A39273',
    tagInk: '#2F2114',
  },
];

export const ARRANGEMENT_STYLES: { id: BouquetArrangementId; label: string; desc: string }[] = [
  { id: 'dome', label: 'Classic Dome', desc: 'Balanced florist crown' },
  { id: 'wildflower', label: 'Airy Garden', desc: 'Tall staggered spires' },
  { id: 'cascade', label: 'Loose Cascade', desc: 'Sweeping asymmetric drape' },
];

export const BOW_STYLES: { id: RibbonBowStyleId; label: string }[] = [
  { id: 'satin', label: 'Satin Bow' },
  { id: 'trailing', label: 'Long Tails' },
  { id: 'twine', label: 'Rustic Twine' },
];

export const GREETING_HEADLINES = [
  'Happy New Year 2027',
  'By Owl Post for 2027',
  'To Bold New Chapters',
  'Greetings From the Great Hall',
];

export const CARD_THEMES: {
  id: 'hogwarts' | 'gryffindor' | 'slytherin' | 'ravenclaw' | 'hufflepuff';
  label: string;
  bg: string;
  border: string;
  accent: string;
  ink: string;
  envelopeTint: string;
  houseMotto: string;
}[] = [
  {
    id: 'hogwarts',
    label: 'Hogwarts Classic',
    bg: '#E8D6AE',
    border: '#7A592C',
    accent: '#2F6842',
    ink: '#261C12',
    envelopeTint: 'rgba(232, 214, 174, 0.92)',
    houseMotto: 'Draco Dormiens Nunquam Titillandus',
  },
  {
    id: 'gryffindor',
    label: 'Gryffindor',
    bg: '#EBD9B7',
    border: '#7C2023',
    accent: '#8E2528',
    ink: '#2A1815',
    envelopeTint: 'rgba(235, 217, 183, 0.94)',
    houseMotto: 'Where Dwell the Brave at Heart',
  },
  {
    id: 'slytherin',
    label: 'Slytherin',
    bg: '#E3DEC8',
    border: '#1F563F',
    accent: '#1C5A3F',
    ink: '#17241D',
    envelopeTint: 'rgba(227, 222, 200, 0.94)',
    houseMotto: 'Those Cunning Folk Use Any Means',
  },
  {
    id: 'ravenclaw',
    label: 'Ravenclaw',
    bg: '#E4DEC9',
    border: '#254378',
    accent: '#1F427C',
    ink: '#182030',
    envelopeTint: 'rgba(228, 222, 201, 0.94)',
    houseMotto: 'Wit Beyond Measure Is Man’s Greatest Treasure',
  },
  {
    id: 'hufflepuff',
    label: 'Hufflepuff',
    bg: '#EFE1BE',
    border: '#8E6418',
    accent: '#7D5410',
    ink: '#2A2112',
    envelopeTint: 'rgba(239, 225, 190, 0.94)',
    houseMotto: 'True, Unafraid of Toil',
  },
];

export function autoArrangePlacements(
  stemIds: string[],
  arrangement: BouquetArrangementId = 'dome',
): BouquetPlacement[] {
  const foliageIndices: number[] = [];
  const spireIndices: number[] = [];
  const focalIndices: number[] = [];

  stemIds.forEach((id, idx) => {
    const spec = BOTANICAL_STEMS.find((s) => s.id === id);
    if (!spec) return;
    if (spec.foliage) foliageIndices.push(idx);
    else if (spec.tall) spireIndices.push(idx);
    else focalIndices.push(idx);
  });

  const placements: BouquetPlacement[] = new Array(stemIds.length);
  let layer = 1;

  // Back layer: foliage fanning wide to frame the silhouette
  foliageIndices.forEach((stemIdx, i) => {
    const spec = BOTANICAL_STEMS.find((s) => s.id === stemIds[stemIdx])!;
    const n = foliageIndices.length;
    const tier = Math.floor(i / 8);
    const frac = n === 1 ? -0.25 : (i / (n - 1)) * 2 - 1;
    const spreadX = Math.min(
      118,
      (arrangement === 'cascade' ? 78 : arrangement === 'wildflower' ? 72 : 64) +
        Math.max(0, n - 4) * 5,
    );
    const liftY =
      (arrangement === 'cascade' ? -84 - (i % 2) * 18 : -96 + Math.abs(frac) * 12) - tier * 14;
    placements[stemIdx] = {
      id: `p-${stemIdx}-${i}-${Date.now()}`,
      stemId: stemIds[stemIdx],
      x: frac * spreadX,
      y: Math.max(-165, liftY),
      rotation: frac * (arrangement === 'cascade' ? 40 : 30),
      scale: spec.defaultScale * (arrangement === 'wildflower' ? 1.04 : 1.0),
      layer: layer++,
    };
  });

  // Mid-back layer: tall spires
  spireIndices.forEach((stemIdx, i) => {
    const spec = BOTANICAL_STEMS.find((s) => s.id === stemIds[stemIdx])!;
    const n = spireIndices.length;
    const tier = Math.floor(i / 7);
    const frac = n === 1 ? 0 : (i / (n - 1)) * 2 - 1;
    const spreadX = Math.min(108, 54 + Math.max(0, n - 4) * 5);
    const x = arrangement === 'cascade' ? -24 + frac * spreadX : frac * spreadX;
    const y =
      (arrangement === 'wildflower'
        ? -136 - (i % 2) * 20
        : -122 - (1 - Math.abs(frac)) * 18) +
      tier * 12;
    placements[stemIdx] = {
      id: `p-${stemIdx}-${i}-${Date.now()}`,
      stemId: stemIds[stemIdx],
      x: Math.max(-135, Math.min(135, x)),
      y: Math.max(-175, Math.min(-40, y)),
      rotation: frac * (arrangement === 'wildflower' ? 24 : 18),
      scale: spec.defaultScale * (arrangement === 'wildflower' ? 1.08 : 0.98),
      layer: layer++,
    };
  });

  // Front focal blooms nestled lushly across multi-row arcs for any bouquet size
  focalIndices.forEach((stemIdx, i) => {
    const spec = BOTANICAL_STEMS.find((s) => s.id === stemIds[stemIdx])!;
    const n = focalIndices.length;
    const perRow = Math.min(n, 7);
    const tier = Math.floor(i / perRow);
    const idxInRow = i % perRow;
    const countInRow = Math.min(perRow, n - tier * perRow);
    const frac = countInRow === 1 ? 0 : (idxInRow / (countInRow - 1)) * 2 - 1;
    const rowSpread = Math.min(116, 28 + countInRow * 12) * (1 - tier * 0.06);
    const staggerX = (tier % 2 === 1 ? 10 : 0) * (frac < 0 ? 1 : -1);
    let x = frac * rowSpread + staggerX;
    let y = -74 - (1 - Math.abs(frac)) * 30 - tier * 20 + (i % 2) * 10;
    let rotation = frac * Math.min(34, 18 + countInRow * 1.6);

    if (arrangement === 'wildflower') {
      y -= (i % 3) * 12;
      rotation = frac * 28;
    } else if (arrangement === 'cascade') {
      x += (tier % 2) * 12;
      y += ((i % 7) * 5) - 10;
      rotation = frac * 30 + 8;
    }

    placements[stemIdx] = {
      id: `p-${stemIdx}-${i}-${Date.now()}`,
      stemId: stemIds[stemIdx],
      x: Math.max(-138, Math.min(138, x)),
      y: Math.max(-175, Math.min(-18, y)),
      rotation,
      scale: spec.defaultScale * (0.94 + (1 - Math.abs(frac)) * 0.12),
      layer: layer++,
    };
  });

  return placements.filter(Boolean);
}

/**
 * Compact thumbnail renderer used inside the Passport drawer.
 * Uses real studio photo stems inside a miniature wrapped bouquet.
 */
export function BouquetSvg({
  stemIds,
  wrap,
  ribbon,
  className = 'h-72 w-full',
  svgRef,
}: {
  stemIds: string[];
  wrap: BotanicalWrapId;
  ribbon: WaxSealColorId;
  className?: string;
  svgRef?: React.RefObject<SVGSVGElement | null>;
}) {
  const wrapSpec = BOUQUET_WRAPS.find((w) => w.id === wrap) ?? BOUQUET_WRAPS[0];
  const ribbonSpec = WAX_SEALS.find((s) => s.id === ribbon) ?? WAX_SEALS[0];
  const stems = stemIds
    .map((id) => BOTANICAL_STEMS.find((s) => s.id === id))
    .filter((s): s is BotanicalStem => Boolean(s));
  const count = stems.length;

  return (
    <svg ref={svgRef} viewBox="0 0 220 260" fill="none" className={className} aria-label="Herbology Bouquet Thumbnail">
      <defs>
        <linearGradient id={`wrapF-${wrap}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={wrapSpec.light} />
          <stop offset="55%" stopColor={wrapSpec.fill} />
          <stop offset="100%" stopColor={wrapSpec.shadow} />
        </linearGradient>
      </defs>
      <path d="M48 122L110 66L172 122L144 232H76L48 122Z" fill={wrapSpec.fold} stroke={wrapSpec.stroke} strokeWidth="1" />
      {stems.map((stem, idx) => {
        const frac = count === 1 ? 0 : (idx / (count - 1)) * 2 - 1;
        const cx = 110 + frac * Math.min(48, 12 + count * 8);
        const cy = 96 - (1 - Math.abs(frac)) * 24 + (idx % 2) * 10;
        return (
          <g key={`${stem.id}-${idx}`}>
            <path d={`M110 185 Q ${110 + frac * 18} 138 ${cx} ${cy}`} stroke="#3D6144" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx={cx} cy={cy} r={stem.foliage ? 15 : 18} fill={stem.color} fillOpacity="0.92" />
            <circle cx={cx - 4} cy={cy - 4} r={6} fill={stem.accent} fillOpacity="0.45" />
          </g>
        );
      })}
      <path d="M46 136L110 170L174 136L138 242C134 248 125 250 110 250C95 250 86 248 82 242L46 136Z" fill={`url(#wrapF-${wrap})`} stroke={wrapSpec.stroke} strokeWidth="1.2" />
      <path d="M74 190C94 197 126 197 146 190L142 200C124 206 96 206 78 200Z" fill={ribbonSpec.hex} />
      <ellipse cx="99" cy="196" rx="10" ry="6" transform="rotate(-12 99 196)" fill={ribbonSpec.hex} />
      <ellipse cx="121" cy="196" rx="10" ry="6" transform="rotate(12 121 196)" fill={ribbonSpec.hex} />
      <circle cx="110" cy="197" r="4.5" fill={ribbonSpec.darkHex} />
    </svg>
  );
}
