import { useState } from 'react';
import {
  CheckCircle2,
  Lightbulb,
  Play,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { CODING_PROBLEMS } from '../data/practice';
import { evaluateJsSubmission, type JsTestResult } from '../utils/skillforgeLogic';
import type { CodeLanguage, SubmissionRecord } from '../types';

interface ProgrammingLabViewProps {
  solvedIds: string[];
  submissions: SubmissionRecord[];
  onRecordSubmission: (record: SubmissionRecord, solved: boolean) => void;
  onDebugWithTutor: (code: string, title: string, language: CodeLanguage) => void;
}

const LANGUAGES: Array<{ id: CodeLanguage; label: string }> = [
  { id: 'javascript', label: 'JavaScript' },
  { id: 'python', label: 'Python' },
  { id: 'java', label: 'Java' },
  { id: 'cpp', label: 'C++' },
  { id: 'c', label: 'C' },
];

export function ProgrammingLabView({
  solvedIds,
  submissions,
  onRecordSubmission,
  onDebugWithTutor,
}: ProgrammingLabViewProps) {
  const [difficultyFilter, setDifficultyFilter] = useState<'All' | 'Easy' | 'Medium' | 'Hard'>('All');
  const [selectedId, setSelectedId] = useState(CODING_PROBLEMS[0].id);
  const [language, setLanguage] = useState<CodeLanguage>('javascript');
  const [codeByKey, setCodeByKey] = useState<Record<string, string>>({});
  const [results, setResults] = useState<JsTestResult[] | null>(null);
  const [runError, setRunError] = useState<string | null>(null);
  const [runtimeMs, setRuntimeMs] = useState<number | null>(null);
  const [showHints, setShowHints] = useState(false);
  const [showSolution, setShowSolution] = useState(false);

  const visibleProblems = CODING_PROBLEMS.filter((p) =>
    difficultyFilter === 'All' ? true : p.difficulty === difficultyFilter
  );
  const problem = CODING_PROBLEMS.find((p) => p.id === selectedId) ?? CODING_PROBLEMS[0];
  const key = `${problem.id}:${language}`;
  const currentCode = codeByKey[key] ?? problem.starterCode[language];

  const handleRun = () => {
    setRunError(null);
    if (language !== 'javascript') {
      setResults(null);
      setRuntimeMs(null);
      setRunError(
        `${language.toUpperCase()} execution is not run on the application server for security. Switch to JavaScript for instant browser-sandbox test execution, or send this snippet to the AI Tutor for line-by-line review.`
      );
      return;
    }

    const res = evaluateJsSubmission(currentCode, problem.functionName, problem.testCases);
    setRuntimeMs(res.runtimeMs);
    if (res.error) {
      setResults(null);
      setRunError(res.error);
      onRecordSubmission(
        {
          id: `sub-${Date.now()}`,
          problemId: problem.id,
          problemTitle: problem.title,
          language,
          passed: 0,
          total: problem.testCases.length,
          runtimeMs: res.runtimeMs,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          status: 'Failed',
        },
        false
      );
      return;
    }

    setResults(res.results);
    const allPassed = res.passedCount === problem.testCases.length;
    onRecordSubmission(
      {
        id: `sub-${Date.now()}`,
        problemId: problem.id,
        problemTitle: problem.title,
        language,
        passed: res.passedCount,
        total: problem.testCases.length,
        runtimeMs: res.runtimeMs,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        status: allPassed ? 'Passed' : 'Failed',
      },
      allPassed
    );
  };

  return (
    <div className="space-y-6">
      {/* Problem Selector Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-1.5 p-1 rounded-lg bg-slate-200/70 dark:bg-[#101625] border border-slate-200 dark:border-slate-800 w-fit">
          {(['All', 'Easy', 'Medium', 'Hard'] as const).map((diff) => (
            <button
              key={diff}
              type="button"
              onClick={() => setDifficultyFilter(diff)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                difficultyFilter === diff
                  ? 'bg-white dark:bg-[#151D2E] text-slate-950 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
              }`}
            >
              {diff}
            </button>
          ))}
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
          {solvedIds.length} of {CODING_PROBLEMS.length} lab problems solved
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Problem List + Description */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-3 rounded-xl bg-white dark:bg-[#151D2E] border border-slate-200 dark:border-slate-800 space-y-1.5">
            {visibleProblems.map((p) => {
              const active = p.id === problem.id;
              const solved = solvedIds.includes(p.id);
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(p.id);
                    setResults(null);
                    setRunError(null);
                    setShowHints(false);
                    setShowSolution(false);
                  }}
                  className={`w-full px-3 py-2.5 rounded-lg flex items-center justify-between gap-2 text-left text-sm transition-colors ${
                    active
                      ? 'bg-blue-50 dark:bg-[#101625] text-blue-700 dark:text-[#60A5FA] font-semibold'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#101625]'
                  }`}
                >
                  <span className="truncate">{p.title}</span>
                  <span className="flex items-center gap-2 shrink-0 text-xs text-slate-500">
                    {solved && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />}
                    {p.difficulty}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="p-5 rounded-xl bg-white dark:bg-[#151D2E] border border-slate-200 dark:border-slate-800 space-y-4">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {problem.category} · {problem.difficulty}
              </p>
              <h2 className="mt-1 text-xl font-bold text-slate-950 dark:text-white">{problem.title}</h2>
            </div>
            <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">{problem.prompt}</p>
            <div>
              <h3 className="text-xs font-semibold text-slate-900 dark:text-white mb-1.5">Constraints</h3>
              <ul className="list-disc pl-5 text-xs text-slate-600 dark:text-slate-400 space-y-1">
                {problem.constraints.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowHints((s) => !s)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200"
              >
                <Lightbulb className="w-3.5 h-3.5" />
                {showHints ? 'Hide hints' : 'Show hints'}
              </button>
              <button
                type="button"
                onClick={() => setShowSolution((s) => !s)}
                className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200"
              >
                {showSolution ? 'Hide explanation' : 'Solution approach'}
              </button>
            </div>
            {showHints && (
              <ul className="p-3.5 rounded-lg bg-slate-50 dark:bg-[#101625] text-xs text-slate-700 dark:text-slate-300 space-y-1.5 list-disc pl-7">
                {problem.hints.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            )}
            {showSolution && (
              <p className="p-3.5 rounded-lg bg-slate-50 dark:bg-[#101625] text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                {problem.solutionExplanation}
              </p>
            )}
          </div>
        </div>

        {/* Right: Code Editor + Test Cases + History */}
        <div className="lg:col-span-7 space-y-4">
          <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#080B14]">
            <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#101625] flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1">
                {LANGUAGES.map((lang) => (
                  <button
                    key={lang.id}
                    type="button"
                    onClick={() => {
                      setLanguage(lang.id);
                      setResults(null);
                      setRunError(null);
                    }}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                      language === lang.id
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-[#151D2E]'
                    }`}
                  >
                    {lang.label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCodeByKey((prev) => ({ ...prev, [key]: problem.starterCode[language] }))}
                  aria-label="Reset code to starter template"
                  className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-[#151D2E]"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onDebugWithTutor(currentCode, problem.title, language)}
                  className="px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#151D2E]"
                >
                  Review with AI
                </button>
                <button
                  type="button"
                  onClick={handleRun}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors"
                >
                  <Play className="w-3.5 h-3.5" />
                  Run tests
                </button>
              </div>
            </div>

            <div className="flex bg-[#080B14]">
              <div
                aria-hidden="true"
                className="select-none py-4 px-3 text-right font-mono text-xs sm:text-[13px] leading-relaxed text-slate-600 border-r border-slate-800/80 bg-[#0A0F1B] min-w-[44px]"
              >
                {currentCode.split('\n').map((_, idx) => (
                  <div key={idx}>{idx + 1}</div>
                ))}
              </div>
              <textarea
                value={currentCode}
                onChange={(e) => setCodeByKey((prev) => ({ ...prev, [key]: e.target.value }))}
                onKeyDown={(e) => {
                  if (e.key === 'Tab') {
                    e.preventDefault();
                    const el = e.currentTarget;
                    const start = el.selectionStart;
                    const end = el.selectionEnd;
                    const next = `${currentCode.slice(0, start)}  ${currentCode.slice(end)}`;
                    setCodeByKey((prev) => ({ ...prev, [key]: next }));
                    requestAnimationFrame(() => {
                      el.selectionStart = el.selectionEnd = start + 2;
                    });
                  }
                }}
                aria-label="Code editor"
                spellCheck={false}
                rows={Math.max(13, currentCode.split('\n').length + 1)}
                className="flex-1 w-full p-4 font-mono text-xs sm:text-[13px] leading-relaxed bg-[#080B14] text-slate-100 focus:outline-none resize-y"
              />
            </div>
          </div>

          {/* Test Output Panel */}
          <div className="p-5 rounded-xl bg-white dark:bg-[#151D2E] border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-950 dark:text-white">
                Test cases & output
              </h3>
              {runtimeMs !== null && (
                <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  Runtime: {runtimeMs} ms
                </span>
              )}
            </div>

            {runError && (
              <div className="p-3.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-xs text-amber-800 dark:text-amber-300 leading-relaxed">
                {runError}
              </div>
            )}

            {results ? (
              <div className="space-y-2">
                {results.map((r) => (
                  <div
                    key={r.id}
                    className={`p-3 rounded-lg border text-xs flex flex-wrap items-center justify-between gap-2 ${
                      r.passed
                        ? 'border-emerald-500/40 bg-emerald-500/5 text-emerald-700 dark:text-emerald-300'
                        : 'border-rose-500/40 bg-rose-500/5 text-rose-700 dark:text-rose-300'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5 font-semibold">
                      {r.passed ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                      {r.label} — {r.passed ? 'Passed' : 'Failed'}
                    </span>
                    {!r.hidden ? (
                      <span className="font-mono text-[11px] tabular-nums">
                        expected {r.expected} · got {r.actual}
                      </span>
                    ) : (
                      <span className="font-mono text-[11px]">Hidden validation</span>
                    )}
                  </div>
                ))}
              </div>
            ) : !runError ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Click “Run tests” to evaluate sample and hidden test cases safely inside your browser sandbox.
              </p>
            ) : null}
          </div>

          {/* Submission History */}
          <div className="p-5 rounded-xl bg-white dark:bg-[#151D2E] border border-slate-200 dark:border-slate-800">
            <h3 className="text-sm font-semibold text-slate-950 dark:text-white mb-3">Submission history</h3>
            {submissions.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">No submissions recorded yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                      <th className="py-2 pr-3 font-medium">Problem</th>
                      <th className="py-2 pr-3 font-medium">Language</th>
                      <th className="py-2 pr-3 font-medium">Status</th>
                      <th className="py-2 pr-3 font-medium text-right">Tests</th>
                      <th className="py-2 text-right font-medium">Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                    {submissions.slice(0, 5).map((sub) => (
                      <tr key={sub.id}>
                        <td className="py-2.5 pr-3 font-medium text-slate-900 dark:text-white">{sub.problemTitle}</td>
                        <td className="py-2.5 pr-3 text-slate-600 dark:text-slate-400">{sub.language}</td>
                        <td className={`py-2.5 pr-3 font-semibold ${sub.status === 'Passed' ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                          {sub.status}
                        </td>
                        <td className="py-2.5 pr-3 font-mono tabular-nums text-right text-slate-700 dark:text-slate-300">
                          {sub.passed}/{sub.total}
                        </td>
                        <td className="py-2.5 font-mono tabular-nums text-right text-slate-500">{sub.timestamp}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
