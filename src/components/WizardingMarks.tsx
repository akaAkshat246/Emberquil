import { HouseId, PatronusId, WandResult, WaxSealColorId } from '@/src/types/wizarding';
import { HOUSES, WAX_SEALS } from '@/src/data/wizardingData';

export function LightningEmblem({ className = 'h-6 w-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <circle cx="16" cy="16" r="14" stroke="currentColor" strokeWidth="1" opacity="0.4" />
      <path
        d="M17.5 4.5L9.5 17H15.5L13.5 27.5L22.5 14H16.5L17.5 4.5Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function HouseCrest({
  house,
  className = 'h-16 w-16',
}: {
  house: HouseId;
  className?: string;
}) {
  const profile = HOUSES[house];
  return (
    <svg viewBox="0 0 80 92" fill="none" className={className} aria-label={`${profile.name} crest`}>
      <path
        d="M40 4L72 16V44C72 64 58 78 40 88C22 78 8 64 8 44V16L40 4Z"
        fill={profile.surfaceTint}
        stroke={profile.accentHex}
        strokeWidth="2.5"
      />
      <path
        d="M40 11L65 20V43C65 59 54 71 40 79C26 71 15 59 15 43V20L40 11Z"
        stroke={profile.secondaryHex}
        strokeWidth="1"
        strokeOpacity="0.6"
      />
      {house === 'gryffindor' && (
        <path
          d="M40 26L46 37L58 38L49 46L52 58L40 52L28 58L31 46L22 38L34 37L40 26Z"
          fill={profile.secondaryHex}
          fillOpacity="0.92"
        />
      )}
      {house === 'slytherin' && (
        <path
          d="M44 26C33 26 28 33 34 40C40 47 48 48 48 56C48 61 42 65 34 62M40 22L48 27L42 30"
          stroke={profile.secondaryHex}
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      )}
      {house === 'ravenclaw' && (
        <path
          d="M22 46C30 34 36 32 40 40C44 32 50 34 58 46C50 45 45 48 40 56C35 48 30 45 22 46Z"
          fill={profile.secondaryHex}
          fillOpacity="0.9"
        />
      )}
      {house === 'hufflepuff' && (
        <g stroke={profile.secondaryHex} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M27 52C27 39 33 30 40 30C47 30 53 39 53 52" fill={profile.accentHex} fillOpacity="0.35" />
          <path d="M32 56H48" />
          <circle cx="35" cy="43" r="1.5" fill={profile.secondaryHex} />
          <circle cx="45" cy="43" r="1.5" fill={profile.secondaryHex} />
        </g>
      )}
    </svg>
  );
}

export function WandIllustration({
  wand,
  className = 'h-16 w-full',
}: {
  wand: WandResult;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 360 64" fill="none" className={className} aria-label={`${wand.wood} wand`}>
      <defs>
        <linearGradient id="wandShaft" x1="0" y1="32" x2="360" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={wand.toneHex} />
          <stop offset="100%" stopColor={wand.accentHex} stopOpacity="0.85" />
        </linearGradient>
      </defs>
      <circle cx="332" cy="32" r="16" fill={wand.accentHex} fillOpacity="0.14" />
      <circle cx="332" cy="32" r="6" fill={wand.accentHex} fillOpacity="0.45" />
      <path d="M24 27L334 30.5V33.5L24 37C20 37 18 35 18 32C18 29 20 27 24 27Z" fill="url(#wandShaft)" />
      {wand.handleStyle === 'spiral' && (
        <path
          d="M32 27C38 27 38 37 44 37C50 37 50 27 56 27C62 27 62 37 68 37C74 37 74 27 80 27"
          stroke={wand.accentHex}
          strokeWidth="2"
          strokeLinecap="round"
        />
      )}
      {wand.handleStyle === 'ringed' &&
        [34, 48, 62, 76, 92].map((x) => (
          <line key={x} x1={x} y1="25.5" x2={x} y2="38.5" stroke={wand.accentHex} strokeWidth="2.5" strokeLinecap="round" />
        ))}
      {wand.handleStyle === 'faceted' && (
        <path
          d="M28 24H88L102 32L88 40H28L20 32L28 24Z"
          stroke={wand.accentHex}
          strokeWidth="1.5"
          fill={wand.toneHex}
          fillOpacity="0.6"
        />
      )}
      {wand.handleStyle === 'botanical' && (
        <path
          d="M30 32C46 22 62 42 84 32C94 27 104 31 112 32"
          stroke={wand.accentHex}
          strokeWidth="2"
          strokeLinecap="round"
        />
      )}
      <circle cx="332" cy="32" r="2.6" fill="#FFF7DF" />
    </svg>
  );
}

