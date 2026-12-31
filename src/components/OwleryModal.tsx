import { useRef, useState } from 'react';
import { Check, Copy, Feather, Link2, X } from 'lucide-react';
import { OwleryLetter, WaxSealColorId } from '@/src/types/wizarding';
import { WAX_SEALS } from '@/src/data/wizardingData';
import { RealisticWaxSeal } from '@/src/components/HogwartsMarks';
import { useAuth } from '@/src/components/AuthContext';
import { createSharedGift } from '@/src/lib/sharedGifts';
import { ensureGsapPlugins, gsap, prefersReducedMotion } from '@/src/lib/gsapSetup';

interface OwleryModalProps {
  defaultSender: string;
  onDispatch: (letter: OwleryLetter) => void;
  onClose: () => void;
}

const PROMPTS_2027 = [
  {
    title: 'A Toast to Midnight 2027',
    body: 'May the lanterns stay warm, the work stay honest, and every bold turn of 2027 lead somewhere luminous.',
  },
  {
    title: 'Quiet Gratitude',
    body: 'Thank you for standing beside me through the long chapters of 2026. Wishing you deep calm and bright mornings ahead.',
  },
  {
    title: 'For My Future Self',
    body: 'Remember how brave it felt to begin. Keep your curiosity sharp and never trade kindness for haste.',
  },
];

