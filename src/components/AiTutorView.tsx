import { useEffect, useState } from 'react';
import { Bot, FileText, Send, Trash2, WifiOff } from 'lucide-react';
import { useOnlineStatus } from './PwaAndAuth';
import type { TutorMessage, TutorMode, UserProgressState } from '../types';

interface AiTutorViewProps {
  state: UserProgressState;
  initialPrompt?: string | null;
  onConsumePrompt?: () => void;
  onLanguageChange: (lang: 'en' | 'te') => void;
}

const TUTOR_MODES: Array<{ id: TutorMode; label: string }> = [
  { id: 'beginner', label: 'Explain Like Beginner' },
  { id: 'detailed', label: 'Detailed Explanation' },
  { id: 'interview', label: 'Interview Answer' },
  { id: 'example', label: 'Practical Example' },
  { id: 'debug', label: 'Debug My Code' },
  { id: 'quiz', label: 'Quiz Me' },
];

const QUICK_PROMPTS = [
  'Explain how Retrieval-Augmented Generation (RAG) works with an everyday analogy.',
  'Give me a 60-second interview answer comparing SQL vs NoSQL databases.',
  'Quiz me on Arrays, Hash Maps, and Big-O time complexity.',
  'What should I learn next to move closer to my target career role?',
];

export function AiTutorView({
  state,
  initialPrompt,
  onConsumePrompt,
  onLanguageChange,
}: AiTutorViewProps) {
  const isOnline = useOnlineStatus();
  const [mode, setMode] = useState<TutorMode>('beginner');
  const [input, setInput] = useState('');
  const [documentText, setDocumentText] = useState('');
  const [showDocPanel, setShowDocPanel] = useState(false);
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<TutorMessage[]>([]);

  useEffect(() => {
    if (initialPrompt) {
      setInput(initialPrompt);
      onConsumePrompt?.();
    }
  }, [initialPrompt, onConsumePrompt]);

  const sendMessage = async (textOverride?: string) => {
    const prompt = (textOverride ?? input).trim();
    if (!prompt || loading) return;

    const userMsg: TutorMessage = {
      id: `m-${Date.now()}`,
      role: 'user',
      text: prompt,
      mode,
      language: state.profile.tutorLanguage,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');

    if (!navigator.onLine) {
      setMessages((prev) => [
        ...prev,
        {
          id: `off-${Date.now()}`,
          role: 'assistant',
          text: 'You are currently offline. Live AI Tutor replies require an internet connection, while all 15 learning domains, advanced concepts, quizzes, coding lab, DSA practice, and roadmaps continue working offline.',
          error: true,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextHistory.map((m) => ({ role: m.role, text: m.text })),
          mode,
          language: state.profile.tutorLanguage,
          documentText,
          context: {
            level: state.profile.currentLevel,
            targetCareer: state.profile.targetCareerId,
            completedLessons: state.completedLessonIds.length,
            solvedProblems: state.solvedCodingIds.length + state.solvedDsaIds.length,
            streakDays: state.profile.streakDays,
          },
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to get a response from AI Tutor.');
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data.reply,
          mode,
          language: state.profile.tutorLanguage,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          text: err instanceof Error ? err.message : 'Unable to reach AI Tutor endpoint.',
          error: true,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-white">AI personal tutor</h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-[#94A3B8]">
            Personalized with your progress: {state.profile.currentLevel} level · {state.completedLessonIds.length} lessons · {state.solvedCodingIds.length + state.solvedDsaIds.length} problems solved
          </p>
        </div>

        <div className="flex items-center gap-2 self-start">
          <div className="flex p-1 rounded-lg bg-slate-200/70 dark:bg-[#101625] border border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => onLanguageChange('en')}
              className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
                state.profile.tutorLanguage === 'en'
                  ? 'bg-white dark:bg-[#151D2E] text-slate-950 dark:text-white'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => onLanguageChange('te')}
              className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
                state.profile.tutorLanguage === 'te'
                  ? 'bg-white dark:bg-[#151D2E] text-slate-950 dark:text-white'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              తెలుగు
            </button>
          </div>
          <button
            type="button"
            onClick={() => setShowDocPanel((s) => !s)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151D2E] text-xs font-medium text-slate-700 dark:text-slate-200"
          >
            <FileText className="w-3.5 h-3.5" />
            Notes context
          </button>
          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => setMessages([])}
              aria-label="Clear chat history"
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151D2E] text-slate-500 hover:text-rose-500"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* 6 Response Modes */}
      <div className="flex flex-wrap gap-1.5">
        {TUTOR_MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setMode(m.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              mode === m.id
                ? 'bg-blue-600 border-blue-600 text-white'
                : 'bg-white dark:bg-[#151D2E] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-blue-500'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {!isOnline && (
        <div className="flex items-center gap-2 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/40 text-xs text-amber-800 dark:text-amber-200">
          <WifiOff className="w-4 h-4 shrink-0" />
          <span>Offline mode — reconnect for live AI replies. Cached courses, advanced concepts, quizzes, and coding labs still work offline.</span>
        </div>
      )}

      {showDocPanel && (
        <div className="p-4 rounded-xl bg-white dark:bg-[#151D2E] border border-slate-200 dark:border-slate-800">
          <label htmlFor="tutor-doc-notes" className="block text-xs font-semibold text-slate-900 dark:text-white mb-1.5">
            Paste study notes, code snippet, or PDF text excerpt to analyze
          </label>
          <textarea
            id="tutor-doc-notes"
            value={documentText}
            onChange={(e) => setDocumentText(e.target.value)}
            rows={4}
            placeholder="Paste notes or text here to ground the tutor's explanation..."
            className="w-full p-3 rounded-lg bg-slate-50 dark:bg-[#080B14] border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      )}

      {/* Conversation Feed */}
      <div className="rounded-xl bg-white dark:bg-[#151D2E] border border-slate-200 dark:border-slate-800 min-h-[380px] flex flex-col">
        <div className="flex-1 p-5 space-y-4 overflow-y-auto max-h-[520px]">
          {messages.length === 0 ? (
            <div className="py-10 text-center space-y-5">
              <div className="w-12 h-12 rounded-xl bg-blue-600/10 text-blue-600 dark:text-[#06B6D4] flex items-center justify-center mx-auto">
                <Bot className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-slate-950 dark:text-white">
                  Ask anything across coding, AI, interviews, or soft skills
                </h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Powered by the server-side Gemini API. Responses adapt to your active mode and language.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-w-2xl mx-auto text-left">
                {QUICK_PROMPTS.map((qp) => (
                  <button
                    key={qp}
                    type="button"
                    onClick={() => sendMessage(qp)}
                    className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-blue-500 text-xs text-slate-700 dark:text-slate-300 transition-colors"
                  >
                    {qp}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-xl px-4 py-3 text-sm whitespace-pre-wrap leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-blue-600 text-white'
                      : msg.error
                      ? 'bg-amber-500/10 border border-amber-500/40 text-amber-800 dark:text-amber-200'
                      : 'bg-slate-100 dark:bg-[#101625] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100'
                  }`}
                >
                  {msg.text}
                  <p className="mt-1.5 text-[10px] opacity-70 tabular-nums">{msg.timestamp}</p>
                </div>
              </div>
            ))
          )}
          {loading && (
            <div className="flex justify-start">
              <div className="px-4 py-3 rounded-xl bg-slate-100 dark:bg-[#101625] border border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                Thinking through your question...
              </div>
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          className="p-4 border-t border-slate-200 dark:border-slate-800 flex items-end gap-3"
        >
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
              }
            }}
            rows={2}
            placeholder="Ask a doubt, paste code to debug, or request a quiz..."
            aria-label="Message AI Tutor"
            className="flex-1 p-3 rounded-lg bg-slate-50 dark:bg-[#080B14] border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex items-center gap-1.5 px-4 py-3 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-sm font-semibold transition-colors shrink-0"
          >
            <Send className="w-4 h-4" />
            Send
          </button>
        </form>
      </div>
    </div>
  );
}
