import { useState } from 'react';
import { CheckCircle2, Circle, Printer, Sparkles } from 'lucide-react';
import { calculateAtsScore } from '../utils/skillforgeLogic';
import { useOnlineStatus } from './PwaAndAuth';
import type { ResumeData } from '../types';

interface ResumeBuilderViewProps {
  resume: ResumeData;
  onChange: (next: ResumeData) => void;
}

export function ResumeBuilderView({ resume, onChange }: ResumeBuilderViewProps) {
  const isOnline = useOnlineStatus();
  const [aiLoading, setAiLoading] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  const ats = calculateAtsScore(resume);

  const updateField = <K extends keyof ResumeData>(key: K, value: ResumeData[K]) => {
    onChange({ ...resume, [key]: value });
  };

  const updateProject = (id: string, patch: Partial<ResumeData['projects'][number]>) => {
    onChange({
      ...resume,
      projects: resume.projects.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    });
  };

  const handleSuggest = async () => {
    if (!navigator.onLine) {
      setAiError('Offline mode — reconnect for live AI bullet suggestions. Editing, ATS checks, and PDF export still work offline.');
      return;
    }
    const first = resume.projects[0];
    setAiLoading(true);
    setAiError(null);
    setAiSuggestion(null);
    try {
      const res = await fetch('/api/resume/suggest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role: resume.headline,
          projectTitle: first?.title ?? 'Software Project',
          draft: first?.bullet ?? resume.summary,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not generate suggestions.');
      setAiSuggestion(data.suggestions);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Unable to reach AI suggestion service.');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-white">Resume & portfolio builder</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-[#94A3B8]">
            ATS-friendly single-page formatting with real completeness checks and PDF export.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex p-1 rounded-lg bg-slate-200/70 dark:bg-[#101625] border border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => updateField('template', 'modern')}
              className={`px-3 py-1 rounded-md text-xs font-semibold ${resume.template === 'modern' ? 'bg-white dark:bg-[#151D2E] text-slate-950 dark:text-white' : 'text-slate-600 dark:text-slate-400'}`}
            >
              Modern
            </button>
            <button
              type="button"
              onClick={() => updateField('template', 'minimal')}
              className={`px-3 py-1 rounded-md text-xs font-semibold ${resume.template === 'minimal' ? 'bg-white dark:bg-[#151D2E] text-slate-950 dark:text-white' : 'text-slate-600 dark:text-slate-400'}`}
            >
              Minimal
            </button>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            Export PDF
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Editor Column */}
        <div className="no-print lg:col-span-5 space-y-4">
          <div className="p-5 rounded-xl bg-white dark:bg-[#151D2E] border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-950 dark:text-white">ATS readiness</h3>
              <span className="font-mono text-sm font-bold tabular-nums text-blue-600 dark:text-[#06B6D4]">{ats.score}%</span>
            </div>
            <ul className="space-y-1.5 text-xs">
              {ats.checklist.map((item) => (
                <li key={item.label} className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                  {item.ok ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" /> : <Circle className="w-3.5 h-3.5 text-slate-400 shrink-0" />}
                  <span>{item.label}</span>
                </li>
              ))}
            </ul>
            <button
              type="button"
              disabled={aiLoading}
              onClick={handleSuggest}
              className="w-full inline-flex items-center justify-center gap-2 py-2 rounded-lg border border-blue-500/50 text-xs font-semibold text-blue-600 dark:text-[#06B6D4] hover:bg-blue-500/10"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {aiLoading ? 'Generating suggestions...' : 'Polish top project bullets with AI'}
            </button>
            {!isOnline && !aiError && (
              <p className="text-xs text-amber-600 dark:text-amber-300">
                Offline mode — editing, ATS scoring, and PDF export still work offline. Reconnect for AI bullet suggestions.
              </p>
            )}
            {aiError && <p className="text-xs text-amber-600 dark:text-amber-300">{aiError}</p>}
            {aiSuggestion && (
              <pre className="p-3 rounded-lg bg-slate-50 dark:bg-[#080B14] border border-slate-200 dark:border-slate-800 text-xs whitespace-pre-wrap text-slate-700 dark:text-slate-200">
                {aiSuggestion}
              </pre>
            )}
          </div>

          <div className="p-5 rounded-xl bg-white dark:bg-[#151D2E] border border-slate-200 dark:border-slate-800 space-y-3">
            {[
              { label: 'Full name', key: 'fullName' as const },
              { label: 'Headline / target role', key: 'headline' as const },
              { label: 'Email', key: 'email' as const },
              { label: 'Phone', key: 'phone' as const },
              { label: 'Location', key: 'location' as const },
              { label: 'GitHub URL', key: 'github' as const },
              { label: 'LinkedIn URL', key: 'linkedin' as const },
            ].map((f) => (
              <div key={f.key}>
                <label htmlFor={`res-${f.key}`} className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  {f.label}
                </label>
                <input
                  id={`res-${f.key}`}
                  type="text"
                  value={resume[f.key]}
                  onChange={(e) => updateField(f.key, e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#080B14] border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white"
                />
              </div>
            ))}

            {[
              { label: 'Professional summary', key: 'summary' as const, rows: 3 },
              { label: 'Education', key: 'education' as const, rows: 2 },
              { label: 'Skills (comma-separated)', key: 'skills' as const, rows: 2 },
              { label: 'Internships / Experience', key: 'internships' as const, rows: 2 },
              { label: 'Certifications', key: 'certifications' as const, rows: 2 },
              { label: 'Achievements', key: 'achievements' as const, rows: 2 },
            ].map((f) => (
              <div key={f.key}>
                <label htmlFor={`res-${f.key}`} className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  {f.label}
                </label>
                <textarea
                  id={`res-${f.key}`}
                  rows={f.rows}
                  value={resume[f.key]}
                  onChange={(e) => updateField(f.key, e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#080B14] border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white"
                />
              </div>
            ))}

            <div className="pt-2 space-y-3 border-t border-slate-200 dark:border-slate-800">
              <p className="text-xs font-semibold text-slate-900 dark:text-white">Projects</p>
              {resume.projects.map((proj) => (
                <div key={proj.id} className="space-y-1.5">
                  <input
                    type="text"
                    value={proj.title}
                    onChange={(e) => updateProject(proj.id, { title: e.target.value })}
                    placeholder="Project title"
                    className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-[#080B14] border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-900 dark:text-white"
                  />
                  <input
                    type="text"
                    value={proj.tech}
                    onChange={(e) => updateProject(proj.id, { tech: e.target.value })}
                    placeholder="Tech stack"
                    className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-[#080B14] border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300"
                  />
                  <textarea
                    rows={2}
                    value={proj.bullet}
                    onChange={(e) => updateProject(proj.id, { bullet: e.target.value })}
                    placeholder="Impact summary bullet..."
                    className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-[#080B14] border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-200"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Live Printable ATS Resume Preview */}
        <div className="lg:col-span-7 print-only-area">
          <div className="p-8 sm:p-10 rounded-xl bg-white text-slate-900 border border-slate-200 shadow-sm space-y-5">
            <header className={`${resume.template === 'modern' ? 'pb-4 border-b-2 border-slate-900' : 'pb-4 border-b border-slate-300 text-center'}`}>
              <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-950">
                {resume.fullName || 'Your Name'}
              </h3>
              <p className="text-sm font-medium text-blue-700 mt-0.5">{resume.headline}</p>
              <p className="text-xs text-slate-600 mt-2">
                {[resume.email, resume.phone, resume.location, resume.github, resume.linkedin]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            </header>

            {resume.summary && (
              <section>
                <h4 className="text-xs font-bold tracking-wide text-slate-900 uppercase border-b border-slate-200 pb-1 mb-2">
                  Summary
                </h4>
                <p className="text-xs leading-relaxed text-slate-700">{resume.summary}</p>
              </section>
            )}

            {resume.skills && (
              <section>
                <h4 className="text-xs font-bold tracking-wide text-slate-900 uppercase border-b border-slate-200 pb-1 mb-2">
                  Skills
                </h4>
                <p className="text-xs leading-relaxed text-slate-700">{resume.skills}</p>
              </section>
            )}

            {resume.projects.length > 0 && (
              <section>
                <h4 className="text-xs font-bold tracking-wide text-slate-900 uppercase border-b border-slate-200 pb-1 mb-2">
                  Projects
                </h4>
                <div className="space-y-2.5">
                  {resume.projects.map((p) => (
                    <div key={p.id}>
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <p className="text-xs font-bold text-slate-950">{p.title}</p>
                        <p className="text-[11px] font-mono text-slate-600">{p.tech}</p>
                      </div>
                      <p className="text-xs text-slate-700 mt-0.5 leading-relaxed">• {p.bullet}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {resume.internships && (
              <section>
                <h4 className="text-xs font-bold tracking-wide text-slate-900 uppercase border-b border-slate-200 pb-1 mb-2">
                  Experience & Internships
                </h4>
                <p className="text-xs leading-relaxed text-slate-700">{resume.internships}</p>
              </section>
            )}

            {resume.education && (
              <section>
                <h4 className="text-xs font-bold tracking-wide text-slate-900 uppercase border-b border-slate-200 pb-1 mb-2">
                  Education
                </h4>
                <p className="text-xs leading-relaxed text-slate-700">{resume.education}</p>
              </section>
            )}

            {(resume.certifications || resume.achievements) && (
              <section>
                <h4 className="text-xs font-bold tracking-wide text-slate-900 uppercase border-b border-slate-200 pb-1 mb-2">
                  Certifications & Achievements
                </h4>
                {resume.certifications && <p className="text-xs text-slate-700 mb-1">Certifications: {resume.certifications}</p>}
                {resume.achievements && <p className="text-xs text-slate-700">Achievements: {resume.achievements}</p>}
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
