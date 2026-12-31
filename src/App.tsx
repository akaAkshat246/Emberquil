import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import {
  ActiveModal,
  HouseId,
  OwleryLetter,
  PatronusId,
  Quiz,
  SavedBouquet,
  SavedGreetingCard,
  WandResult,
  WizardingPassport,
} from '@/src/types/wizarding';
import { HOUSES, PATRONUSES } from '@/src/data/wizardingData';
import { loadPassport, resetPassport, savePassport } from '@/src/lib/storage';
import { ensureGsapPlugins, gsap, prefersReducedMotion, ScrollTrigger } from '@/src/lib/gsapSetup';
import { AppRoute, getRouteFromPath, ROUTE_SEO, SITE_ORIGIN, SUBPAGE_META } from '@/src/lib/routes';
import { useAuth } from '@/src/components/AuthContext';
import { loadCloudPassport, saveCloudPassport } from '@/src/lib/sharedGifts';
import { AmbientStarfield } from '@/src/components/AmbientStarfield';
import { DotWaveDivider } from '@/src/components/DotWaveDivider';
import { Header } from '@/src/components/Header';
import { HeroSection } from '@/src/components/HeroSection';
import { HomeShowcaseSection } from '@/src/components/HomeShowcaseSection';
import { Footer } from '@/src/components/Footer';
import type { ExperienceModal } from '@/src/components/MidnightExperiencesSection';

const GiftStudioSection = lazy(() =>
  import('@/src/components/GiftStudioSection').then((m) => ({ default: m.GiftStudioSection })),
);
const CeremoniesHub = lazy(() =>
  import('@/src/components/CeremoniesHub').then((m) => ({ default: m.CeremoniesHub })),
);
const NewsSection = lazy(() =>
  import('@/src/components/NewsSection').then((m) => ({ default: m.NewsSection })),
);
const QuizzesSection = lazy(() =>
  import('@/src/components/QuizzesSection').then((m) => ({ default: m.QuizzesSection })),
);
const PortkeyGamesSection = lazy(() =>
  import('@/src/components/PortkeyGamesSection').then((m) => ({ default: m.PortkeyGamesSection })),
);
const FactFilesSection = lazy(() =>
  import('@/src/components/FactFilesSection').then((m) => ({ default: m.FactFilesSection })),
);
const MidnightLanternSection = lazy(() =>
  import('@/src/components/MidnightExperiencesSection').then((m) => ({
    default: m.MidnightLanternSection,
  })),
);
const SpellsPageSection = lazy(() =>
  import('@/src/components/MidnightExperiencesSection').then((m) => ({
    default: m.SpellsPageSection,
  })),
);
const SortingModal = lazy(() =>
  import('@/src/components/SortingModal').then((m) => ({ default: m.SortingModal })),
);
const WandModal = lazy(() =>
  import('@/src/components/WandModal').then((m) => ({ default: m.WandModal })),
);
const PatronusModal = lazy(() =>
  import('@/src/components/PatronusModal').then((m) => ({ default: m.PatronusModal })),
);
const OwleryModal = lazy(() =>
  import('@/src/components/OwleryModal').then((m) => ({ default: m.OwleryModal })),
);
const PassportDrawer = lazy(() =>
  import('@/src/components/PassportDrawer').then((m) => ({ default: m.PassportDrawer })),
);
const WizardWrappedModal = lazy(() =>
  import('@/src/components/WizardWrappedModal').then((m) => ({ default: m.WizardWrappedModal })),
);
const HowlerModal = lazy(() =>
  import('@/src/components/HowlerModal').then((m) => ({ default: m.HowlerModal })),
);
const CandleRevealModal = lazy(() =>
  import('@/src/components/CandleRevealModal').then((m) => ({ default: m.CandleRevealModal })),
);
const VoiceWaxSealModal = lazy(() =>
  import('@/src/components/VoiceWaxSealModal').then((m) => ({ default: m.VoiceWaxSealModal })),
);
const TimeCapsuleModal = lazy(() =>
  import('@/src/components/TimeCapsuleModal').then((m) => ({ default: m.TimeCapsuleModal })),
);
const AnonymousLettersModal = lazy(() =>
  import('@/src/components/AnonymousLettersModal').then((m) => ({
    default: m.AnonymousLettersModal,
  })),
);
const GroupGrimoireModal = lazy(() =>
  import('@/src/components/GroupGrimoireModal').then((m) => ({ default: m.GroupGrimoireModal })),
);
const SharedGiftViewerModal = lazy(() =>
  import('@/src/components/SharedGiftViewerModal').then((m) => ({
    default: m.SharedGiftViewerModal,
  })),
);