export function OwleryModal({ defaultSender, onDispatch, onClose }: OwleryModalProps) {
  const { user, signInWithGoogle } = useAuth();
  const [recipient, setRecipient] = useState('A Dear Friend');
  const [sender, setSender] = useState(defaultSender || 'Hogwarts Student');
  const [title, setTitle] = useState('New Year 2027 Wishes');
  const [message, setMessage] = useState(PROMPTS_2027[0].body);
  const [sealColor, setSealColor] = useState<WaxSealColorId>('crimson');
  const [stage, setStage] = useState<'compose' | 'sealing' | 'dispatched'>('compose');
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [sharing, setSharing] = useState(false);

  const sheetRef = useRef<HTMLDivElement | null>(null);
  const envelopeRef = useRef<HTMLDivElement | null>(null);
  const sealRef = useRef<HTMLDivElement | null>(null);
  const burstRef = useRef<HTMLDivElement | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    const letter: OwleryLetter = {
      id: `owl-${Date.now()}`,
      recipient: recipient.trim() || 'Dear Friend',
      sender: sender.trim() || 'Hogwarts Student',
      title: title.trim() || 'New Year 2027 Note',
      message: message.trim(),
      sealColor,
      createdAt: new Date().toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
    };

    ensureGsapPlugins();
    onDispatch(letter);

    if (prefersReducedMotion()) {
      setStage('dispatched');
      return;
    }

    setStage('sealing');
    window.requestAnimationFrame(() => {
      const tl = gsap.timeline({
        onComplete: () => setStage('dispatched'),
      });
      if (sheetRef.current) {
        tl.fromTo(
          sheetRef.current,
          { scaleY: 1, y: 0, opacity: 1 },
          { scaleY: 0.24, y: 18, opacity: 0, duration: 0.48, ease: 'power3.inOut' },
          0,
        );
      }
      if (envelopeRef.current) {
        tl.fromTo(
          envelopeRef.current,
          { scale: 0.88, opacity: 0, y: 20 },
          { scale: 1, opacity: 1, y: 0, duration: 0.45, ease: 'power2.out' },
          0.26,
        );
      }
      if (sealRef.current) {
        tl.fromTo(
          sealRef.current,
          { scale: 2.3, opacity: 0, rotation: -18 },
          { scale: 1, opacity: 1, rotation: 0, duration: 0.48, ease: 'back.out(2.2)' },
          0.56,
        );
      }
      if (burstRef.current) {
        const dots = burstRef.current.querySelectorAll('[data-owl-spark]');
        tl.fromTo(
          dots,
          { x: 0, y: 0, opacity: 0, scale: 1 },
          {
            x: (i: number) => Math.cos((i / dots.length) * Math.PI * 2) * 76,
            y: (i: number) => Math.sin((i / dots.length) * Math.PI * 2) * 76,
            opacity: 1,
            scale: 0.3,
            duration: 0.52,
            ease: 'power2.out',
          },
          0.66,
        ).to(dots, { opacity: 0, duration: 0.25 }, 0.98);
      }
      if (envelopeRef.current) {
        tl.to(envelopeRef.current, { y: -14, duration: 0.35, ease: 'sine.out' }, 1.02);
      }
    });
  };

  const handleShareLink = async () => {
    if (!user) {
      await signInWithGoogle();
      return;
    }
    setSharing(true);
    try {
      const res = await createSharedGift({
        kind: 'owlery',
        title: title.trim() || 'New Year 2027 Wishes',
        senderName: sender.trim() || user.displayName || 'Hogwarts Student',
        recipientName: recipient.trim() || 'A Dear Friend',
        sealColor,
        payload: {
          title: title.trim() || 'New Year 2027 Wishes',
          message: message.trim(),
          recipient: recipient.trim() || 'A Dear Friend',
          sender: sender.trim() || user.displayName || 'Hogwarts Student',
          sealColor,
        },
      });
      setShareUrl(res.url);
      navigator.clipboard?.writeText(res.url).catch(() => {});
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } finally {
      setSharing(false);
    }
  };

  const copyExisting = () => {
    if (!shareUrl) return;
    navigator.clipboard?.writeText(shareUrl).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#06080F]/88 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl border border-[#D4B06A]/35 bg-[#0D101B] p-6 sm:p-9"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <p className="text-[11px] tracking-[0.24em] text-[#D4B06A] uppercase">
            The Owlery · 2027 Dispatch
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close owlery"
            className="cursor-pointer text-[#B8BAC6] hover:text-[#F4F1EA]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {stage === 'compose' && (
          <form onSubmit={handleSubmit}>
            <h3 className="mt-2 font-display text-2xl font-semibold text-[#F4F1EA]">
              Compose Parchment Letter
            </h3>

            <div className="mt-4 flex flex-wrap gap-2">
              {PROMPTS_2027.map((p) => (
                <button
                  key={p.title}
                  type="button"
                  onClick={() => {
                    setTitle(p.title);
                    setMessage(p.body);
                  }}
                  className="cursor-pointer border border-[#D4B06A]/22 bg-[#121626] px-2.5 py-1 text-[11px] text-[#E6C782] hover:border-[#D4B06A]"
                >
                  {p.title}
                </button>
              ))}
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <input
                type="text"
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                placeholder="Recipient"
                maxLength={48}
                className="border border-[#D4B06A]/25 bg-[#090B12] px-3.5 py-2 text-sm text-[#F4F1EA] outline-none focus:border-[#D4B06A]"
              />
              <input
                type="text"
                value={sender}
                onChange={(e) => setSender(e.target.value)}
                placeholder="Sender"
                maxLength={48}
                className="border border-[#D4B06A]/25 bg-[#090B12] px-3.5 py-2 text-sm text-[#F4F1EA] outline-none focus:border-[#D4B06A]"
              />
            </div>

            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Letter Heading"
              maxLength={80}
              className="mt-4 w-full border border-[#D4B06A]/25 bg-[#090B12] px-3.5 py-2 text-sm text-[#F4F1EA] outline-none focus:border-[#D4B06A]"
            />

            <div ref={sheetRef} className="parchment-sheet mt-4 p-4">
              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                maxLength={500}
                className="w-full resize-none bg-transparent font-serif text-base leading-relaxed text-[#2F2114] outline-none"
              />
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <RealisticWaxSeal colorId={sealColor} label={sender || 'E'} className="h-10 w-10" />
                <div className="flex gap-1.5">
                  {WAX_SEALS.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSealColor(s.id)}
                      className={`h-6 w-6 cursor-pointer rounded-full border-2 ${
                        sealColor === s.id ? 'border-[#F4F1EA]' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: s.hex }}
                      aria-label={s.label}
                    />
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="inline-flex cursor-pointer items-center gap-2 bg-[#D4B06A] px-5 py-2.5 font-display text-xs font-semibold tracking-[0.16em] text-[#090B12] uppercase hover:bg-[#E6C782]"
              >
                <Feather className="h-4 w-4" />
                <span>Seal &amp; Dispatch</span>
              </button>
            </div>
          </form>
        )}

        {stage === 'sealing' && (
          <div className="relative flex min-h-[280px] flex-col items-center justify-center py-8">
            <div ref={sheetRef} className="parchment-sheet absolute h-32 w-64 origin-center opacity-80" />
            <div
              ref={envelopeRef}
              className="relative flex h-44 w-72 flex-col items-center justify-center border border-[#D4B06A]/55 bg-[radial-gradient(circle_at_50%_30%,#271F17_0%,#14121B_72%)] shadow-2xl"
            >
              <p className="text-[10px] tracking-[0.24em] text-[#E6C782] uppercase">
                To {recipient}
              </p>
              <div className="relative mt-3">
                <div ref={burstRef} className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  {Array.from({ length: 12 }).map((_, i) => (
                    <span
                      key={i}
                      data-owl-spark
                      className="absolute h-2 w-2 rounded-full bg-[#F6D686] opacity-0"
                    />
                  ))}
                </div>
                <div ref={sealRef}>
                  <RealisticWaxSeal colorId={sealColor} label={sender || 'E'} className="h-16 w-16" />
                </div>
              </div>
              <p className="mt-3 font-serif text-xs italic text-[#D6CEBA]">
                Stamping wax &amp; calling the owl…
              </p>
            </div>
          </div>
        )}

        {stage === 'dispatched' && (
          <div className="mt-6 text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center">
              <RealisticWaxSeal colorId={sealColor} label={sender || 'E'} className="h-20 w-20" />
            </div>
            <h3 className="mt-4 font-display text-2xl font-semibold text-[#F4F1EA]">
              Letter Sealed &amp; Saved
            </h3>
            <p className="mt-2 font-serif text-sm text-[#B8BAC6]">
              Your dispatch to {recipient} is safely tucked in your Passport (+10 pts). Share a live unsealing link below!
            </p>

            {shareUrl ? (
              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border border-[#54A87F]/50 bg-[#12261F] p-3 text-xs text-[#D5F2E4]">
                <span className="truncate">{shareUrl}</span>
                <button
                  type="button"
                  onClick={copyExisting}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 bg-[#54A87F] px-3 py-1.5 font-semibold text-[#08120E]"
                >
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy Link'}</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={sharing}
                onClick={handleShareLink}
                className="mt-5 inline-flex cursor-pointer items-center gap-2 border border-[#D4B06A]/55 bg-[#161B2E] px-5 py-2.5 font-display text-xs font-semibold tracking-[0.14em] text-[#E6C782] uppercase hover:bg-[#1E2540]"
              >
                <Link2 className="h-3.5 w-3.5" />
                <span>{sharing ? 'Creating Link…' : user ? 'Create Shareable Link' : 'Sign In & Share Link'}</span>
              </button>
            )}

            <div className="mt-7 flex justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setShareUrl(null);
                  setStage('compose');
                }}
                className="cursor-pointer border border-[#D4B06A]/35 px-4 py-2 text-xs text-[#C6C4BE]"
              >
                Write Another
              </button>
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer bg-[#D4B06A] px-5 py-2 font-display text-xs font-semibold text-[#090B12] uppercase"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
