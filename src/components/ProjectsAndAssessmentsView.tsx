import { useState } from 'react';
import { CheckCircle2, Circle, ClipboardCheck, FolderGit2 } from 'lucide-react';
import { PROJECTS_CATALOG } from '../data/practice';
import { LEARNING_DOMAINS } from '../data/domains';
import { gradeQuiz } from '../utils/skillforgeLogic';

interface ProjectsViewProps {
  projectChecks: Record<string, string[]>;
  onToggleStep: (projectId: string, step: string) => void;
}

export function ProjectsView({ projectChecks, onToggleStep }: ProjectsViewProps) {
  const [levelFilter, setLevelFilter] = useState<'All' | 'Beginner' | 'Intermediate' | 'Advanced'>('All');
  const [selectedId, setSelectedId] = useState<string>(PROJECTS_CATALOG[0].id);

  const visible = PROJECTS_CATALOG.filter((p) => (levelFilter === 'All' ? true : p.level === levelFilter));
  const active = PROJECTS_CATALOG.find((p) => p.id === selectedId) ?? visible[0] ?? PROJECTS_CATALOG[0];
  const checkedSteps = projectChecks[active.id] ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-white">Project development center</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-[#94A3B8]">
            15 guided blueprints across Beginner, Intermediate, and Advanced engineering tiers.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5 p-1 rounded-lg bg-slate-200/70 dark:bg-[#101625] border border-slate-200 dark:border-slate-800 w-fit">
          {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setLevelFilter(lvl)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                levelFilter === lvl
                  ? 'bg-white dark:bg-[#151D2E] text-slate-950 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-2.5 max-h-[680px] overflow-y-auto pr-1">
          {visible.map((p) => {
            const done = (projectChecks[p.id] ?? []).length;
            const selected = p.id === active.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedId(p.id)}
                className={`w-full text-left p-4 rounded-xl border transition-colors ${
                  selected
                    ? 'bg-blue-50/70 dark:bg-[#151D2E] border-blue-600'
                    : 'bg-white dark:bg-[#151D2E] border-slate-200 dark:border-slate-800 hover:border-blue-500/60'
                }`}
              >
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>{p.level} · {p.domain}</span>
                  <span className="font-mono tabular-nums">{done}/{p.roadmapSteps.length}</span>
                </div>
                <p className="mt-1 text-sm font-semibold text-slate-950 dark:text-white">{p.title}</p>
              </button>
            );
          })}
        </div>

        <article className="lg:col-span-7 p-6 sm:p-8 rounded-xl bg-white dark:bg-[#151D2E] border border-slate-200 dark:border-slate-800 space-y-6">
          <div className="pb-5 border-b border-slate-200 dark:border-slate-800">
            <p className="text-xs font-medium text-blue-600 dark:text-[#06B6D4]">
              {active.level} · {active.domain}
            </p>
            <h3 className="mt-1 text-2xl font-bold text-slate-950 dark:text-white">{active.title}</h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-[#94A3B8] leading-relaxed">{active.description}</p>
            <p className="mt-3 text-xs font-mono text-slate-500 dark:text-slate-400">
              Stack: {active.techStack.join(' · ')}
            </p>
          </div>

          <section>
            <h4 className="text-sm font-semibold text-slate-950 dark:text-white mb-2">Core requirements</h4>
            <ul className="list-disc pl-5 text-sm text-slate-700 dark:text-slate-300 space-y-1">
              {active.requirements.map((r) => <li key={r}>{r}</li>)}
            </ul>
          </section>

          <section>
            <h4 className="text-sm font-semibold text-slate-950 dark:text-white mb-2">Architecture approach</h4>
            <p className="text-sm text-slate-700 dark:text-slate-300">{active.architecture}</p>
          </section>

          <section>
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-sm font-semibold text-slate-950 dark:text-white">Implementation roadmap</h4>
              <span className="text-xs font-mono tabular-nums text-slate-500">
                {checkedSteps.length}/{active.roadmapSteps.length} done
              </span>
            </div>
            <ul className="space-y-2">
              {active.roadmapSteps.map((step) => {
                const ok = checkedSteps.includes(step);
                return (
                  <li key={step}>
                    <button
                      type="button"
                      onClick={() => onToggleStep(active.id, step)}
                      className="w-full flex items-center gap-3 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-[#101625] text-left text-sm"
                    >
                      {ok ? <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" /> : <Circle className="w-4 h-4 text-slate-400 shrink-0" />}
                      <span className={ok ? 'line-through text-slate-400' : 'text-slate-800 dark:text-slate-200'}>
                        {step}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-200 dark:border-slate-800 text-xs leading-relaxed">
            <div>
              <h4 className="font-semibold text-slate-900 dark:text-white mb-1">Testing notes</h4>
              <p className="text-slate-600 dark:text-slate-400">{active.testingNotes}</p>
            </div>
            <div>
              <h4 className="font-semibold text-slate-900 dark:text-white mb-1 flex items-center gap-1.5">
                <FolderGit2 className="w-3.5 h-3.5" /> GitHub publishing
              </h4>
              <p className="text-slate-600 dark:text-slate-400">{active.githubGuide}</p>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}

interface SkillAssessmentsViewProps {
  assessmentScores: Record<string, number>;
  onSaveAssessmentScore: (domainId: string, score: number) => void;
}

export function SkillAssessmentsView({
  assessmentScores,
  onSaveAssessmentScore,
}: SkillAssessmentsViewProps) {
  const [activeDomainId, setActiveDomainId] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<{ correct: number; total: number; scorePercent: number } | null>(null);

  const activeDomain = LEARNING_DOMAINS.find((d) => d.id === activeDomainId) ?? null;

  if (activeDomain) {
    // Combine questions across Beginner–Advanced lessons for a comprehensive check
    const questions = activeDomain.lessons.slice(0, 3).map((l) => l.quiz[1]);
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <button
          type="button"
          onClick={() => {
            setActiveDomainId(null);
            setAnswers({});
            setResult(null);
          }}
          className="text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white"
        >
          ← Back to all assessments
        </button>

        <div className="p-6 sm:p-8 rounded-xl bg-white dark:bg-[#151D2E] border border-slate-200 dark:border-slate-800 space-y-6">
          <div>
            <p className="text-xs font-medium text-blue-600 dark:text-[#06B6D4]">Domain skill assessment</p>
            <h2 className="mt-1 text-2xl font-bold text-slate-950 dark:text-white">{activeDomain.title}</h2>
          </div>

          <div className="space-y-6">
            {questions.map((q, idx) => (
              <div key={q.id} className="space-y-2">
                <p className="text-sm font-medium text-slate-900 dark:text-white">
                  {idx + 1}. {q.question}
                </p>
                <div className="grid grid-cols-1 gap-2">
                  {q.options.map((opt, oIdx) => {
                    const chosen = answers[q.id] === oIdx;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          if (!result) setAnswers((prev) => ({ ...prev, [q.id]: oIdx }));
                        }}
                        className={`px-3.5 py-2.5 rounded-lg border text-left text-xs sm:text-sm transition-colors ${
                          chosen
                            ? 'border-blue-600 bg-blue-500/10 text-blue-700 dark:text-[#60A5FA]'
                            : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => {
                const graded = gradeQuiz(questions, answers);
                setResult(graded);
                onSaveAssessmentScore(activeDomain.id, graded.scorePercent);
              }}
              className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold"
            >
              Submit assessment
            </button>
            {result && (
              <p className="text-sm font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                Score recorded: {result.correct}/{result.total} ({result.scorePercent}%)
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-white">Skill assessments</h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-[#94A3B8]">
          Assessment scores automatically update your dashboard analytics and career roadmap readiness.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {LEARNING_DOMAINS.map((d) => {
          const score = assessmentScores[d.id];
          return (
            <div
              key={d.id}
              className="p-5 rounded-xl bg-white dark:bg-[#151D2E] border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-2">
                  <span>{d.track}</span>
                  <ClipboardCheck className="w-4 h-4 text-blue-600 dark:text-[#06B6D4]" />
                </div>
                <h3 className="text-base font-semibold text-slate-950 dark:text-white">{d.title}</h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {typeof score === 'number' ? `Latest score: ${score}%` : 'Not attempted yet'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveDomainId(d.id)}
                className="w-full py-2 rounded-lg border border-slate-300 dark:border-slate-700 hover:border-blue-500 text-xs font-semibold text-slate-800 dark:text-slate-100 transition-colors"
              >
                {typeof score === 'number' ? 'Retake assessment' : 'Start assessment'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