export function PatronusGlyph({
  patronus,
  className = 'h-20 w-20',
}: {
  patronus: PatronusId;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 96 96" fill="none" className={className} aria-label={`${patronus} patronus`}>
      <defs>
        <radialGradient id="patGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#DCEBFF" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#89B4EA" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="48" cy="48" r="44" fill="url(#patGlow)" />
      <circle cx="48" cy="48" r="34" stroke="#BBD6F8" strokeWidth="1" strokeDasharray="3 5" opacity="0.65" />
      <g stroke="#E9F2FF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        {patronus === 'stag' && (
          <>
            <path d="M48 64V44M48 44L36 30M36 30L28 26M36 30L37 20" />
            <path d="M48 44L60 30M60 30L68 26M60 30L59 20" />
            <path d="M42 52L48 64L54 52" />
          </>
        )}
        {patronus === 'owl' && (
          <>
            <path d="M22 46C32 34 40 34 48 44C56 34 64 34 74 46C64 46 56 50 48 62C40 50 32 46 22 46Z" />
            <circle cx="44" cy="40" r="1.5" fill="#E9F2FF" />
            <circle cx="52" cy="40" r="1.5" fill="#E9F2FF" />
          </>
        )}
        {patronus === 'phoenix' && (
          <>
            <path d="M48 24C52 32 54 44 48 66C42 44 44 32 48 24Z" />
            <path d="M24 44C34 38 42 42 48 48C54 42 62 38 72 44C62 50 56 54 48 60C40 54 34 50 24 44Z" />
          </>
        )}
        {(patronus === 'otter' || patronus === 'fox' || patronus === 'wolf' || patronus === 'hare' || patronus === 'swan') && (
          <>
            <path d="M28 58C36 42 48 30 66 36C60 46 58 58 46 62C38 65 32 62 28 58Z" />
            <path d="M58 36L66 28M52 36L56 26" />
          </>
        )}
      </g>
    </svg>
  );
}

export function WaxSealMark({
  colorId,
  label = 'H',
  className = 'h-12 w-12',
}: {
  colorId: WaxSealColorId;
  label?: string;
  className?: string;
}) {
  const seal = WAX_SEALS.find((s) => s.id === colorId) ?? WAX_SEALS[0];
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <path
        d="M32 4C41 3 48 8 54 14C60 21 62 30 58 40C54 50 47 58 36 60C25 61 15 57 9 48C3 38 4 24 12 15C19 7 25 5 32 4Z"
        fill={seal.hex}
      />
      <circle cx="32" cy="32" r="20" stroke={seal.darkHex} strokeWidth="2.5" fill={seal.hex} />
      <circle cx="32" cy="32" r="16" stroke="#E8C984" strokeWidth="1" strokeOpacity="0.55" />
      <text
        x="32"
        y="38"
        textAnchor="middle"
        fill="#F4E2B6"
        fontFamily="Cinzel, Georgia, serif"
        fontSize="18"
        fontWeight="600"
      >
        {label.slice(0, 1).toUpperCase()}
      </text>
    </svg>
  );
}
