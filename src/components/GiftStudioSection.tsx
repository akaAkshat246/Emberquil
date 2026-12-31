import { useEffect, useRef, useState } from 'react';
import {
  BookmarkCheck,
  Check,
  Copy,
  Download,
  Flower2,
  Link2,
  Mail,
  RotateCcw,
  Shuffle,
  Sparkles,
  Stamp,
  Trash2,
} from 'lucide-react';
import {
  BotanicalWrapId,
  BouquetArrangementId,
  BouquetPlacement,
  RibbonBowStyleId,
  SavedBouquet,
  SavedGreetingCard,
  WaxSealColorId,
  WizardingPassport,
} from '@/src/types/wizarding';
import {
  ARRANGEMENT_STYLES,
  autoArrangePlacements,
  BOTANICAL_STEMS,
  BOUQUET_PRESETS,
  BOUQUET_WRAPS,
  BOW_STYLES,
  CARD_THEMES,
  GREETING_HEADLINES,
} from '@/src/components/BotanicalArtwork';
import { RealBouquetCanvas } from '@/src/components/RealBouquetCanvas';
import { HogwartsWishCard } from '@/src/components/HogwartsWishCard';
import { WAX_SEALS } from '@/src/data/wizardingData';
import { downloadGreetingCardPng, downloadRealBouquetPng } from '@/src/lib/exportCanvas';
import { getBotanicalCutout } from '@/src/lib/botanicalCutouts';
import { ensureGsapPlugins, gsap, prefersReducedMotion } from '@/src/lib/gsapSetup';
import { useAuth } from '@/src/components/AuthContext';
import { createSharedGift } from '@/src/lib/sharedGifts';

interface GiftStudioSectionProps {
  passport: WizardingPassport;
  onSaveBouquet: (bouquet: SavedBouquet) => void;
  onSaveCard: (card: SavedGreetingCard) => void;
}

const DEFAULT_PRESET = BOUQUET_PRESETS[0];

