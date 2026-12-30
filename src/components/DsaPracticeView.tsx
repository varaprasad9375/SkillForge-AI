import { useMemo, useState } from 'react';
import { CheckCircle2, Circle, Search } from 'lucide-react';
import { DSA_CATEGORIES, DSA_PROBLEMS } from '../data/practice';

interface DsaPracticeViewProps {
  solvedIds: string[];
  onToggleSolved: (id: string) => void;
  onAskTutor: (prompt: string) => void;
}

export function DsaPracticeView({ solvedIds, onToggleSolved, onAskTutor }: DsaPracticeViewProps) {
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return DSA_PROBLEMS.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.pattern.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [category, search]);

  const progressPct = Math.round((solvedIds.length / DSA_PROBLEMS.length) * 100);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-white">DSA practice sheet</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-[#94A3B8]">
            Track patterns, time/space complexity, and mastery across 13 algorithm categories.
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {solvedIds.length} of {DSA_PROBLEMS.length} completed ({progressPct}%)
          </p>
          <div className="mt-1.5 w-48 h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div className="h-full bg-blue-600 dark:bg-[#06B6D4]" style={{ width: `${progressPct}%` }} />
          </div>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-3 justify-between">
        <div className="flex flex-wrap gap-1.5">
          {DSA_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                category === cat
                  ? 'bg-blue-600 border-blue-600 text-white'
                  : 'bg-white dark:bg-[#151D2E] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-blue-500'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
        <div className="relative w-full lg:w-64 shrink-0">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search pattern or title..."
            aria-label="Search DSA problems"
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-white dark:bg-[#151D2E] border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      <div className="rounded-xl bg-white dark:bg-[#151D2E] border border-slate-200 dark:border-slate-800 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
              <th className="py-3 pl-5 pr-3 font-medium">Done</th>
              <th className="py-3 pr-4 font-medium">Problem</th>
              <th className="py-3 pr-4 font-medium">Category</th>
              <th className="py-3 pr-4 font-medium">Pattern</th>
              <th className="py-3 pr-4 font-medium">Difficulty</th>
              <th className="py-3 pr-4 font-medium">Time / Space</th>
              <th className="py-3 pr-5 font-medium text-right">Coach</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
            {filtered.map((p) => {
              const done = solvedIds.includes(p.id);
              return (
                <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-[#101625]/70 transition-colors">
                  <td className="py-3 pl-5 pr-3">
                    <button
                      type="button"
                      onClick={() => onToggleSolved(p.id)}
                      aria-label={`Mark "${p.title}" as ${done ? 'unsolved' : 'solved'}`}
                      className="text-blue-600 dark:text-[#06B6D4]"
                    >
                      {done ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <Circle className="w-4 h-4" />}
                    </button>
                  </td>
                  <td className={`py-3 pr-4 font-medium ${done ? 'line-through text-slate-400' : 'text-slate-900 dark:text-white'}`}>
                    {p.title}
                  </td>
                  <td className="py-3 pr-4 text-xs text-slate-600 dark:text-slate-400">{p.category}</td>
                  <td className="py-3 pr-4 text-xs text-slate-600 dark:text-slate-300">{p.pattern}</td>
                  <td className={`py-3 pr-4 text-xs font-semibold ${
                    p.difficulty === 'Easy'
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : p.difficulty === 'Medium'
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-rose-600 dark:text-rose-400'
                  }`}>
                    {p.difficulty}
                  </td>
                  <td className="py-3 pr-4 font-mono text-xs tabular-nums text-slate-600 dark:text-slate-400">
                    {p.timeComplexity} · {p.spaceComplexity}
                  </td>
                  <td className="py-3 pr-5 text-right">
                    <button
                      type="button"
                      onClick={() => onAskTutor(`Teach me the "${p.pattern}" approach for "${p.title}" with a quick walkthrough.`)}
                      className="text-xs font-semibold text-blue-600 dark:text-[#06B6D4] hover:underline whitespace-nowrap"
                    >
                      Explain
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
