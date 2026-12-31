import { useEffect, useRef, useState } from 'react';
import { Download, Smartphone, Volume2, VolumeX, X } from 'lucide-react';
import {
  BouquetGiftPayload,
  CardGiftPayload,
  fetchSharedGift,
  HowlerGiftPayload,
  OwleryGiftPayload,
  SharedGiftRecord,
} from '@/src/lib/sharedGifts';
import { RealisticWaxSeal } from '@/src/components/HogwartsMarks';
import { RealBouquetCanvas } from '@/src/components/RealBouquetCanvas';
import { HogwartsWishCard } from '@/src/components/HogwartsWishCard';
import { REAL_BOTANICAL_SOURCES } from '@/src/lib/botanicalCutouts';
import { downloadGreetingCardPng, downloadRealBouquetPng } from '@/src/lib/exportCanvas';
import { useShakeToUnseal } from '@/src/lib/useShakeToUnseal';
import { ensureGsapPlugins, gsap, prefersReducedMotion } from '@/src/lib/gsapSetup';

interface SharedGiftViewerModalProps {
  giftId: string;
  onClose: () => void;
}

function playHowlerHorn() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(190, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(320, ctx.currentTime + 0.18);
    osc.frequency.exponentialRampToValueAtTime(145, ctx.currentTime + 0.62);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.66);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.67);
  } catch {
    // Ignore blocked audio
  }
}