export function GiftStudioSection({
  passport,
  onSaveBouquet,
  onSaveCard,
}: GiftStudioSectionProps) {
  const { user, signInWithGoogle } = useAuth();
  const [tab, setTab] = useState<'bouquet' | 'card'>('bouquet');
  const [bouquetShareUrl, setBouquetShareUrl] = useState<string | null>(null);
  const [cardShareUrl, setCardShareUrl] = useState<string | null>(null);
  const [sharingBouquet, setSharingBouquet] = useState(false);
  const [sharingCard, setSharingCard] = useState(false);
  const [copiedKey, setCopiedKey] = useState<'bouquet' | 'card' | null>(null);

  // Bouquet customization state
  const [placements, setPlacements] = useState<BouquetPlacement[]>(() =>
    autoArrangePlacements(DEFAULT_PRESET.stems, DEFAULT_PRESET.arrangement),
  );
  const [wrap, setWrap] = useState<BotanicalWrapId>(DEFAULT_PRESET.wrap);
  const [ribbon, setRibbon] = useState<WaxSealColorId>(DEFAULT_PRESET.ribbon);
  const [arrangement, setArrangement] = useState<BouquetArrangementId>(DEFAULT_PRESET.arrangement);
  const [bowStyle, setBowStyle] = useState<RibbonBowStyleId>('satin');
  const [tissueLiner, setTissueLiner] = useState(true);
  const [bouquetTitle, setBouquetTitle] = useState(DEFAULT_PRESET.label);
  const [bouquetNote, setBouquetNote] = useState(DEFAULT_PRESET.note);
  const [stemFilter, setStemFilter] = useState<'All' | 'Focal' | 'Spire' | 'Foliage'>('All');
  const [selectedPlacementId, setSelectedPlacementId] = useState<string | null>(null);
  const [exportingBouquet, setExportingBouquet] = useState(false);
  const [stemThumbs, setStemThumbs] = useState<Record<string, string>>({});

  const bouquetStageRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let active = true;
    BOTANICAL_STEMS.forEach((stem) => {
      getBotanicalCutout(stem.photoSrc, stem.tint, Boolean(stem.tightMask)).then((url) => {
        if (!active) return;
        setStemThumbs((prev) => (prev[stem.id] === url ? prev : { ...prev, [stem.id]: url }));
      });
    });
    return () => {
      active = false;
    };
  }, []);

  // Hogwarts Wish Card state
  const [cardView, setCardView] = useState<'envelope' | 'letter'>('letter');
  const [headline, setHeadline] = useState(GREETING_HEADLINES[0]);
  const [recipient, setRecipient] = useState('A Dear Friend');
  const [address, setAddress] = useState('The Great Hall\nHogwarts Castle · Scottish Highlands');
  const [salutation, setSalutation] = useState('Dear');
  const [signoff, setSignoff] = useState('Yours sincerely,');
  const [sender, setSender] = useState(passport.wizardName || 'Hogwarts Student');
  const [cardMessage, setCardMessage] = useState(
    'We are pleased to inform you that the year 2027 awaits—bright with candlelight, brave new chapters, and steadfast friendship. May every door you open lead somewhere extraordinary.',
  );
  const [themeId, setThemeId] = useState<SavedGreetingCard['themeId']>(passport.house ?? 'hogwarts');
  const [inkStyle, setInkStyle] = useState<'emerald' | 'sepia' | 'house'>('emerald');
  const [sealColor, setSealColor] = useState<WaxSealColorId>('crimson');
  const [includeBouquet, setIncludeBouquet] = useState(true);
  const [sealedFeedback, setSealedFeedback] = useState(false);
  const [exportingCard, setExportingCard] = useState(false);

  const sealRef = useRef<HTMLDivElement | null>(null);
  const burstRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setSender(passport.wizardName || 'Hogwarts Student');
  }, [passport.wizardName]);

  // Subtle spring animation when changing bouquet preset/arrangement
  const animateStemsIn = () => {
    ensureGsapPlugins();
    if (!bouquetStageRef.current || prefersReducedMotion()) return;
    gsap.fromTo(
      bouquetStageRef.current.querySelectorAll('[data-real-stem="true"]'),
      { opacity: 0.45, scale: 0.9 },
      { opacity: 1, scale: 1, duration: 0.5, stagger: 0.035, ease: 'power2.out', clearProps: 'scale' },
    );
  };

  const applyPreset = (presetId: string) => {
    const preset = BOUQUET_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setPlacements(autoArrangePlacements(preset.stems, preset.arrangement));
    setWrap(preset.wrap);
    setRibbon(preset.ribbon);
    setArrangement(preset.arrangement);
    setBouquetTitle(preset.label);
    setBouquetNote(preset.note);
    setSelectedPlacementId(null);
    window.setTimeout(animateStemsIn, 30);
  };

  const addStem = (stemId: string) => {
    const spec = BOTANICAL_STEMS.find((s) => s.id === stemId);
    if (!spec) return;
    const maxLayer = placements.reduce((m, p) => Math.max(m, p.layer), 0);
    const jitterX = (Math.random() - 0.5) * 90;
    const jitterY = spec.tall ? -124 + Math.random() * 20 : -88 + Math.random() * 28;
    const next: BouquetPlacement = {
      id: `p-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      stemId,
      x: jitterX,
      y: jitterY,
      rotation: jitterX * 0.28,
      scale: spec.defaultScale,
      layer: maxLayer + 1,
    };
    setPlacements((prev) => [...prev, next]);
    setSelectedPlacementId(next.id);
  };

  const handleMovePlacement = (id: string, dx: number, dy: number) => {
    setPlacements((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              x: Math.max(-145, Math.min(145, p.x + dx)),
              y: Math.max(-185, Math.min(28, p.y + dy)),
            }
          : p,
      ),
    );
  };

  const updateSelected = (patch: Partial<BouquetPlacement>) => {
    if (!selectedPlacementId) return;
    setPlacements((prev) =>
      prev.map((p) => (p.id === selectedPlacementId ? { ...p, ...patch } : p)),
    );
  };

  const duplicateSelected = () => {
    const target = placements.find((p) => p.id === selectedPlacementId);
    if (!target) return;
    const maxLayer = placements.reduce((m, p) => Math.max(m, p.layer), 0);
    const copy: BouquetPlacement = {
      ...target,
      id: `p-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      x: Math.min(130, target.x + 22),
      y: Math.min(20, target.y + 8),
      rotation: target.rotation + 10,
      layer: maxLayer + 1,
    };
    setPlacements((prev) => [...prev, copy]);
    setSelectedPlacementId(copy.id);
  };

  const nudgeLayer = (dir: 1 | -1) => {
    if (!selectedPlacementId) return;
    setPlacements((prev) => {
      const sorted = [...prev].sort((a, b) => a.layer - b.layer);
      const idx = sorted.findIndex((p) => p.id === selectedPlacementId);
      const swapIdx = idx + dir;
      if (idx === -1 || swapIdx < 0 || swapIdx >= sorted.length) return prev;
      const aLayer = sorted[idx].layer;
      sorted[idx] = { ...sorted[idx], layer: sorted[swapIdx].layer };
      sorted[swapIdx] = { ...sorted[swapIdx], layer: aLayer };
      return sorted;
    });
  };

  const removeSelected = () => {
    if (!selectedPlacementId) return;
    setPlacements((prev) => prev.filter((p) => p.id !== selectedPlacementId));
    setSelectedPlacementId(null);
  };

  const removeLastStem = () => {
    setPlacements((prev) => prev.slice(0, -1));
    setSelectedPlacementId(null);
  };

  const handleAutoArrange = (style: BouquetArrangementId = arrangement) => {
    setArrangement(style);
    setPlacements((prev) => autoArrangePlacements(prev.map((p) => p.stemId), style));
    setSelectedPlacementId(null);
    window.setTimeout(animateStemsIn, 30);
  };

  const shuffleBouquet = () => {
    const pool = [...BOTANICAL_STEMS].sort(() => Math.random() - 0.5);
    const chosen = [
      'eucalyptus-holly',
      ...pool.slice(0, 6).map((s) => s.id),
    ];
    setPlacements(autoArrangePlacements(chosen, arrangement));
    setSelectedPlacementId(null);
    window.setTimeout(animateStemsIn, 30);
  };

  const handleStampSeal = () => {
    setSealedFeedback(true);
    window.setTimeout(() => setSealedFeedback(false), 1800);
    if (!prefersReducedMotion() && sealRef.current) {
      gsap.fromTo(
        sealRef.current,
        { scale: 1.48, rotation: -10 },
        { scale: 1, rotation: 0, duration: 0.52, ease: 'back.out(2.2)' },
      );
    }
    if (!prefersReducedMotion() && burstRef.current) {
      const dots = burstRef.current.querySelectorAll('[data-burst-dot]');
      gsap.fromTo(
        dots,
        { x: 0, y: 0, opacity: 1, scale: 1 },
        {
          x: (i: number) => Math.cos((i / dots.length) * Math.PI * 2) * 58,
          y: (i: number) => Math.sin((i / dots.length) * Math.PI * 2) * 58,
          opacity: 0,
          scale: 0.35,
          duration: 0.72,
          ease: 'power2.out',
        },
      );
    }
  };

  const handleSaveBouquet = () => {
    const bouquet: SavedBouquet = {
      id: `bq-${Date.now()}`,
      title: bouquetTitle.trim() || 'Winter 2027 Bouquet',
      stems: placements.map((p) => p.stemId),
      wrap,
      ribbon,
      note: bouquetNote.trim(),
      createdAt: new Date().toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
      arrangement,
      bowStyle,
      tissueLiner,
      placements,
    };
    onSaveBouquet(bouquet);
  };

  const handleDownloadBouquet = async () => {
    setExportingBouquet(true);
    await downloadRealBouquetPng({
      placements,
      wrap,
      ribbon,
      bowStyle,
      tissueLiner,
      title: bouquetTitle,
      note: bouquetNote,
    });
    setExportingBouquet(false);
  };

  const handleSaveCard = () => {
    const card: SavedGreetingCard = {
      id: `card-${Date.now()}`,
      headline,
      recipient: recipient.trim() || 'Dear Friend',
      sender: sender.trim() || 'Hogwarts Student',
      message: cardMessage.trim(),
      themeId,
      sealColor,
      includeBouquet,
      createdAt: new Date().toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
      address: address.trim(),
      salutation,
      signoff,
      inkStyle,
    };
    onSaveCard(card);
  };

  const handleDownloadCard = async () => {
    setExportingCard(true);
    await downloadGreetingCardPng(
      {
        headline,
        recipient,
        sender,
        message: cardMessage,
        themeId,
        sealColor,
        includeBouquet,
        salutation,
        signoff,
        inkStyle,
      },
      {
        placements,
        wrap,
        ribbon,
        bowStyle,
        tissueLiner,
      },
    );
    setExportingCard(false);
  };

  const handleShareBouquet = async () => {
    if (placements.length === 0) return;
    if (!user) {
      await signInWithGoogle();
      return;
    }
    setSharingBouquet(true);
    try {
      const res = await createSharedGift({
        kind: 'bouquet',
        title: bouquetTitle.trim() || 'Hand-Tied 2027 Bouquet',
        senderName: sender.trim() || user.displayName || 'Hogwarts Student',
        recipientName: recipient.trim() || 'A Dear Friend',
        sealColor: ribbon,
        payload: {
          placements,
          wrap,
          ribbon,
          bowStyle,
          tissueLiner,
          title: bouquetTitle.trim() || 'Hand-Tied 2027 Bouquet',
          note: bouquetNote.trim(),
        },
      });
      setBouquetShareUrl(res.url);
      navigator.clipboard?.writeText(res.url).catch(() => {});
      setCopiedKey('bouquet');
      window.setTimeout(() => setCopiedKey(null), 1800);
    } finally {
      setSharingBouquet(false);
    }
  };

  const handleShareCard = async () => {
    if (!user) {
      await signInWithGoogle();
      return;
    }
    setSharingCard(true);
    try {
      const res = await createSharedGift({
        kind: 'card',
        title: headline,
        senderName: sender.trim() || user.displayName || 'Hogwarts Student',
        recipientName: recipient.trim() || 'A Dear Friend',
        sealColor,
        payload: {
          headline,
          recipient,
          sender,
          message: cardMessage,
          address: address.trim(),
          salutation,
          signoff,
          themeId,
          inkStyle,
          sealColor,
          includeBouquet,
          bouquet: includeBouquet
            ? {
                placements,
                wrap,
                ribbon,
                bowStyle,
                tissueLiner,
                title: bouquetTitle,
                note: bouquetNote,
              }
            : undefined,
        },
      });
      setCardShareUrl(res.url);
      navigator.clipboard?.writeText(res.url).catch(() => {});
      setCopiedKey('card');
      window.setTimeout(() => setCopiedKey(null), 1800);
    } finally {
      setSharingCard(false);
    }
  };

  const selectedPlacement = placements.find((p) => p.id === selectedPlacementId) ?? null;
  const selectedSpec = selectedPlacement
    ? BOTANICAL_STEMS.find((s) => s.id === selectedPlacement.stemId)
    : null;
  const visibleStems =
    stemFilter === 'All'
      ? BOTANICAL_STEMS
      : BOTANICAL_STEMS.filter((s) => s.category === stemFilter);

  return (
    <section id="studio" className="relative z-20 bg-transparent py-10 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div data-reveal className="mx-auto max-w-3xl text-center">
          <p className="text-[11px] font-medium tracking-[0.26em] text-[#D4B06A] uppercase">
            Greenhouse &amp; Stationery Atelier
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-[0.05em] text-[#F4F1EA] sm:text-5xl">
            Bouquet &amp; Hogwarts Wish Card
          </h2>
          <p className="mt-4 font-serif text-lg text-[#C6C9D8]">
            Arrange real studio-photographed flowers by hand, customize wraps and ribbons, and seal a parchment Hogwarts acceptance-style wish card for 2027.
          </p>

          {/* Studio Mode Tabs */}
          <div className="glass-pill mt-8 inline-flex max-w-full flex-wrap justify-center rounded-2xl p-1.5 sm:mt-9 sm:rounded-full">
            <button
              type="button"
              onClick={() => setTab('bouquet')}
              className={`inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-full px-3.5 py-2 font-display text-[11px] font-semibold tracking-[0.12em] uppercase transition-all sm:px-5 sm:py-2.5 sm:text-xs sm:tracking-[0.14em] ${
                tab === 'bouquet'
                  ? 'bg-[#D4B06A] text-[#090B12] shadow-md'
                  : 'text-[#C6C4BE] hover:text-[#E6C782]'
              }`}
            >
              <Flower2 className="h-4 w-4" />
              <span>Bouquet Workshop</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('card')}
              className={`inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-full px-3.5 py-2 font-display text-[11px] font-semibold tracking-[0.12em] uppercase transition-all sm:px-5 sm:py-2.5 sm:text-xs sm:tracking-[0.14em] ${
                tab === 'card'
                  ? 'bg-[#D4B06A] text-[#090B12] shadow-md'
                  : 'text-[#C6C4BE] hover:text-[#E6C782]'
              }`}
            >
              <Mail className="h-4 w-4" />
              <span>Hogwarts Wish Card</span>
            </button>
          </div>
        </div>

        {/* Bouquet Workshop Tab */}
        {tab === 'bouquet' && (
          <div className="mt-12 grid gap-8 lg:grid-cols-[1.06fr_1fr] lg:items-start">
            {/* Live Photorealistic Bouquet Stage */}
            <div className="glass-panel rounded-3xl p-5 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] tracking-[0.18em] text-[#9EA1AE] uppercase">
                <span>Drag any stem to arrange</span>
                <span className="tabular-nums">
                  {placements.length} {placements.length === 1 ? 'Stem' : 'Stems'}
                </span>
              </div>

              <div ref={bouquetStageRef} className="mt-4 flex justify-center">
                <RealBouquetCanvas
                  placements={placements}
                  wrap={wrap}
                  ribbon={ribbon}
                  bowStyle={bowStyle}
                  tissueLiner={tissueLiner}
                  title={bouquetTitle}
                  note={bouquetNote}
                  selectedId={selectedPlacementId}
                  onSelectPlacement={setSelectedPlacementId}
                  onMovePlacement={handleMovePlacement}
                />
              </div>

              {/* Selected Stem Fine-Tune Controls */}
              {selectedPlacement && selectedSpec && (
                <div className="glass-card mt-4 rounded-2xl border-[#D4B06A]/35 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: selectedSpec.color }}
                      />
                      <span className="font-display text-xs font-semibold tracking-[0.08em] text-[#F4F1EA]">
                        {selectedSpec.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => nudgeLayer(1)}
                        title="Bring forward"
                        className="cursor-pointer rounded-lg border border-[#D4B06A]/25 px-2.5 py-1 text-[10px] font-medium tracking-[0.12em] text-[#E6C782] uppercase hover:border-[#D4B06A]"
                      >
                        Front
                      </button>
                      <button
                        type="button"
                        onClick={() => nudgeLayer(-1)}
                        title="Send back"
                        className="cursor-pointer rounded-lg border border-[#D4B06A]/25 px-2.5 py-1 text-[10px] font-medium tracking-[0.12em] text-[#E6C782] uppercase hover:border-[#D4B06A]"
                      >
                        Back
                      </button>
                      <button
                        type="button"
                        onClick={duplicateSelected}
                        title="Duplicate stem"
                        className="cursor-pointer rounded-lg border border-[#D4B06A]/25 p-1.5 text-[#E6C782] hover:border-[#D4B06A]"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={removeSelected}
                        title="Remove stem"
                        className="cursor-pointer rounded-lg border border-[#C54A3D]/45 p-1.5 text-[#E39A94] hover:border-[#C54A3D]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="mt-3 grid gap-4 sm:grid-cols-2">
                    <label className="text-[11px] text-[#B8BAC6]">
                      <span className="flex justify-between">
                        <span>Tilt Angle</span>
                        <span className="tabular-nums text-[#E6C782]">
                          {Math.round(selectedPlacement.rotation)}°
                        </span>
                      </span>
                      <input
                        type="range"
                        min={-70}
                        max={70}
                        value={selectedPlacement.rotation}
                        onChange={(e) => updateSelected({ rotation: Number(e.target.value) })}
                        className="mt-1.5 w-full accent-[#D4B06A]"
                      />
                    </label>
                    <label className="text-[11px] text-[#B8BAC6]">
                      <span className="flex justify-between">
                        <span>Stem Scale</span>
                        <span className="tabular-nums text-[#E6C782]">
                          {Math.round(selectedPlacement.scale * 100)}%
                        </span>
                      </span>
                      <input
                        type="range"
                        min={0.65}
                        max={1.45}
                        step={0.02}
                        value={selectedPlacement.scale}
                        onChange={(e) => updateSelected({ scale: Number(e.target.value) })}
                        className="mt-1.5 w-full accent-[#D4B06A]"
                      />
                    </label>
                  </div>
                </div>
              )}

              <div className="gilt-rule my-5" />
              <div className="flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => handleAutoArrange(arrangement)}
                  disabled={placements.length === 0}
                  className="glass-pill inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2.5 font-display text-[11px] font-semibold tracking-[0.14em] text-[#E6C782] uppercase hover:bg-[#161B2E] disabled:opacity-45"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Auto-Arrange</span>
                </button>
                <button
                  type="button"
                  onClick={handleSaveBouquet}
                  disabled={placements.length === 0}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#D4B06A] px-5 py-2.5 font-display text-[11px] font-semibold tracking-[0.16em] text-[#090B12] uppercase transition-colors hover:bg-[#E6C782] disabled:opacity-45"
                >
                  <BookmarkCheck className="h-3.5 w-3.5" />
                  <span>Save Bouquet</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadBouquet}
                  disabled={placements.length === 0 || exportingBouquet}
                  className="glass-pill inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2.5 font-display text-[11px] font-semibold tracking-[0.14em] text-[#E6C782] uppercase hover:bg-[#161B2E] disabled:opacity-45"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>{exportingBouquet ? 'Exporting...' : 'Download PNG'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleShareBouquet}
                  disabled={placements.length === 0 || sharingBouquet}
                  className="glass-pill inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2.5 font-display text-[11px] font-semibold tracking-[0.14em] text-[#F4F1EA] uppercase hover:border-[#D4B06A] disabled:opacity-45"
                >
                  {copiedKey === 'bouquet' ? <Check className="h-3.5 w-3.5 text-[#54A87F]" /> : <Link2 className="h-3.5 w-3.5 text-[#D4B06A]" />}
                  <span>
                    {copiedKey === 'bouquet'
                      ? 'Link Copied'
                      : sharingBouquet
                        ? 'Sealing…'
                        : user
                          ? 'Share Link'
                          : 'Sign In & Share'}
                  </span>
                </button>
              </div>
              {bouquetShareUrl && (
                <div className="mt-3 flex items-center justify-between gap-2 rounded-2xl border border-[#54A87F]/45 bg-[#12261F]/80 px-4 py-2.5 text-[11px] text-[#D5F2E4] backdrop-blur-md">
                  <span className="truncate">{bouquetShareUrl}</span>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(bouquetShareUrl).catch(() => {});
                      setCopiedKey('bouquet');
                      window.setTimeout(() => setCopiedKey(null), 1600);
                    }}
                    className="shrink-0 cursor-pointer font-semibold text-[#A4E4C4]"
                  >
                    Copy
                  </button>
                </div>
              )}
            </div>

            {/* Bouquet Customization Controls */}
            <div className="glass-panel space-y-6 rounded-3xl p-6 sm:p-7">
              {/* Quick Curated Presets */}
              <div>
                <p className="mb-2.5 text-[11px] font-medium tracking-[0.22em] text-[#D4B06A] uppercase">
                  Curated Presets
                </p>
                <div className="flex flex-wrap gap-2">
                  {BOUQUET_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => applyPreset(preset.id)}
                      className="glass-pill cursor-pointer whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs text-[#E6E3DC] transition-colors hover:border-[#D4B06A] hover:text-[#E6C782]"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Add Real Botanical Stems */}
              <div>
                <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[11px] font-medium tracking-[0.22em] text-[#D4B06A] uppercase">
                    Add Flowers &amp; Foliage
                  </p>
                  <div className="flex items-center gap-3 text-[11px] text-[#B8BAC6]">
                    <button
                      type="button"
                      onClick={shuffleBouquet}
                      className="inline-flex cursor-pointer items-center gap-1 hover:text-[#E6C782]"
                    >
                      <Shuffle className="h-3 w-3" />
                      Shuffle
                    </button>
                    <button
                      type="button"
                      onClick={removeLastStem}
                      className="inline-flex cursor-pointer items-center gap-1 hover:text-[#E6C782]"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Undo
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPlacements([]);
                        setSelectedPlacementId(null);
                      }}
                      className="inline-flex cursor-pointer items-center gap-1 hover:text-[#E39A94]"
                    >
                      <Trash2 className="h-3 w-3" />
                      Clear
                    </button>
                  </div>
                </div>

                {/* Filter buttons */}
                <div className="mb-3 flex gap-1.5">
                  {(['All', 'Focal', 'Spire', 'Foliage'] as const).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setStemFilter(cat)}
                      className={`cursor-pointer rounded-full border px-3 py-1 text-[11px] transition-colors ${
                        stemFilter === cat
                          ? 'border-[#D4B06A] bg-[#D4B06A] text-[#090B12]'
                          : 'glass-pill text-[#B8BAC6] hover:border-[#D4B06A]/45'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {visibleStems.map((stem) => (
                    <button
                      key={stem.id}
                      type="button"
                      onClick={() => addStem(stem.id)}
                      className="glass-card flex cursor-pointer items-center gap-2.5 rounded-2xl px-3 py-2.5 text-left transition-all hover:-translate-y-0.5 hover:border-[#D4B06A]/60 hover:bg-[#192038]/80"
                    >
                      <div className="flex h-10 w-9 shrink-0 items-center justify-center rounded-xl bg-[#1A2033]/80 p-0.5">
                        <img
                          src={stemThumbs[stem.id] ?? stem.photoSrc}
                          alt={stem.name}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-contain"
                        />
                      </div>
                      <span className="min-w-0">
                        <span className="block truncate text-xs font-medium text-[#F4F1EA]">
                          {stem.name}
                        </span>
                        <span className="block truncate text-[10px] text-[#9EA1AE]">
                          {stem.meaning} · {stem.category}
                        </span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Arrangement Style */}
              <div>
                <p className="mb-2 text-[11px] font-medium tracking-[0.22em] text-[#D4B06A] uppercase">
                  Silhouette
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {ARRANGEMENT_STYLES.map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => handleAutoArrange(st.id)}
                      className={`cursor-pointer rounded-2xl border px-3 py-2.5 text-left transition-all ${
                        arrangement === st.id
                          ? 'border-[#D4B06A] bg-[#192038]/85 text-[#F4F1EA]'
                          : 'glass-card text-[#B8BAC6] hover:border-[#D4B06A]/45'
                      }`}
                    >
                      <span className="block text-xs font-medium">{st.label}</span>
                      <span className="block truncate text-[10px] text-[#8E92A4]">{st.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Wrap Paper & Tissue Liner */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-[11px] font-medium tracking-[0.22em] text-[#D4B06A] uppercase">
                    Paper Wrap
                  </p>
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#C6C4BE]">
                    <input
                      type="checkbox"
                      checked={tissueLiner}
                      onChange={(e) => setTissueLiner(e.target.checked)}
                      className="accent-[#D4B06A]"
                    />
                    Ivory Tissue Liner
                  </label>
                </div>
                <div className="flex flex-wrap gap-2">
                  {BOUQUET_WRAPS.map((w) => (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => setWrap(w.id)}
                      className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs transition-all ${
                        wrap === w.id
                          ? 'border-[#D4B06A] bg-[#192038]/85 text-[#F4F1EA]'
                          : 'glass-pill text-[#B8BAC6] hover:border-[#D4B06A]/45'
                      }`}
                    >
                      <span
                        className="h-3 w-3 rounded-full border border-white/25"
                        style={{ backgroundColor: w.fill }}
                      />
                      <span>{w.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Ribbon Color & Bow Style */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="mb-2 text-[11px] font-medium tracking-[0.22em] text-[#D4B06A] uppercase">
                    Ribbon Colour
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {WAX_SEALS.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setRibbon(s.id)}
                        title={s.label}
                        className={`h-7 w-7 cursor-pointer rounded-full border-2 transition-transform hover:scale-105 ${
                          ribbon === s.id ? 'border-[#F4F1EA]' : 'border-transparent'
                        }`}
                        style={{ backgroundColor: s.hex }}
                        aria-label={s.label}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-[11px] font-medium tracking-[0.22em] text-[#D4B06A] uppercase">
                    Bow Style
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {BOW_STYLES.map((b) => (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => setBowStyle(b.id)}
                        className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs transition-colors ${
                          bowStyle === b.id
                            ? 'border-[#D4B06A] bg-[#192038]/85 text-[#F4F1EA]'
                            : 'glass-pill text-[#B8BAC6]'
                        }`}
                      >
                        {b.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Gift Tag Title & Note + From / To */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-[11px] tracking-[0.2em] text-[#D4B06A] uppercase">
                    Your Name (From)
                  </label>
                  <input
                    type="text"
                    value={sender}
                    onChange={(e) => setSender(e.target.value)}
                    placeholder="Your name"
                    maxLength={40}
                    className="glass-input w-full rounded-xl px-3.5 py-2 text-sm text-[#F4F1EA] outline-none focus:border-[#D4B06A]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[11px] tracking-[0.2em] text-[#D4B06A] uppercase">
                    Sending To (Recipient)
                  </label>
                  <input
                    type="text"
                    value={recipient}
                    onChange={(e) => setRecipient(e.target.value)}
                    placeholder="Recipient's name"
                    maxLength={40}
                    className="glass-input w-full rounded-xl px-3.5 py-2 text-sm text-[#F4F1EA] outline-none focus:border-[#D4B06A]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[11px] tracking-[0.2em] text-[#D4B06A] uppercase">
                    Tag Title
                  </label>
                  <input
                    type="text"
                    value={bouquetTitle}
                    onChange={(e) => setBouquetTitle(e.target.value)}
                    maxLength={40}
                    className="glass-input w-full rounded-xl px-3.5 py-2 text-sm text-[#F4F1EA] outline-none focus:border-[#D4B06A]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[11px] tracking-[0.2em] text-[#D4B06A] uppercase">
                    Tag Note
                  </label>
                  <input
                    type="text"
                    value={bouquetNote}
                    onChange={(e) => setBouquetNote(e.target.value)}
                    maxLength={80}
                    className="glass-input w-full rounded-xl px-3.5 py-2 text-sm text-[#F4F1EA] outline-none focus:border-[#D4B06A]"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Hogwarts Wish Card Tab */}
        {tab === 'card' && (
          <div className="mt-12 grid gap-10 lg:grid-cols-[1.18fr_1fr] lg:items-start">
            {/* Live Hogwarts Envelope / Acceptance Letter */}
            <div className="flex flex-col items-center">
              <HogwartsWishCard
                themeId={themeId}
                headline={headline}
                recipient={recipient}
                address={address}
                salutation={salutation}
                message={cardMessage}
                signoff={signoff}
                sender={sender}
                sealColor={sealColor}
                inkStyle={inkStyle}
                includeBouquet={includeBouquet}
                bouquetPlacements={placements}
                bouquetWrap={wrap}
                bouquetRibbon={ribbon}
                bouquetBowStyle={bowStyle}
                bouquetTissue={tissueLiner}
                viewMode={cardView}
                onToggleView={() => setCardView((v) => (v === 'envelope' ? 'letter' : 'envelope'))}
                sealRef={sealRef}
                burstRef={burstRef}
              />

              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setCardView((v) => (v === 'envelope' ? 'letter' : 'envelope'))}
                  className="glass-pill cursor-pointer rounded-full px-4 py-2.5 font-display text-[11px] font-semibold tracking-[0.16em] text-[#E6C782] uppercase hover:bg-[#161B2E]"
                >
                  {cardView === 'envelope' ? 'Open Letter' : 'Seal in Envelope'}
                </button>
                <button
                  type="button"
                  onClick={handleStampSeal}
                  className="glass-pill inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2.5 font-display text-[11px] font-semibold tracking-[0.16em] text-[#F4F1EA] uppercase hover:border-[#D4B06A]"
                >
                  <Stamp className="h-3.5 w-3.5 text-[#D4B06A]" />
                  <span>{sealedFeedback ? 'Wax Sealed' : 'Stamp Wax Seal'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleSaveCard}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#D4B06A] px-5 py-2.5 font-display text-[11px] font-semibold tracking-[0.16em] text-[#090B12] uppercase hover:bg-[#E6C782]"
                >
                  <BookmarkCheck className="h-3.5 w-3.5" />
                  <span>Save Card</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadCard}
                  disabled={exportingCard}
                  className="glass-pill inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2.5 font-display text-[11px] font-semibold tracking-[0.16em] text-[#E6C782] uppercase hover:bg-[#161B2E] disabled:opacity-45"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>{exportingCard ? 'Exporting...' : 'Download PNG'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleShareCard}
                  disabled={sharingCard}
                  className="glass-pill inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2.5 font-display text-[11px] font-semibold tracking-[0.14em] text-[#F4F1EA] uppercase hover:border-[#D4B06A] disabled:opacity-45"
                >
                  {copiedKey === 'card' ? <Check className="h-3.5 w-3.5 text-[#54A87F]" /> : <Link2 className="h-3.5 w-3.5 text-[#D4B06A]" />}
                  <span>
                    {copiedKey === 'card'
                      ? 'Link Copied'
                      : sharingCard
                        ? 'Sealing…'
                        : user
                          ? 'Share Link'
                          : 'Sign In & Share'}
                  </span>
                </button>
              </div>
              {cardShareUrl && (
                <div className="mt-3 flex w-full max-w-md items-center justify-between gap-2 rounded-2xl border border-[#54A87F]/45 bg-[#12261F]/80 px-4 py-2.5 text-[11px] text-[#D5F2E4] backdrop-blur-md">
                  <span className="truncate">{cardShareUrl}</span>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(cardShareUrl).catch(() => {});
                      setCopiedKey('card');
                      window.setTimeout(() => setCopiedKey(null), 1600);
                    }}
                    className="shrink-0 cursor-pointer font-semibold text-[#A4E4C4]"
                  >
                    Copy
                  </button>
                </div>
              )}
            </div>

            {/* Hogwarts Card Controls */}
            <div className="glass-panel space-y-5 rounded-3xl p-6 sm:p-7">
              <div>
                <p className="mb-2 text-[11px] font-medium tracking-[0.22em] text-[#D4B06A] uppercase">
                  House Stationery &amp; Crest Border
                </p>
                <div className="flex flex-wrap gap-2">
                  {CARD_THEMES.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setThemeId(t.id)}
                      className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs transition-colors ${
                        themeId === t.id
                          ? 'border-[#D4B06A] bg-[#1A2138]/85 text-[#F4F1EA]'
                          : 'glass-pill text-[#B8BAC6] hover:border-[#D4B06A]/45'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-2 text-[11px] font-medium tracking-[0.22em] text-[#D4B06A] uppercase">
                  Ink Colour
                </p>
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: 'emerald' as const, label: 'Emerald Ink (Classic)' },
                    { id: 'sepia' as const, label: 'Sepia Quill' },
                    { id: 'house' as const, label: 'House Ink' },
                  ].map((ink) => (
                    <button
                      key={ink.id}
                      type="button"
                      onClick={() => setInkStyle(ink.id)}
                      className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs transition-colors ${
                        inkStyle === ink.id
                          ? 'border-[#D4B06A] bg-[#1A2138]/85 text-[#E6C782]'
                          : 'glass-pill text-[#B8BAC6]'
                      }`}
                    >
                      {ink.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-2 text-[11px] font-medium tracking-[0.22em] text-[#D4B06A] uppercase">
                  Letter Headline
                </p>
                <div className="flex flex-wrap gap-2">
                  {GREETING_HEADLINES.map((h) => (
                    <button
                      key={h}
                      type="button"
                      onClick={() => setHeadline(h)}
                      className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs transition-colors ${
                        headline === h
                          ? 'border-[#D4B06A] bg-[#1A2138]/85 text-[#E6C782]'
                          : 'glass-pill text-[#B8BAC6]'
                      }`}
                    >
                      {h}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-[110px_1fr]">
                <div>
                  <label className="mb-1.5 block text-[11px] tracking-[0.2em] text-[#D4B06A] uppercase">
                    Salutation
                  </label>
                  <select
                    value={salutation}
                    onChange={(e) => setSalutation(e.target.value)}
                    className="glass-input w-full rounded-xl px-2.5 py-2 text-sm text-[#F4F1EA] outline-none focus:border-[#D4B06A]"
                  >
                    <option value="Dear">Dear</option>
                    <option value="Dearest">Dearest</option>
                    <option value="My Dear">My Dear</option>
                    <option value="To">To</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-[11px] tracking-[0.2em] text-[#D4B06A] uppercase">
                    Recipient
                  </label>
                  <input
                    type="text"
                    value={recipient}
                    onChange={(e) => setRecipient(e.target.value)}
                    maxLength={40}
                    className="glass-input w-full rounded-xl px-3.5 py-2 text-sm text-[#F4F1EA] outline-none focus:border-[#D4B06A]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] tracking-[0.2em] text-[#D4B06A] uppercase">
                  Owl-Post Envelope Address
                </label>
                <textarea
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  maxLength={90}
                  className="glass-input w-full resize-none rounded-xl px-3.5 py-2 text-sm text-[#F4F1EA] outline-none focus:border-[#D4B06A]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] tracking-[0.2em] text-[#D4B06A] uppercase">
                  New Year 2027 Wish
                </label>
                <textarea
                  rows={3}
                  value={cardMessage}
                  onChange={(e) => setCardMessage(e.target.value)}
                  maxLength={280}
                  className="glass-input w-full resize-none rounded-xl px-3.5 py-2.5 text-sm text-[#F4F1EA] outline-none focus:border-[#D4B06A]"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-[11px] tracking-[0.2em] text-[#D4B06A] uppercase">
                    Sign-off
                  </label>
                  <select
                    value={signoff}
                    onChange={(e) => setSignoff(e.target.value)}
                    className="glass-input w-full rounded-xl px-2.5 py-2 text-sm text-[#F4F1EA] outline-none focus:border-[#D4B06A]"
                  >
                    <option value="Yours sincerely,">Yours sincerely,</option>
                    <option value="With warmest wishes,">With warmest wishes,</option>
                    <option value="Ever faithfully,">Ever faithfully,</option>
                    <option value="From the Great Hall,">From the Great Hall,</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-[11px] tracking-[0.2em] text-[#D4B06A] uppercase">
                    Signed By
                  </label>
                  <input
                    type="text"
                    value={sender}
                    onChange={(e) => setSender(e.target.value)}
                    maxLength={36}
                    className="glass-input w-full rounded-xl px-3.5 py-2 text-sm text-[#F4F1EA] outline-none focus:border-[#D4B06A]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] tracking-[0.16em] text-[#9EA1AE] uppercase">Seal</span>
                  {WAX_SEALS.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSealColor(s.id)}
                      title={s.label}
                      className={`h-7 w-7 cursor-pointer rounded-full border-2 ${
                        sealColor === s.id ? 'border-[#F4F1EA]' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: s.hex }}
                      aria-label={s.label}
                    />
                  ))}
                </div>

                <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#C6C4BE]">
                  <input
                    type="checkbox"
                    checked={includeBouquet}
                    onChange={(e) => setIncludeBouquet(e.target.checked)}
                    className="accent-[#D4B06A]"
                  />
                  Attach My Bouquet
                </label>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
