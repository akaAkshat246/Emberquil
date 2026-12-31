import { useEffect, useRef, useState } from 'react';
import { addDoc, collection, deleteDoc, doc, getDocs, limit, query, serverTimestamp, where } from 'firebase/firestore';
import { Mic, Play, Smartphone, Square, Trash2, X } from 'lucide-react';
import { WaxSealColorId } from '@/src/types/wizarding';
import { WAX_SEALS } from '@/src/data/wizardingData';
import { RealisticWaxSeal } from '@/src/components/HogwartsMarks';
import { db, handleFirestoreError, OperationType } from '@/src/lib/firebase';
import { useAuth } from '@/src/components/AuthContext';
import { useShakeToUnseal } from '@/src/lib/useShakeToUnseal';

interface VoiceSealItem {
  id: string;
  title: string;
  sender: string;
  sealColor: WaxSealColorId;
  durationSec: number;
  audioDataUrl: string;
}

interface VoiceWaxSealModalProps {
  defaultSender: string;
  onClose: () => void;
}

export function VoiceWaxSealModal({ defaultSender, onClose }: VoiceWaxSealModalProps) {
  const { user, signInWithGoogle } = useAuth();
  const [title, setTitle] = useState('My 2027 Midnight Wish');
  const [sender, setSender] = useState(defaultSender || 'Hogwarts Student');
  const [sealColor, setSealColor] = useState<WaxSealColorId>('crimson');
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [audioDataUrl, setAudioDataUrl] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [seals, setSeals] = useState<VoiceSealItem[]>([]);
  const [activeSeal, setActiveSeal] = useState<VoiceSealItem | null>(null);
  const [sealBroken, setSealBroken] = useState(false);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const loadSeals = async () => {
    if (!user) return;
    const path = `users/${user.uid}/voiceSeals`;
    try {
      const q = query(
        collection(db, path),
        where('ownerUid', '==', user.uid),
        limit(20),
      );
      const snap = await getDocs(q);
      const sorted = snap.docs
        .map((d) => {
          const data = d.data();
          const ts = data.createdAt?.toMillis?.() ?? 0;
          return {
            ts,
            item: {
              id: d.id,
              title: String(data.title || 'Voice Wish'),
              sender: String(data.sender || 'Wizard'),
              sealColor: (data.sealColor as WaxSealColorId) || 'crimson',
              durationSec: Number(data.durationSec || 5),
              audioDataUrl: String(data.audioDataUrl || ''),
            },
          };
        })
        .sort((a, b) => b.ts - a.ts)
        .map((entry) => entry.item);
      setSeals(sorted);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  };

  useEffect(() => {
    loadSeals();
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      recorderRef.current?.stream.getTracks().forEach((t) => t.stop());
    };
  }, [user]);

  const breakAndPlay = () => {
    if (!activeSeal) return;
    setSealBroken(true);
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => {});
    }
  };

  const { motionSupported, needsPermission, enableMotion } = useShakeToUnseal({
    enabled: Boolean(activeSeal && !sealBroken),
    onShake: breakAndPlay,
  });

  const startRecording = async () => {
    setErrorMsg(null);
    setAudioDataUrl(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/webm')
          ? 'audio/webm'
          : '';
      const recorder = new MediaRecorder(
        stream,
        mimeType ? { mimeType, audioBitsPerSecond: 16000 } : { audioBitsPerSecond: 16000 },
      );
      chunksRef.current = [];
      recorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: mimeType || 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = () => {
          const result = typeof reader.result === 'string' ? reader.result : null;
          if (result && result.length > 180000) {
            setErrorMsg('Clip too large for cloud seal — try a slightly shorter wish.');
            return;
          }
          setAudioDataUrl(result);
        };
        reader.readAsDataURL(blob);
      };

      recorder.start();
      setRecording(true);
      setElapsed(0);
      timerRef.current = window.setInterval(() => {
        setElapsed((prev) => {
          if (prev + 1 >= 15) {
            stopRecording();
            return 15;
          }
          return prev + 1;
        });
      }, 1000);
    } catch {
      setErrorMsg('Microphone permission is required to record a 15-second voice wax seal.');
    }
  };

  const stopRecording = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
    setRecording(false);
  };

  const handleSaveSeal = async () => {
    if (!audioDataUrl) return;
    if (!user) {
      const item: VoiceSealItem = {
        id: `local-${Date.now()}`,
        title: title.trim() || 'Voice Wish',
        sender: sender.trim() || 'Hogwarts Student',
        sealColor,
        durationSec: Math.max(1, elapsed),
        audioDataUrl,
      };
      setSeals((prev) => [item, ...prev]);
      setActiveSeal(item);
      setSealBroken(false);
      setAudioDataUrl(null);
      return;
    }

    setSaving(true);
    const path = `users/${user.uid}/voiceSeals`;
    try {
      await addDoc(collection(db, path), {
        ownerUid: user.uid,
        title: (title.trim() || 'Voice Wish').slice(0, 60),
        sender: (sender.trim() || 'Hogwarts Student').slice(0, 40),
        sealColor,
        durationSec: Math.max(1, Math.min(15, elapsed)),
        audioDataUrl,
        createdAt: serverTimestamp(),
      });
      setAudioDataUrl(null);
      await loadSeals();
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (id.startsWith('local-') || !user) {
      setSeals((prev) => prev.filter((s) => s.id !== id));
      if (activeSeal?.id === id) setActiveSeal(null);
      return;
    }
    const path = `users/${user.uid}/voiceSeals/${id}`;
    try {
      await deleteDoc(doc(db, path));
      setSeals((prev) => prev.filter((s) => s.id !== id));
      if (activeSeal?.id === id) setActiveSeal(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#06080F]/88 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto border border-[#D4B06A]/35 bg-[#0D101B] p-6 sm:p-9"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <p className="text-[11px] tracking-[0.24em] text-[#D4B06A] uppercase">
            Voice Wax Seal · 15-Second Wish
          </p>
          <button type="button" onClick={onClose} aria-label="Close voice wax seal" className="cursor-pointer text-[#B8BAC6] hover:text-[#F4F1EA]">
            <X className="h-5 w-5" />
          </button>
        </div>

        {activeSeal ? (
          <div className="mt-6 text-center">
            <h3 className="font-display text-2xl font-semibold text-[#F4F1EA]">
              {activeSeal.title}
            </h3>
            <p className="mt-1 text-xs text-[#9EA1AE]">
              Sealed by {activeSeal.sender} · {activeSeal.durationSec}s
            </p>
            <div className="my-7 flex justify-center">
              <button
                type="button"
                onClick={breakAndPlay}
                className={`cursor-pointer transition-transform ${sealBroken ? 'scale-90 opacity-70' : 'hover:scale-105'}`}
              >
                <RealisticWaxSeal colorId={activeSeal.sealColor} label={activeSeal.sender} className="h-28 w-28" />
              </button>
            </div>
            <audio ref={audioRef} src={activeSeal.audioDataUrl} controls={sealBroken} className={sealBroken ? 'mx-auto w-full max-w-sm' : 'hidden'} />
            {!sealBroken && (
              <div className="flex flex-wrap justify-center gap-3">
                {motionSupported && needsPermission && (
                  <button type="button" onClick={enableMotion} className="inline-flex cursor-pointer items-center gap-1.5 border border-[#D4B06A]/40 px-4 py-2 text-xs text-[#E6C782]">
                    <Smartphone className="h-3.5 w-3.5" />
                    Enable Shake
                  </button>
                )}
                <button
                  type="button"
                  onClick={breakAndPlay}
                  className="inline-flex cursor-pointer items-center gap-2 bg-[#D4B06A] px-6 py-2.5 font-display text-xs font-semibold tracking-[0.16em] text-[#090B12] uppercase"
                >
                  <Play className="h-4 w-4" />
                  <span>{motionSupported ? 'Shake or Tap to Unseal & Play' : 'Break Seal & Play'}</span>
                </button>
              </div>
            )}
            <button
              type="button"
              onClick={() => {
                setActiveSeal(null);
                setSealBroken(false);
              }}
              className="mt-6 cursor-pointer text-xs text-[#9EA1AE] hover:text-[#E6C782]"
            >
              Back to Recorder
            </button>
          </div>
        ) : (
          <div className="mt-5 space-y-5">
            {!user && (
              <div className="flex items-center justify-between gap-3 border border-[#D4B06A]/22 bg-[#121626] p-3 text-xs text-[#C6C4BE]">
                <span>Sign in with Google to save voice seals to your account.</span>
                <button type="button" onClick={signInWithGoogle} className="shrink-0 cursor-pointer bg-[#D4B06A] px-3 py-1.5 font-semibold text-[#090B12]">
                  Sign In
                </button>
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={60}
                placeholder="Wish title"
                className="border border-[#D4B06A]/25 bg-[#090B12] px-3.5 py-2 text-sm text-[#F4F1EA] outline-none focus:border-[#D4B06A]"
              />
              <input
                type="text"
                value={sender}
                onChange={(e) => setSender(e.target.value)}
                maxLength={40}
                placeholder="Your name"
                className="border border-[#D4B06A]/25 bg-[#090B12] px-3.5 py-2 text-sm text-[#F4F1EA] outline-none focus:border-[#D4B06A]"
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex gap-2">
                {WAX_SEALS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSealColor(s.id)}
                    className={`h-7 w-7 cursor-pointer rounded-full border-2 ${
                      sealColor === s.id ? 'border-[#F4F1EA]' : 'border-transparent'
                    }`}
                    style={{ backgroundColor: s.hex }}
                    aria-label={s.label}
                  />
                ))}
              </div>
              <span className="font-display text-sm tabular-nums text-[#E6C782]">
                {elapsed}s / 15s
              </span>
            </div>

            <div className="flex flex-wrap justify-center gap-3 border border-[#D4B06A]/18 bg-[#090B12] p-5">
              {!recording ? (
                <button
                  type="button"
                  onClick={startRecording}
                  className="inline-flex cursor-pointer items-center gap-2 bg-[#A83834] px-6 py-3 font-display text-xs font-semibold tracking-[0.16em] text-white uppercase hover:bg-[#C0423E]"
                >
                  <Mic className="h-4 w-4" />
                  <span>Record 15s Wish</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={stopRecording}
                  className="inline-flex cursor-pointer items-center gap-2 bg-[#D4B06A] px-6 py-3 font-display text-xs font-semibold tracking-[0.16em] text-[#090B12] uppercase"
                >
                  <Square className="h-4 w-4" />
                  <span>Stop ({15 - elapsed}s left)</span>
                </button>
              )}
            </div>

            {errorMsg && <p className="text-xs text-[#E39A94]">{errorMsg}</p>}

            {audioDataUrl && (
              <div className="space-y-3 border border-[#D4B06A]/25 bg-[#121626] p-4">
                <audio src={audioDataUrl} controls className="w-full" />
                <button
                  type="button"
                  onClick={handleSaveSeal}
                  disabled={saving}
                  className="w-full cursor-pointer bg-[#D4B06A] py-2.5 font-display text-xs font-semibold tracking-[0.16em] text-[#090B12] uppercase"
                >
                  {saving ? 'Sealing...' : 'Seal Voice Wish'}
                </button>
              </div>
            )}

            {seals.length > 0 && (
              <div>
                <p className="mb-2 text-[10px] tracking-[0.22em] text-[#D4B06A] uppercase">
                  Sealed Voice Wishes ({seals.length})
                </p>
                <div className="space-y-2">
                  {seals.map((item) => (
                    <div key={item.id} className="flex items-center justify-between gap-3 border border-[#D4B06A]/18 bg-[#090B12] p-3">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveSeal(item);
                          setSealBroken(false);
                        }}
                        className="flex cursor-pointer items-center gap-3 text-left"
                      >
                        <RealisticWaxSeal colorId={item.sealColor} label={item.sender} className="h-9 w-9 shrink-0" />
                        <div>
                          <p className="font-display text-sm text-[#F4F1EA]">{item.title}</p>
                          <p className="text-[11px] text-[#9EA1AE]">Tap to unseal &amp; play · {item.durationSec}s</p>
                        </div>
                      </button>
                      <button type="button" onClick={() => handleDelete(item.id)} aria-label="Delete seal" className="cursor-pointer text-[#9EA1AE] hover:text-[#E39A94]">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
