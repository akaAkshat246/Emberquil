import { useEffect, useState } from 'react';
import { addDoc, collection, deleteDoc, doc, getDocs, limit, query, serverTimestamp, where } from 'firebase/firestore';
import { Lock, Trash2, Unlock, X } from 'lucide-react';
import { WaxSealColorId } from '@/src/types/wizarding';
import { WAX_SEALS } from '@/src/data/wizardingData';
import { RealisticWaxSeal } from '@/src/components/HogwartsMarks';
import { db, handleFirestoreError, OperationType } from '@/src/lib/firebase';
import { useAuth } from '@/src/components/AuthContext';

interface TimeCapsuleItem {
  id: string;
  title: string;
  message: string;
  sealColor: WaxSealColorId;
  unlockAt: string;
}

const UNLOCK_2028 = '2028-01-01T00:00:00';

function formatRemaining(unlockIso: string): { unlocked: boolean; label: string } {
  const diff = new Date(unlockIso).getTime() - Date.now();
  if (diff <= 0) return { unlocked: true, label: 'Ready to Open' };
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  return { unlocked: false, label: `${days}d ${hours}h ${mins}m left` };
}

export function TimeCapsuleModal({ onClose }: { onClose: () => void }) {
  const { user, signInWithGoogle } = useAuth();
  const [title, setTitle] = useState('Dear Future Me · 2028');
  const [message, setMessage] = useState('');
  const [sealColor, setSealColor] = useState<WaxSealColorId>('emerald');
  const [items, setItems] = useState<TimeCapsuleItem[]>([]);
  const [saving, setSaving] = useState(false);
  const [nowTick, setNowTick] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setNowTick((t) => t + 1), 30000);
    return () => window.clearInterval(id);
  }, []);

  const loadCapsules = async () => {
    if (!user) return;
    const path = `users/${user.uid}/timeLockedLetters`;
    try {
      const q = query(
        collection(db, path),
        where('ownerUid', '==', user.uid),
        limit(30),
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
              title: String(data.title || 'Future Letter'),
              message: String(data.message || ''),
              sealColor: (data.sealColor as WaxSealColorId) || 'emerald',
              unlockAt: String(data.unlockAt || UNLOCK_2028),
            },
          };
        })
        .sort((a, b) => b.ts - a.ts)
        .map((entry) => entry.item);
      setItems(sorted);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  };

  useEffect(() => {
    loadCapsules();
  }, [user]);

  const handleSeal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    if (!user) {
      await signInWithGoogle();
      return;
    }
    setSaving(true);
    const path = `users/${user.uid}/timeLockedLetters`;
    try {
      await addDoc(collection(db, path), {
        ownerUid: user.uid,
        title: (title.trim() || 'Dear Future Me').slice(0, 64),
        message: message.trim().slice(0, 1200),
        sealColor,
        unlockAt: UNLOCK_2028,
        createdAt: serverTimestamp(),
      });
      setMessage('');
      await loadCapsules();
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!user) return;
    const path = `users/${user.uid}/timeLockedLetters/${id}`;
    try {
      await deleteDoc(doc(db, path));
      setItems((prev) => prev.filter((i) => i.id !== id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  // Prevent unused warning on nowTick
  void nowTick;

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
            Time-Locked Vault · Opens 1 Jan 2028
          </p>
          <button type="button" onClick={onClose} aria-label="Close time vault" className="cursor-pointer text-[#B8BAC6] hover:text-[#F4F1EA]">
            <X className="h-5 w-5" />
          </button>
        </div>

        <h3 className="mt-2 font-display text-2xl font-semibold text-[#F4F1EA]">
          Write to Your Future Self
        </h3>
        <p className="mt-1 font-serif text-sm text-[#B8BAC6]">
          Sealed privately to your account and locked until midnight on 1 January 2028.
        </p>

        {!user && (
          <div className="mt-4 flex items-center justify-between gap-3 border border-[#D4B06A]/22 bg-[#121626] p-3 text-xs text-[#C6C4BE]">
            <span>Sign in with Google to store your 2028 vault safely across devices.</span>
            <button type="button" onClick={signInWithGoogle} className="shrink-0 cursor-pointer bg-[#D4B06A] px-3 py-1.5 font-semibold text-[#090B12]">
              Sign In
            </button>
          </div>
        )}

        <form onSubmit={handleSeal} className="mt-5 space-y-4">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={64}
            className="w-full border border-[#D4B06A]/25 bg-[#090B12] px-3.5 py-2 text-sm text-[#F4F1EA] outline-none focus:border-[#D4B06A]"
          />
          <textarea
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            maxLength={1200}
            placeholder="What do you hope you feel proud of on 1 January 2028?"
            className="w-full resize-none border border-[#D4B06A]/25 bg-[#090B12] px-3.5 py-2.5 font-serif text-sm text-[#F4F1EA] outline-none focus:border-[#D4B06A]"
          />
          <div className="flex flex-wrap items-center justify-between gap-4">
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
            <button
              type="submit"
              disabled={saving || !message.trim()}
              className="inline-flex cursor-pointer items-center gap-2 bg-[#D4B06A] px-5 py-2.5 font-display text-xs font-semibold tracking-[0.16em] text-[#090B12] uppercase disabled:opacity-45"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>{saving ? 'Locking...' : user ? 'Lock Until 2028' : 'Sign In & Lock'}</span>
            </button>
          </div>
        </form>

        {items.length > 0 && (
          <div className="mt-7 space-y-2.5 border-t border-[#D4B06A]/18 pt-5">
            <p className="text-[10px] tracking-[0.22em] text-[#D4B06A] uppercase">
              Your Sealed Capsules ({items.length})
            </p>
            {items.map((item) => {
              const status = formatRemaining(item.unlockAt);
              return (
                <div key={item.id} className="border border-[#D4B06A]/18 bg-[#090B12] p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <RealisticWaxSeal colorId={item.sealColor} label="28" className="h-9 w-9 shrink-0" />
                      <div>
                        <p className="font-display text-sm font-semibold text-[#F4F1EA]">
                          {item.title}
                        </p>
                        <p className="inline-flex items-center gap-1 text-[11px] text-[#E6C782]">
                          {status.unlocked ? <Unlock className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
                          <span>{status.label}</span>
                        </p>
                      </div>
                    </div>
                    <button type="button" onClick={() => handleDelete(item.id)} aria-label="Delete capsule" className="cursor-pointer text-[#9EA1AE] hover:text-[#E39A94]">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  {status.unlocked ? (
                    <p className="mt-3 font-serif text-sm text-[#D0CEC8]">{item.message}</p>
                  ) : (
                    <p className="mt-2 font-serif text-xs italic text-[#7E8292]">
                      Sealed securely until midnight on 1 January 2028.
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
