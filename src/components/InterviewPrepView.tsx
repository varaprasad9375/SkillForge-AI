import { useMemo, useState } from 'react';
import { CheckCircle2, ChevronDown, Circle } from 'lucide-react';
import { INTERVIEW_COMPANIES, INTERVIEW_QUESTIONS } from '../data/practice';

interface InterviewPrepViewProps {
  practicedIds: string[];
  onTogglePracticed: (id: string) => void;
  onStartMock: () => void;
}

export function InterviewPrepView({
  practicedIds,
  onTogglePracticed,
  onStartMock,
}: InterviewPrepViewProps) {
  const [category, setCategory] = useState<'All' | 'Technical' | 'HR' | 'Aptitude'>('All');
  const [company, setCompany] = useState('All');
  const [openId, setOpenId] = useState<string | null>(INTERVIEW_QUESTIONS[0].id);

  const filtered = useMemo(() => {
    return INTERVIEW_QUESTIONS.filter((q) => {
      if (category !== 'All' && q.category !== category) return false;
      if (company !== 'All' && q.company !== company) return false;
      return true;
    });
  }, [category, company]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-white">Interview preparation</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-[#94A3B8]">
            Company tags reflect typical role practice topics and are not guaranteed actual interview questions.
          </p>
        </div>
        <button
          type="button"
          onClick={onStartMock}
          className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors whitespace-nowrap self-start"
        >
          Launch AI Mock Interview
        </button>
      </div>

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5 p-1 rounded-lg bg-slate-200/70 dark:bg-[#101625] border border-slate-200 dark:border-slate-800 w-fit">
          {(['All', 'Technical', 'HR', 'Aptitude'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                category === cat
                  ? 'bg-white dark:bg-[#151D2E] text-slate-950 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <select
          value={company}
          onChange={(e) => setCompany(e.target.value)}
          aria-label="Filter by company practice category"
          className="px-3 py-2 rounded-lg bg-white dark:bg-[#151D2E] border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-800 dark:text-slate-200 w-full lg:w-52"
        >
          {INTERVIEW_COMPANIES.map((c) => (
            <option key={c} value={c}>
              {c === 'All' ? 'All companies' : `${c} practice`}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="p-10 rounded-xl bg-white dark:bg-[#151D2E] border border-slate-200 dark:border-slate-800 text-center text-sm text-slate-500">
          No practice questions match this filter combination.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((q) => {
            const open = openId === q.id;
            const practiced = practicedIds.includes(q.id);
            return (
              <article
                key={q.id}
                className="rounded-xl bg-white dark:bg-[#151D2E] border border-slate-200 dark:border-slate-800 p-5"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3 min-w-0">
                    <button
                      type="button"
                      onClick={() => onTogglePracticed(q.id)}
                      aria-label={`Mark question practiced: ${q.subcategory}`}
                      className="mt-1 shrink-0 text-blue-600 dark:text-[#06B6D4]"
                    >
                      {practiced ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <Circle className="w-4 h-4" />}
                    </button>
                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {q.category} · {q.subcategory}
                        {q.company ? ` · ${q.company}` : ''} · {q.difficulty}
                      </p>
                      <button
                        type="button"
                        onClick={() => setOpenId(open ? null : q.id)}
                        className="mt-1 text-left text-base font-semibold text-slate-950 dark:text-white hover:text-blue-600 dark:hover:text-[#06B6D4] transition-colors"
                      >
                        {q.question}
                      </button>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOpenId(open ? null : q.id)}
                    aria-label={open ? 'Collapse sample answer' : 'Expand sample answer'}
                    className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white shrink-0"
                  >
                    <ChevronDown className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`} />
                  </button>
                </div>

                {open && (
                  <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 pl-7 space-y-3">
                    <div>
                      <p className="text-xs font-semibold text-slate-900 dark:text-white mb-1">Key talking points</p>
                      <ul className="list-disc pl-5 text-xs text-slate-600 dark:text-slate-400 space-y-1">
                        {q.keyPoints.map((kp) => (
                          <li key={kp}>{kp}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-900 dark:text-white mb-1">Sample strong response</p>
                      <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">{q.sampleAnswer}</p>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
