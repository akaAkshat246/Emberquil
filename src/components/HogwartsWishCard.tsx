import { useRef } from 'react';
import {
  BotanicalWrapId,
  BouquetPlacement,
  RibbonBowStyleId,
  SavedGreetingCard,
  WaxSealColorId,
} from '@/src/types/wizarding';
import { CARD_THEMES } from '@/src/components/BotanicalArtwork';
import {
  HogwartsHeraldicCrest,
  ParchmentCornerOrnament,
  RealisticWaxSeal,
} from '@/src/components/HogwartsMarks';
import { RealBouquetCanvas } from '@/src/components/RealBouquetCanvas';
import { REAL_BOTANICAL_SOURCES } from '@/src/lib/botanicalCutouts';

interface HogwartsWishCardProps {
  themeId: SavedGreetingCard['themeId'];
  headline: string;
  recipient: string;
  address: string;
  salutation: string;
  message: string;
  signoff: string;
  sender: string;
  sealColor: WaxSealColorId;
  inkStyle: 'emerald' | 'sepia' | 'house';
  includeBouquet: boolean;
  bouquetPlacements: BouquetPlacement[];
  bouquetWrap: BotanicalWrapId;
  bouquetRibbon: WaxSealColorId;
  bouquetBowStyle: RibbonBowStyleId;
  bouquetTissue: boolean;
  viewMode: 'envelope' | 'letter';
  onToggleView: () => void;
  sealRef: React.RefObject<HTMLDivElement | null>;
  burstRef: React.RefObject<HTMLDivElement | null>;
}

