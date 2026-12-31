import { useEffect, useState } from 'react';
import { Check, CloudCheck, Copy, Download, ExternalLink, LogIn, LogOut, RotateCcw, Trash2, X } from 'lucide-react';
import { ActiveModal, WizardingPassport } from '@/src/types/wizarding';
import { ARTICLES, HOUSES, PATRONUSES } from '@/src/data/wizardingData';
import { HouseCrest, PatronusGlyph, WandIllustration } from '@/src/components/WizardingMarks';
import { RealisticWaxSeal } from '@/src/components/HogwartsMarks';
import { BouquetSvg } from '@/src/components/BotanicalArtwork';
import { RealBouquetCanvas } from '@/src/components/RealBouquetCanvas';
import { downloadGreetingCardPng } from '@/src/lib/exportCanvas';
import { useAuth } from '@/src/components/AuthContext';
import {
  buildGiftShareUrl,
  deleteSharedGift,
  listMySharedGifts,
  SharedGiftRecord,
} from '@/src/lib/sharedGifts';

interface PassportDrawerProps {
  passport: WizardingPassport;
  cloudSynced?: boolean;
  onClose: () => void;
  onUpdateName: (name: string) => void;
  onUpdateWish2027: (wish: string) => void;
  onOpenModal: (modal: ActiveModal) => void;
  onOpenGift?: (giftId: string) => void;
  onDeleteBouquet: (id: string) => void;
  onDeleteCard: (id: string) => void;
  onReset: () => void;
}

