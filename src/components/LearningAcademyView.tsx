import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Search,
} from 'lucide-react';
import { DomainIcon } from './BrandAndIcons';
import { LEARNING_DOMAINS } from '../data/domains';
import { calculateDomainProgress, gradeQuiz } from '../utils/skillforgeLogic';
import type { DomainTrack, LearningLevel, UserProgressState } from '../types';

interface LearningAcademyViewProps {
  state: UserProgressState;
  initialDomainId?: string | null;
  onToggleLessonComplete: (lessonId: string) => void;
  onToggleSaveLesson: (lessonId: string) => void;
  onSaveQuizScore: (lessonId: string, scorePercent: number) => void;
  onAskTutor: (prompt: string) => void;
}

const TRACKS: Array<'All' | DomainTrack> = [
  'All',
  'Technology',
  'Data & AI',
  'Security & Cloud',
  'Business & Leadership',
];

const LEVEL_ORDER: LearningLevel[] = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];
const LEVEL_FILTERS: Array<'All' | LearningLevel> = ['All', ...LEVEL_ORDER];

export function LearningAcademyView({
  state,
  initialDomainId,
  onToggleLessonComplete,
  onToggleSaveLesson,
  onSaveQuizScore,
  onAskTutor,
}: LearningAcademyViewProps) {
  const [selectedTrack, setSelectedTrack] = useState<'All' | DomainTrack>('All');
  const [levelFilter, setLevelFilter] = useState<'All' | LearningLevel>('All');
  const [search, setSearch] = useState('');
  const [activeDomainId, setActiveDomainId] = useState<string | null>(initialDomainId ?? null);
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmittedFor, setQuizSubmittedFor] = useState<string | null>(null);

  const filteredDomains = useMemo(() => {
    const q = search.trim().toLowerCase();
    return LEARNING_DOMAINS.filter((d) => {
      if (selectedTrack !== 'All' && d.track !== selectedTrack) return false;
      if (!q) return true;
      return (
        d.title.toLowerCase().includes(q) ||
        d.summary.toLowerCase().includes(q) ||
        d.topics.some((t) => t.toLowerCase().includes(q)) ||
        d.advancedConcepts.some((c) => c.toLowerCase().includes(q))
      );
    });
  }, [selectedTrack, search]);

  const activeDomain = LEARNING_DOMAINS.find((d) => d.id === activeDomainId) ?? null;
  const activeLesson =
    activeDomain?.lessons.find((l) => l.id === activeLessonId) ??
    activeDomain?.lessons[0] ??
    null;

  // Lesson detail viewer
  if (activeDomain && activeLesson) {
    const isComplete = state.completedLessonIds.includes(activeLesson.id);
    const isSaved = state.savedLessonIds.includes(activeLesson.id);
    const lessonIndex = activeDomain.lessons.findIndex((l) => l.id === activeLesson.id);
    const nextLesson = activeDomain.lessons[lessonIndex + 1] ?? null;
    const quizSubmitted = quizSubmittedFor === activeLesson.id;
    const quizResult = quizSubmitted ? gradeQuiz(activeLesson.quiz, quizAnswers) : null;
    const recordedScore = state.quizScores[activeLesson.id];

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => {
              setActiveDomainId(null);
              setActiveLessonId(null);
              setQuizSubmittedFor(null);
            }}
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" />
            All 15 learning domains
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleSaveLesson(activeLesson.id)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#151D2E]"
            >
              {isSaved ? <BookmarkCheck className="w-3.5 h-3.5 text-blue-600 dark:text-[#06B6D4]" /> : <Bookmark className="w-3.5 h-3.5" />}
              {isSaved ? 'Saved' : 'Save lesson'}
            </button>
            <button
              type="button"
              onClick={() => onToggleLessonComplete(activeLesson.id)}
              className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                isComplete
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                  : 'bg-blue-600 hover:bg-blue-500 text-white'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              {isComplete ? 'Completed' : 'Mark complete'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Level Selector Sidebar */}
          <aside className="lg:col-span-4 space-y-4">
            <div className="p-5 rounded-xl bg-white dark:bg-[#151D2E] border border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-3 mb-2">
                <DomainIcon iconKey={activeDomain.iconKey} className="w-5 h-5 text-blue-600 dark:text-[#06B6D4]" />
                <h2 className="text-lg font-bold text-slate-950 dark:text-white">{activeDomain.title}</h2>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {activeDomain.track} · {activeDomain.estimatedHours}h estimated
              </p>
              <div className="mt-4 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-blue-600 dark:bg-[#06B6D4]"
                  style={{ width: `${calculateDomainProgress(activeDomain, state.completedLessonIds)}%` }}
                />
              </div>
              <div className="mt-5 space-y-2">
                {activeDomain.lessons.map((lesson, idx) => {
                  const selected = lesson.id === activeLesson.id;
                  const done = state.completedLessonIds.includes(lesson.id);
                  return (
                    <button
                      key={lesson.id}
                      type="button"
                      onClick={() => {
                        setActiveLessonId(lesson.id);
                        setQuizAnswers({});
                        setQuizSubmittedFor(null);
                      }}
                      className={`w-full text-left p-3 rounded-lg border transition-colors ${
                        selected
                          ? 'border-blue-600 bg-blue-50/70 dark:bg-[#101625]'
                          : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-[#101625]'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                        <span>Level {LEVEL_ORDER.indexOf(lesson.level) + 1}: {lesson.level}</span>
                        {done && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />}
                      </div>
                      <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
                        {idx + 1}. {lesson.title}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="p-5 rounded-xl bg-white dark:bg-[#151D2E] border border-slate-200 dark:border-slate-800 space-y-4">
              <div>
                <h3 className="text-sm font-semibold text-slate-950 dark:text-white mb-2">Advanced &amp; expert concepts</h3>
                <ul className="list-disc pl-4 space-y-1 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                  {activeDomain.advancedConcepts.map((concept) => (
                    <li key={concept}>{concept}</li>
                  ))}
                </ul>
              </div>
              <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
                <h3 className="text-sm font-semibold text-slate-950 dark:text-white mb-2">Covered topics</h3>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-[#94A3B8]">
                  {activeDomain.topics.join(' · ')}
                </p>
              </div>
            </div>
          </aside>

          {/* 9-Part Structured Lesson Content */}
          <article className="lg:col-span-8 p-6 sm:p-8 rounded-xl bg-white dark:bg-[#151D2E] border border-slate-200 dark:border-slate-800 space-y-8">
            <header className="pb-5 border-b border-slate-200 dark:border-slate-800">
              <p className="text-xs font-medium text-blue-600 dark:text-[#06B6D4]">
                Level {LEVEL_ORDER.indexOf(activeLesson.level) + 1} · {activeLesson.level} · {activeLesson.durationMinutes} min
              </p>
              <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-slate-950 dark:text-white">
                {activeLesson.title}
              </h2>
              <button
                type="button"
                onClick={() => onAskTutor(`Explain "${activeLesson.title}" in ${activeDomain.title} step-by-step for a ${activeLesson.level} learner.`)}
                className="mt-3 text-xs font-semibold text-blue-600 dark:text-[#06B6D4] hover:underline"
              >
                Ask AI Tutor to explain this lesson (English or Telugu)
              </button>
            </header>

            <section>
              <h3 className="text-sm font-semibold text-slate-950 dark:text-white mb-2">1. Learning objectives</h3>
              <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
                {activeLesson.objectives.map((obj) => (
                  <li key={obj}>{obj}</li>
                ))}
              </ul>
            </section>

            <section>
              <h3 className="text-sm font-semibold text-slate-950 dark:text-white mb-2">2. Concept explanation</h3>
              <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">{activeLesson.concept}</p>
            </section>

            <section>
              <h3 className="text-sm font-semibold text-slate-950 dark:text-white mb-2">3. Worked example</h3>
              <pre className="p-4 rounded-lg bg-slate-100 dark:bg-[#080B14] border border-slate-200 dark:border-slate-800 text-xs sm:text-sm font-mono whitespace-pre-wrap text-slate-800 dark:text-slate-200">
                {activeLesson.example}
              </pre>
            </section>

            <section>
              <h3 className="text-sm font-semibold text-slate-950 dark:text-white mb-2">4. Practical demonstration</h3>
              <p className="text-sm whitespace-pre-line leading-relaxed text-slate-700 dark:text-slate-300">
                {activeLesson.demonstration}
              </p>
            </section>

            <section>
              <h3 className="text-sm font-semibold text-slate-950 dark:text-white mb-2">5. Practice exercises</h3>
              <ol className="list-decimal pl-5 space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
                {activeLesson.exercises.map((ex) => (
                  <li key={ex}>{ex}</li>
                ))}
              </ol>
            </section>

            {/* 6. Interactive Quiz */}
            <section className="pt-6 border-t border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-slate-950 dark:text-white">6. Lesson quiz</h3>
                {typeof recordedScore === 'number' && (
                  <span className="text-xs font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                    Best score: {recordedScore}%
                  </span>
                )}
              </div>
              <div className="space-y-5">
                {activeLesson.quiz.map((q, qIdx) => (
                  <div key={q.id} className="space-y-2">
                    <p className="text-sm font-medium text-slate-900 dark:text-white">
                      {qIdx + 1}. {q.question}
                    </p>
                    <div className="grid grid-cols-1 gap-2">
                      {q.options.map((opt, optIdx) => {
                        const chosen = quizAnswers[q.id] === optIdx;
                        const isCorrect = q.correctIndex === optIdx;
                        let style =
                          'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#101625]';
                        if (quizSubmitted) {
                          if (isCorrect) style = 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300';
                          else if (chosen) style = 'border-rose-500 bg-rose-500/10 text-rose-700 dark:text-rose-300';
                        } else if (chosen) {
                          style = 'border-blue-600 bg-blue-500/10 text-blue-700 dark:text-[#60A5FA]';
                        }
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => {
                              if (quizSubmitted) return;
                              setQuizAnswers((prev) => ({ ...prev, [q.id]: optIdx }));
                            }}
                            className={`px-3.5 py-2.5 rounded-lg border text-left text-xs sm:text-sm transition-colors ${style}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                    {quizSubmitted && (
                      <p className="text-xs text-slate-600 dark:text-slate-400">{q.explanation}</p>
                    )}
                  </div>
                ))}
              </div>
              <div className="mt-5 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => {
                    const result = gradeQuiz(activeLesson.quiz, quizAnswers);
                    setQuizSubmittedFor(activeLesson.id);
                    onSaveQuizScore(activeLesson.id, result.scorePercent);
                  }}
                  className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors"
                >
                  Check quiz answers
                </button>
                {quizResult && (
                  <span className="text-sm font-semibold tabular-nums text-slate-900 dark:text-white">
                    Result: {quizResult.correct}/{quizResult.total} ({quizResult.scorePercent}%)
                  </span>
                )}
              </div>
            </section>

            <section>
              <h3 className="text-sm font-semibold text-slate-950 dark:text-white mb-2">7. Interview questions</h3>
              <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
                {activeLesson.interviewQuestions.map((iq) => (
                  <li key={iq}>{iq}</li>
                ))}
              </ul>
            </section>

            <section className="pt-5 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-semibold text-slate-950 dark:text-white">8. Summary</h3>
                <p className="mt-1 text-sm text-slate-600 dark:text-[#94A3B8]">{activeLesson.summary}</p>
              </div>
              {nextLesson && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveLessonId(nextLesson.id);
                    setQuizAnswers({});
                    setQuizSubmittedFor(null);
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 dark:bg-blue-600 text-white text-xs font-semibold whitespace-nowrap shrink-0"
                >
                  9. Next lesson
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </section>
          </article>
        </div>
      </div>
    );
  }

  // Domain catalog view
  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
            All 15 skill domains
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-[#94A3B8]">
            Choose any domain to work through Beginner, Intermediate, Advanced, and Expert modules.
          </p>
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter domains or topics..."
            aria-label="Filter learning domains"
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-white dark:bg-[#151D2E] border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5 p-1 rounded-lg bg-slate-200/70 dark:bg-[#101625] border border-slate-200 dark:border-slate-800 w-fit">
          {TRACKS.map((track) => (
            <button
              key={track}
              type="button"
              onClick={() => setSelectedTrack(track)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                selectedTrack === track
                  ? 'bg-white dark:bg-[#151D2E] text-slate-950 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
              }`}
            >
              {track}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-1.5 p-1 rounded-lg bg-slate-200/70 dark:bg-[#101625] border border-slate-200 dark:border-slate-800 w-fit" role="group" aria-label="Jump to level">
          {LEVEL_FILTERS.map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setLevelFilter(lvl)}
              className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                levelFilter === lvl
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      {filteredDomains.length === 0 ? (
        <div className="p-12 rounded-xl bg-white dark:bg-[#151D2E] border border-slate-200 dark:border-slate-800 text-center">
          <p className="text-sm text-slate-600 dark:text-slate-400">No domains match “{search}”.</p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setSelectedTrack('All');
              setLevelFilter('All');
            }}
            className="mt-3 px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredDomains.map((domain) => {
            const pct = calculateDomainProgress(domain, state.completedLessonIds);
            const targetLesson =
              levelFilter === 'All'
                ? domain.lessons[0]
                : domain.lessons.find((l) => l.level === levelFilter) ?? domain.lessons[0];
            return (
              <button
                key={domain.id}
                type="button"
                onClick={() => {
                  setActiveDomainId(domain.id);
                  setActiveLessonId(targetLesson.id);
                }}
                className="group text-left p-6 rounded-xl bg-white dark:bg-[#151D2E] border border-slate-200 dark:border-slate-800 hover:border-blue-500 transition-colors flex flex-col justify-between gap-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {domain.number} · {domain.track}
                    </span>
                    <DomainIcon iconKey={domain.iconKey} className="w-5 h-5 text-blue-600 dark:text-[#06B6D4]" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-950 dark:text-white group-hover:text-blue-600 dark:group-hover:text-[#06B6D4] transition-colors">
                    {domain.title}
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-[#94A3B8]">
                    {domain.summary}
                  </p>
                  <p className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800/80 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">Advanced &amp; expert:</span>{' '}
                    {domain.advancedConcepts.slice(0, 3).join(' · ')}
                  </p>
                </div>
                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="text-slate-500 dark:text-slate-400">
                      {levelFilter === 'All' ? `${domain.lessons.length} levels` : `Open ${levelFilter}`} · {domain.estimatedHours}h
                    </span>
                    <span className="font-mono font-semibold tabular-nums text-blue-600 dark:text-[#06B6D4]">{pct}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div className="h-full bg-blue-600 dark:bg-[#06B6D4]" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
