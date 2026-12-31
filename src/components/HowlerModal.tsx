import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Link2, Smartphone, Volume2, VolumeX, X } from 'lucide-react';
import { RealisticWaxSeal } from '@/src/components/HogwartsMarks';
import { useShakeToUnseal } from '@/src/lib/useShakeToUnseal';
import { ensureGsapPlugins, gsap, prefersReducedMotion } from '@/src/lib/gsapSetup';
import { useAuth } from '@/src/components/AuthContext';
import { createSharedGift } from '@/src/lib/sharedGifts';

interface HowlerModalProps {
  defaultRecipient?: string;
  onClose: () => void;
}

const ROAST_PRESETS = [
  'STOP STARTING NEW PROJECTS AT 2 AM AND GO TO SLEEP ALREADY!',
  'YOU SAID YOU WOULD REPLY IN FIVE MINUTES — IT HAS BEEN THREE WEEKS!',
  'NO, BUYING ANOTHER ICED COFFEE DOES NOT COUNT AS SELF-CARE!',
  'CONGRATS ON SURVIVING 2026 SOLELY ON VIBES AND DELUSION!',
];

function playPlayfulHorn() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(190, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(310, ctx.currentTime + 0.18);
    osc.frequency.exponentialRampToValueAtTime(150, ctx.currentTime + 0.6);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.65);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.66);
  } catch {
    // Ignore audio errors if blocked
  }
}

