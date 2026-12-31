import { WaxSealColorId } from '@/src/types/wizarding';
import { WAX_SEALS } from '@/src/data/wizardingData';

export function HogwartsHeraldicCrest({
  inkColor = '#2E2216',
  accentColor = '#8C6229',
  className = 'h-20 w-20',
}: {
  inkColor?: string;
  accentColor?: string;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 120 132" fill="none" className={className} aria-label="Hogwarts Heraldic Crest">
      {/* Banner Ribbon Behind Bottom */}
      <path
        d="M16 98C34 106 86 106 104 98L108 112C86 121 34 121 12 112L16 98Z"
        fill={accentColor}
        fillOpacity="0.16"
        stroke={inkColor}
        strokeWidth="1.2"
      />
      {/* Outer Heraldic Shield */}
      <path
        d="M60 8L104 22V58C104 82 86 98 60 112C34 98 16 82 16 58V22L60 8Z"
        fill={accentColor}
        fillOpacity="0.1"
        stroke={inkColor}
        strokeWidth="2.2"
      />
      <path
        d="M60 15L96 26.5V56.5C96 76.5 81 90.5 60 103C39 90.5 24 76.5 24 56.5V26.5L60 15Z"
        stroke={accentColor}
        strokeWidth="1.1"
      />
      {/* Four-Quadrant Dividing Lines */}
      <line x1="60" y1="15" x2="60" y2="103" stroke={inkColor} strokeWidth="1" strokeOpacity="0.55" />
      <line x1="24" y1="58" x2="96" y2="58" stroke={inkColor} strokeWidth="1" strokeOpacity="0.55" />

      {/* Top-Left: Lion/Star Quadrant */}
      <path d="M43 32L46 39L53 40L48 45L49 52L43 48L37 52L38 45L33 40L40 39L43 32Z" fill={inkColor} fillOpacity="0.72" />
      {/* Top-Right: Serpent Quadrant */}
      <path
        d="M79 31C72 31 69 36 74 41C79 45 84 46 82 51C80 54 75 54 71 51"
        stroke={inkColor}
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.78"
      />
      {/* Bottom-Left: Badger/Hearth Quadrant */}
      <path d="M36 78C36 69 40 65 45 65C50 65 54 69 54 78" stroke={inkColor} strokeWidth="1.8" strokeLinecap="round" opacity="0.75" />
      <line x1="39" y1="74" x2="51" y2="74" stroke={inkColor} strokeWidth="1.4" opacity="0.65" />
      {/* Bottom-Right: Eagle Wings Quadrant */}
      <path d="M67 74C71 66 75 65 78 71C81 65 85 66 89 74C83 73 80 76 78 81C76 76 73 73 67 74Z" fill={inkColor} fillOpacity="0.72" />

      {/* Center Escutcheon with H */}
      <path
        d="M60 39L75 45V60C75 69 68.5 75.5 60 80C51.5 75.5 45 69 45 60V45L60 39Z"
        fill="#F4E7C8"
        stroke={inkColor}
        strokeWidth="1.8"
      />
      <text
        x="60"
        y="66.5"
        textAnchor="middle"
        fill={inkColor}
        fontFamily="Cinzel, Georgia, serif"
        fontSize="22"
        fontWeight="700"
      >
        H
      </text>
      {/* Top Crown Star */}
      <path d="M60 2L62 6.5L66.5 7L63 10L64 14L60 11.5L56 14L57 10L53.5 7L58 6.5L60 2Z" fill={accentColor} />
    </svg>
  );
}

export function ParchmentCornerOrnament({
  color = '#7B5B32',
  className = 'h-10 w-10',
  flipX = false,
  flipY = false,
}: {
  color?: string;
  className?: string;
  flipX?: boolean;
  flipY?: boolean;
}) {
  const sx = flipX ? -1 : 1;
  const sy = flipY ? -1 : 1;
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      className={className}
      style={{ transform: `scale(${sx}, ${sy})` }}
      aria-hidden="true"
    >
      <path
        d="M4 44V14C4 8.5 8.5 4 14 4H44"
        stroke={color}
        strokeWidth="1.2"
        strokeOpacity="0.62"
      />
      <path
        d="M9 38V17C9 12.6 12.6 9 17 9H38"
        stroke={color}
        strokeWidth="0.8"
        strokeOpacity="0.45"
      />
      <circle cx="14" cy="14" r="2.2" fill={color} fillOpacity="0.55" />
      <path d="M4 14C9 14 14 9 14 4" stroke={color} strokeWidth="0.9" strokeOpacity="0.5" />
    </svg>
  );
}

export function RealisticWaxSeal({
  colorId,
  label = 'H',
  className = 'h-16 w-16',
}: {
  colorId: WaxSealColorId;
  label?: string;
  className?: string;
}) {
  const seal = WAX_SEALS.find((s) => s.id === colorId) ?? WAX_SEALS[0];
  const gradId = `waxGrad-${colorId}`;
  return (
    <svg
      viewBox="0 0 80 80"
      fill="none"
      className={className}
      style={{ filter: 'drop-shadow(0 6px 10px rgba(24, 10, 6, 0.45))' }}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={gradId} cx="35%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.28" />
          <stop offset="28%" stopColor={seal.hex} />
          <stop offset="85%" stopColor={seal.darkHex} />
          <stop offset="100%" stopColor="#1A0909" />
        </radialGradient>
      </defs>
      {/* Organic poured wax outer rim */}
      <path
        d="M40 5C51 3 60 8 67 16C74 25 77 36 73 48C69 60 60 70 47 73C35 76 21 72 13 62C4 51 4 34 12 22C19 11 29 6 40 5Z"
        fill={`url(#${gradId})`}
      />
      {/* Wax rim highlight */}
      <path
        d="M17 24C23 14 33 9 44 10C53 10 61 15 65 22"
        stroke="#FFFFFF"
        strokeOpacity="0.22"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      {/* Recessed stamp well */}
      <circle cx="40" cy="40" r="24" fill={seal.darkHex} fillOpacity="0.7" stroke={seal.hex} strokeWidth="2.6" />
      <circle cx="40" cy="40" r="19.5" stroke="#E9C985" strokeWidth="1" strokeOpacity="0.65" />
      <circle cx="40" cy="40" r="21.5" stroke="#000000" strokeWidth="0.6" strokeOpacity="0.4" />
      <text
        x="40"
        y="48"
        textAnchor="middle"
        fill="#F4E2B6"
        fontFamily="Cinzel, Georgia, serif"
        fontSize="24"
        fontWeight="700"
      >
        {label.slice(0, 1).toUpperCase()}
      </text>
    </svg>
  );
}
