import { useEffect, useState } from 'react';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  query,
  serverTimestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import { BookOpen, Check, Copy, Lock, Plus, X } from 'lucide-react';
import { BOTANICAL_STEMS } from '@/src/components/BotanicalArtwork';
import { REAL_BOTANICAL_SOURCES } from '@/src/lib/botanicalCutouts';
import { db, generateSafeId, handleFirestoreError, OperationType } from '@/src/lib/firebase';
import { useAuth } from '@/src/components/AuthContext';

interface GrimoireDoc {
  id: string;
  title: string;
  creatorName: string;
  creatorUid: string;
  unlockAt: string;
  pageCount: number;
}

interface GrimoirePageDoc {
  id: string;
  authorName: string;
  message: string;
  flowerId: string;
}

interface GroupGrimoireModalProps {
  initialGrimoireId?: string | null;
  defaultAuthor: string;
  onClose: () => void;
}

const MIDNIGHT_2027 = '2027-01-01T00:00:00';
const GRIMOIRE_FLOWERS = BOTANICAL_STEMS.slice(0, 5);

export function GroupGrimoireModal({
  initialGrimoireId = null,
  defaultAuthor,
  onClose,
}: GroupGrimoireModalProps) {
  const { user, signInWithGoogle } = useAuth();
  const [grimoire, setGrimoire] = useState<GrimoireDoc | null>(null);
  const [pages, setPages] = useState<GrimoirePageDoc[]>([]);
  const [createTitle, setCreateTitle] = useState('Our 2027 Spellbook');
  const [openImmediately, setOpenImmediately] = useState(false);
  const [joinId, setJoinId] = useState(initialGrimoireId ?? '');
  const [authorName, setAuthorName] = useState(defaultAuthor || 'Hogwarts Friend');
  const [pageMessage, setPageMessage] = useState('');
  const [flowerId, setFlowerId] = useState(GRIMOIRE_FLOWERS[0].id);
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [pageIndex, setPageIndex] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadGrimoire = async (id: string) => {
    const clean = id.trim();
    if (!clean) return;
    setFeedback(null);
    try {
      const snap = await getDoc(doc(db, 'grimoires', clean));
      if (!snap.exists()) {
        setFeedback('No Group Grimoire found with that ID.');
        return;
      }
      const data = snap.data() as Omit<GrimoireDoc, 'id'>;
      setGrimoire({ id: snap.id, ...data });

      const pagesSnap = await getDocs(
        query(
          collection(db, `grimoires/${clean}/pages`),
          where('grimoireId', '==', clean),
          limit(50),
        ),
      );
      const sortedPages = pagesSnap.docs
        .map((d) => {
          const data = d.data();
          return {
            ts: data.createdAt?.toMillis?.() ?? 0,
            item: {
              id: d.id,
              ...(data as Omit<GrimoirePageDoc, 'id'>),
            },
          };
        })
        .sort((a, b) => a.ts - b.ts)
        .map((entry) => entry.item);
      setPages(sortedPages);
      setPageIndex(0);
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `grimoires/${clean}`);
    }
  };

  useEffect(() => {
    if (initialGrimoireId) {
      loadGrimoire(initialGrimoireId);
    }
  }, [initialGrimoireId]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      await signInWithGoogle();
      return;
    }
    const id = generateSafeId('grim');
    const unlockAt = openImmediately ? new Date(Date.now() - 1000).toISOString() : MIDNIGHT_2027;
    setSaving(true);
    try {
      const batch = writeBatch(db);
      batch.set(doc(db, 'grimoires', id), {
        title: (createTitle.trim() || 'Our 2027 Grimoire').slice(0, 64),
        creatorName: (user.displayName || authorName || 'Host').slice(0, 40),
        creatorUid: user.uid,
        unlockAt,
        pageCount: 0,
        createdAt: serverTimestamp(),
      });
      await batch.commit();
      setJoinId(id);
      await loadGrimoire(id);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `grimoires/${id}`);
    } finally {
      setSaving(false);
    }
  };

  const handleAddPage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!grimoire || !pageMessage.trim()) return;
    if (!user) {
      await signInWithGoogle();
      return;
    }
    setSaving(true);
    const pageId = generateSafeId('pg');
    try {
      const batch = writeBatch(db);
      batch.set(doc(db, `grimoires/${grimoire.id}/pages`, pageId), {
        grimoireId: grimoire.id,
        authorName: (authorName.trim() || user.displayName || 'Friend').slice(0, 40),
        authorUid: user.uid,
        message: pageMessage.trim().slice(0, 400),
        flowerId,
        createdAt: serverTimestamp(),
      });
      batch.update(doc(db, 'grimoires', grimoire.id), {
        pageCount: increment(1),
      });
      await batch.commit();
      setPageMessage('');
      await loadGrimoire(grimoire.id);
      setFeedback('Your page & flower were bound into the Grimoire!');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `grimoires/${grimoire.id}/pages/${pageId}`);
    } finally {
      setSaving(false);
    }
  };

  const copyLink = () => {
    if (!grimoire) return;
    const url = `${window.location.origin}${window.location.pathname}?grimoire=${grimoire.id}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const isUnlocked = grimoire ? new Date(grimoire.unlockAt).getTime() <= Date.now() : false;
  const activePage = pages[pageIndex];
  const activeFlower = activePage
    ? BOTANICAL_STEMS.find((f) => f.id === activePage.flowerId) ?? GRIMOIRE_FLOWERS[0]
    : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#06080F]/88 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto border border-[#D4B06A]/35 bg-[#0D101B] p-6 sm:p-9"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <p className="text-[11px] tracking-[0.24em] text-[#D4B06A] uppercase">
            Group Grimoire · Shared Spellbook
          </p>
          <button type="button" onClick={onClose} aria-label="Close grimoire" className="cursor-pointer text-[#B8BAC6] hover:text-[#F4F1EA]">
            <X className="h-5 w-5" />
          </button>
        </div>

        {!grimoire ? (
          <div className="mt-5 space-y-6">
            <form onSubmit={handleCreate} className="space-y-3 border border-[#D4B06A]/20 bg-[#090B12] p-5">
              <h3 className="font-display text-xl font-semibold text-[#F4F1EA]">
                Start a New Group Grimoire
              </h3>
              <p className="font-serif text-sm text-[#B8BAC6]">
                Share one link with friends—each adds a page and a real pressed flower.
              </p>
              <input
                type="text"
                value={createTitle}
                onChange={(e) => setCreateTitle(e.target.value)}
                maxLength={64}
                className="w-full border border-[#D4B06A]/25 bg-[#0D101B] px-3.5 py-2 text-sm text-[#F4F1EA] outline-none focus:border-[#D4B06A]"
              />
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#C6C4BE]">
                <input
                  type="checkbox"
                  checked={openImmediately}
                  onChange={(e) => setOpenImmediately(e.target.checked)}
                  className="accent-[#D4B06A]"
                />
                Allow reading immediately (unchecked = opens at midnight 2027)
              </label>
              <div>
                <button
                  type="submit"
                  disabled={saving}
                  className="cursor-pointer bg-[#D4B06A] px-5 py-2.5 font-display text-xs font-semibold tracking-[0.16em] text-[#090B12] uppercase"
                >
                  {saving ? 'Binding...' : user ? 'Create Grimoire' : 'Sign In & Create'}
                </button>
              </div>
            </form>

            <div className="flex gap-2">
              <input
                type="text"
                value={joinId}
                onChange={(e) => setJoinId(e.target.value)}
                placeholder="Or open shared Grimoire ID..."
                className="flex-1 border border-[#D4B06A]/25 bg-[#090B12] px-3.5 py-2 text-sm text-[#F4F1EA] outline-none"
              />
              <button
                type="button"
                onClick={() => loadGrimoire(joinId)}
                className="cursor-pointer border border-[#D4B06A]/45 px-4 py-2 font-display text-xs text-[#E6C782] uppercase"
              >
                Open
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-5 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D4B06A]/18 pb-4">
              <div>
                <h3 className="font-display text-2xl font-semibold text-[#F4F1EA]">
                  {grimoire.title}
                </h3>
                <p className="text-xs text-[#9EA1AE]">
                  Hosted by {grimoire.creatorName} · {pages.length} page{pages.length === 1 ? '' : 's'} bound
                </p>
              </div>
              <button
                type="button"
                onClick={copyLink}
                className="inline-flex cursor-pointer items-center gap-1.5 border border-[#D4B06A]/45 px-3.5 py-2 text-xs text-[#E6C782]"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? 'Link Copied' : 'Share Link'}</span>
              </button>
            </div>

            {/* Book Viewer */}
            {!isUnlocked ? (
              <div className="border border-[#D4B06A]/25 bg-[#121626] p-8 text-center">
                <Lock className="mx-auto h-9 w-9 text-[#D4B06A]" />
                <p className="mt-3 font-display text-xl text-[#F4F1EA]">
                  Sealed Until Midnight 2027
                </p>
                <p className="mt-1 font-serif text-sm text-[#B8BAC6]">
                  {pages.length} friend page{pages.length === 1 ? '' : 's'} are already tucked inside. Add yours below!
                </p>
              </div>
            ) : activePage && activeFlower ? (
              <div className="relative overflow-hidden border border-[#8E6A3A]/55 p-6 sm:p-8">
                <img
                  src={REAL_BOTANICAL_SOURCES.parchmentBg}
                  alt="Grimoire parchment page"
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-[#EFE0BE]/32" />
                <div className="relative z-10 grid items-center gap-5 sm:grid-cols-[1fr_130px]">
                  <div className="text-[#2B1F14]">
                    <p className="text-[10px] tracking-[0.22em] text-[#6B4D2B] uppercase">
                      Page {pageIndex + 1} of {pages.length}
                    </p>
                    <p className="mt-3 font-serif text-lg leading-relaxed">
                      “{activePage.message}”
                    </p>
                    <p className="mt-4 font-display text-xs font-semibold text-[#1E5434] uppercase">
                      — {activePage.authorName}
                    </p>
                  </div>
                  <div className="mx-auto w-28 rounded-sm bg-white/75 p-2 shadow">
                    <img
                      src={activeFlower.photoSrc}
                      alt={activeFlower.name}
                      referrerPolicy="no-referrer"
                      className="h-28 w-full object-contain mix-blend-multiply"
                    />
                  </div>
                </div>
                {pages.length > 1 && (
                  <div className="relative z-10 mt-5 flex justify-between text-xs text-[#3C2B1A]">
                    <button
                      type="button"
                      disabled={pageIndex === 0}
                      onClick={() => setPageIndex((i) => Math.max(0, i - 1))}
                      className="cursor-pointer disabled:opacity-35"
                    >
                      Previous Page
                    </button>
                    <button
                      type="button"
                      disabled={pageIndex + 1 >= pages.length}
                      onClick={() => setPageIndex((i) => Math.min(pages.length - 1, i + 1))}
                      className="cursor-pointer disabled:opacity-35"
                    >
                      Next Page
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="border border-[#D4B06A]/18 bg-[#090B12] p-6 text-center text-sm text-[#9EA1AE]">
                <BookOpen className="mx-auto mb-2 h-6 w-6 text-[#D4B06A]" />
                No pages added yet — be the first to sign the Grimoire below!
              </div>
            )}

            {/* Add Page Form */}
            <form onSubmit={handleAddPage} className="space-y-3 border-t border-[#D4B06A]/18 pt-5">
              <p className="text-[11px] font-medium tracking-[0.2em] text-[#D4B06A] uppercase">
                Add Your Page &amp; Pressed Flower
              </p>
              <input
                type="text"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                maxLength={40}
                placeholder="Your name"
                className="w-full border border-[#D4B06A]/25 bg-[#090B12] px-3.5 py-2 text-sm text-[#F4F1EA] outline-none"
              />
              <textarea
                rows={3}
                value={pageMessage}
                onChange={(e) => setPageMessage(e.target.value)}
                maxLength={400}
                placeholder="Write a memory or New Year 2027 wish for the group..."
                className="w-full resize-none border border-[#D4B06A]/25 bg-[#090B12] px-3.5 py-2 text-sm text-[#F4F1EA] outline-none"
              />
              <div className="flex flex-wrap gap-2">
                {GRIMOIRE_FLOWERS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFlowerId(f.id)}
                    className={`flex cursor-pointer items-center gap-2 border px-2.5 py-1.5 text-xs ${
                      flowerId === f.id
                        ? 'border-[#D4B06A] bg-[#192038] text-[#F4F1EA]'
                        : 'border-[#D4B06A]/18 bg-[#090B12] text-[#B8BAC6]'
                    }`}
                  >
                    <img src={f.photoSrc} alt={f.name} referrerPolicy="no-referrer" className="h-6 w-5 bg-white object-contain" />
                    <span>{f.name.split(' ')[0]}</span>
                  </button>
                ))}
              </div>
              <button
                type="submit"
                disabled={saving || !pageMessage.trim()}
                className="inline-flex cursor-pointer items-center gap-2 bg-[#D4B06A] px-5 py-2.5 font-display text-xs font-semibold tracking-[0.16em] text-[#090B12] uppercase disabled:opacity-45"
              >
                <Plus className="h-4 w-4" />
                <span>{saving ? 'Binding...' : user ? 'Add Page to Grimoire' : 'Sign In & Add Page'}</span>
              </button>
            </form>

            <button
              type="button"
              onClick={() => setGrimoire(null)}
              className="cursor-pointer text-xs text-[#9EA1AE] hover:text-[#E6C782]"
            >
              Switch or Create Another Grimoire
            </button>
          </div>
        )}

        {feedback && <p className="mt-4 text-xs text-[#E6C782]">{feedback}</p>}
      </div>
    </div>
  );
}
