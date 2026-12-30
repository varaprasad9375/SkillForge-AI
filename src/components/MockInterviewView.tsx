import { useState } from 'react';
import { Mic, MicOff, RotateCcw, Send, WifiOff } from 'lucide-react';
import { useOnlineStatus } from './PwaAndAuth';
import type { MockInterviewReport } from '../types';

interface MockInterviewViewProps {
  onInterviewCompleted: () => void;
}

const DOMAINS = [
  'Software Engineering',
  'Data Structures & Algorithms',
  'AI & Machine Learning',
  'Data Science & SQL',
  'Cloud Computing',
  'Cybersecurity',
  'Web Development',
  'HR & Behavioral',
];

export function MockInterviewView({ onInterviewCompleted }: MockInterviewViewProps) {
  const isOnline = useOnlineStatus();
  const [domain, setDomain] = useState(DOMAINS[0]);
  const [difficulty, setDifficulty] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Intermediate');
  const [totalQuestions, setTotalQuestions] = useState(3);
  const [stage, setStage] = useState<'setup' | 'active' | 'report'>('setup');
  const [history, setHistory] = useState<{ question: string; answer: string }[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState('');
  const [answerDraft, setAnswerDraft] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [listening, setListening] = useState(false);
  const [report, setReport] = useState<MockInterviewReport | null>(null);

  const fetchNextQuestion = async (qNum: number, prevHistory: { question: string; answer: string }[]) => {
    if (!navigator.onLine) {
      setError('You are currently offline. Live AI mock interviews require an internet connection, while Interview Prep questions, courses, and labs continue working offline.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/mock-interview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'question',
          domain,
          difficulty,
          questionNumber: qNum,
          totalQuestions,
          history: prevHistory,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not start mock interview.');
      setCurrentQuestion(data.question);
      setStage('active');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach mock interview service.');
    } finally {
      setLoading(false);
    }
  };

  const submitAnswer = async () => {
    const trimmed = answerDraft.trim();
    if (!trimmed || loading) return;

    const updatedHistory = [...history, { question: currentQuestion, answer: trimmed }];
    setHistory(updatedHistory);
    setAnswerDraft('');

    if (updatedHistory.length < totalQuestions) {
      await fetchNextQuestion(updatedHistory.length + 1, updatedHistory);
      return;
    }

    // Evaluate final report
    if (!navigator.onLine) {
      setError('You are currently offline. Reconnect to generate your live AI evaluation report.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/mock-interview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'evaluate',
          domain,
          difficulty,
          history: updatedHistory,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not evaluate mock interview.');
      setReport(data.report);
      setStage('report');
      onInterviewCompleted();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate evaluation report.');
    } finally {
      setLoading(false);
    }
  };

  const handleVoiceToggle = () => {
    const SpeechRec = (window as unknown as { SpeechRecognition?: new () => any; webkitSpeechRecognition?: new () => any }).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => any }).webkitSpeechRecognition;

    if (!SpeechRec) {
      setError('Voice recognition is not supported in this browser. Please type your answer below.');
      return;
    }

    if (listening) {
      setListening(false);
      return;
    }

    try {
      const recognition = new SpeechRec();
      recognition.lang = 'en-US';
      recognition.interimResults = false;
      recognition.onstart = () => setListening(true);
      recognition.onend = () => setListening(false);
      recognition.onerror = () => {
        setListening(false);
        setError('Could not capture microphone input. You can type your answer instead.');
      };
      recognition.onresult = (event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => {
        const transcript = event.results[0]?.[0]?.transcript ?? '';
        setAnswerDraft((prev) => (prev ? `${prev} ${transcript}` : transcript));
      };
      recognition.start();
    } catch {
      setListening(false);
    }
  };

  const resetSession = () => {
    setStage('setup');
    setHistory([]);
    setCurrentQuestion('');
    setAnswerDraft('');
    setReport(null);
    setError(null);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-white">AI mock interview studio</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-[#94A3B8]">
            Interactive multi-question interviews with real reasoning evaluation and actionable feedback.
          </p>
        </div>
        {stage !== 'setup' && (
          <button
            type="button"
            onClick={resetSession}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            New session
          </button>
        )}
      </div>

      {!isOnline && (
        <div className="flex items-center gap-2 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/40 text-xs text-amber-800 dark:text-amber-200">
          <WifiOff className="w-4 h-4 shrink-0" />
          <span>Offline mode — reconnect to start live AI mock interviews. Your Interview Prep bank and study modules work offline.</span>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/40 text-sm text-amber-800 dark:text-amber-200">
          {error}
        </div>
      )}

      {stage === 'setup' && (
        <div className="p-6 sm:p-8 rounded-xl bg-white dark:bg-[#151D2E] border border-slate-200 dark:border-slate-800 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <label htmlFor="mock-domain" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                Interview domain
              </label>
              <select
                id="mock-domain"
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg bg-slate-50 dark:bg-[#080B14] border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white"
              >
                {DOMAINS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="mock-diff" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                Difficulty level
              </label>
              <select
                id="mock-diff"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as 'Beginner' | 'Intermediate' | 'Advanced')}
                className="w-full px-3 py-2.5 rounded-lg bg-slate-50 dark:bg-[#080B14] border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
            <div>
              <label htmlFor="mock-count" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                Questions ({totalQuestions})
              </label>
              <select
                id="mock-count"
                value={totalQuestions}
                onChange={(e) => setTotalQuestions(Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-lg bg-slate-50 dark:bg-[#080B14] border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white"
              >
                <option value={3}>3 questions (quick)</option>
                <option value={4}>4 questions (standard)</option>
                <option value={5}>5 questions (deep)</option>
              </select>
            </div>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={() => fetchNextQuestion(1, [])}
            className="px-6 py-3 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-sm font-semibold transition-colors"
          >
            {loading ? 'Preparing first question...' : 'Start mock interview'}
          </button>
        </div>
      )}

      {stage === 'active' && (
        <div className="space-y-5">
          <div className="p-6 rounded-xl bg-white dark:bg-[#151D2E] border border-slate-200 dark:border-slate-800">
            <p className="text-xs font-medium text-blue-600 dark:text-[#06B6D4] tabular-nums">
              Question {history.length + 1} of {totalQuestions} · {domain} · {difficulty}
            </p>
            <h3 className="mt-2 text-lg sm:text-xl font-semibold text-slate-950 dark:text-white leading-relaxed">
              {currentQuestion}
            </h3>
          </div>

          <div className="p-5 rounded-xl bg-white dark:bg-[#151D2E] border border-slate-200 dark:border-slate-800 space-y-4">
            <textarea
              value={answerDraft}
              onChange={(e) => setAnswerDraft(e.target.value)}
              rows={5}
              placeholder="Walk through your reasoning, trade-offs, and a concrete example..."
              aria-label="Your interview answer"
              className="w-full p-3.5 rounded-lg bg-slate-50 dark:bg-[#080B14] border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleVoiceToggle}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg border text-xs font-semibold transition-colors ${
                  listening
                    ? 'border-rose-500 text-rose-500 bg-rose-500/10'
                    : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                }`}
              >
                {listening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                {listening ? 'Stop voice input' : 'Optional voice answer'}
              </button>
              <button
                type="button"
                disabled={loading || !answerDraft.trim()}
                onClick={submitAnswer}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-sm font-semibold transition-colors"
              >
                <Send className="w-4 h-4" />
                {loading
                  ? 'Evaluating...'
                  : history.length + 1 === totalQuestions
                  ? 'Finish & generate report'
                  : 'Submit & next question'}
              </button>
            </div>
          </div>
        </div>
      )}

      {stage === 'report' && report && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
            {[
              { label: 'Overall', value: report.overallScore },
              { label: 'Technical', value: report.technicalKnowledge },
              { label: 'Communication', value: report.communication },
              { label: 'Problem solving', value: report.problemSolving },
              { label: 'Clarity', value: report.answerClarity },
            ].map((item) => (
              <div key={item.label} className="p-4 rounded-xl bg-white dark:bg-[#151D2E] border border-slate-200 dark:border-slate-800 text-center">
                <p className="text-xs text-slate-500 dark:text-slate-400">{item.label}</p>
                <p className="mt-1 text-2xl font-bold tabular-nums text-blue-600 dark:text-[#06B6D4]">{item.value}%</p>
              </div>
            ))}
          </div>

          <div className="p-6 rounded-xl bg-white dark:bg-[#151D2E] border border-slate-200 dark:border-slate-800 space-y-5">
            <div>
              <h3 className="text-base font-semibold text-slate-950 dark:text-white mb-1">Summary</h3>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{report.summary}</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-slate-200 dark:border-slate-800">
              <div>
                <h4 className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 mb-2">Strengths</h4>
                <ul className="list-disc pl-4 space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                  {report.strengths.map((s) => <li key={s}>{s}</li>)}
                </ul>
              </div>
              <div>
                <h4 className="text-xs font-semibold text-amber-600 dark:text-amber-400 mb-2">Areas to tighten</h4>
                <ul className="list-disc pl-4 space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                  {report.weaknesses.map((w) => <li key={w}>{w}</li>)}
                </ul>
              </div>
              <div>
                <h4 className="text-xs font-semibold text-blue-600 dark:text-[#06B6D4] mb-2">Recommended next steps</h4>
                <ul className="list-disc pl-4 space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                  {report.improvements.map((i) => <li key={i}>{i}</li>)}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
