import { useState } from 'react';
import { Award, CheckCircle2, MessageSquare, Moon, Sun, ThumbsUp } from 'lucide-react';
import { computeAchievements } from '../utils/skillforgeLogic';
import type { CommunityPost, LearningLevel, ThemeMode, UserProgressState } from '../types';

export function CommunityView({
  posts,
  authorName,
  onAddPost,
  onUpvote,
  onReply,
}: {
  posts: CommunityPost[];
  authorName: string;
  onAddPost: (title: string, topic: string, body: string) => void;
  onUpvote: (postId: string) => void;
  onReply: (postId: string, text: string) => void;
}) {
  const [title, setTitle] = useState('');
  const [topic, setTopic] = useState('AI & ML');
  const [body, setBody] = useState('');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const submitPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    onAddPost(title.trim(), topic, body.trim());
    setTitle('');
    setBody('');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-white">Learner community</h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-[#94A3B8]">
          Share debugging breakthroughs, interview learnings, and project trade-offs with peers.
        </p>
      </div>

      <form onSubmit={submitPost} className="p-5 rounded-xl bg-white dark:bg-[#151D2E] border border-slate-200 dark:border-slate-800 space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Start a discussion or ask a question..."
            className="flex-1 px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#080B14] border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white"
          />
          <select
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            aria-label="Discussion topic"
            className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#080B14] border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-800 dark:text-slate-200"
          >
            <option>AI & ML</option>
            <option>DSA</option>
            <option>Interviews</option>
            <option>Projects</option>
            <option>Career</option>
          </select>
        </div>
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={2}
          placeholder="Add context, code notes, or what you tried..."
          className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#080B14] border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white"
        />
        <div className="flex justify-between items-center">
          <span className="text-xs text-slate-500">Posting as {authorName}</span>
          <button
            type="submit"
            disabled={!title.trim() || !body.trim()}
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-semibold"
          >
            Publish post
          </button>
        </div>
      </form>

      <div className="space-y-4">
        {posts.map((post) => (
          <article key={post.id} className="p-5 rounded-xl bg-white dark:bg-[#151D2E] border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {post.topic} · {post.author} ({post.role}) · {post.createdAt}
                </p>
                <h3 className="mt-1 text-base font-semibold text-slate-950 dark:text-white">{post.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => onUpvote(post.id)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold tabular-nums text-slate-700 dark:text-slate-200 hover:border-blue-500 shrink-0"
              >
                <ThumbsUp className="w-3.5 h-3.5" />
                {post.upvotes}
              </button>
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{post.body}</p>

            {post.replies.length > 0 && (
              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
                {post.replies.map((r) => (
                  <div key={r.id} className="text-xs text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-[#101625] p-3 rounded-lg">
                    <span className="font-semibold text-slate-900 dark:text-white">{r.author}</span> · <span className="text-slate-500">{r.createdAt}</span>
                    <p className="mt-1">{r.text}</p>
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-center gap-2 pt-2">
              <MessageSquare className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                type="text"
                value={replyDrafts[post.id] ?? ''}
                onChange={(e) => setReplyDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))}
                placeholder="Write a helpful reply..."
                className="flex-1 px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-[#080B14] border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white"
              />
              <button
                type="button"
                onClick={() => {
                  const text = (replyDrafts[post.id] ?? '').trim();
                  if (!text) return;
                  onReply(post.id, text);
                  setReplyDrafts((prev) => ({ ...prev, [post.id]: '' }));
                }}
                className="px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-blue-600 text-white text-xs font-semibold"
              >
                Reply
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export function AchievementsView({ state }: { state: UserProgressState }) {
  const achievements = computeAchievements(state);
  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-white">Achievements</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-[#94A3B8]">
            Badges unlock automatically as you complete lessons, quizzes, coding problems, and mock interviews.
          </p>
        </div>
        <p className="text-sm font-semibold tabular-nums text-blue-600 dark:text-[#06B6D4]">
          {unlockedCount} of {achievements.length} unlocked
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {achievements.map((a) => {
          const pct = Math.min(100, Math.round((a.progress / a.target) * 100));
          return (
            <div
              key={a.id}
              className={`p-6 rounded-xl border ${
                a.unlocked
                  ? 'bg-white dark:bg-[#151D2E] border-blue-500/60'
                  : 'bg-white/70 dark:bg-[#151D2E]/60 border-slate-200 dark:border-slate-800'
              } space-y-3`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500 dark:text-slate-400">{a.category}</span>
                {a.unlocked ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                ) : (
                  <Award className="w-5 h-5 text-slate-400" />
                )}
              </div>
              <h3 className="text-lg font-semibold text-slate-950 dark:text-white">{a.title}</h3>
              <p className="text-xs text-slate-600 dark:text-[#94A3B8]">{a.description}</p>
              <div className="pt-2">
                <div className="flex justify-between text-xs mb-1 tabular-nums text-slate-500 dark:text-slate-400">
                  <span>{a.criteria}</span>
                  <span>{a.progress}/{a.target}</span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full ${a.unlocked ? 'bg-emerald-500' : 'bg-blue-600 dark:bg-[#06B6D4]'}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function SettingsView({
  state,
  theme,
  onToggleTheme,
  onUpdateProfile,
  onResetAllData,
  onOpenAuth,
  onSignOut,
}: {
  state: UserProgressState;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onUpdateProfile: (patch: Partial<UserProgressState['profile']>) => void;
  onResetAllData: () => void;
  onOpenAuth: () => void;
  onSignOut: () => void;
}) {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-white">Account &amp; preferences</h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-[#94A3B8]">
          Free to sign in and free to use. All progress is stored locally so you can learn online and offline.
        </p>
      </div>

      <div className="p-6 rounded-xl bg-white dark:bg-[#151D2E] border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-semibold text-slate-950 dark:text-white">
            {state.profile.isSignedIn ? `Signed in as ${state.profile.name}` : 'Guest access (free)'}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {state.profile.isSignedIn
              ? `${state.profile.email} · Saved locally on this device for offline access`
              : 'No account required. Sign in free anytime to personalize your profile and resume defaults.'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenAuth}
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors"
          >
            {state.profile.isSignedIn ? 'Manage account' : 'Sign in free'}
          </button>
          {state.profile.isSignedIn && (
            <button
              type="button"
              onClick={onSignOut}
              className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#101625]"
            >
              Sign out
            </button>
          )}
        </div>
      </div>

      <div className="p-6 rounded-xl bg-white dark:bg-[#151D2E] border border-slate-200 dark:border-slate-800 space-y-4">
        <h3 className="text-base font-semibold text-slate-950 dark:text-white">Learner profile</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="set-name" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
              Full name
            </label>
            <input
              id="set-name"
              type="text"
              value={state.profile.name}
              onChange={(e) => onUpdateProfile({ name: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#080B14] border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label htmlFor="set-role" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
              Current goal / role
            </label>
            <input
              id="set-role"
              type="text"
              value={state.profile.role}
              onChange={(e) => onUpdateProfile({ role: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#080B14] border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label htmlFor="set-level" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
              Current level
            </label>
            <select
              id="set-level"
              value={state.profile.currentLevel}
              onChange={(e) => onUpdateProfile({ currentLevel: e.target.value as LearningLevel })}
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#080B14] border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white"
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
              <option value="Expert">Expert</option>
            </select>
          </div>
          <div>
            <label htmlFor="set-goal" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
              Daily study goal (hours)
            </label>
            <input
              id="set-goal"
              type="number"
              min={0.5}
              max={10}
              step={0.5}
              value={state.profile.dailyGoalHours}
              onChange={(e) => onUpdateProfile({ dailyGoalHours: Number(e.target.value) || 2 })}
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#080B14] border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white tabular-nums"
            />
          </div>
        </div>
      </div>

      <div className="p-6 rounded-xl bg-white dark:bg-[#151D2E] border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-semibold text-slate-950 dark:text-white">Appearance</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Active theme: {theme === 'dark' ? 'Dark mode' : 'Light mode'}
          </p>
        </div>
        <button
          type="button"
          onClick={onToggleTheme}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-[#101625]"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          Switch to {theme === 'dark' ? 'light' : 'dark'} mode
        </button>
      </div>

      <div className="p-6 rounded-xl bg-white dark:bg-[#151D2E] border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-semibold text-slate-950 dark:text-white">Offline local workspace data</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Your lessons, quizzes, coding lab submissions, and settings are cached on this device for offline use. Reset clears them back to Guest mode.
          </p>
        </div>
        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="px-4 py-2 rounded-lg border border-rose-500/50 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-500/10"
          >
            Reset progress data
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onResetAllData();
                setConfirmReset(false);
              }}
              className="px-4 py-2 rounded-lg bg-rose-600 text-white text-xs font-semibold"
            >
              Confirm reset
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
