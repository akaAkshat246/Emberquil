import { useEffect, useRef, useState } from 'react';
import { Download, X } from 'lucide-react';
import { HouseId } from '@/src/types/wizarding';
import { HOUSE_TITLES, HOUSES, SORTING_QUESTIONS } from '@/src/data/wizardingData';
import { HouseCrest } from '@/src/components/WizardingMarks';
import { downloadHouseStoryPng, FUN_HOUSE_TITLES } from '@/src/lib/storyExports';
import { ensureGsapPlugins, gsap, prefersReducedMotion } from '@/src/lib/gsapSetup';

interface SortingModalProps {
  currentHouse: HouseId | null;
  wizardName?: string;
  onComplete: (house: HouseId, houseTitle: string) => void;
  onClose: () => void;
}

export function SortingModal({ currentHouse, wizardName = 'Hogwarts Student', onComplete, onClose }: SortingModalProps) {
  const [step, setStep] = useState(0);
  const [scores, setScores] = useState<Record<HouseId, number>>({
    gryffindor: 0,
    slytherin: 0,
    ravenclaw: 0,
    hufflepuff: 0,
  });
  const [result, setResult] = useState<HouseId | null>(null);
  const [storyTitle, setStoryTitle] = useState('');
  const [showStoryCard, setShowStoryCard] = useState(true);
  const revealRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    ensureGsapPlugins();
    if (!result || !revealRef.current || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from('[data-crest-reveal]', {
        scale: 0.65,
        opacity: 0,
        rotation: -5,
        duration: 0.8,
        ease: 'back.out(1.7)',
      });
    }, revealRef);
    return () => ctx.revert();
  }, [result, showStoryCard]);

  const pick = (weights: Partial<Record<HouseId, number>>) => {
    const next: Record<HouseId, number> = {
      gryffindor: scores.gryffindor + (weights.gryffindor ?? 0),
      slytherin: scores.slytherin + (weights.slytherin ?? 0),
      ravenclaw: scores.ravenclaw + (weights.ravenclaw ?? 0),
      hufflepuff: scores.hufflepuff + (weights.hufflepuff ?? 0),
    };
    setScores(next);

    if (step + 1 < SORTING_QUESTIONS.length) {
      setStep((s) => s + 1);
    } else {
      const winner = (Object.entries(next) as [HouseId, number][]).sort((a, b) => b[1] - a[1])[0][0];
      const funList = FUN_HOUSE_TITLES[winner];
      const sum = next.gryffindor + next.slytherin + next.ravenclaw + next.hufflepuff;
      const chosenFun = funList[sum % funList.length];
      setStoryTitle(chosenFun);
      setResult(winner);
      setShowStoryCard(true);
      onComplete(winner, chosenFun);
    }
  };

  const reset = () => {
    setStep(0);
    setResult(null);
    setStoryTitle('');
    setScores({ gryffindor: 0, slytherin: 0, ravenclaw: 0, hufflepuff: 0 });
  };

  const question = SORTING_QUESTIONS[step];
  const house = result ? HOUSES[result] : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#06080F]/88 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="glass-modal animate-modal-in max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl p-6 sm:p-9"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <p className="text-[11px] tracking-[0.24em] text-[#D4B06A] uppercase">
            {result ? 'House Reveal · Ready for Stories' : `Sorting Ceremony · ${step + 1} / ${SORTING_QUESTIONS.length}`}
          </p>
          <button type="button" onClick={onClose} aria-label="Close sorting ceremony" className="cursor-pointer text-[#B8BAC6] hover:text-[#F4F1EA]">
            <X className="h-5 w-5" />
          </button>
        </div>

        {!result ? (
          <div className="mt-6">
            <div className="mb-6 h-1.5 w-full overflow-hidden rounded-full bg-[#1B2136]">
              <div
                className="h-full bg-[#D4B06A] transition-all duration-300"
                style={{ width: `${((step + 1) / SORTING_QUESTIONS.length) * 100}%` }}
              />
            </div>
            <p className="text-xs tracking-[0.16em] text-[#9EA1AE] uppercase">{question.chapter}</p>
            <h3 className="mt-2 font-display text-2xl font-semibold text-[#F4F1EA] sm:text-3xl">
              {question.prompt}
            </h3>
            <div className="mt-7 grid gap-3">
              {question.options.map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => pick(opt.weights)}
                  className="glass-card cursor-pointer rounded-2xl px-5 py-4 text-left font-serif text-base text-[#EAE6DE] transition-all hover:-translate-y-0.5 hover:border-[#D4B06A] hover:bg-[#192038]/80"
                >
                  {opt.label}
                </button>
              ))}
            </div>
            {currentHouse && step === 0 && (
              <p className="mt-5 text-xs text-[#9EA1AE]">
                Currently sorted into {HOUSES[currentHouse].name}. Completing this ceremony updates your Passport.
              </p>
            )}
          </div>
        ) : (
          house && (
            <div ref={revealRef} className="mt-5 flex flex-col items-center text-center">
              {showStoryCard ? (
                /* 9:16 Vertical Stories Preview Card */
                <div
                  data-crest-reveal
                  className="relative flex aspect-[9/16] w-full max-w-[270px] flex-col items-center justify-between overflow-hidden rounded-3xl border p-6 shadow-2xl"
                  style={{
                    borderColor: `${house.accentHex}AA`,
                    background: `radial-gradient(ellipse at 50% 30%, ${house.accentHex}40 0%, #0D111E 56%, #06080E 100%)`,
                  }}
                >
                  <p className="text-[9px] tracking-[0.26em] uppercase" style={{ color: house.secondaryHex }}>
                    Hogwarts 2027 · Sorting
                  </p>
                  <div className="flex flex-col items-center">
                    <HouseCrest house={house.id} className="h-24 w-24" />
                    <h3 className="mt-4 font-display text-3xl font-bold tracking-[0.08em] text-[#F4F1EA] uppercase">
                      {house.name}
                    </h3>
                    <p
                      className="mt-2 font-serif text-base italic leading-snug"
                      style={{ color: house.secondaryHex }}
                    >
                      “{storyTitle || HOUSE_TITLES[house.id]}”
                    </p>
                    <p className="mt-3 text-[10px] tracking-[0.14em] text-[#C8C4BA] uppercase">
                      {house.traits.slice(0, 3).join(' · ')}
                    </p>
                  </div>
                  <div className="w-full border-t pt-3" style={{ borderColor: `${house.accentHex}45` }}>
                    <p className="font-display text-xs font-semibold text-[#F4F1EA]">
                      {wizardName}
                    </p>
                    <p className="mt-0.5 text-[9px] italic text-[#9EA1AE]">{house.motto}</p>
                  </div>
                </div>
              ) : (
                <div data-crest-reveal className="py-4">
                  <HouseCrest house={house.id} className="mx-auto h-28 w-28" />
                  <p className="mt-4 text-xs tracking-[0.22em] uppercase" style={{ color: house.accentHex }}>
                    {storyTitle || HOUSE_TITLES[house.id]}
                  </p>
                  <h3 className="mt-2 font-display text-4xl font-semibold text-[#F4F1EA]">
                    {house.name}
                  </h3>
                  <p className="mx-auto mt-3 max-w-md font-serif text-base leading-relaxed text-[#C6C4BE]">
                    {house.description}
                  </p>
                </div>
              )}

              <div className="mt-6 flex flex-wrap justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowStoryCard((v) => !v)}
                  className="cursor-pointer border border-[#D4B06A]/40 px-4 py-2 font-display text-[11px] tracking-[0.14em] text-[#E6C782] uppercase"
                >
                  {showStoryCard ? 'View Lore' : '9:16 Card'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    downloadHouseStoryPng({
                      house: house.id,
                      title: storyTitle || HOUSE_TITLES[house.id],
                      wizardName,
                    })
                  }
                  className="inline-flex cursor-pointer items-center gap-2 bg-[#D4B06A] px-5 py-2 font-display text-[11px] font-semibold tracking-[0.14em] text-[#090B12] uppercase"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download 9:16 PNG</span>
                </button>
                <button
                  type="button"
                  onClick={reset}
                  className="cursor-pointer border border-[#D4B06A]/28 px-4 py-2 font-display text-[11px] tracking-[0.14em] text-[#B8BAC6] uppercase"
                >
                  Sort Again
                </button>
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
}
