import { useEffect, useState } from 'react';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { Flag, ShieldBan, Smartphone, X, Copy, Check } from 'lucide-react';
import { WaxSealColorId } from '@/src/types/wizarding';
import { WAX_SEALS } from '@/src/data/wizardingData';
import { RealisticWaxSeal } from '@/src/components/HogwartsMarks';
import { db, generateSafeId, handleFirestoreError, OperationType } from '@/src/lib/firebase';
import { useAuth } from '@/src/components/AuthContext';
import { useShakeToUnseal } from '@/src/lib/useShakeToUnseal';

interface AnonLetterDoc {
  id: string;
  recipientLabel: string;
  message: string;
  hints: string[];
  choices: string[];
  correctIndex: number;
  senderDisplay: string;
  senderUid: string;
  sealColor: WaxSealColorId;
}

interface AnonymousLettersModalProps {
  initialLetterId?: string | null;
  defaultSender: string;
  onClose: () => void;
}

export function AnonymousLettersModal({
  initialLetterId = null,
  defaultSender,
  onClose,
}: AnonymousLettersModalProps) {
  const { user, signInWithGoogle } = useAuth();
  const [tab, setTab] = useState<'send' | 'open'>(initialLetterId ? 'open' : 'send');

  // Composer state
  const [recipientLabel, setRecipientLabel] = useState('A Mystery Friend');
  const [message, setMessage] = useState('');
  const [hint1, setHint1] = useState('');
  const [hint2, setHint2] = useState('');
  const [hint3, setHint3] = useState('');
  const [decoy1, setDecoy1] = useState('Fred');
  const [decoy2, setDecoy2] = useState('Luna');
  const [decoy3, setDecoy3] = useState('Cedric');
  const [sealColor, setSealColor] = useState<WaxSealColorId>('plum');
  const [sending, setSending] = useState(false);
  const [createdId, setCreatedId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [sentList, setSentList] = useState<AnonLetterDoc[]>([]);

  // Receiver state
  const [lookupId, setLookupId] = useState(initialLetterId ?? '');
  const [openedDoc, setOpenedDoc] = useState<AnonLetterDoc | null>(null);
  const [sealBroken, setSealBroken] = useState(false);
  const [revealedHints, setRevealedHints] = useState(0);
  const [guessedIdx, setGuessedIdx] = useState<number | null>(null);
  const [blockedSet, setBlockedSet] = useState<Set<string>>(new Set());
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('Unwanted or unkind message');
  const [feedback, setFeedback] = useState<string | null>(null);

  const { motionSupported, needsPermission, enableMotion } = useShakeToUnseal({
    enabled: Boolean(tab === 'open' && openedDoc && !sealBroken),
    onShake: () => setSealBroken(true),
  });

  useEffect(() => {
    if (!user) return;
    const loadMeta = async () => {
      try {
        const sentQ = query(
          collection(db, 'anonymousLetters'),
          where('senderUid', '==', user.uid),
          limit(20),
        );
        const snap = await getDocs(sentQ);
        const sortedSent = snap.docs
          .map((d) => {
            const data = d.data();
            return {
              ts: data.createdAt?.toMillis?.() ?? 0,
              item: {
                id: d.id,
                ...(data as Omit<AnonLetterDoc, 'id'>),
              },
            };
          })
          .sort((a, b) => b.ts - a.ts)
          .map((e) => e.item);
        setSentList(sortedSent);
        const blockSnap = await getDocs(
          query(
            collection(db, `users/${user.uid}/blockedSenders`),
            where('ownerUid', '==', user.uid),
            limit(50),
          ),
        );
        setBlockedSet(new Set(blockSnap.docs.map((b) => b.id)));
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, 'anonymousLetters');
      }
    };
    loadMeta();
  }, [user]);

  useEffect(() => {
    if (initialLetterId) {
      fetchLetter(initialLetterId);
    }
  }, [initialLetterId]);

  const fetchLetter = async (id: string) => {
    const clean = id.trim();
    if (!clean) return;
    setFeedback(null);
    setOpenedDoc(null);
    setSealBroken(false);
    setRevealedHints(0);
    setGuessedIdx(null);
    try {
      const snap = await getDoc(doc(db, 'anonymousLetters', clean));
      if (!snap.exists()) {
        setFeedback('No anonymous letter found with that ID.');
        return;
      }
      const data = snap.data() as Omit<AnonLetterDoc, 'id'>;
      setOpenedDoc({ id: snap.id, ...data });
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `anonymousLetters/${clean}`);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (!user) {
      await signInWithGoogle();
      return;
    }
    if (!message.trim() || !hint1.trim() || !hint2.trim() || !hint3.trim()) {
      setFeedback('Please write a message and all 3 hints before sealing.');
      return;
    }
    const senderName = (user.displayName || defaultSender || 'Secret Admirer').slice(0, 48);
    const allChoices = [
      senderName,
      (decoy1.trim() || 'Option A').slice(0, 48),
      (decoy2.trim() || 'Option B').slice(0, 48),
      (decoy3.trim() || 'Option C').slice(0, 48),
    ];
    // Shuffle choices deterministically/randomly and track correctIndex
    const pairs = allChoices.map((label, idx) => ({ label, isCorrect: idx === 0 }));
    pairs.sort(() => Math.random() - 0.5);
    const correctIndex = pairs.findIndex((p) => p.isCorrect);

    const id = generateSafeId('anon');
    setSending(true);
    try {
      const payload: Omit<AnonLetterDoc, 'id'> = {
        recipientLabel: (recipientLabel.trim() || 'A Mystery Friend').slice(0, 48),
        message: message.trim().slice(0, 500),
        hints: [hint1.trim().slice(0, 120), hint2.trim().slice(0, 120), hint3.trim().slice(0, 120)],
        choices: pairs.map((p) => p.label),
        correctIndex,
        senderDisplay: senderName,
        senderUid: user.uid,
        sealColor,
      };
      await setDoc(doc(db, 'anonymousLetters', id), {
        ...payload,
        createdAt: serverTimestamp(),
      });
      setCreatedId(id);
      setSentList((prev) => [{ id, ...payload }, ...prev]);
      setMessage('');
      setHint1('');
      setHint2('');
      setHint3('');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `anonymousLetters/${id}`);
    } finally {
      setSending(false);
    }
  };

  const handleBlockSender = async () => {
    if (!openedDoc) return;
    if (!user) {
      await signInWithGoogle();
      return;
    }
    const path = `users/${user.uid}/blockedSenders/${openedDoc.senderUid}`;
    try {
      await setDoc(doc(db, path), {
        blockedUid: openedDoc.senderUid,
        ownerUid: user.uid,
        createdAt: serverTimestamp(),
      });
      setBlockedSet((prev) => new Set(prev).add(openedDoc.senderUid));
      setFeedback('Sender blocked. Their anonymous letters are now hidden.');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  };

  const handleReport = async () => {
    if (!openedDoc) return;
    if (!user) {
      await signInWithGoogle();
      return;
    }
    const reportId = generateSafeId('rep');
    try {
      await setDoc(doc(db, 'reports', reportId), {
        letterId: openedDoc.id,
        reporterUid: user.uid,
        reason: reportReason.slice(0, 160),
        createdAt: serverTimestamp(),
      });
      setReportOpen(false);
      setFeedback('Report submitted. Thank you for keeping the Owlery kind.');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `reports/${reportId}`);
    }
  };

  const copyShareUrl = (id: string) => {
    const url = `${window.location.origin}${window.location.pathname}?anon=${id}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const isBlocked = openedDoc ? blockedSet.has(openedDoc.senderUid) : false;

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
            Anonymous Letters · 3 Hints &amp; Guess
          </p>
          <button type="button" onClick={onClose} aria-label="Close anonymous letters" className="cursor-pointer text-[#B8BAC6] hover:text-[#F4F1EA]">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 inline-flex border border-[#D4B06A]/25 bg-[#090B12] p-1">
          <button
            type="button"
            onClick={() => setTab('send')}
            className={`cursor-pointer px-4 py-1.5 text-xs uppercase tracking-[0.12em] ${
              tab === 'send' ? 'bg-[#D4B06A] text-[#090B12]' : 'text-[#C6C4BE]'
            }`}
          >
            Send Secret Letter
          </button>
          <button
            type="button"
            onClick={() => setTab('open')}
            className={`cursor-pointer px-4 py-1.5 text-xs uppercase tracking-[0.12em] ${
              tab === 'open' ? 'bg-[#D4B06A] text-[#090B12]' : 'text-[#C6C4BE]'
            }`}
          >
            Open &amp; Guess
          </button>
        </div>

        {tab === 'send' && (
          <form onSubmit={handleSend} className="mt-5 space-y-4">
            {!user && (
              <div className="flex items-center justify-between gap-3 border border-[#D4B06A]/28 bg-[#121626] p-3.5 text-xs text-[#E6E3DC]">
                <span>Google Sign-In is required to send anonymous letters (keeps the community safe).</span>
                <button
                  type="button"
                  onClick={signInWithGoogle}
                  className="shrink-0 cursor-pointer bg-[#D4B06A] px-3.5 py-1.5 font-semibold text-[#090B12]"
                >
                  Sign In
                </button>
              </div>
            )}

            <input
              type="text"
              value={recipientLabel}
              onChange={(e) => setRecipientLabel(e.target.value)}
              maxLength={48}
              placeholder="Recipient name or nickname"
              className="w-full border border-[#D4B06A]/25 bg-[#090B12] px-3.5 py-2 text-sm text-[#F4F1EA] outline-none focus:border-[#D4B06A]"
            />

            <textarea
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength={500}
              placeholder="Write your kind anonymous wish for 2027..."
              className="w-full resize-none border border-[#D4B06A]/25 bg-[#090B12] px-3.5 py-2.5 text-sm text-[#F4F1EA] outline-none focus:border-[#D4B06A]"
            />

            <div className="grid gap-2.5 sm:grid-cols-3">
              <input value={hint1} onChange={(e) => setHint1(e.target.value)} maxLength={120} placeholder="Hint 1" className="border border-[#D4B06A]/22 bg-[#090B12] px-3 py-2 text-xs text-[#F4F1EA] outline-none focus:border-[#D4B06A]" />
              <input value={hint2} onChange={(e) => setHint2(e.target.value)} maxLength={120} placeholder="Hint 2" className="border border-[#D4B06A]/22 bg-[#090B12] px-3 py-2 text-xs text-[#F4F1EA] outline-none focus:border-[#D4B06A]" />
              <input value={hint3} onChange={(e) => setHint3(e.target.value)} maxLength={120} placeholder="Hint 3" className="border border-[#D4B06A]/22 bg-[#090B12] px-3 py-2 text-xs text-[#F4F1EA] outline-none focus:border-[#D4B06A]" />
            </div>

            <div className="grid gap-2.5 sm:grid-cols-3">
              <input value={decoy1} onChange={(e) => setDecoy1(e.target.value)} maxLength={40} placeholder="Decoy Name 1" className="border border-[#D4B06A]/18 bg-[#090B12] px-3 py-2 text-xs text-[#B8BAC6] outline-none" />
              <input value={decoy2} onChange={(e) => setDecoy2(e.target.value)} maxLength={40} placeholder="Decoy Name 2" className="border border-[#D4B06A]/18 bg-[#090B12] px-3 py-2 text-xs text-[#B8BAC6] outline-none" />
              <input value={decoy3} onChange={(e) => setDecoy3(e.target.value)} maxLength={40} placeholder="Decoy Name 3" className="border border-[#D4B06A]/18 bg-[#090B12] px-3 py-2 text-xs text-[#B8BAC6] outline-none" />
            </div>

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
                disabled={sending}
                className="cursor-pointer bg-[#D4B06A] px-5 py-2.5 font-display text-xs font-semibold tracking-[0.16em] text-[#090B12] uppercase"
              >
                {sending ? 'Sealing...' : user ? 'Seal Anonymous Letter' : 'Sign In & Send'}
              </button>
            </div>

            {createdId && (
              <div className="flex flex-wrap items-center justify-between gap-3 border border-[#54A87F]/50 bg-[#12261F] p-3.5 text-xs text-[#D5F2E4]">
                <span>Letter sealed! Share this link with your recipient.</span>
                <button
                  type="button"
                  onClick={() => copyShareUrl(createdId)}
                  className="inline-flex cursor-pointer items-center gap-1.5 bg-[#54A87F] px-3 py-1.5 font-semibold text-[#08120E]"
                >
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy Link'}</span>
                </button>
              </div>
            )}

            {sentList.length > 0 && (
              <div className="border-t border-[#D4B06A]/18 pt-4">
                <p className="mb-2 text-[10px] tracking-[0.2em] text-[#9EA1AE] uppercase">Your Sent Anonymous Links</p>
                <div className="space-y-2">
                  {sentList.map((s) => (
                    <div key={s.id} className="flex items-center justify-between border border-[#D4B06A]/14 bg-[#090B12] px-3 py-2 text-xs">
                      <span className="text-[#E6E3DC]">To {s.recipientLabel}</span>
                      <button type="button" onClick={() => copyShareUrl(s.id)} className="cursor-pointer text-[#E6C782] hover:underline">
                        Copy Link
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </form>
        )}

        {tab === 'open' && (
          <div className="mt-5 space-y-5">
            <div className="flex gap-2">
              <input
                type="text"
                value={lookupId}
                onChange={(e) => setLookupId(e.target.value)}
                placeholder="Paste anonymous letter ID..."
                className="flex-1 border border-[#D4B06A]/25 bg-[#090B12] px-3.5 py-2 text-sm text-[#F4F1EA] outline-none focus:border-[#D4B06A]"
              />
              <button
                type="button"
                onClick={() => fetchLetter(lookupId)}
                className="cursor-pointer bg-[#D4B06A] px-4 py-2 font-display text-xs font-semibold text-[#090B12] uppercase"
              >
                Open
              </button>
            </div>

            {openedDoc && isBlocked && (
              <div className="border border-[#C54A3D]/40 bg-[#261213] p-5 text-center text-sm text-[#F3B7B2]">
                This letter is from a sender you blocked.
              </div>
            )}

            {openedDoc && !isBlocked && !sealBroken && (
              <div className="flex flex-col items-center border border-[#D4B06A]/22 bg-[#090B12] p-8 text-center">
                <p className="text-xs tracking-[0.2em] text-[#D4B06A] uppercase">
                  For {openedDoc.recipientLabel}
                </p>
                <div className="my-5 cursor-pointer" onClick={() => setSealBroken(true)}>
                  <RealisticWaxSeal colorId={openedDoc.sealColor} label="?" className="h-24 w-24" />
                </div>
                <div className="flex flex-wrap justify-center gap-3">
                  {motionSupported && needsPermission && (
                    <button type="button" onClick={enableMotion} className="inline-flex cursor-pointer items-center gap-1.5 border border-[#D4B06A]/40 px-4 py-2 text-xs text-[#E6C782]">
                      <Smartphone className="h-3.5 w-3.5" />
                      Enable Shake
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setSealBroken(true)}
                    className="cursor-pointer bg-[#D4B06A] px-6 py-2.5 font-display text-xs font-semibold tracking-[0.16em] text-[#090B12] uppercase"
                  >
                    {motionSupported ? 'Shake or Tap to Unseal' : 'Crack Wax Seal'}
                  </button>
                </div>
              </div>
            )}

            {openedDoc && !isBlocked && sealBroken && (
              <div className="space-y-5 border border-[#D4B06A]/28 bg-[#090B12] p-6">
                <p className="font-serif text-lg leading-relaxed text-[#F4F1EA]">
                  “{openedDoc.message}”
                </p>

                {/* 3 Hints */}
                <div className="space-y-2 border-t border-[#D4B06A]/18 pt-4">
                  <div className="flex items-center justify-between">
                    <p className="text-[11px] tracking-[0.2em] text-[#D4B06A] uppercase">
                      Sender Hints ({revealedHints} / 3)
                    </p>
                    {revealedHints < 3 && (
                      <button
                        type="button"
                        onClick={() => setRevealedHints((h) => Math.min(3, h + 1))}
                        className="cursor-pointer text-xs text-[#E6C782] underline"
                      >
                        Reveal Next Hint
                      </button>
                    )}
                  </div>
                  {openedDoc.hints.slice(0, revealedHints).map((hint, idx) => (
                    <p key={idx} className="border border-[#D4B06A]/15 bg-[#111626] px-3.5 py-2 text-sm text-[#D0CEC8]">
                      Hint {idx + 1}: {hint}
                    </p>
                  ))}
                </div>

                {/* Guess Who Sent It */}
                <div className="border-t border-[#D4B06A]/18 pt-4">
                  <p className="mb-2.5 text-[11px] tracking-[0.2em] text-[#D4B06A] uppercase">
                    Guess Who Sent It
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {openedDoc.choices.map((name, idx) => {
                      const isCorrect = idx === openedDoc.correctIndex;
                      const picked = guessedIdx === idx;
                      let cls = 'border-[#D4B06A]/22 bg-[#121626] text-[#F4F1EA] hover:border-[#D4B06A]';
                      if (guessedIdx !== null) {
                        if (isCorrect) cls = 'border-[#54A87F] bg-[#142D23] text-[#F4F1EA]';
                        else if (picked) cls = 'border-[#C54A3D] bg-[#2D1516] text-[#F4F1EA]';
                      }
                      return (
                        <button
                          key={`${name}-${idx}`}
                          type="button"
                          disabled={guessedIdx !== null}
                          onClick={() => setGuessedIdx(idx)}
                          className={`cursor-pointer border px-3 py-2.5 text-sm ${cls}`}
                        >
                          {name}
                        </button>
                      );
                    })}
                  </div>
                  {guessedIdx !== null && (
                    <p className="mt-3 text-sm text-[#E6C782]">
                      {guessedIdx === openedDoc.correctIndex
                        ? `Correct! It really was ${openedDoc.senderDisplay}.`
                        : `Not quite! The secret sender was ${openedDoc.senderDisplay}.`}
                    </p>
                  )}
                </div>

                {/* Safety Controls: Block & Report */}
                <div className="flex flex-wrap items-center gap-3 border-t border-[#D4B06A]/15 pt-4">
                  <button
                    type="button"
                    onClick={handleBlockSender}
                    className="inline-flex cursor-pointer items-center gap-1.5 border border-[#C54A3D]/40 px-3 py-1.5 text-xs text-[#E8A59E] hover:bg-[#2A1415]"
                  >
                    <ShieldBan className="h-3.5 w-3.5" />
                    <span>Block Sender</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setReportOpen((v) => !v)}
                    className="inline-flex cursor-pointer items-center gap-1.5 border border-[#D4B06A]/28 px-3 py-1.5 text-xs text-[#C6C4BE] hover:text-[#F4F1EA]"
                  >
                    <Flag className="h-3.5 w-3.5" />
                    <span>Report Letter</span>
                  </button>
                </div>

                {reportOpen && (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={reportReason}
                      onChange={(e) => setReportReason(e.target.value)}
                      maxLength={160}
                      className="flex-1 border border-[#D4B06A]/25 bg-[#121626] px-3 py-1.5 text-xs text-[#F4F1EA]"
                    />
                    <button
                      type="button"
                      onClick={handleReport}
                      className="cursor-pointer bg-[#A83834] px-3 py-1.5 text-xs text-white"
                    >
                      Submit
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {feedback && (
          <p className="mt-4 text-xs text-[#E6C782]">{feedback}</p>
        )}
      </div>
    </div>
  );
}
