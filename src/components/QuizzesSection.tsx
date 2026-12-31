import { useState } from 'react';
import { Award, CheckCircle2, X } from 'lucide-react';
import { Quiz, QuizScoreRecord } from '@/src/types/wizarding';
import { DAILY_POLL, QUIZZES } from '@/src/data/wizardingData';

interface QuizzesSectionProps {
  completedQuizzes: Record<string, QuizScoreRecord>;
  pollVoteId: string | null;
  onCompleteQuiz: (quiz: Quiz, score: number) => void;
  onVotePoll: (optionId: string) => void;
}

export function QuizzesSection({
  completedQuizzes,
  pollVoteId,
  onCompleteQuiz,
  onVotePoll,
}: QuizzesSectionProps) {
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  const [qIndex, setQIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const startQuiz = (quiz: Quiz) => {
    setActiveQuiz(quiz);
    setQIndex(0);
    setSelected(null);
    setScore(0);
    setFinished(false);
  };

  const handleAnswer = (idx: number) => {
    if (!activeQuiz || selected !== null) return;
    setSelected(idx);
    if (idx === activeQuiz.questions[qIndex].correctIndex) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = () => {
    if (!activeQuiz) return;
    if (qIndex + 1 < activeQuiz.questions.length) {
      setQIndex((i) => i + 1);
      setSelected(null);
    } else {
      setFinished(true);
      onCompleteQuiz(activeQuiz, score);
    }
  };

  const totalVotes = DAILY_POLL.options.reduce(
    (sum, o) => sum + o.baseVotes + (pollVoteId === o.id ? 1 : 0),
    0,
  );

  return (
    <section id="quizzes" className="relative z-20 bg-transparent py-10 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div data-reveal className="max-w-2xl">
          <p className="text-[11px] font-medium tracking-[0.26em] text-[#D4B06A] uppercase">
            House Points &amp; Trivia
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-[0.05em] text-[#F4F1EA] sm:text-5xl">
            Quizzes &amp; New Year Poll
          </h2>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
          {/* Quizzes */}
          <div data-reveal-group className="grid gap-5 sm:grid-cols-3 lg:grid-cols-1">
            {QUIZZES.map((quiz) => {
              const record = completedQuizzes[quiz.id];
              return (
                <article
                  key={quiz.id}
                  data-reveal-card
                  className="glass-card flex flex-col justify-between gap-4 rounded-3xl p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#D4B06A]/45 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="text-[10px] tracking-[0.2em] text-[#D4B06A] uppercase">
                      {quiz.difficulty} · {quiz.category} · {quiz.pointsPerCorrect} pts / question
                    </p>
                    <h3 className="mt-1.5 font-display text-xl font-semibold text-[#F4F1EA]">
                      {quiz.title}
                    </h3>
                    <p className="mt-1 font-serif text-sm text-[#B8BAC6]">{quiz.subtitle}</p>
                    {record && (
                      <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-[#E6C782]">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>
                          Best: {record.score}/{record.total} · +{record.pointsEarned} pts
                        </span>
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => startQuiz(quiz)}
                    className="glass-pill shrink-0 cursor-pointer rounded-full px-5 py-2.5 font-display text-xs font-semibold tracking-[0.16em] text-[#E6C782] uppercase transition-colors hover:bg-[#192038]"
                  >
                    {record ? 'Replay' : 'Play Quiz'}
                  </button>
                </article>
              );
            })}
          </div>

          {/* Daily 2027 Poll */}
          <div data-reveal className="glass-panel rounded-3xl p-7">
            <p className="text-[10px] font-medium tracking-[0.24em] text-[#D4B06A] uppercase">
              Community Poll · New Year’s Eve 2027
            </p>
            <h3 className="mt-3 font-display text-2xl font-semibold text-[#F4F1EA]">
              {DAILY_POLL.question}
            </h3>
            <div className="mt-6 space-y-3">
              {DAILY_POLL.options.map((opt) => {
                const count = opt.baseVotes + (pollVoteId === opt.id ? 1 : 0);
                const pct = Math.round((count / totalVotes) * 100);
                const chosen = pollVoteId === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onVotePoll(opt.id)}
                    className={`relative w-full cursor-pointer overflow-hidden rounded-2xl border px-4 py-3 text-left transition-all ${
                      chosen
                        ? 'border-[#D4B06A] bg-[#171E33]/80'
                        : 'glass-card hover:border-[#D4B06A]/50'
                    }`}
                  >
                    {pollVoteId && (
                      <span
                        className="absolute inset-y-0 left-0 bg-[#D4B06A]/14 transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    )}
                    <span className="relative flex items-center justify-between gap-3 text-sm text-[#F4F1EA]">
                      <span>{opt.label}</span>
                      {pollVoteId && (
                        <span className="font-display text-xs tabular-nums text-[#E6C782]">
                          {pct}%
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="mt-4 text-xs text-[#9EA1AE]">
              {pollVoteId ? `${totalVotes.toLocaleString()} votes cast in the Great Hall` : 'Select an option to reveal live standings'}
            </p>
          </div>
        </div>
      </div>

      {/* Quiz Runner Modal */}
      {activeQuiz && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#06080F]/86 p-4 backdrop-blur-sm"
          onClick={() => setActiveQuiz(null)}
        >
          <div
            className="glass-modal animate-modal-in max-h-[90dvh] w-full max-w-xl overflow-y-auto rounded-3xl p-5 sm:p-9"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <p className="text-[11px] tracking-[0.2em] text-[#D4B06A] uppercase">
                {activeQuiz.title} · {activeQuiz.difficulty}
              </p>
              <button
                type="button"
                onClick={() => setActiveQuiz(null)}
                aria-label="Close quiz"
                className="cursor-pointer text-[#B8BAC6] hover:text-[#F4F1EA]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {!finished ? (
              <div className="mt-5">
                <p className="text-xs text-[#9EA1AE]">
                  Question {qIndex + 1} of {activeQuiz.questions.length}
                </p>
                <h3 className="mt-2 font-display text-xl font-semibold text-[#F4F1EA] sm:text-2xl">
                  {activeQuiz.questions[qIndex].prompt}
                </h3>
                <div className="mt-6 space-y-2.5">
                  {activeQuiz.questions[qIndex].options.map((option, idx) => {
                    const isCorrect = idx === activeQuiz.questions[qIndex].correctIndex;
                    const isSelected = selected === idx;
                    let cls = 'glass-card text-[#E6E3DC] hover:border-[#D4B06A]/55';
                    if (selected !== null) {
                      if (isCorrect) cls = 'border-[#54A87F] bg-[#142D23]/85 text-[#F4F1EA]';
                      else if (isSelected) cls = 'border-[#C54A3D] bg-[#2C1616]/85 text-[#F4F1EA]';
                    }
                    return (
                      <button
                        key={option}
                        type="button"
                        disabled={selected !== null}
                        onClick={() => handleAnswer(idx)}
                        className={`w-full cursor-pointer rounded-2xl border px-4 py-3 text-left text-sm transition-colors ${cls}`}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
                {selected !== null && (
                  <div className="mt-5 border-t border-[#D4B06A]/18 pt-4">
                    <p className="font-serif text-sm text-[#C6C4BE]">
                      {activeQuiz.questions[qIndex].explanation}
                    </p>
                    <button
                      type="button"
                      onClick={handleNext}
                      className="mt-4 cursor-pointer rounded-full bg-[#D4B06A] px-5 py-2.5 font-display text-xs font-semibold tracking-[0.16em] text-[#090B12] uppercase transition-colors hover:bg-[#E6C782]"
                    >
                      {qIndex + 1 < activeQuiz.questions.length ? 'Next Question' : 'View Score'}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-6 text-center">
                <Award className="mx-auto h-12 w-12 text-[#D4B06A]" />
                <h3 className="mt-4 font-display text-3xl font-semibold text-[#F4F1EA]">
                  {score} / {activeQuiz.questions.length} Correct
                </h3>
                <p className="mt-2 font-serif text-base text-[#E6C782]">
                  +{score * activeQuiz.pointsPerCorrect} House Points added to your Passport
                </p>
                <button
                  type="button"
                  onClick={() => setActiveQuiz(null)}
                  className="mt-6 cursor-pointer rounded-full bg-[#D4B06A] px-6 py-3 font-display text-xs font-semibold tracking-[0.16em] text-[#090B12] uppercase transition-colors hover:bg-[#E6C782]"
                >
                  Return to Hub
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
