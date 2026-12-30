import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { CAREER_PATHS } from '../data/careers';
import { LEARNING_DOMAINS } from '../data/domains';
import { calculateCareerReadiness, calculateDomainProgress } from '../utils/skillforgeLogic';
import type { NavPage, UserProgressState } from '../types';

interface CareerRoadmapViewProps {
  state: UserProgressState;
  onSelectTargetCareer: (careerId: string) => void;
  onNavigate: (page: NavPage, domainId?: string) => void;
}

export function CareerRoadmapView({
  state,
  onSelectTargetCareer,
  onNavigate,
}: CareerRoadmapViewProps) {
  const activePath =
    CAREER_PATHS.find((c) => c.id === state.profile.targetCareerId) ?? CAREER_PATHS[0];
  const readiness = calculateCareerReadiness(activePath, LEARNING_DOMAINS, state);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-white">Career roadmap generator</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-[#94A3B8]">
            Select any of the 10 target roles to calculate readiness live from your lessons, assessments, and coding practice.
          </p>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-[#151D2E] border border-slate-200 dark:border-slate-800 text-right shrink-0">
          <p className="text-xs text-slate-500 dark:text-slate-400">Live role readiness</p>
          <p className="text-3xl font-bold tabular-nums text-blue-600 dark:text-[#06B6D4]">{readiness}%</p>
        </div>
      </div>

      {/* 10 Career Path Selector Grid */}
      <div className="flex flex-wrap gap-2">
        {CAREER_PATHS.map((path) => {
          const active = path.id === activePath.id;
          return (
            <button
              key={path.id}
              type="button"
              onClick={() => onSelectTargetCareer(path.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                active
                  ? 'bg-blue-600 border-blue-600 text-white'
                  : 'bg-white dark:bg-[#151D2E] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-blue-500'
              }`}
            >
              {path.title}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Dependency Steps */}
        <div className="lg:col-span-7 space-y-4">
          <div className="p-6 rounded-xl bg-white dark:bg-[#151D2E] border border-slate-200 dark:border-slate-800">
            <h3 className="text-xl font-bold text-slate-950 dark:text-white">{activePath.title}</h3>
            <p className="mt-1 text-sm text-slate-600 dark:text-[#94A3B8]">{activePath.subtitle}</p>
            <div className="mt-4 h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div className="h-full bg-blue-600 dark:bg-[#06B6D4] transition-all" style={{ width: `${readiness}%` }} />
            </div>
          </div>

          <div className="space-y-3">
            {activePath.steps.map((step, idx) => {
              const domain = LEARNING_DOMAINS.find((d) => d.id === step.domainId);
              const domainPct = domain ? calculateDomainProgress(domain, state.completedLessonIds) : 0;
              return (
                <div
                  key={step.id}
                  className="p-5 rounded-xl bg-white dark:bg-[#151D2E] border border-slate-200 dark:border-slate-800 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-mono tabular-nums text-blue-600 dark:text-[#06B6D4]">
                      Step 0{idx + 1} · Domain progress {domainPct}%
                    </span>
                    {domain && (
                      <button
                        type="button"
                        onClick={() => onNavigate('academy', domain.id)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-[#06B6D4] hover:underline"
                      >
                        Open {domain.shortTitle} <ArrowRight className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                  <h4 className="text-base font-semibold text-slate-950 dark:text-white">{step.title}</h4>
                  {step.prerequisite && (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Prerequisite: {step.prerequisite}
                    </p>
                  )}
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    Tools: {step.tools.join(' · ')}
                  </p>
                  <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                    Milestone: {step.milestone}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Supporting Requirements */}
        <aside className="lg:col-span-5 space-y-4">
          <div className="p-5 rounded-xl bg-white dark:bg-[#151D2E] border border-slate-200 dark:border-slate-800">
            <h4 className="text-sm font-semibold text-slate-950 dark:text-white mb-2.5">Recommended projects</h4>
            <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
              {activePath.recommendedProjects.map((proj) => (
                <li key={proj}>
                  <button
                    type="button"
                    onClick={() => onNavigate('projects')}
                    className="hover:text-blue-600 dark:hover:text-[#06B6D4] text-left"
                  >
                    • {proj}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-5 rounded-xl bg-white dark:bg-[#151D2E] border border-slate-200 dark:border-slate-800">
            <h4 className="text-sm font-semibold text-slate-950 dark:text-white mb-2.5">Certifications to consider</h4>
            <ul className="list-disc pl-5 space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
              {activePath.certifications.map((c) => <li key={c}>{c}</li>)}
            </ul>
          </div>

          <div className="p-5 rounded-xl bg-white dark:bg-[#151D2E] border border-slate-200 dark:border-slate-800">
            <h4 className="text-sm font-semibold text-slate-950 dark:text-white mb-2.5">Interview focus areas</h4>
            <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
              {activePath.interviewFocus.join(' · ')}
            </p>
          </div>

          <div className="p-5 rounded-xl bg-white dark:bg-[#151D2E] border border-slate-200 dark:border-slate-800">
            <h4 className="text-sm font-semibold text-slate-950 dark:text-white mb-2.5">Portfolio checklist</h4>
            <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
              {activePath.portfolioChecklist.map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 dark:text-[#06B6D4] shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
