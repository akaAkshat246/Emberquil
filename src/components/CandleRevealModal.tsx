import { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, RotateCcw, Wind, X } from 'lucide-react';
import { ensureGsapPlugins, gsap, prefersReducedMotion } from '@/src/lib/gsapSetup';

interface CandleRevealModalProps {
  onClose: () => void;
}

const DEFAULT_SECRET =
  'The brave leap you keep postponing is the exact plot twist 2027 has been waiting to reward.';

export function CandleRevealModal({ onClose }: CandleRevealModalProps) {
  const [secretMessage, setSecretMessage] = useState(DEFAULT_SECRET);
  const [extinguished, setExtinguished] = useState(false);
  const [micActive, setMicActive] = useState(false);
  const [micDenied, setMicDenied] = useState(false);
  const [breathLevel, setBreathLevel] = useState(0);

  const flameRef = useRef<HTMLDivElement | null>(null);
  const smokeRef = useRef<HTMLDivElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const sustainRef = useRef(0);

  const stopMic = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setMicActive(false);
  };

  useEffect(() => {
    return () => stopMic();
  }, []);

  useEffect(() => {
    ensureGsapPlugins();
    if (!flameRef.current || extinguished || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.to(flameRef.current, {
        scaleY: 1.08,
        scaleX: 0.94,
        rotation: 2.5,
        duration: 0.24,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });
    }, flameRef);
    return () => ctx.revert();
  }, [extinguished]);

  useEffect(() => {
    if (!extinguished || !smokeRef.current || prefersReducedMotion()) return;
    gsap.fromTo(
      smokeRef.current,
      { opacity: 0.75, y: 0, scale: 0.8 },
      { opacity: 0, y: -76, scale: 1.9, duration: 2.2, ease: 'power1.out' },
    );
  }, [extinguished]);

  const blowOut = () => {
    stopMic();
    setBreathLevel(100);
    setExtinguished(true);
  };

  const startMicBlow = async () => {
    setMicDenied(false);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const audioCtx = new AudioCtx();
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);
      setMicActive(true);
      sustainRef.current = 0;

      const tick = () => {
        analyser.getByteFrequencyData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) sum += data[i];
        const avg = sum / data.length;
        const pct = Math.min(100, Math.round((avg / 68) * 100));
        setBreathLevel(pct);
        if (avg > 44) {
          sustainRef.current += 1;
          if (sustainRef.current > 10) {
            audioCtx.close().catch(() => {});
            blowOut();
            return;
          }
        } else {
          sustainRef.current = Math.max(0, sustainRef.current - 1);
        }
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    } catch {
      setMicDenied(true);
      setMicActive(false);
    }
  };

  const relight = () => {
    setExtinguished(false);
    setBreathLevel(0);
    sustainRef.current = 0;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#04050A]/92 p-4 backdrop-blur-sm"
      onClick={() => {
        stopMic();
        onClose();
      }}
    >
      <div
        className="glass-modal animate-modal-in max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-3xl p-5 sm:p-9"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <p className="text-[11px] tracking-[0.24em] text-[#D4B06A] uppercase">
            Blow Out the Candle · Hidden Wish
          </p>
          <button
            type="button"
            onClick={() => {
              stopMic();
              onClose();
            }}
            aria-label="Close candle reveal"
            className="cursor-pointer text-[#B8BAC6] hover:text-[#F4F1EA]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Candle Stage */}
        <div className="relative mt-6 flex h-56 flex-col items-center justify-end overflow-hidden rounded-2xl border border-[#D4B06A]/18 bg-gradient-to-b from-[#07080F]/80 via-[#0B0D18]/80 to-[#111525]/80 pb-4">
          {/* Warm candlelight radial glow */}
          {!extinguished && (
            <div
              className="pointer-events-none absolute top-4 h-44 w-44 rounded-full transition-opacity duration-200"
              style={{
                background:
                  'radial-gradient(circle, rgba(255,204,102,0.42) 0%, rgba(212,150,55,0.12) 52%, transparent 75%)',
                opacity: Math.max(0.25, 1 - breathLevel / 130),
              }}
            />
          )}

          {/* Flame or smoke */}
          <div className="relative mb-1 flex h-16 items-end justify-center">
            {!extinguished ? (
              <div
                ref={flameRef}
                style={{
                  transform: `rotate(${breathLevel * 0.32}deg) scale(${1 - breathLevel * 0.002})`,
                }}
                className="relative h-14 w-7 rounded-[50%_50%_50%_50%/66%_66%_34%_34%] bg-gradient-to-t from-[#E87A24] via-[#FFD166] to-[#FFF9DC] shadow-[0_0_24px_rgba(255,196,82,0.85)]"
              />
            ) : (
              <div
                ref={smokeRef}
                className="h-12 w-5 rounded-full bg-gradient-to-t from-[#9BA2B5]/70 to-transparent blur-sm"
              />
            )}
          </div>

          {/* Wick & Wax Body */}
          <div className="h-3 w-0.5 bg-[#2A221C]" />
          <div className="h-24 w-12 rounded-t-sm bg-gradient-to-r from-[#C8B99B] via-[#EDE1C8] to-[#B7A787] shadow-inner" />
          <div className="h-2 w-24 rounded-full bg-[#3A2F22]" />
        </div>

        {!extinguished ? (
          <div className="mt-5 space-y-4">
            <label className="block text-[11px] tracking-[0.18em] text-[#9EA1AE] uppercase">
              Hidden Message (Revealed When Extinguished)
            </label>
            <input
              type="text"
              value={secretMessage}
              onChange={(e) => setSecretMessage(e.target.value)}
              maxLength={140}
              className="glass-input w-full rounded-xl px-3.5 py-2 text-xs text-[#C6C4BE] outline-none focus:border-[#D4B06A]"
            />

            {micActive && (
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#1B2136]">
                <div
                  className="h-full bg-[#E6C782] transition-all duration-75"
                  style={{ width: `${breathLevel}%` }}
                />
              </div>
            )}

            <div className="flex flex-wrap justify-center gap-3">
              {!micActive ? (
                <button
                  type="button"
                  onClick={startMicBlow}
                  className="glass-pill inline-flex cursor-pointer items-center gap-2 rounded-full px-5 py-2.5 font-display text-xs tracking-[0.14em] text-[#E6C782] uppercase hover:bg-[#171E33]"
                >
                  <Mic className="h-4 w-4" />
                  <span>Blow Into Mic</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={stopMic}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#C54A3D]/50 px-5 py-2.5 font-display text-xs tracking-[0.14em] text-[#F18F85] uppercase"
                >
                  <MicOff className="h-4 w-4" />
                  <span>Stop Mic</span>
                </button>
              )}

              <button
                type="button"
                onClick={blowOut}
                className="inline-flex cursor-pointer items-center gap-2 bg-[#D4B06A] px-5 py-2.5 font-display text-xs font-semibold tracking-[0.14em] text-[#090B12] uppercase hover:bg-[#E6C782]"
              >
                <Wind className="h-4 w-4" />
                <span>Tap to Blow Out</span>
              </button>
            </div>

            {micDenied && (
              <p className="text-center text-xs text-[#E39A94]">
                Microphone access unavailable — use Tap to Blow Out above.
              </p>
            )}
          </div>
        ) : (
          <div className="mt-6 text-center">
            <p className="text-[10px] tracking-[0.26em] text-[#D4B06A] uppercase">
              Smoke-Revealed Wish for 2027
            </p>
            <p className="mt-3 font-serif text-xl italic leading-relaxed text-[#F4F1EA]">
              “{secretMessage}”
            </p>
            <button
              type="button"
              onClick={relight}
              className="mt-6 inline-flex cursor-pointer items-center gap-2 border border-[#D4B06A]/45 px-5 py-2.5 font-display text-xs tracking-[0.14em] text-[#E6C782] uppercase"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Relight Candle</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
