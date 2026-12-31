import { useEffect, useRef, useState } from 'react';
import {
  BotanicalWrapId,
  BouquetPlacement,
  RibbonBowStyleId,
  WaxSealColorId,
} from '@/src/types/wizarding';
import { BOTANICAL_STEMS, BOUQUET_WRAPS } from '@/src/components/BotanicalArtwork';
import { WAX_SEALS } from '@/src/data/wizardingData';
import { getBotanicalCutout } from '@/src/lib/botanicalCutouts';

interface RealBouquetCanvasProps {
  placements: BouquetPlacement[];
  wrap: BotanicalWrapId;
  ribbon: WaxSealColorId;
  bowStyle: RibbonBowStyleId;
  tissueLiner: boolean;
  title?: string;
  note?: string;
  selectedId?: string | null;
  onSelectPlacement?: (id: string | null) => void;
  onMovePlacement?: (id: string, dx: number, dy: number) => void;
  compact?: boolean;
  className?: string;
}

export function RealBouquetCanvas({
  placements,
  wrap,
  ribbon,
  bowStyle,
  tissueLiner,
  title,
  note,
  selectedId = null,
  onSelectPlacement,
  onMovePlacement,
  compact = false,
  className = '',
}: RealBouquetCanvasProps) {
  const [cutouts, setCutouts] = useState<Record<string, string>>({});
  const stageRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{
    id: string;
    lastX: number;
    lastY: number;
  } | null>(null);

  // Process all unique real studio flower cutouts once and cache
  useEffect(() => {
    let active = true;
    const uniqueStemIds = Array.from(new Set(placements.map((p) => p.stemId)));
    uniqueStemIds.forEach((stemId) => {
      if (cutouts[stemId]) return;
      const spec = BOTANICAL_STEMS.find((s) => s.id === stemId);
      if (!spec) return;
      getBotanicalCutout(spec.photoSrc, spec.tint, Boolean(spec.tightMask)).then((url) => {
        if (!active) return;
        setCutouts((prev) => (prev[stemId] === url ? prev : { ...prev, [stemId]: url }));
      });
    });
    return () => {
      active = false;
    };
  }, [placements, cutouts]);

  const wrapSpec = BOUQUET_WRAPS.find((w) => w.id === wrap) ?? BOUQUET_WRAPS[0];
  const ribbonSpec = WAX_SEALS.find((s) => s.id === ribbon) ?? WAX_SEALS[0];
  const sorted = [...placements].sort((a, b) => a.layer - b.layer);

  const handlePointerDown = (e: React.PointerEvent, id: string) => {
    if (!onSelectPlacement && !onMovePlacement) return;
    e.stopPropagation();
    onSelectPlacement?.(id);
    if (onMovePlacement) {
      dragRef.current = { id, lastX: e.clientX, lastY: e.clientY };
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    const drag = dragRef.current;
    if (!drag || !onMovePlacement || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const scaleX = 440 / Math.max(rect.width, 1);
    const scaleY = 500 / Math.max(rect.height, 1);
    const dx = (e.clientX - drag.lastX) * scaleX;
    const dy = (e.clientY - drag.lastY) * scaleY;
    drag.lastX = e.clientX;
    drag.lastY = e.clientY;
    onMovePlacement(drag.id, dx, dy);
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

  // Virtual stage coordinate space: 440 x 500
  // Tie point sits at (220, 340)
  return (
    <div
      ref={stageRef}
      onClick={() => onSelectPlacement?.(null)}
      className={`relative select-none overflow-hidden ${compact ? 'aspect-[4/4.6]' : 'aspect-[44/50] w-full max-w-[440px] rounded-2xl'} ${className}`}
      style={{
        background: compact
          ? 'transparent'
          : 'radial-gradient(ellipse at 50% 34%, rgba(212, 176, 106, 0.14) 0%, rgba(16, 20, 32, 0.85) 48%, rgba(8, 10, 16, 1) 100%)',
      }}
    >
      {/* Back Paper Wrap Cone + Realistic Shadows */}
      <svg
        viewBox="0 0 440 500"
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`backWrap-${wrap}`} x1="0.15" y1="0" x2="0.85" y2="1">
            <stop offset="0%" stopColor={wrapSpec.light} />
            <stop offset="52%" stopColor={wrapSpec.fill} />
            <stop offset="100%" stopColor={wrapSpec.shadow} />
          </linearGradient>
          <filter id="paperShadow" x="-15%" y="-15%" width="130%" height="130%">
            <feDropShadow dx="0" dy="14" stdDeviation="14" floodColor="#000000" floodOpacity="0.55" />
          </filter>
          <filter id="paperGrain">
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch" result="noise" />
            <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.06 0" in="noise" result="grain" />
            <feComposite in="grain" in2="SourceGraphic" operator="in" />
          </filter>
        </defs>

        {/* Grounded ambient contact shadow beneath bouquet */}
        <ellipse cx="220" cy="466" rx="92" ry="18" fill="#000000" fillOpacity="0.48" />

        {/* Back layered florist sheets */}
        <g filter="url(#paperShadow)">
          <path
            d="M84 218 L156 128 L220 156 L284 128 L356 218 L272 442 H168 Z"
            fill={wrapSpec.shadow}
            stroke={wrapSpec.stroke}
            strokeWidth="1"
            strokeOpacity="0.55"
          />
          <path
            d="M108 202 L220 112 L332 202 L288 370 H152 Z"
            fill={`url(#backWrap-${wrap})`}
            stroke={wrapSpec.stroke}
            strokeWidth="1.2"
            strokeOpacity="0.65"
          />
          {/* Subtle fold creases */}
          <path d="M156 128 L220 330" stroke="#000000" strokeOpacity="0.16" strokeWidth="1.4" />
          <path d="M284 128 L220 330" stroke="#000000" strokeOpacity="0.16" strokeWidth="1.4" />
        </g>

        {/* Optional Crisp Ivory Tissue Inner Collar */}
        {tissueLiner && (
          <g>
            <path
              d="M118 228 Q144 176 176 196 Q204 156 226 186 Q254 158 278 196 Q304 178 322 228 L278 318 H162 Z"
              fill="#F7F3E8"
              fillOpacity="0.9"
              stroke="#DCD3BF"
              strokeWidth="1"
            />
            <path
              d="M138 222 Q178 188 220 218 Q262 188 302 222"
              stroke="#C9BFA9"
              strokeWidth="1"
              strokeOpacity="0.55"
            />
          </g>
        )}
      </svg>

      {/* Real Photorealistic Flower Cutout Layer */}
      <div className="absolute inset-0">
        {sorted.map((placement) => {
          const spec = BOTANICAL_STEMS.find((s) => s.id === placement.stemId);
          if (!spec) return null;
          const imgUrl = cutouts[spec.id];
          const isSelected = selectedId === placement.id;
          // Base rendered image size (in % of 440x500 stage)
          const basePxW = (spec.tall ? 155 : spec.foliage ? 190 : 168) * placement.scale;
          const leftPct = ((220 + placement.x) / 440) * 100;
          const topPct = ((340 + placement.y) / 500) * 100;
          const widthPct = (basePxW / 440) * 100;

          return (
            <div
              key={placement.id}
              data-real-stem="true"
              onPointerDown={(e) => handlePointerDown(e, placement.id)}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              style={{
                left: `${leftPct}%`,
                top: `${topPct}%`,
                width: `${widthPct}%`,
                transform: `translate(-50%, -62%) rotate(${placement.rotation}deg)`,
                transformOrigin: '50% 88%',
                touchAction: onMovePlacement ? 'none' : undefined,
                zIndex: placement.layer,
                filter: isSelected
                  ? 'drop-shadow(0 0 10px rgba(230, 199, 130, 0.85)) drop-shadow(0 12px 18px rgba(0, 0, 0, 0.55))'
                  : 'drop-shadow(0 10px 14px rgba(0, 0, 0, 0.44))',
              }}
              className={`absolute transition-filter ${
                onMovePlacement ? 'cursor-grab active:cursor-grabbing' : 'pointer-events-none'
              }`}
              title={onMovePlacement ? `${spec.name} — Drag to move` : spec.name}
            >
              {imgUrl ? (
                <img
                  src={imgUrl}
                  alt={spec.name}
                  draggable={false}
                  referrerPolicy="no-referrer"
                  className="pointer-events-none block h-auto w-full object-contain"
                />
              ) : (
                <div
                  className="mx-auto aspect-[3/4] w-3/4 rounded-full opacity-35 blur-md"
                  style={{ backgroundColor: spec.color }}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Front Overlapping Paper Wrap Cone + Satin Ribbon + Hanging Gift Tag */}
      <svg
        viewBox="0 0 440 500"
        className="pointer-events-none relative z-30 h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`frontLeft-${wrap}`} x1="0" y1="0" x2="1" y2="0.8">
            <stop offset="0%" stopColor={wrapSpec.light} />
            <stop offset="68%" stopColor={wrapSpec.fill} />
            <stop offset="100%" stopColor={wrapSpec.shadow} />
          </linearGradient>
          <linearGradient id={`frontRight-${wrap}`} x1="1" y1="0" x2="0" y2="0.9">
            <stop offset="0%" stopColor={wrapSpec.fill} />
            <stop offset="60%" stopColor={wrapSpec.shadow} />
            <stop offset="100%" stopColor={wrapSpec.fold} />
          </linearGradient>
          <linearGradient id={`ribbonSheen-${ribbon}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.32" />
            <stop offset="35%" stopColor={ribbonSpec.hex} />
            <stop offset="100%" stopColor={ribbonSpec.darkHex} />
          </linearGradient>
          <filter id="wrapFrontShadow" x="-15%" y="-15%" width="130%" height="130%">
            <feDropShadow dx="0" dy="-4" stdDeviation="7" floodColor="#000000" floodOpacity="0.32" />
          </filter>
          <filter id="bowShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="5" stdDeviation="5" floodColor="#000000" floodOpacity="0.48" />
          </filter>
        </defs>

        {/* Left Front Overlapping Paper Flap */}
        <g filter="url(#wrapFrontShadow)">
          <path
            d="M84 252 L226 322 L212 456 C192 460 174 456 164 446 L84 252 Z"
            fill={`url(#frontLeft-${wrap})`}
            stroke={wrapSpec.stroke}
            strokeWidth="1.2"
          />
          {/* Right Front Overlapping Paper Flap */}
          <path
            d="M356 252 L198 326 L218 458 C242 462 264 456 276 446 L356 252 Z"
            fill={`url(#frontRight-${wrap})`}
            stroke={wrapSpec.stroke}
            strokeWidth="1.2"
          />
          {/* Subtle Paper Flap Fold Crease Line */}
          <path d="M226 322 L176 450" stroke={wrapSpec.stroke} strokeOpacity="0.28" strokeWidth="1" />
          <path d="M198 326 L252 454" stroke="#000000" strokeOpacity="0.22" strokeWidth="1" />
          {/* Top-left delicate inner rim highlight */}
          <path d="M84 252 L226 322" stroke="#FFFFFF" strokeOpacity="0.28" strokeWidth="1.4" />
          <path d="M356 252 L198 326" stroke="#FFFFFF" strokeOpacity="0.16" strokeWidth="1" />
        </g>

        {/* Waist Ribbon Band & Bow */}
        <g filter="url(#bowShadow)">
          {bowStyle === 'twine' ? (
            <>
              <path d="M158 340 C192 351 248 351 282 340" stroke="#B69362" strokeWidth="4" strokeLinecap="round" fill="none" />
              <path d="M161 348 C194 358 246 358 279 348" stroke="#997445" strokeWidth="3.2" strokeLinecap="round" fill="none" />
              <path d="M220 350 C206 376 196 392 192 414" stroke="#B69362" strokeWidth="2.4" strokeLinecap="round" fill="none" />
              <path d="M222 350 C236 374 244 396 248 416" stroke="#997445" strokeWidth="2.4" strokeLinecap="round" fill="none" />
              <circle cx="220" cy="348" r="6" fill="#A37E4E" />
            </>
          ) : (
            <>
              {/* Gathered waist ribbon collar */}
              <path
                d="M154 334 C188 347 252 347 286 334 L280 356 C248 368 192 368 160 356 Z"
                fill={`url(#ribbonSheen-${ribbon})`}
              />
              {/* Trailing tails */}
              {bowStyle === 'trailing' ? (
                <>
                  <path d="M214 354 C198 398 176 436 164 476 L178 468 L184 480 C196 444 210 400 222 356 Z" fill={ribbonSpec.hex} />
                  <path d="M226 354 C242 398 262 436 274 476 L260 468 L254 480 C244 444 228 400 218 356 Z" fill={ribbonSpec.darkHex} />
                </>
              ) : (
                <>
                  <path d="M213 354 L182 422 L198 412 L208 428 L220 358 Z" fill={ribbonSpec.hex} />
                  <path d="M227 354 L258 422 L242 412 L232 428 L220 358 Z" fill={ribbonSpec.darkHex} />
                </>
              )}
              {/* Sculpted satin bow loops */}
              <path
                d="M216 346 C188 320 154 328 158 348 C162 366 196 364 216 352 Z"
                fill={`url(#ribbonSheen-${ribbon})`}
                stroke="#F7E4BA"
                strokeOpacity="0.32"
                strokeWidth="0.9"
              />
              <path
                d="M224 346 C252 320 286 328 282 348 C278 366 244 364 224 352 Z"
                fill={`url(#ribbonSheen-${ribbon})`}
                stroke="#F7E4BA"
                strokeOpacity="0.32"
                strokeWidth="0.9"
              />
              {/* Inner loop shadow */}
              <path d="M174 346 C188 341 200 343 212 348" stroke="#000000" strokeOpacity="0.28" strokeWidth="3" strokeLinecap="round" fill="none" />
              <path d="M266 346 C252 341 240 343 228 348" stroke="#000000" strokeOpacity="0.28" strokeWidth="3" strokeLinecap="round" fill="none" />
              {/* Center knot */}
              <rect x="208" y="336" width="24" height="22" rx="6" fill={ribbonSpec.darkHex} stroke="#F4E2B6" strokeOpacity="0.45" strokeWidth="0.9" />
              <ellipse cx="217" cy="342" rx="6" ry="2.6" fill="#FFFFFF" fillOpacity="0.22" />
            </>
          )}
        </g>

        {/* Hanging Kraft Gift Tag on Gold Cord */}
        {!compact && (title || note) && (
          <g transform="translate(274, 378) rotate(8)">
            <path d="M-38 -26 Q -18 -24 2 -4" stroke="#D4B06A" strokeWidth="1.2" fill="none" />
            <g filter="url(#bowShadow)">
              <path
                d="M0 0 L86 -6 L96 6 L96 48 L4 54 L0 44 Z"
                fill="#EFE1C2"
                stroke="#8F6E3D"
                strokeWidth="1"
              />
              <circle cx="9" cy="24" r="2.6" fill="#7D5E32" />
              <text
                x="52"
                y="21"
                textAnchor="middle"
                fill="#2F2114"
                fontFamily="Cinzel, Georgia, serif"
                fontSize="8.2"
                fontWeight="700"
              >
                {(title || '2027 Bouquet').slice(0, 18)}
              </text>
              <text
                x="52"
                y="36"
                textAnchor="middle"
                fill="#5A422B"
                fontFamily="Source Serif 4, Georgia, serif"
                fontSize="6.6"
                fontStyle="italic"
              >
                {(note || 'With warmth').slice(0, 24)}
              </text>
            </g>
          </g>
        )}
      </svg>
    </div>
  );
}
