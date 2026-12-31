import { useEffect, useRef, useState } from 'react';
import { addDoc, collection, limit, onSnapshot, orderBy, query, serverTimestamp } from 'firebase/firestore';
import { Send, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { HouseId } from '@/src/types/wizarding';
import { db, handleFirestoreError, OperationType } from '@/src/lib/firebase';
import { useAuth } from '@/src/components/AuthContext';
import { ensureGsapPlugins, gsap, prefersReducedMotion } from '@/src/lib/gsapSetup';

interface LanternWish {
  id: string;
  wish: string;
  authorName: string;
  house: HouseId | 'hogwarts';
}

interface LiveMidnightSkyProps {
  defaultAuthor: string;
  house: HouseId | null;
}

const HOUSE_GLOW: Record<HouseId | 'hogwarts', string> = {
  hogwarts: '#F4C96B',
  gryffindor: '#E86A58',
  slytherin: '#62C296',
  ravenclaw: '#73A4F2',
  hufflepuff: '#F2C14E',
};

const TARGET_2027 = new Date('2027-01-01T00:00:00').getTime();

function playFireworkAudio(kind: 'launch' | 'burst' | 'chime') {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    if (kind === 'chime') {
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);
        gain.gain.setValueAtTime(0.032, now + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + idx * 0.08 + 1.25);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 1.3);
      });
      return;
    }

    if (kind === 'launch') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(680, now + 0.36);
      gain.gain.setValueAtTime(0.025, now);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.38);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.4);
      return;
    }

    // Filtered white noise crackle burst
    const duration = 0.55;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 2.2);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(750 + Math.random() * 550, now);
    filter.Q.setValueAtTime(0.9, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    noise.connect(filter).connect(gain).connect(ctx.destination);
    noise.start(now);
  } catch {
    // Ignore blocked audio contexts
  }
}