export function SharedGiftViewerModal({ giftId, onClose }: SharedGiftViewerModalProps) {
  const [loading, setLoading] = useState(true);
  const [gift, setGift] = useState<SharedGiftRecord | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [opened, setOpened] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [cardView, setCardView] = useState<'envelope' | 'letter'>('letter');

  const envRef = useRef<HTMLDivElement | null>(null);
  const sealBtnRef = useRef<HTMLDivElement | null>(null);
  const burstRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const cardSealRef = useRef<HTMLDivElement | null>(null);
  const cardBurstRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    fetchSharedGift(giftId)
      .then((rec) => {
        if (!active) return;
        if (!rec) setError('We could not find this gift link — it may have been removed.');
        else setGift(rec);
      })
      .catch(() => {
        if (active) setError('Unable to open this shared gift right now.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [giftId]);

  const unsealGift = () => {
    if (opened || !gift) return;
    if (gift.kind === 'howler' && soundOn) playHowlerHorn();

    if (prefersReducedMotion()) {
      setOpened(true);
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => setOpened(true),
    });
    if (sealBtnRef.current) {
      tl.to(
        sealBtnRef.current,
        { scale: 1.32, rotation: -12, opacity: 0, duration: 0.34, ease: 'back.in(1.8)' },
        0,
      );
    }
    if (burstRef.current) {
      const dots = burstRef.current.querySelectorAll('[data-unseal-spark]');
      tl.fromTo(
        dots,
        { x: 0, y: 0, scale: 1, opacity: 1 },
        {
          x: (i: number) => Math.cos((i / dots.length) * Math.PI * 2) * 86,
          y: (i: number) => Math.sin((i / dots.length) * Math.PI * 2) * 86,
          scale: 0.25,
          opacity: 0,
          duration: 0.56,
          ease: 'power2.out',
        },
        0.04,
      );
    }
    if (envRef.current) {
      tl.to(envRef.current, { y: -12, opacity: 0.2, scale: 0.96, duration: 0.35 }, 0.2);
    }
  };

  const { motionSupported, needsPermission, enableMotion } = useShakeToUnseal({
    enabled: Boolean(gift && !opened),
    onShake: unsealGift,
  });

  // Animate sealed Howler tremble + opened gift unfold
  useEffect(() => {
    ensureGsapPlugins();
    if (!gift || prefersReducedMotion()) return;
    if (!opened && gift.kind === 'howler' && envRef.current) {
      const ctx = gsap.context(() => {
        gsap.to(envRef.current, {
          rotation: 3.2,
          x: 4,
          duration: 0.08,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      }, envRef);
      return () => ctx.revert();
    }
    if (opened && contentRef.current) {
      const ctx = gsap.context(() => {
        gsap.from(contentRef.current, {
          y: 26,
          opacity: 0,
          scale: 0.94,
          duration: 0.65,
          ease: 'power3.out',
        });
        if (gift.kind === 'howler') {
          gsap.from('[data-shared-word]', {
            scale: 2.1,
            opacity: 0,
            y: 22,
            rotation: (i: number) => (i % 2 === 0 ? -7 : 7),
            duration: 0.42,
            stagger: 0.08,
            ease: 'back.out(2)',
          });
        }
      }, contentRef);
      return () => ctx.revert();
    }
  }, [gift, opened]);

  const parsedPayload = (() => {
    if (!gift) return null;
    try {
      return JSON.parse(gift.payloadJson);
    } catch {
      return null;
    }
  })();

  const isHowler = gift?.kind === 'howler';

  const handleDownloadBouquet = async (payload: BouquetGiftPayload) => {
    setExporting(true);
    await downloadRealBouquetPng(payload);
    setExporting(false);
  };

  const handleDownloadCard = async (payload: CardGiftPayload) => {
    setExporting(true);
    await downloadGreetingCardPng(
      {
        headline: payload.headline,
        recipient: payload.recipient,
        sender: payload.sender,
        message: payload.message,
        themeId: payload.themeId,
        sealColor: payload.sealColor,
        includeBouquet: payload.includeBouquet,
        salutation: payload.salutation,
        signoff: payload.signoff,
        inkStyle: payload.inkStyle,
      },
      payload.bouquet
        ? {
            placements: payload.bouquet.placements,
            wrap: payload.bouquet.wrap,
            ribbon: payload.bouquet.ribbon,
            bowStyle: payload.bouquet.bowStyle,
            tissueLiner: payload.bouquet.tissueLiner,
          }
        : undefined,
    );
    setExporting(false);
  };

  const kindLabel =
    gift?.kind === 'howler'
      ? 'A Screaming Howler'
      : gift?.kind === 'bouquet'
        ? 'A Hand-Tied Bouquet'
        : gift?.kind === 'card'
          ? 'A Sealed Hogwarts Card'
          : 'An Owlery Dispatch';

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  return (
    <div
      className={`fixed inset-0 z-50 overflow-y-auto overscroll-contain backdrop-blur-sm ${
        isHowler ? 'bg-[#120406]/92' : 'bg-[#06080F]/90'
      }`}
      style={{ WebkitOverflowScrolling: 'touch' }}
      onClick={onClose}
    >
      <div className="flex min-h-full items-center justify-center p-3 sm:p-6">
        <div
          className={`animate-modal-in my-auto w-full max-w-2xl rounded-3xl border p-5 shadow-2xl backdrop-blur-xl sm:p-9 ${
            isHowler
              ? 'border-[#C83737]/55 bg-[#1B090C]/85'
              : 'glass-modal'
          }`}
          onClick={(e) => e.stopPropagation()}
        >
        <div className="flex items-start justify-between gap-4">
          <p
            className={`text-[11px] font-medium tracking-[0.24em] uppercase ${
              isHowler ? 'text-[#F18F85]' : 'text-[#D4B06A]'
            }`}
          >
            {gift ? `${kindLabel} · From ${gift.senderName}` : 'Emberquill Parcel'}
          </p>
          <div className="flex items-center gap-3">
            {isHowler && (
              <button
                type="button"
                onClick={() => setSoundOn((s) => !s)}
                aria-label={soundOn ? 'Mute horn' : 'Enable horn'}
                className="cursor-pointer text-[#F18F85] hover:text-[#F4F1EA]"
              >
                {soundOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close shared gift"
              className="cursor-pointer text-[#B8BAC6] hover:text-[#F4F1EA]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {loading && (
          <div className="py-16 text-center font-serif text-base text-[#B8BAC6]">
            Summoning your sealed parcel…
          </div>
        )}

        {!loading && error && (
          <div className="py-12 text-center">
            <p className="font-serif text-base text-[#E8A59E]">{error}</p>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 cursor-pointer bg-[#D4B06A] px-5 py-2.5 font-display text-xs font-semibold tracking-[0.16em] text-[#090B12] uppercase"
            >
              Return to Emberquill
            </button>
          </div>
        )}

        {!loading && gift && !opened && (
          <div className="mt-6 flex flex-col items-center text-center">
            <div
              ref={envRef}
              onClick={unsealGift}
              className={`relative flex min-h-[240px] w-full max-w-md cursor-pointer flex-col items-center justify-center rounded-2xl border-2 p-5 shadow-2xl sm:aspect-[4/2.65] sm:p-6 ${
                isHowler
                  ? 'border-[#E05248] bg-gradient-to-br from-[#A61E22] via-[#891418] to-[#560B0E]'
                  : 'border-[#D4B06A]/55 bg-[radial-gradient(circle_at_50%_30%,#241D17_0%,#15121A_65%,#0D0F18_100%)]'
              }`}
            >
              <p className="text-[11px] tracking-[0.26em] text-[#E6C782] uppercase">
                Delivered For
              </p>
              <h3 className="mt-1 font-display text-2xl font-semibold text-[#F4F1EA]">
                {gift.recipientName}
              </h3>

              <div className="relative mt-5">
                <div ref={burstRef} className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  {Array.from({ length: 14 }).map((_, i) => (
                    <span
                      key={i}
                      data-unseal-spark
                      className="absolute h-2 w-2 rounded-full bg-[#F6D686] opacity-0"
                    />
                  ))}
                </div>
                <div ref={sealBtnRef} className="transition-transform hover:scale-105">
                  <RealisticWaxSeal
                    colorId={gift.sealColor}
                    label={gift.senderName}
                    className="h-20 w-20"
                  />
                </div>
              </div>

              <p className="mt-4 font-serif text-xs italic text-[#D6CEBA]">
                {isHowler
                  ? 'It is trembling and smoking at the edges…'
                  : 'Break the wax seal to reveal your gift'}
              </p>
            </div>

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {motionSupported && needsPermission && (
                <button
                  type="button"
                  onClick={enableMotion}
                  className="inline-flex cursor-pointer items-center gap-1.5 border border-[#D4B06A]/45 px-4 py-2 text-xs text-[#E6C782]"
                >
                  <Smartphone className="h-3.5 w-3.5" />
                  <span>Enable Shake</span>
                </button>
              )}
              <button
                type="button"
                onClick={unsealGift}
                className={`cursor-pointer px-6 py-2.5 font-display text-xs font-semibold tracking-[0.18em] uppercase ${
                  isHowler
                    ? 'bg-[#C83737] text-white hover:bg-[#DC4444]'
                    : 'bg-[#D4B06A] text-[#090B12] hover:bg-[#E6C782]'
                }`}
              >
                {motionSupported ? 'Shake or Tap to Unseal' : 'Break Wax Seal'}
              </button>
            </div>
          </div>
        )}

        {!loading && gift && opened && parsedPayload && (
          <div ref={contentRef} className="mt-6 text-center">
            {gift.kind === 'howler' && (() => {
              const p = parsedPayload as HowlerGiftPayload;
              const words = (p.roast || gift.title).toUpperCase().split(/\s+/);
              return (
                <div>
                  <p className="font-display text-xs tracking-[0.28em] text-[#F18F85] uppercase">
                    {gift.recipientName}!
                  </p>
                  <div className="my-6 flex flex-wrap justify-center gap-x-3 gap-y-2 border-y border-[#C83737]/45 bg-[#2A0B0F] px-5 py-8">
                    {words.map((w, idx) => (
                      <span
                        key={`${w}-${idx}`}
                        data-shared-word
                        className="inline-block font-display text-3xl font-bold leading-tight text-[#FFE3DE] sm:text-5xl"
                      >
                        {w}
                      </span>
                    ))}
                  </div>
                  <p className="font-serif text-sm text-[#E0B0AC]">
                    Roast lovingly delivered by {gift.senderName}
                  </p>
                </div>
              );
            })()}

            {gift.kind === 'bouquet' && (() => {
              const p = parsedPayload as BouquetGiftPayload;
              return (
                <div className="flex flex-col items-center">
                  <RealBouquetCanvas
                    placements={p.placements || []}
                    wrap={p.wrap || 'parchment'}
                    ribbon={p.ribbon || 'crimson'}
                    bowStyle={p.bowStyle || 'satin'}
                    tissueLiner={p.tissueLiner ?? true}
                    title={p.title}
                    note={p.note}
                  />
                  <h3 className="mt-5 font-display text-2xl font-semibold text-[#F4F1EA]">
                    {p.title}
                  </h3>
                  <p className="mt-1.5 text-[11px] tracking-[0.18em] text-[#D4B06A] uppercase">
                    For {gift.recipientName} · From {gift.senderName}
                  </p>
                  {p.note && (
                    <p className="mt-2 font-serif text-sm italic text-[#C6C4BE]">
                      “{p.note}”
                    </p>
                  )}
                  <button
                    type="button"
                    disabled={exporting}
                    onClick={() => handleDownloadBouquet(p)}
                    className="glass-pill mt-5 inline-flex cursor-pointer items-center gap-2 rounded-full px-5 py-2.5 text-xs text-[#E6C782] hover:bg-[#161B2E]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>{exporting ? 'Exporting...' : 'Download Bouquet PNG'}</span>
                  </button>
                </div>
              );
            })()}

            {gift.kind === 'card' && (() => {
              const p = parsedPayload as CardGiftPayload;
              return (
                <div className="flex flex-col items-center">
                  <HogwartsWishCard
                    themeId={p.themeId || 'hogwarts'}
                    headline={p.headline}
                    recipient={p.recipient}
                    address={p.address || ''}
                    salutation={p.salutation || 'Dear'}
                    message={p.message}
                    signoff={p.signoff || 'Yours sincerely,'}
                    sender={p.sender}
                    sealColor={p.sealColor || gift.sealColor}
                    inkStyle={p.inkStyle || 'emerald'}
                    includeBouquet={Boolean(p.includeBouquet && p.bouquet)}
                    bouquetPlacements={p.bouquet?.placements || []}
                    bouquetWrap={p.bouquet?.wrap || 'parchment'}
                    bouquetRibbon={p.bouquet?.ribbon || 'crimson'}
                    bouquetBowStyle={p.bouquet?.bowStyle || 'satin'}
                    bouquetTissue={p.bouquet?.tissueLiner ?? true}
                    viewMode={cardView}
                    onToggleView={() => setCardView((v) => (v === 'envelope' ? 'letter' : 'envelope'))}
                    sealRef={cardSealRef}
                    burstRef={cardBurstRef}
                  />
                  <div className="mt-5 flex flex-wrap justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => setCardView((v) => (v === 'envelope' ? 'letter' : 'envelope'))}
                      className="cursor-pointer border border-[#D4B06A]/45 px-4 py-2 text-xs text-[#E6C782]"
                    >
                      {cardView === 'envelope' ? 'Read Letter' : 'View Envelope'}
                    </button>
                    <button
                      type="button"
                      disabled={exporting}
                      onClick={() => handleDownloadCard(p)}
                      className="inline-flex cursor-pointer items-center gap-2 bg-[#D4B06A] px-4 py-2 text-xs font-semibold text-[#090B12]"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>{exporting ? 'Exporting...' : 'Download PNG'}</span>
                    </button>
                  </div>
                </div>
              );
            })()}

            {gift.kind === 'owlery' && (() => {
              const p = parsedPayload as OwleryGiftPayload;
              return (
                <div className="relative mx-auto max-w-lg overflow-hidden border border-[#8E6A3A]/55 p-7 text-left sm:p-9">
                  <img
                    src={REAL_BOTANICAL_SOURCES.parchmentBg}
                    alt="Owlery parchment"
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-[#EFE0BE]/32" />
                  <div className="relative z-10 text-[#2A1E13]">
                    <p className="text-[10px] tracking-[0.24em] text-[#6B4D2B] uppercase">
                      Owlery Post · For {p.recipient || gift.recipientName}
                    </p>
                    <h3 className="mt-2 font-display text-2xl font-semibold text-[#1E5434]">
                      {p.title || gift.title}
                    </h3>
                    <p className="mt-4 whitespace-pre-wrap font-serif text-base leading-relaxed">
                      {p.message}
                    </p>
                    <div className="mt-6 flex items-center justify-between gap-4">
                      <p className="font-script text-2xl text-[#2A1E13]">
                        — {p.sender || gift.senderName}
                      </p>
                      <RealisticWaxSeal
                        colorId={p.sealColor || gift.sealColor}
                        label={p.sender || gift.senderName}
                        className="h-11 w-11 shrink-0"
                      />
                    </div>
                  </div>
                </div>
              );
            })()}

            <button
              type="button"
              onClick={onClose}
              className="glass-pill mt-7 cursor-pointer rounded-full px-5 py-2.5 font-display text-xs tracking-[0.16em] text-[#E6C782] uppercase hover:bg-[#161B2E]"
            >
              Create Your Own on Emberquill
            </button>
          </div>
        )}
        </div>
      </div>
    </div>
  );
}