export function HogwartsWishCard({
  themeId,
  headline,
  recipient,
  address,
  salutation,
  message,
  signoff,
  sender,
  sealColor,
  inkStyle,
  includeBouquet,
  bouquetPlacements,
  bouquetWrap,
  bouquetRibbon,
  bouquetBowStyle,
  bouquetTissue,
  viewMode,
  onToggleView,
  sealRef,
  burstRef,
}: HogwartsWishCardProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const theme = CARD_THEMES.find((t) => t.id === themeId) ?? CARD_THEMES[0];

  const primaryInk =
    inkStyle === 'emerald'
      ? '#1E5434'
      : inkStyle === 'house'
        ? theme.accent
        : '#2C1F13';

  const bodyInk = '#2B1F14';

  return (
    <div ref={containerRef} className="w-full max-w-2xl">
      {viewMode === 'envelope' ? (
        /* Closed Authentic Hogwarts Owl-Post Envelope */
        <button
          type="button"
          onClick={onToggleView}
          className="group relative block w-full cursor-pointer overflow-hidden rounded-2xl border border-[#8E6A3A]/55 bg-[#20160E] text-left shadow-[0_28px_70px_rgba(0,0,0,0.62)] transition-transform duration-300 hover:-translate-y-0.5"
          aria-label="Open Hogwarts envelope"
        >
          <div className="relative min-h-[260px] w-full sm:aspect-[4/2.75]">
            <img
              src={REAL_BOTANICAL_SOURCES.parchmentBg}
              alt="Aged cotton parchment envelope"
              referrerPolicy="no-referrer"
              className="absolute inset-0 h-full w-full object-cover brightness-[0.94] contrast-[1.04]"
            />
            {/* Inner soft parchment wash */}
            <div className="absolute inset-0 bg-[#E6D1A6]/32" />

            {/* Authentic Envelope Fold Lines */}
            <svg viewBox="0 0 800 550" className="pointer-events-none absolute inset-0 h-full w-full" preserveAspectRatio="none">
              <defs>
                <filter id="flapShadow" x="-10%" y="-10%" width="120%" height="130%">
                  <feDropShadow dx="0" dy="8" stdDeviation="10" floodColor="#23160A" floodOpacity="0.34" />
                </filter>
              </defs>
              {/* Side & bottom fold shading */}
              <polygon points="0,550 400,295 800,550" fill="#B69663" fillOpacity="0.22" stroke="#6E4E28" strokeOpacity="0.28" strokeWidth="1.2" />
              <polygon points="0,0 385,295 0,550" fill="#C7AA78" fillOpacity="0.14" stroke="#6E4E28" strokeOpacity="0.22" strokeWidth="1" />
              <polygon points="800,0 415,295 800,550" fill="#A88959" fillOpacity="0.18" stroke="#6E4E28" strokeOpacity="0.22" strokeWidth="1" />
              {/* Top Triangular Envelope Flap */}
              <g filter="url(#flapShadow)">
                <polygon
                  points="24,18 400,290 776,18"
                  fill="#DEC696"
                  fillOpacity="0.72"
                  stroke="#725128"
                  strokeOpacity="0.45"
                  strokeWidth="1.4"
                />
              </g>
            </svg>

            {/* Iconic Emerald Ink Address Callout on Lower Envelope */}
            <div className="relative z-10 flex h-full min-h-[260px] flex-col justify-between gap-4 p-5 sm:min-h-0 sm:p-10">
              <div className="flex items-start justify-between">
                <span className="font-display text-[10px] tracking-[0.26em] text-[#5B4021] uppercase">
                  By Owl Post · 2027
                </span>
                <span className="font-serif text-[11px] italic text-[#5B4021]">
                  Click seal to open
                </span>
              </div>

              {/* Wax Seal Sitting at Flap Point */}
              <div className="relative mx-auto -mt-4 flex flex-col items-center">
                <div ref={burstRef} className="pointer-events-none absolute top-7 h-0 w-0">
                  {Array.from({ length: 14 }).map((_, idx) => (
                    <span
                      key={idx}
                      data-burst-dot
                      className="absolute h-1.5 w-1.5 rounded-full bg-[#E6C782] opacity-0"
                    />
                  ))}
                </div>
                <div
                  ref={sealRef}
                  className="transition-transform duration-300 group-hover:scale-105"
                >
                  <RealisticWaxSeal
                    colorId={sealColor}
                    label={sender || 'H'}
                    className="h-16 w-16 sm:h-20 sm:w-20"
                  />
                </div>
              </div>

              {/* Iconic Addressee Block in Emerald/House Ink */}
              <div className="mx-auto max-w-md text-center">
                <p
                  className="font-serif text-xl font-semibold leading-snug sm:text-2xl"
                  style={{ color: primaryInk }}
                >
                  {recipient || 'A Dear Friend'}
                </p>
                <p
                  className="mt-1 whitespace-pre-line font-serif text-sm italic leading-snug sm:text-base"
                  style={{ color: primaryInk, opacity: 0.9 }}
                >
                  {address || 'The Great Hall\nHogwarts Castle · Scottish Highlands'}
                </p>
              </div>
            </div>
          </div>
        </button>
      ) : (
        /* Opened Authentic Hogwarts Parchment Letter / Wish Card */
        <div
          className="relative overflow-hidden rounded-2xl border border-[#7E5D30]/60 shadow-[0_30px_80px_rgba(0,0,0,0.68)]"
          style={{ backgroundColor: '#2A1D12' }}
        >
          <img
            src={REAL_BOTANICAL_SOURCES.parchmentBg}
            alt="Antique Hogwarts cotton parchment stationery"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover"
          />
          {/* Gentle tint wash to balance contrast inside deckled parchment */}
          <div className="absolute inset-0 bg-[#EFE0BE]/28" />

          {/* Content Container Safely Inside the Deckled Paper Margins */}
          <div className="relative z-10 px-4 py-5 sm:px-12 sm:py-10">
            <div
              className="relative border px-4 py-5 sm:px-9 sm:py-8"
              style={{ borderColor: `${theme.border}80` }}
            >
              {/* Victorian Ornate Corner Filigree */}
              <ParchmentCornerOrnament color={theme.border} className="pointer-events-none absolute -left-0.5 -top-0.5 h-8 w-8 sm:h-10 sm:w-10" />
              <ParchmentCornerOrnament color={theme.border} flipX className="pointer-events-none absolute -right-0.5 -top-0.5 h-8 w-8 sm:h-10 sm:w-10" />
              <ParchmentCornerOrnament color={theme.border} flipY className="pointer-events-none absolute -bottom-0.5 -left-0.5 h-8 w-8 sm:h-10 sm:w-10" />
              <ParchmentCornerOrnament color={theme.border} flipX flipY className="pointer-events-none absolute -bottom-0.5 -right-0.5 h-8 w-8 sm:h-10 sm:w-10" />

              {/* Classic Hogwarts Acceptance Letter Header */}
              <div className="flex flex-col items-center text-center">
                <HogwartsHeraldicCrest
                  inkColor={bodyInk}
                  accentColor={theme.border}
                  className="h-16 w-16 sm:h-20 sm:w-20"
                />
                <h3
                  className="mt-2 font-display text-sm font-bold tracking-[0.2em] uppercase sm:text-base"
                  style={{ color: bodyInk }}
                >
                  Hogwarts School of Witchcraft and Wizardry
                </h3>
                <p
                  className="mt-1 font-serif text-[11px] italic sm:text-xs"
                  style={{ color: `${bodyInk}CC` }}
                >
                  New Year’s Eve Dispatch · 31 December 2026 · For 2027
                </p>
                <div
                  className="my-4 h-px w-40"
                  style={{ background: `linear-gradient(90deg, transparent, ${theme.border}, transparent)` }}
                />
              </div>

              {/* Headline */}
              <h4
                className="text-center font-display text-xl font-semibold tracking-[0.06em] sm:text-3xl"
                style={{ color: primaryInk }}
              >
                {headline}
              </h4>

              {/* Body Copy & Optional Attached Realistic Bouquet */}
              <div
                className={`mt-5 ${
                  includeBouquet && bouquetPlacements.length > 0
                    ? 'grid items-center gap-4 sm:grid-cols-[1fr_142px]'
                    : ''
                }`}
              >
                <div className="text-left font-serif text-sm leading-[1.72] sm:text-[15.5px]" style={{ color: bodyInk }}>
                  <p className="font-semibold" style={{ color: primaryInk }}>
                    {salutation || 'Dear'} {recipient || 'Friend'},
                  </p>
                  <p className="mt-3 whitespace-pre-line">
                    {message ||
                      'We are pleased to inform you that the year 2027 stands ready before you—bright with candlelight, brave beginnings, and quiet joys worth keeping.'}
                  </p>
                </div>

                {includeBouquet && bouquetPlacements.length > 0 && (
                  <div className="mx-auto w-28 sm:w-36">
                    <RealBouquetCanvas
                      placements={bouquetPlacements}
                      wrap={bouquetWrap}
                      ribbon={bouquetRibbon}
                      bowStyle={bouquetBowStyle}
                      tissueLiner={bouquetTissue}
                      compact
                    />
                  </div>
                )}
              </div>

              {/* Sign-off & Embossed Wax Seal */}
              <div className="mt-6 flex items-end justify-between gap-4 border-t pt-4" style={{ borderColor: `${theme.border}40` }}>
                <div className="text-left">
                  <p className="font-serif text-sm italic" style={{ color: bodyInk }}>
                    {signoff || 'Yours sincerely,'}
                  </p>
                  <p
                    className="mt-1 text-3xl leading-none sm:text-4xl"
                    style={{
                      fontFamily: "'Pinyon Script', 'Source Serif 4', Georgia, serif",
                      color: primaryInk,
                    }}
                  >
                    {sender || 'Hogwarts Student'}
                  </p>
                  <p className="mt-1 font-display text-[10px] tracking-[0.16em] uppercase" style={{ color: `${bodyInk}B8` }}>
                    Keeper of the 2027 Wish
                  </p>
                </div>

                <div className="relative shrink-0">
                  <div ref={burstRef} className="pointer-events-none absolute left-1/2 top-1/2 h-0 w-0">
                    {Array.from({ length: 14 }).map((_, idx) => (
                      <span
                        key={idx}
                        data-burst-dot
                        className="absolute h-1.5 w-1.5 rounded-full bg-[#E6C782] opacity-0"
                      />
                    ))}
                  </div>
                  <div ref={sealRef}>
                    <RealisticWaxSeal
                      colorId={sealColor}
                      label={sender || 'H'}
                      className="h-14 w-14 sm:h-16 sm:w-16"
                    />
                  </div>
                </div>
              </div>

              {/* Classic Latin House Motto Footer */}
              <p
                className="mt-4 text-center font-serif text-[10.5px] italic tracking-[0.1em]"
                style={{ color: `${bodyInk}A6` }}
              >
                {theme.houseMotto}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