export function LiveMidnightSky({ defaultAuthor, house }: LiveMidnightSkyProps) {
  const { user, authReady, signInWithGoogle } = useAuth();
  const [lanterns, setLanterns] = useState<LanternWish[]>([]);
  const [wishText, setWishText] = useState('');
  const [selected, setSelected] = useState<LanternWish | null>(null);
  const [sending, setSending] = useState(false);
  const [fireworksActive, setFireworksActive] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const skyRef = useRef<HTMLDivElement | null>(null);
  const burstCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!authReady) return;
    const path = 'lanterns';
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(24));
    const unsub = onSnapshot(
      q,
      (snap) => {
        setLanterns(
          snap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              wish: String(data.wish || ''),
              authorName: String(data.authorName || 'Wizard'),
              house: (data.house as HouseId | 'hogwarts') || 'hogwarts',
            };
          }),
        );
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, path);
      },
    );
    return unsub;
  }, [authReady]);

  // Automatic fireworks at midnight 2027
  useEffect(() => {
    const id = window.setInterval(() => {
      if (Date.now() >= TARGET_2027 && !fireworksActive) {
        triggerFireworks();
      }
    }, 5000);
    return () => window.clearInterval(id);
  }, [fireworksActive]);

  // Animate floating lanterns subtly via GSAP
  useEffect(() => {
    ensureGsapPlugins();
    if (!skyRef.current || prefersReducedMotion() || lanterns.length === 0) return;
    const ctx = gsap.context(() => {
      gsap.to('[data-lantern]', {
        y: -14,
        rotation: 2,
        duration: 2.8,
        stagger: { each: 0.22, from: 'random' },
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });
    }, skyRef);
    return () => ctx.revert();
  }, [lanterns.length]);

  const triggerFireworks = () => {
    setFireworksActive(true);
    if (soundOn) {
      playFireworkAudio('chime');
      playFireworkAudio('launch');
    }

    const canvas = burstCanvasRef.current;
    if (!canvas) {
      window.setTimeout(() => setFireworksActive(false), 3800);
      return;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = (canvas.width = canvas.offsetWidth);
    const h = (canvas.height = canvas.offsetHeight);

    interface Rocket {
      x: number;
      y: number;
      vy: number;
      targetY: number;
      color: string;
      exploded: boolean;
      delay: number;
    }
    interface Spark {
      x: number;
      y: number;
      vx: number;
      vy: number;
      alpha: number;
      size: number;
      color: string;
      trail: { x: number; y: number }[];
    }

    const palette = ['#F6D686', '#E86A58', '#62C296', '#73A4F2', '#FFF4DC', '#D8A2F7'];
    const rockets: Rocket[] = [];
    const sparks: Spark[] = [];
    const count = Math.max(5, Math.min(9, lanterns.length || 6));

    for (let i = 0; i < count; i++) {
      rockets.push({
        x: w * (0.1 + (i / Math.max(1, count - 1)) * 0.8 + (Math.random() - 0.5) * 0.04),
        y: h + 8,
        vy: -(5.8 + Math.random() * 2.2),
        targetY: h * (0.18 + Math.random() * 0.34),
        color: palette[i % palette.length],
        exploded: false,
        delay: i * 10,
      });
    }

    const explode = (cx: number, cy: number, color: string) => {
      if (soundOn) playFireworkAudio('burst');
      const outer = 28;
      for (let i = 0; i < outer; i++) {
        const ang = (Math.PI * 2 * i) / outer + Math.random() * 0.14;
        const spd = 2.0 + Math.random() * 3.1;
        sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          alpha: 1,
          size: 2.3,
          color,
          trail: [],
        });
      }
      // Inner glittering core ring
      for (let i = 0; i < 14; i++) {
        const ang = (Math.PI * 2 * i) / 14;
        const spd = 1.0 + Math.random() * 1.1;
        sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          alpha: 1,
          size: 1.8,
          color: '#FFF9E8',
          trail: [],
        });
      }
    };

    let frame = 0;
    const draw = () => {
      frame += 1;
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';

      rockets.forEach((r) => {
        if (frame < r.delay || r.exploded) return;
        r.y += r.vy;
        r.vy *= 0.992;
        ctx.save();
        ctx.fillStyle = '#FFF3CE';
        ctx.shadowBlur = 12;
        ctx.shadowColor = r.color;
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = r.color;
        ctx.globalAlpha = 0.55;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(r.x, r.y);
        ctx.lineTo(r.x, r.y + 18);
        ctx.stroke();
        ctx.restore();
        if (r.y <= r.targetY) {
          r.exploded = true;
          explode(r.x, r.y, r.color);
        }
      });

      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.trail.push({ x: s.x, y: s.y });
        if (s.trail.length > 5) s.trail.shift();
        s.x += s.vx;
        s.y += s.vy;
        s.vx *= 0.972;
        s.vy = s.vy * 0.972 + 0.048;
        s.alpha *= 0.968;
        if (s.alpha < 0.02) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = s.alpha;
        ctx.strokeStyle = s.color;
        ctx.lineWidth = s.size * 0.7;
        ctx.lineCap = 'round';
        if (s.trail.length > 1) {
          ctx.beginPath();
          ctx.moveTo(s.trail[0].x, s.trail[0].y);
          for (let t = 1; t < s.trail.length; t++) ctx.lineTo(s.trail[t].x, s.trail[t].y);
          ctx.stroke();
        }
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      ctx.globalCompositeOperation = 'source-over';
      if (frame < 190 || sparks.length > 0) {
        requestAnimationFrame(draw);
      } else {
        ctx.clearRect(0, 0, w, h);
        setFireworksActive(false);
      }
    };
    requestAnimationFrame(draw);
  };

  const handleRelease = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!wishText.trim()) return;
    if (!user) {
      await signInWithGoogle();
      return;
    }
    setSending(true);
    try {
      await addDoc(collection(db, 'lanterns'), {
        wish: wishText.trim().slice(0, 140),
        authorName: (user.displayName || defaultAuthor || 'Wizard').slice(0, 40),
        house: house ?? 'hogwarts',
        authorUid: user.uid,
        createdAt: serverTimestamp(),
      });
      setWishText('');
      if (soundOn) playFireworkAudio('chime');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'lanterns');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="glass-panel overflow-hidden rounded-3xl">
      <div
        ref={skyRef}
        className="relative h-72 w-full overflow-hidden bg-[radial-gradient(ellipse_at_50%_100%,rgba(34,44,82,0.72)_0%,rgba(12,18,36,0.45)_54%,rgba(6,9,20,0.28)_100%)] sm:h-[26rem]"
      >
        {/* Fireworks Burst Canvas */}
        <canvas
          ref={burstCanvasRef}
          className="pointer-events-none absolute inset-0 z-20 h-full w-full"
        />

        {/* Sound Toggle */}
        <button
          type="button"
          onClick={() => setSoundOn((s) => !s)}
          aria-label={soundOn ? 'Mute fireworks sound' : 'Enable fireworks sound'}
          className="glass-pill absolute top-4 right-4 z-30 inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[10px] tracking-[0.14em] text-[#E6C782] uppercase hover:border-[#D4B06A]"
        >
          {soundOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
          <span>{soundOn ? 'Sound On' : 'Sound Off'}</span>
        </button>

        {/* Floating Wish Lanterns */}
        {lanterns.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center px-6 text-center">
            <p className="font-display text-xl text-[#F4F1EA]">
              Release the First 2027 Lantern
            </p>
            <p className="mt-2 font-serif text-sm text-[#9EA1AE]">
              Every wish rises live into the sky and bursts into fireworks at midnight.
            </p>
          </div>
        ) : (
          lanterns.map((lantern, idx) => {
            const left = 8 + ((idx * 19 + 11) % 76);
            const top = 22 + ((idx * 23 + 7) % 40);
            const glow = HOUSE_GLOW[lantern.house] ?? '#F4C96B';
            return (
              <button
                key={lantern.id}
                type="button"
                data-lantern
                onClick={() => setSelected(lantern)}
                style={{ left: `${left}%`, top: `${top}%` }}
                className="group absolute z-10 flex -translate-x-1/2 -translate-y-1/2 cursor-pointer flex-col items-center"
                title={`Wish from ${lantern.authorName}`}
              >
                <span
                  className="block h-7 w-5 rounded-[6px_6px_4px_4px] border border-[#FFF5DC]/50 transition-transform group-hover:scale-125"
                  style={{
                    background: `radial-gradient(circle at 50% 60%, #FFF7DC 0%, ${glow} 65%, #7A4B16 100%)`,
                    boxShadow: `0 0 20px ${glow}99`,
                  }}
                />
                <span className="mt-1 hidden text-[9px] text-[#E6E3DC]/80 sm:block">
                  {lantern.authorName.split(' ')[0]}
                </span>
              </button>
            );
          })
        )}

        {/* Selected Lantern Wish Overlay */}
        {selected && (
          <div className="glass-modal animate-modal-in absolute bottom-4 left-1/2 z-30 w-[90%] max-w-md -translate-x-1/2 rounded-2xl border-[#D4B06A]/45 px-5 py-3.5 text-center">
            <p className="font-serif text-sm italic text-[#F4F1EA]">“{selected.wish}”</p>
            <p className="mt-1 text-[10px] tracking-[0.18em] text-[#D4B06A] uppercase">
              — {selected.authorName}
            </p>
          </div>
        )}
      </div>

      {/* Release Lantern Bar */}
      <form
        onSubmit={handleRelease}
        className="flex flex-col gap-3 border-t border-[#D4B06A]/18 bg-[#0A0F1F]/55 p-4 sm:flex-row sm:items-center"
      >
        <input
          type="text"
          value={wishText}
          onChange={(e) => setWishText(e.target.value)}
          maxLength={140}
          placeholder="Write a New Year 2027 wish to float in the live sky..."
          className="glass-input flex-1 rounded-full px-4 py-2.5 text-sm text-[#F4F1EA] outline-none focus:border-[#D4B06A]"
        />
        <div className="flex flex-wrap gap-2">
          <button
            type="submit"
            disabled={sending || !wishText.trim()}
            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#D4B06A] px-5 py-2.5 font-display text-xs font-semibold tracking-[0.14em] text-[#090B12] uppercase transition-all hover:bg-[#E6C782] disabled:opacity-45 sm:flex-none"
          >
            <Send className="h-3.5 w-3.5" />
            <span>{sending ? 'Rising...' : user ? 'Release Lantern' : 'Sign In & Float'}</span>
          </button>
          <button
            type="button"
            onClick={triggerFireworks}
            className="glass-pill inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2.5 font-display text-xs text-[#E6C782] uppercase transition-colors hover:bg-[#161D32]/80 sm:flex-none"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Fireworks</span>
          </button>
        </div>
      </form>
    </div>
  );
}