export function HowlerModal({ defaultRecipient = 'YOU', onClose }: HowlerModalProps) {
  const { user, signInWithGoogle } = useAuth();
  const [recipient, setRecipient] = useState(defaultRecipient);
  const [roast, setRoast] = useState(ROAST_PRESETS[0]);
  const [stage, setStage] = useState<'compose' | 'sealed' | 'shouting'>('compose');
  const [soundOn, setSoundOn] = useState(true);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [sharing, setSharing] = useState(false);
  const [copied, setCopied] = useState(false);
  const envRef = useRef<HTMLDivElement | null>(null);
  const shoutRef = useRef<HTMLDivElement | null>(null);

  const handleShareHowler = async () => {
    if (!user) {
      await signInWithGoogle();
      return;
    }
    setSharing(true);
    try {
      const res = await createSharedGift({
        kind: 'howler',
        title: `Howler for ${recipient.trim() || 'YOU'}`,
        senderName: user.displayName || defaultRecipient || 'A Friend',
        recipientName: recipient.trim() || 'YOU',
        sealColor: 'crimson',
        payload: { roast: roast.trim() || ROAST_PRESETS[0] },
      });
      setShareUrl(res.url);
      navigator.clipboard?.writeText(res.url).catch(() => {});
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } finally {
      setSharing(false);
    }
  };

  const unleash = () => {
    setStage('shouting');
    if (soundOn) playPlayfulHorn();
  };

  const { motionSupported, needsPermission, enableMotion } = useShakeToUnseal({
    enabled: stage === 'sealed',
    onShake: unleash,
  });

  useEffect(() => {
    ensureGsapPlugins();
    if (stage === 'sealed' && envRef.current && !prefersReducedMotion()) {
      const ctx = gsap.context(() => {
        gsap.to(envRef.current, {
          rotation: 3.5,
          x: 4,
          duration: 0.08,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      }, envRef);
      return () => ctx.revert();
    }
    if (stage === 'shouting' && shoutRef.current && !prefersReducedMotion()) {
      const ctx = gsap.context(() => {
        gsap.fromTo(
          shoutRef.current,
          { x: -10 },
          { x: 0, duration: 0.45, ease: 'elastic.out(1.2, 0.25)' },
        );
        gsap.from('[data-howler-word]', {
          scale: 2.2,
          opacity: 0,
          y: 24,
          rotation: (i: number) => (i % 2 === 0 ? -8 : 8),
          duration: 0.45,
          stagger: 0.09,
          ease: 'back.out(2)',
        });
      }, shoutRef);
      return () => ctx.revert();
    }
  }, [stage]);

  const words = (roast.trim() || ROAST_PRESETS[0]).toUpperCase().split(/\s+/);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#120406]/90 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="animate-modal-in max-h-[92dvh] w-full max-w-xl overflow-y-auto rounded-3xl border border-[#C83737]/55 bg-[#1B090C]/82 p-5 shadow-2xl backdrop-blur-xl sm:p-9"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <p className="text-[11px] font-medium tracking-[0.24em] text-[#F18F85] uppercase">
            Howler Mode · Friendly Roast
          </p>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSoundOn((s) => !s)}
              aria-label={soundOn ? 'Mute horn' : 'Enable horn'}
              className="cursor-pointer text-[#F18F85] hover:text-[#F4F1EA]"
            >
              {soundOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>
            <button type="button" onClick={onClose} aria-label="Close howler" className="cursor-pointer text-[#D6B0AE] hover:text-[#F4F1EA]">
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {stage === 'compose' && (
          <div className="mt-5 space-y-4">
            <h3 className="font-display text-2xl font-semibold text-[#F9E7E5]">
              Send a Screaming Red Envelope
            </h3>
            <div className="flex flex-wrap gap-2">
              {ROAST_PRESETS.map((p, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setRoast(p)}
                  className="cursor-pointer border border-[#C83737]/35 bg-[#2A0E12] px-2.5 py-1 text-[11px] text-[#F4B4AC] hover:border-[#E85D53]"
                >
                  Roast #{i + 1}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              maxLength={32}
              placeholder="Target name"
              className="w-full border border-[#C83737]/40 bg-[#120608] px-3.5 py-2 text-sm text-[#F9E7E5] outline-none focus:border-[#E85D53]"
            />
            <textarea
              rows={3}
              value={roast}
              onChange={(e) => setRoast(e.target.value)}
              maxLength={140}
              className="w-full resize-none border border-[#C83737]/40 bg-[#120608] px-3.5 py-2.5 font-display text-sm tracking-wide text-[#F9E7E5] uppercase outline-none focus:border-[#E85D53]"
            />
            <button
              type="button"
              onClick={() => setStage('sealed')}
              className="w-full cursor-pointer bg-[#B62B2B] py-3 font-display text-xs font-semibold tracking-[0.18em] text-[#FFF3F0] uppercase hover:bg-[#CF3535]"
            >
              Seal the Howler
            </button>
          </div>
        )}

        {stage === 'sealed' && (
          <div className="mt-8 flex flex-col items-center text-center">
            <div
              ref={envRef}
              onClick={unleash}
              className="relative flex aspect-[4/2.6] w-full max-w-sm cursor-pointer flex-col items-center justify-center border-2 border-[#E05248] bg-gradient-to-br from-[#A61E22] via-[#891418] to-[#560B0E] p-6 shadow-[0_20px_50px_rgba(182,43,43,0.45)]"
            >
              <p className="font-display text-xs tracking-[0.26em] text-[#FAD1C9] uppercase">
                For {recipient || 'YOU'}
              </p>
              <div className="mt-3">
                <RealisticWaxSeal colorId="gold" label="!" className="h-16 w-16" />
              </div>
              <p className="mt-3 font-serif text-xs italic text-[#F7CBC4]">
                It is smoking at the corners…
              </p>
            </div>

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {motionSupported && needsPermission && (
                <button
                  type="button"
                  onClick={enableMotion}
                  className="inline-flex cursor-pointer items-center gap-2 border border-[#F18F85]/50 px-4 py-2.5 text-xs text-[#FAD1C9]"
                >
                  <Smartphone className="h-3.5 w-3.5" />
                  <span>Enable Shake</span>
                </button>
              )}
              <button
                type="button"
                onClick={unleash}
                className="cursor-pointer bg-[#C83737] px-6 py-2.5 font-display text-xs font-semibold tracking-[0.18em] text-white uppercase hover:bg-[#DC4444]"
              >
                {motionSupported ? 'Shake or Tap to Unseal' : 'Tap to Open Howler'}
              </button>
              <button
                type="button"
                disabled={sharing}
                onClick={handleShareHowler}
                className="inline-flex cursor-pointer items-center gap-2 border border-[#F18F85]/50 px-4 py-2.5 font-display text-xs font-semibold tracking-[0.12em] text-[#FAD1C9] uppercase hover:bg-[#2F1014]"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Link2 className="h-3.5 w-3.5" />}
                <span>{copied ? 'Link Copied' : sharing ? 'Sealing…' : user ? 'Copy Share Link' : 'Sign In & Share'}</span>
              </button>
            </div>
            {shareUrl && (
              <p className="mt-3 max-w-sm truncate text-[11px] text-[#F1B2AA]">
                {shareUrl}
              </p>
            )}
          </div>
        )}

        {stage === 'shouting' && (
          <div ref={shoutRef} className="mt-6 text-center">
            <p className="font-display text-xs tracking-[0.28em] text-[#F18F85] uppercase">
              {recipient || 'HEY'}!
            </p>
            <div className="my-6 flex flex-wrap justify-center gap-x-3 gap-y-2 border-y border-[#C83737]/45 bg-[#2A0B0F] px-5 py-8">
              {words.map((word, idx) => (
                <span
                  key={`${word}-${idx}`}
                  data-howler-word
                  className="inline-block font-display text-3xl font-bold leading-tight text-[#FFE3DE] sm:text-5xl"
                >
                  {word}
                </span>
              ))}
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                disabled={sharing}
                onClick={handleShareHowler}
                className="inline-flex cursor-pointer items-center gap-2 bg-[#B62B2B] px-5 py-2.5 font-display text-xs font-semibold tracking-[0.14em] text-white uppercase hover:bg-[#CF3535]"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? 'Link Copied' : sharing ? 'Sealing…' : user ? 'Share Link' : 'Sign In & Share'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setShareUrl(null);
                  setStage('compose');
                }}
                className="cursor-pointer border border-[#F18F85]/45 px-5 py-2.5 font-display text-xs tracking-[0.16em] text-[#FAD1C9] uppercase"
              >
                Send Another Howler
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