export default function App() {
  const { user } = useAuth();
  const [route, setRoute] = useState<AppRoute>(() => getRouteFromPath(window.location.pathname));
  const [passport, setPassport] = useState<WizardingPassport>(() => loadPassport());
  const [cloudReadyUid, setCloudReadyUid] = useState<string | null>(null);
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [activeExperience, setActiveExperience] = useState<ExperienceModal>(null);
  const [initialAnonId, setInitialAnonId] = useState<string | null>(null);
  const [initialGrimoireId, setInitialGrimoireId] = useState<string | null>(null);
  const [activeGiftId, setActiveGiftId] = useState<string | null>(null);
  const [lightningTrigger, setLightningTrigger] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const appRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef<HTMLDivElement | null>(null);
  const hydratedRef = useRef(false);

  // Sync browser back/forward history
  useEffect(() => {
    const onPopState = () => {
      setRoute(getRouteFromPath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((nextRoute: AppRoute, hash?: string) => {
    const url = hash ? `${nextRoute}${hash}` : nextRoute;
    const sameRoute = nextRoute === getRouteFromPath(window.location.pathname);

    if (!sameRoute || window.location.hash !== (hash ?? '')) {
      window.history.pushState({}, '', url);
    }
    setRoute(nextRoute);

    if (hash) {
      window.setTimeout(() => {
        document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, sameRoute ? 0 : 90);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  // Honor initial query deep-links (?gift=, ?anon=, ?grimoire=) and hash on load
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const giftId = params.get('gift');
    const anonId = params.get('anon');
    const grimoireId = params.get('grimoire');
    if (giftId) {
      setActiveGiftId(giftId);
    } else if (anonId) {
      setInitialAnonId(anonId);
      setActiveExperience('anonymous');
    } else if (grimoireId) {
      setInitialGrimoireId(grimoireId);
      setActiveExperience('grimoire');
    } else if (window.location.hash === '#studio') {
      window.history.replaceState({}, '', '/studio');
      setRoute('/studio');
    } else if (window.location.hash === '#lanterns') {
      window.history.replaceState({}, '', '/lanterns');
      setRoute('/lanterns');
    } else if (window.location.hash) {
      window.setTimeout(() => {
        document.querySelector(window.location.hash)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 160);
    }
  }, []);

  // Load cloud-synced Passport when user signs in
  useEffect(() => {
    if (!user) {
      setCloudReadyUid(null);
      hydratedRef.current = false;
      return;
    }
    let active = true;
    loadCloudPassport(user.uid)
      .then((cloud) => {
        if (!active) return;
        if (cloud && typeof cloud === 'object') {
          setPassport((prev) => ({
            ...prev,
            ...cloud,
            house: cloud.house ?? prev.house,
            houseTitle: cloud.houseTitle ?? prev.houseTitle,
            wand: cloud.wand ?? prev.wand,
            patronus: cloud.patronus ?? prev.patronus,
            housePoints: Math.max(prev.housePoints, Number(cloud.housePoints || 0)),
          }));
        } else {
          saveCloudPassport(user.uid, loadPassport()).catch(() => {});
        }
        hydratedRef.current = true;
        setCloudReadyUid(user.uid);
      })
      .catch(() => {
        if (active) setCloudReadyUid(null);
      });
    return () => {
      active = false;
    };
  }, [user]);

  useEffect(() => {
    savePassport(passport);
    if (!user || !hydratedRef.current || cloudReadyUid !== user.uid) return;
    const timer = window.setTimeout(() => {
      saveCloudPassport(user.uid, passport).catch(() => {});
    }, 900);
    return () => window.clearTimeout(timer);
  }, [passport, user, cloudReadyUid]);

  useEffect(() => {
    const accent = passport.house ? HOUSES[passport.house].accentHex : '#D4B06A';
    document.documentElement.style.setProperty('--house-accent', accent);
  }, [passport.house]);

  // Sync per-route SEO title, description, canonical URL, and Open Graph metadata
  useEffect(() => {
    const seo = ROUTE_SEO[route];
    const canonicalUrl = route === '/' ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${route}`;
    document.title = seo.title;

    const setMeta = (selector: string, content: string) => {
      const el = document.querySelector<HTMLMetaElement>(selector);
      if (el) el.setAttribute('content', content);
    };

    setMeta('meta[name="description"]', seo.description);
    setMeta('meta[property="og:title"]', seo.title);
    setMeta('meta[property="og:description"]', seo.description);
    setMeta('meta[property="og:url"]', canonicalUrl);
    setMeta('meta[name="twitter:title"]', seo.title);
    setMeta('meta[name="twitter:description"]', seo.description);

    const canonicalEl = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonicalEl) canonicalEl.setAttribute('href', canonicalUrl);
  }, [route]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Master GSAP ScrollTrigger reveals & top reading progress bar re-bound cleanly on route change
  useEffect(() => {
    ensureGsapPlugins();
    if (!appRef.current || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      if (progressRef.current) {
        gsap.set(progressRef.current, { scaleX: 0 });
        gsap.to(progressRef.current, {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: appRef.current,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.25,
          },
        });
      }

      gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.95) {
          gsap.set(el, { y: 0, opacity: 1, clearProps: 'transform,opacity' });
          return;
        }
        gsap.fromTo(
          el,
          { y: 18, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.65,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: el,
              start: 'top 95%',
              once: true,
            },
          },
        );
      });

      gsap.utils.toArray<HTMLElement>('[data-reveal-group]').forEach((group) => {
        const cards = group.querySelectorAll('[data-reveal-card]');
        if (cards.length === 0) return;
        const rect = group.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.95) {
          gsap.set(cards, { y: 0, opacity: 1, clearProps: 'transform,opacity' });
          return;
        }
        gsap.fromTo(
          cards,
          { y: 16, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.58,
            stagger: 0.05,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: group,
              start: 'top 95%',
              once: true,
            },
          },
        );
      });
    }, appRef);

    const refreshId = window.setTimeout(() => ScrollTrigger.refresh(), 60);
    return () => {
      window.clearTimeout(refreshId);
      ctx.revert();
    };
  }, [route]);

  const showToast = (msg: string) => setToast(msg);

  const handleSortComplete = (house: HouseId, houseTitle: string) => {
    setPassport((prev) => ({
      ...prev,
      house,
      houseTitle,
      housePoints: prev.house ? prev.housePoints : prev.housePoints + 25,
    }));
    showToast(`Sorted into ${HOUSES[house].name} · ${houseTitle}`);
  };

  const handleWandComplete = (wand: WandResult) => {
    setPassport((prev) => ({
      ...prev,
      wand,
      housePoints: prev.wand ? prev.housePoints : prev.housePoints + 15,
    }));
    showToast(`Wand matched: ${wand.wood} & ${wand.core}`);
  };

  const handlePatronusComplete = (patronus: PatronusId) => {
    setPassport((prev) => ({
      ...prev,
      patronus,
      housePoints: prev.patronus ? prev.housePoints : prev.housePoints + 20,
    }));
    showToast(`Patronus revealed: ${PATRONUSES[patronus].name}`);
  };

  const handleDispatchLetter = (letter: OwleryLetter) => {
    setPassport((prev) => ({
      ...prev,
      owleryLetters: [letter, ...prev.owleryLetters],
      housePoints: prev.housePoints + 10,
    }));
    showToast('Owlery letter sealed & dispatched (+10 pts)');
  };

  const handleToggleBookmark = (articleId: string) => {
    setPassport((prev) => {
      const exists = prev.bookmarkedArticleIds.includes(articleId);
      const next = exists
        ? prev.bookmarkedArticleIds.filter((id) => id !== articleId)
        : [...prev.bookmarkedArticleIds, articleId];
      showToast(exists ? 'Removed from saved articles' : 'Article saved to Passport');
      return { ...prev, bookmarkedArticleIds: next };
    });
  };

  const handleCompleteQuiz = (quiz: Quiz, score: number) => {
    const pointsEarned = score * quiz.pointsPerCorrect;
    setPassport((prev) => {
      const existing = prev.completedQuizzes[quiz.id];
      const delta = existing ? Math.max(0, pointsEarned - existing.pointsEarned) : pointsEarned;
      return {
        ...prev,
        housePoints: prev.housePoints + delta,
        completedQuizzes: {
          ...prev.completedQuizzes,
          [quiz.id]: {
            quizId: quiz.id,
            score: existing ? Math.max(existing.score, score) : score,
            total: quiz.questions.length,
            pointsEarned: existing ? Math.max(existing.pointsEarned, pointsEarned) : pointsEarned,
            completedAt: new Date().toISOString(),
          },
        },
      };
    });
    showToast(`${quiz.title} complete · +${pointsEarned} pts`);
  };

  const handleVotePoll = (optionId: string) => {
    setPassport((prev) => ({ ...prev, pollVoteId: optionId }));
    showToast('Vote recorded for New Year’s Eve 2027');
  };

  const handleSaveBouquet = (bouquet: SavedBouquet) => {
    setPassport((prev) => ({
      ...prev,
      bouquets: [bouquet, ...prev.bouquets],
      housePoints: prev.housePoints + 10,
    }));
    showToast(`Bouquet “${bouquet.title}” saved to Passport`);
  };

  const handleSaveCard = (card: SavedGreetingCard) => {
    setPassport((prev) => ({
      ...prev,
      greetingCards: [card, ...prev.greetingCards],
      housePoints: prev.housePoints + 10,
    }));
    showToast('2027 greeting card saved to Passport');
  };

  const handleDeleteBouquet = (id: string) => {
    setPassport((prev) => ({
      ...prev,
      bouquets: prev.bouquets.filter((b) => b.id !== id),
    }));
  };

  const handleDeleteCard = (id: string) => {
    setPassport((prev) => ({
      ...prev,
      greetingCards: prev.greetingCards.filter((c) => c.id !== id),
    }));
  };

  const handleReset = () => {
    setPassport(resetPassport());
    showToast('Wizarding Passport reset');
  };

  const subpageMeta = route === '/' ? null : SUBPAGE_META[route];

  return (
    <div ref={appRef} className="relative min-h-screen bg-transparent text-[#F4F1EA]">
      {/* Reading Progress Hairline */}
      <div
        ref={progressRef}
        className="fixed inset-x-0 top-0 z-50 h-[2px] origin-left scale-x-0 bg-gradient-to-r from-[#D4B06A] via-[#F4DFA8] to-[#D4B06A]"
      />

      {/* Seamless fixed bokeh, aurora, starfield, lightning, ember & film grain backdrop */}
      <AmbientStarfield lightningTrigger={lightningTrigger} />

      <Header
        currentRoute={route}
        passport={passport}
        onNavigate={navigate}
        onOpenModal={setActiveModal}
        onTriggerLightning={() => setLightningTrigger((n) => n + 1)}
      />

      <main className="relative z-10 min-h-[75vh]">
        {route === '/' ? (
          <>
            <HeroSection
              passport={passport}
              onOpenModal={setActiveModal}
              onNavigate={navigate}
            />
            <DotWaveDivider className="py-6" />
            <HomeShowcaseSection onNavigate={navigate} />
          </>
        ) : (
          <div className="pb-16 pt-24 sm:pt-28">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#D4B06A]/18 pb-5">
                <button
                  type="button"
                  onClick={() => navigate('/')}
                  className="inline-flex cursor-pointer items-center gap-2 font-display text-xs font-semibold tracking-[0.16em] text-[#E6C782] uppercase transition-colors hover:text-[#F4F1EA]"
                >
                  <span>Back to Home</span>
                </button>
                {subpageMeta && (
                  <p className="text-[11px] tracking-[0.22em] text-[#A8AEC0] uppercase">
                    {subpageMeta.eyebrow}
                  </p>
                )}
              </div>
            </div>

            <Suspense
              fallback={
                <div className="mx-auto max-w-7xl px-4 py-16 text-center font-display text-xs tracking-[0.2em] text-[#D4B06A] uppercase">
                  Summoning page…
                </div>
              }
            >
              {route === '/studio' && (
                <GiftStudioSection
                  passport={passport}
                  onSaveBouquet={handleSaveBouquet}
                  onSaveCard={handleSaveCard}
                />
              )}
              {route === '/lanterns' && (
                <MidnightLanternSection passport={passport} />
              )}
              {route === '/ceremonies' && (
                <CeremoniesHub passport={passport} onOpenModal={setActiveModal} />
              )}
              {route === '/spells' && (
                <SpellsPageSection onOpenExperience={setActiveExperience} />
              )}
              {route === '/news' && (
                <NewsSection
                  bookmarkedIds={passport.bookmarkedArticleIds}
                  onToggleBookmark={handleToggleBookmark}
                />
              )}
              {route === '/quizzes' && (
                <QuizzesSection
                  completedQuizzes={passport.completedQuizzes}
                  pollVoteId={passport.pollVoteId}
                  onCompleteQuiz={handleCompleteQuiz}
                  onVotePoll={handleVotePoll}
                />
              )}
              {route === '/games' && <PortkeyGamesSection />}
              {route === '/fact-files' && <FactFilesSection />}
            </Suspense>
          </div>
        )}
      </main>

      <Footer
        currentRoute={route}
        onNavigate={navigate}
        onOpenModal={setActiveModal}
      />

      {/* Modals & Passport Drawer */}
      <Suspense fallback={null}>
        {activeModal === 'sorting' && (
          <SortingModal
            currentHouse={passport.house}
            wizardName={passport.wizardName}
            onComplete={handleSortComplete}
            onClose={() => setActiveModal(null)}
          />
        )}
        {activeModal === 'wand' && (
          <WandModal
            currentWand={passport.wand}
            onComplete={handleWandComplete}
            onClose={() => setActiveModal(null)}
          />
        )}
        {activeModal === 'patronus' && (
          <PatronusModal
            currentPatronus={passport.patronus}
            onComplete={handlePatronusComplete}
            onClose={() => setActiveModal(null)}
          />
        )}
        {activeModal === 'owlery' && (
          <OwleryModal
            defaultSender={passport.wizardName}
            onDispatch={handleDispatchLetter}
            onClose={() => setActiveModal(null)}
          />
        )}
        {activeModal === 'passport' && (
          <PassportDrawer
            passport={passport}
            cloudSynced={Boolean(user && cloudReadyUid === user.uid)}
            onClose={() => setActiveModal(null)}
            onUpdateName={(wizardName) => setPassport((prev) => ({ ...prev, wizardName }))}
            onUpdateWish2027={(wish2027) => setPassport((prev) => ({ ...prev, wish2027 }))}
            onOpenModal={setActiveModal}
            onOpenGift={(giftId) => {
              setActiveModal(null);
              setActiveGiftId(giftId);
            }}
            onDeleteBouquet={handleDeleteBouquet}
            onDeleteCard={handleDeleteCard}
            onReset={handleReset}
          />
        )}

        {activeGiftId && (
          <SharedGiftViewerModal
            giftId={activeGiftId}
            onClose={() => setActiveGiftId(null)}
          />
        )}

        {/* Midnight 2027 Experience Modals */}
        {activeExperience === 'wrapped' && (
          <WizardWrappedModal
            wizardName={passport.wizardName}
            onClose={() => setActiveExperience(null)}
          />
        )}
        {activeExperience === 'howler' && (
          <HowlerModal
            defaultRecipient={passport.wizardName}
            onClose={() => setActiveExperience(null)}
          />
        )}
        {activeExperience === 'candle' && (
          <CandleRevealModal onClose={() => setActiveExperience(null)} />
        )}
        {activeExperience === 'voice' && (
          <VoiceWaxSealModal
            defaultSender={passport.wizardName}
            onClose={() => setActiveExperience(null)}
          />
        )}
        {activeExperience === 'capsule' && (
          <TimeCapsuleModal onClose={() => setActiveExperience(null)} />
        )}
        {activeExperience === 'anonymous' && (
          <AnonymousLettersModal
            initialLetterId={initialAnonId}
            defaultSender={passport.wizardName}
            onClose={() => {
              setActiveExperience(null);
              setInitialAnonId(null);
            }}
          />
        )}
        {activeExperience === 'grimoire' && (
          <GroupGrimoireModal
            initialGrimoireId={initialGrimoireId}
            defaultAuthor={passport.wizardName}
            onClose={() => {
              setActiveExperience(null);
              setInitialGrimoireId(null);
            }}
          />
        )}
      </Suspense>

      {/* Toast Notification */}
      {toast && (
        <div className="glass-modal animate-modal-in fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full border-[#D4B06A]/55 px-6 py-3 font-display text-xs tracking-[0.14em] text-[#E6C782] uppercase">
          {toast}
        </div>
      )}
    </div>
  );
}