export function PassportDrawer({
  passport,
  cloudSynced = false,
  onClose,
  onUpdateName,
  onUpdateWish2027,
  onOpenModal,
  onOpenGift,
  onDeleteBouquet,
  onDeleteCard,
  onReset,
}: PassportDrawerProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const [drawerTab, setDrawerTab] = useState<'passport' | 'inbox'>('passport');
  const [sentGifts, setSentGifts] = useState<SharedGiftRecord[]>([]);
  const [loadingGifts, setLoadingGifts] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const { user, signInWithGoogle, signOutUser } = useAuth();
  const house = passport.house ? HOUSES[passport.house] : null;
  const patronus = passport.patronus ? PATRONUSES[passport.patronus] : null;
  const savedArticles = ARTICLES.filter((a) => passport.bookmarkedArticleIds.includes(a.id));

  useEffect(() => {
    if (drawerTab !== 'inbox' || !user) return;
    let active = true;
    setLoadingGifts(true);
    listMySharedGifts(user.uid)
      .then((rows) => {
        if (active) setSentGifts(rows);
      })
      .finally(() => {
        if (active) setLoadingGifts(false);
      });
    return () => {
      active = false;
    };
  }, [drawerTab, user]);

  const handleCopyGift = (id: string) => {
    navigator.clipboard?.writeText(buildGiftShareUrl(id)).catch(() => {});
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1600);
  };

  const handleDeleteGift = async (id: string) => {
    await deleteSharedGift(id);
    setSentGifts((prev) => prev.filter((g) => g.id !== id));
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#06080F]/75 backdrop-blur-sm" onClick={onClose}>
      <aside
        className="glass-modal animate-modal-in flex h-full w-full max-w-md flex-col overflow-y-auto rounded-l-3xl border-y-0 border-r-0 p-6 sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <p className="text-[11px] font-medium tracking-[0.26em] text-[#D4B06A] uppercase">
            Wizarding Passport · 2027
          </p>
          <button type="button" onClick={onClose} aria-label="Close passport" className="cursor-pointer text-[#B8BAC6] hover:text-[#F4F1EA]">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Account Sign-In / Sign-Out */}
        <div className="glass-card mt-5 flex items-center justify-between gap-3 rounded-2xl px-4 py-3">
          {user ? (
            <>
              <div className="flex min-w-0 items-center gap-2.5">
                {user.photoURL && (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || 'Account'}
                    referrerPolicy="no-referrer"
                    className="h-7 w-7 rounded-full border border-[#D4B06A]/45 object-cover"
                  />
                )}
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium text-[#F4F1EA]">
                    {user.displayName || 'Signed In'}
                  </p>
                  <p className="truncate text-[10px] text-[#9EA1AE]">
                    {cloudSynced ? (
                      <span className="inline-flex items-center gap-1 text-[#7CD4AC]">
                        <CloudCheck className="h-3 w-3" /> Cloud synced
                      </span>
                    ) : (
                      user.email
                    )}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={signOutUser}
                className="glass-pill inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full px-3 py-1.5 text-[11px] text-[#E6C782] hover:bg-[#1B2138]"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            </>
          ) : (
            <>
              <p className="text-xs text-[#C6C4BE]">
                Sign in to sync your Passport, gifts &amp; letters.
              </p>
              <button
                type="button"
                onClick={signInWithGoogle}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-[#D4B06A] px-3.5 py-1.5 text-[11px] font-semibold text-[#090B12] hover:bg-[#E6C782]"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Sign In</span>
              </button>
            </>
          )}
        </div>

        {/* Drawer Tabs */}
        <div className="glass-pill mt-4 grid grid-cols-2 rounded-full p-1">
          <button
            type="button"
            onClick={() => setDrawerTab('passport')}
            className={`cursor-pointer rounded-full py-2 font-display text-[11px] font-semibold tracking-[0.14em] uppercase transition-colors ${
              drawerTab === 'passport' ? 'bg-[#D4B06A] text-[#090B12]' : 'text-[#C6C4BE]'
            }`}
          >
            Passport
          </button>
          <button
            type="button"
            onClick={() => setDrawerTab('inbox')}
            className={`cursor-pointer rounded-full py-2 font-display text-[11px] font-semibold tracking-[0.14em] uppercase transition-colors ${
              drawerTab === 'inbox' ? 'bg-[#D4B06A] text-[#090B12]' : 'text-[#C6C4BE]'
            }`}
          >
            Mail &amp; Links
          </button>
        </div>

        {drawerTab === 'inbox' ? (
          <div className="mt-5 flex-1 space-y-4">
            {!user ? (
              <div className="border border-[#D4B06A]/18 bg-[#101424] p-6 text-center">
                <p className="font-serif text-sm text-[#C6C4BE]">
                  Sign in with Google to view all shareable Howlers, Bouquets, Hogwarts Cards, and Owlery links you have created.
                </p>
                <button
                  type="button"
                  onClick={signInWithGoogle}
                  className="mt-4 cursor-pointer bg-[#D4B06A] px-4 py-2 font-display text-xs font-semibold text-[#090B12] uppercase"
                >
                  Sign In with Google
                </button>
              </div>
            ) : loadingGifts ? (
              <p className="py-8 text-center font-serif text-sm text-[#9EA1AE]">
                Loading your sealed dispatches…
              </p>
            ) : sentGifts.length === 0 ? (
              <div className="border border-[#D4B06A]/18 bg-[#101424] p-6 text-center">
                <p className="font-serif text-sm text-[#B8BAC6]">
                  No shared links yet. Tap “Share Link” on any Bouquet, Hogwarts Card, Owlery Letter, or Howler!
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {sentGifts.map((g) => (
                  <div
                    key={g.id}
                    className="border border-[#D4B06A]/18 bg-[#0E1220] p-3.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <span className="text-[10px] tracking-[0.16em] text-[#D4B06A] uppercase">
                          {g.kind}
                        </span>
                        <p className="truncate font-display text-sm font-semibold text-[#F4F1EA]">
                          {g.title}
                        </p>
                        <p className="truncate text-[11px] text-[#9EA1AE]">
                          For {g.recipientName}
                        </p>
                      </div>
                      <RealisticWaxSeal colorId={g.sealColor} label={g.senderName} className="h-8 w-8 shrink-0" />
                    </div>
                    <div className="mt-3 flex items-center gap-2">
                      {onOpenGift && (
                        <button
                          type="button"
                          onClick={() => onOpenGift(g.id)}
                          className="inline-flex cursor-pointer items-center gap-1 border border-[#D4B06A]/35 px-2.5 py-1 text-[11px] text-[#E6C782] hover:bg-[#192038]"
                        >
                          <ExternalLink className="h-3 w-3" />
                          <span>Open</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleCopyGift(g.id)}
                        className="inline-flex cursor-pointer items-center gap-1 border border-[#D4B06A]/22 px-2.5 py-1 text-[11px] text-[#C6C4BE] hover:text-[#F4F1EA]"
                      >
                        {copiedId === g.id ? <Check className="h-3 w-3 text-[#54A87F]" /> : <Copy className="h-3 w-3" />}
                        <span>{copiedId === g.id ? 'Copied' : 'Copy Link'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteGift(g.id)}
                        aria-label="Delete shared gift"
                        className="ml-auto cursor-pointer p-1 text-[#9EA1AE] hover:text-[#E39A94]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
        <>
        {/* Name & Stats */}
        <div className="mt-4 border border-[#D4B06A]/20 bg-[#101424] p-5">
          <label className="block text-[10px] tracking-[0.2em] text-[#9EA1AE] uppercase">
            Wizard Name
          </label>
          <input
            type="text"
            value={passport.wizardName}
            onChange={(e) => onUpdateName(e.target.value)}
            maxLength={40}
            className="mt-1.5 w-full border-b border-[#D4B06A]/35 bg-transparent pb-1 font-display text-xl font-semibold text-[#F4F1EA] outline-none focus:border-[#D4B06A]"
          />
          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            <div>
              <span className="block font-display text-xl font-semibold text-[#E6C782]">
                {passport.housePoints}
              </span>
              <span className="text-[10px] tracking-[0.14em] text-[#9EA1AE] uppercase">Points</span>
            </div>
            <div>
              <span className="block font-display text-xl font-semibold text-[#F4F1EA]">
                {Object.keys(passport.completedQuizzes).length}
              </span>
              <span className="text-[10px] tracking-[0.14em] text-[#9EA1AE] uppercase">Quizzes</span>
            </div>
            <div>
              <span className="block font-display text-xl font-semibold text-[#F4F1EA]">
                {passport.owleryLetters.length}
              </span>
              <span className="text-[10px] tracking-[0.14em] text-[#9EA1AE] uppercase">Letters</span>
            </div>
          </div>
        </div>

        {/* 2027 New Year Intention */}
        <div className="mt-5 border border-[#D4B06A]/20 bg-[#0F1322] p-4">
          <label className="block text-[10px] tracking-[0.2em] text-[#D4B06A] uppercase">
            2027 New Year Intention
          </label>
          <textarea
            rows={2}
            value={passport.wish2027}
            onChange={(e) => onUpdateWish2027(e.target.value)}
            placeholder="Write a promise to carry into 2027..."
            maxLength={200}
            className="mt-2 w-full resize-none bg-transparent font-serif text-sm leading-relaxed text-[#E6E3DC] placeholder-[#6E7282] outline-none"
          />
        </div>

        {/* House, Wand, Patronus */}
        <div className="mt-5 space-y-3">
          <div className="flex items-center justify-between border border-[#D4B06A]/18 bg-[#0E1220] p-4">
            <div className="flex items-center gap-3">
              {house ? <HouseCrest house={house.id} className="h-11 w-11" /> : null}
              <div>
                <p className="text-[10px] tracking-[0.18em] text-[#9EA1AE] uppercase">House</p>
                <p className="font-display text-base font-semibold text-[#F4F1EA]">
                  {house ? house.name : 'Not Yet Sorted'}
                </p>
              </div>
            </div>
            <button type="button" onClick={() => onOpenModal('sorting')} className="cursor-pointer text-[11px] tracking-[0.14em] text-[#E6C782] uppercase">
              {house ? 'Change' : 'Sort'}
            </button>
          </div>

          <div className="border border-[#D4B06A]/18 bg-[#0E1220] p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] tracking-[0.18em] text-[#9EA1AE] uppercase">Wand</p>
                <p className="font-display text-base font-semibold text-[#F4F1EA]">
                  {passport.wand ? `${passport.wand.wood} · ${passport.wand.core}` : 'Unmatched'}
                </p>
              </div>
              <button type="button" onClick={() => onOpenModal('wand')} className="cursor-pointer text-[11px] tracking-[0.14em] text-[#E6C782] uppercase">
                {passport.wand ? 'View' : 'Match'}
              </button>
            </div>
            {passport.wand && <WandIllustration wand={passport.wand} className="mt-3 h-10 w-full" />}
          </div>

          <div className="flex items-center justify-between border border-[#D4B06A]/18 bg-[#0E1220] p-4">
            <div className="flex items-center gap-3">
              {patronus ? <PatronusGlyph patronus={patronus.id} className="h-11 w-11" /> : null}
              <div>
                <p className="text-[10px] tracking-[0.18em] text-[#9EA1AE] uppercase">Patronus</p>
                <p className="font-display text-base font-semibold text-[#F4F1EA]">
                  {patronus ? patronus.name : 'Unrevealed'}
                </p>
              </div>
            </div>
            <button type="button" onClick={() => onOpenModal('patronus')} className="cursor-pointer text-[11px] tracking-[0.14em] text-[#E6C782] uppercase">
              {patronus ? 'Summon' : 'Cast'}
            </button>
          </div>
        </div>

        {/* Saved Bouquets */}
        {passport.bouquets.length > 0 && (
          <div className="mt-6">
            <p className="text-[10px] tracking-[0.22em] text-[#D4B06A] uppercase">
              Saved Bouquets ({passport.bouquets.length})
            </p>
            <div className="mt-2.5 space-y-2.5">
              {passport.bouquets.map((bq) => (
                <div key={bq.id} className="flex items-center justify-between gap-3 border border-[#D4B06A]/18 bg-[#0E1220] p-3">
                  <div className="flex items-center gap-3">
                    {bq.placements && bq.placements.length > 0 ? (
                      <div className="w-12 shrink-0">
                        <RealBouquetCanvas
                          placements={bq.placements}
                          wrap={bq.wrap}
                          ribbon={bq.ribbon}
                          bowStyle={bq.bowStyle ?? 'satin'}
                          tissueLiner={bq.tissueLiner ?? true}
                          compact
                        />
                      </div>
                    ) : (
                      <BouquetSvg stemIds={bq.stems.slice(0, 6)} wrap={bq.wrap} ribbon={bq.ribbon} className="h-14 w-12 shrink-0" />
                    )}
                    <div>
                      <p className="font-display text-sm font-semibold text-[#F4F1EA]">{bq.title}</p>
                      <p className="text-[11px] text-[#9EA1AE]">{bq.stems.length} stems · {bq.createdAt}</p>
                    </div>
                  </div>
                  <button type="button" onClick={() => onDeleteBouquet(bq.id)} aria-label="Delete bouquet" className="cursor-pointer text-[#9EA1AE] hover:text-[#E39A94]">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Saved Greeting Cards */}
        {passport.greetingCards.length > 0 && (
          <div className="mt-6">
            <p className="text-[10px] tracking-[0.22em] text-[#D4B06A] uppercase">
              Saved Greeting Cards ({passport.greetingCards.length})
            </p>
            <div className="mt-2.5 space-y-2.5">
              {passport.greetingCards.map((card) => (
                <div key={card.id} className="flex items-center justify-between gap-3 border border-[#D4B06A]/18 bg-[#0E1220] p-3">
                  <div className="flex items-center gap-3">
                    <RealisticWaxSeal colorId={card.sealColor} label={card.sender} className="h-9 w-9 shrink-0" />
                    <div>
                      <p className="font-display text-sm font-semibold text-[#F4F1EA]">{card.headline}</p>
                      <p className="text-[11px] text-[#9EA1AE]">For {card.recipient} · {card.createdAt}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => downloadGreetingCardPng(card)}
                      aria-label="Download card PNG"
                      className="cursor-pointer text-[#E6C782] hover:text-[#F4F1EA]"
                    >
                      <Download className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteCard(card.id)}
                      aria-label="Delete card"
                      className="cursor-pointer text-[#9EA1AE] hover:text-[#E39A94]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Owlery Letters */}
        {passport.owleryLetters.length > 0 && (
          <div className="mt-6">
            <p className="text-[10px] tracking-[0.22em] text-[#D4B06A] uppercase">
              Owlery Letters ({passport.owleryLetters.length})
            </p>
            <div className="mt-2.5 space-y-2">
              {passport.owleryLetters.map((l) => (
                <div key={l.id} className="border border-[#D4B06A]/16 bg-[#0E1220] p-3">
                  <p className="font-display text-sm text-[#F4F1EA]">{l.title}</p>
                  <p className="text-[11px] text-[#9EA1AE]">To {l.recipient} · {l.createdAt}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Bookmarked Articles */}
        {savedArticles.length > 0 && (
          <div className="mt-6">
            <p className="text-[10px] tracking-[0.22em] text-[#D4B06A] uppercase">
              Saved Articles ({savedArticles.length})
            </p>
            <ul className="mt-2 space-y-1.5 text-xs text-[#C6C4BE]">
              {savedArticles.map((a) => (
                <li key={a.id}>· {a.title}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Reset Passport */}
        <div className="mt-auto pt-8">
          <div className="gilt-rule mb-5" />
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#9EA1AE] hover:text-[#E39A94]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Wizarding Passport</span>
            </button>
          ) : (
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-[#E39A94]">Clear all local data?</span>
              <div className="flex gap-2">
                <button type="button" onClick={() => setConfirmReset(false)} className="cursor-pointer border border-[#D4B06A]/25 px-3 py-1 text-xs text-[#C6C4BE]">
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onReset();
                    setConfirmReset(false);
                  }}
                  className="cursor-pointer bg-[#A83834] px-3 py-1 text-xs text-[#F4F1EA]"
                >
                  Confirm
                </button>
              </div>
            </div>
          )}
        </div>
        </>
        )}
      </aside>
    </div>
  );
}
