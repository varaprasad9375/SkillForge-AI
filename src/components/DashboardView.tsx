import {
  ArrowRight,
  Award,
  CheckCircle2,
  Circle,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { LEARNING_DOMAINS } from '../data/domains';
import {
  calculateDomainProgress,
  calculateOverallProgress,
  computeAchievements,
  formatStudyDuration,
  getWeeklyChartData,
} from '../utils/skillforgeLogic';
import type { NavPage, ThemeMode, UserProgressState } from '../types';

interface DashboardViewProps {
  state: UserProgressState;
  theme: ThemeMode;
  sessionSeconds: number;
  sessionRunning: boolean;
  onToggleSession: () => void;
  onResetSession: () => void;
  onToggleTask: (taskId: string) => void;
  onNavigate: (page: NavPage, domainId?: string) => void;
}

export function DashboardView({
  state,
  theme,
  sessionSeconds,
  sessionRunning,
  onToggleSession,
  onResetSession,
  onToggleTask,
  onNavigate,
}: DashboardViewProps) {
  const overall = calculateOverallProgress(LEARNING_DOMAINS, state.completedLessonIds);
  const achievements = computeAchievements(state);
  const recentUnlocked = achievements.filter((a) => a.unlocked).slice(0, 3);

  const liveWeeklyMinutes = state.weeklyMinutes.map((m, idx) =>
    idx === 6 ? m + Math.floor(sessionSeconds / 60) : m
  );
  const weeklyData = getWeeklyChartData(liveWeeklyMinutes, state.profile.dailyGoalHours);
  const totalWeeklyHours = (
    liveWeeklyMinutes.reduce((sum, m) => sum + m, 0) / 60
  ).toFixed(1);

  const domainSkillData = LEARNING_DOMAINS.slice(0, 6).map((d) => ({
    name: d.shortTitle,
    progress: calculateDomainProgress(d, state.completedLessonIds),
  }));

  const quizEntries = Object.entries(state.assessmentScores).map(([domainId, score]) => {
    const dom = LEARNING_DOMAINS.find((d) => d.id === domainId);
    return { name: dom?.shortTitle ?? domainId, score };
  });

  const recommendedDomains = LEARNING_DOMAINS.filter(
    (d) => calculateDomainProgress(d, state.completedLessonIds) < 100
  ).slice(0, 3);

  const completedTasksCount = state.dailyTasks.filter((t) => t.completed).length;

  const gridColor = theme === 'dark' ? '#1E293B' : '#E2E8F0';
  const tickColor = theme === 'dark' ? '#94A3B8' : '#64748B';
  const tooltipStyle = {
    backgroundColor: theme === 'dark' ? '#101625' : '#FFFFFF',
    borderColor: theme === 'dark' ? '#334155' : '#E2E8F0',
    color: theme === 'dark' ? '#F8FAFC' : '#0F172A',
    borderRadius: '8px',
    fontSize: '12px',
  };

  // Circular SVG progress ring math
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - overall.percent / 100);

  return (
    <div className="space-y-6">
      {/* Header + Live Study Session Tracker */}
      <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 dark:text-white">
            {state.profile.isSignedIn ? `Welcome back, ${state.profile.name.split(' ')[0]}` : 'Welcome to SkillForge AI'}
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-[#94A3B8]">
            {state.profile.isSignedIn
              ? `${state.profile.currentLevel} level · ${state.profile.role} · Works online & offline`
              : 'Free access · No account required · Works online & offline'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 p-3 rounded-xl bg-white dark:bg-[#151D2E] border border-slate-200 dark:border-slate-800 self-start">
          <div className="px-2">
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Live study session</p>
            <p className="font-mono text-base font-semibold tabular-nums text-slate-950 dark:text-[#06B6D4]" data-testid="live-session-timer">
              {formatStudyDuration(sessionSeconds)}
            </p>
          </div>
          <button
            type="button"
            onClick={onToggleSession}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors whitespace-nowrap"
          >
            {sessionRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {sessionRunning ? 'Pause' : 'Resume'}
          </button>
          <button
            type="button"
            onClick={onResetSession}
            aria-label="Reset session timer"
            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#101625]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>

      {/* KPI Summary Row */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Total learning hours',
            value: `${totalWeeklyHours}h`,
            sub: `Goal ${state.profile.dailyGoalHours}h / day`,
          },
          {
            label: 'Completed lessons',
            value: `${overall.completedLessons}/${overall.totalLessons}`,
            sub: `${overall.skillsMastered} domains mastered`,
          },
          {
            label: 'Problems solved',
            value: `${state.solvedCodingIds.length + state.solvedDsaIds.length}`,
            sub: `${state.solvedCodingIds.length} lab · ${state.solvedDsaIds.length} DSA`,
          },
          {
            label: 'Current streak',
            value: `${state.profile.streakDays} days`,
            sub: `${completedTasksCount}/${state.dailyTasks.length} tasks done today`,
          },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="p-5 rounded-xl bg-white dark:bg-[#151D2E] border border-slate-200 dark:border-slate-800"
          >
            <p className="text-xs font-medium text-slate-500 dark:text-[#94A3B8]">{kpi.label}</p>
            <p className="mt-2 text-2xl sm:text-3xl font-bold tabular-nums text-slate-950 dark:text-white">
              {kpi.value}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{kpi.sub}</p>
          </div>
        ))}
      </section>

      {/* Charts Row 1: Weekly Activity + Circular Overall Progress */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 p-6 rounded-xl bg-white dark:bg-[#151D2E] border border-slate-200 dark:border-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
            <div>
              <h3 className="text-base font-semibold text-slate-950 dark:text-white">Weekly learning activity</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Hours logged live across the past 7 days</p>
            </div>
            <span className="text-xs font-mono tabular-nums text-blue-600 dark:text-[#06B6D4]">
              Daily goal: {state.profile.dailyGoalHours}h
            </span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklyData}>
                <defs>
                  <linearGradient id="dashActivityGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#06B6D4" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis dataKey="day" stroke={tickColor} fontSize={12} />
                <YAxis stroke={tickColor} fontSize={12} unit="h" />
                <Tooltip contentStyle={tooltipStyle} />
                <Area
                  type="monotone"
                  dataKey="hours"
                  name="Hours"
                  stroke="#3B82F6"
                  strokeWidth={2.5}
                  fill="url(#dashActivityGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="goalHours"
                  name="Goal"
                  stroke="#8B5CF6"
                  strokeWidth={1.5}
                  strokeDasharray="4 4"
                  fill="transparent"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 p-6 rounded-xl bg-white dark:bg-[#151D2E] border border-slate-200 dark:border-slate-800 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-semibold text-slate-950 dark:text-white">Overall progress</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Across all 15 learning domains</p>
          </div>
          <div className="my-6 flex items-center justify-center">
            <div className="relative w-36 h-36">
              <svg viewBox="0 0 128 128" className="w-full h-full -rotate-90" aria-label={`Overall progress ${overall.percent}%`}>
                <circle
                  cx="64"
                  cy="64"
                  r={radius}
                  fill="none"
                  stroke={theme === 'dark' ? '#1E293B' : '#E2E8F0'}
                  strokeWidth="10"
                />
                <circle
                  cx="64"
                  cy="64"
                  r={radius}
                  fill="none"
                  stroke="#06B6D4"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-bold tabular-nums text-slate-950 dark:text-white">
                  {overall.percent}%
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                  {overall.completedLessons} of {overall.totalLessons}
                </span>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('academy')}
            className="w-full py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-[#101625] transition-colors"
          >
            Continue Learning Academy
          </button>
        </div>
      </section>

      {/* Charts Row 2: Skill Distribution + Assessment Performance */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="p-6 rounded-xl bg-white dark:bg-[#151D2E] border border-slate-200 dark:border-slate-800">
          <h3 className="text-base font-semibold text-slate-950 dark:text-white mb-1">Core skill distribution</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">Completion percentage across featured domains</p>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={domainSkillData} layout="vertical" margin={{ left: 4, right: 16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} horizontal={false} />
                <XAxis type="number" domain={[0, 100]} stroke={tickColor} fontSize={12} unit="%" />
                <YAxis type="category" dataKey="name" stroke={tickColor} fontSize={12} width={128} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="progress" name="Progress %" fill="#3B82F6" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="p-6 rounded-xl bg-white dark:bg-[#151D2E] border border-slate-200 dark:border-slate-800">
          <h3 className="text-base font-semibold text-slate-950 dark:text-white mb-1">Assessment performance</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">Latest verified skill check scores</p>
          {quizEntries.length === 0 ? (
            <div className="h-56 flex flex-col items-center justify-center text-center">
              <p className="text-sm text-slate-500 dark:text-slate-400">No assessments taken yet.</p>
              <button
                type="button"
                onClick={() => onNavigate('assessments')}
                className="mt-3 px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold"
              >
                Take First Assessment
              </button>
            </div>
          ) : (
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={quizEntries}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis dataKey="name" stroke={tickColor} fontSize={12} />
                  <YAxis domain={[0, 100]} stroke={tickColor} fontSize={12} unit="%" />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="score" name="Score %" fill="#06B6D4" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </section>

      {/* Bottom Operational Grid: Daily Tasks, Recommended Lessons, Achievements */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 p-6 rounded-xl bg-white dark:bg-[#151D2E] border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-slate-950 dark:text-white">Daily tasks</h3>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              {completedTasksCount}/{state.dailyTasks.length} complete
            </span>
          </div>
          <ul className="space-y-2.5">
            {state.dailyTasks.map((task) => (
              <li key={task.id} className="flex items-start gap-3 p-2.5 rounded-lg hover:bg-slate-50 dark:hover:bg-[#101625] transition-colors">
                <button
                  type="button"
                  onClick={() => onToggleTask(task.id)}
                  aria-label={`Mark "${task.title}" ${task.completed ? 'incomplete' : 'complete'}`}
                  className="mt-0.5 shrink-0 text-blue-600 dark:text-[#06B6D4]"
                >
                  {task.completed ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <Circle className="w-4 h-4" />}
                </button>
                <div className="min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => onNavigate(task.targetPage)}
                    className={`text-left text-sm font-medium ${
                      task.completed
                        ? 'line-through text-slate-400 dark:text-slate-500'
                        : 'text-slate-900 dark:text-slate-100 hover:text-blue-600 dark:hover:text-[#06B6D4]'
                    }`}
                  >
                    {task.title}
                  </button>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{task.meta}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-4 p-6 rounded-xl bg-white dark:bg-[#151D2E] border border-slate-200 dark:border-slate-800">
          <h3 className="text-base font-semibold text-slate-950 dark:text-white mb-4">Recommended next</h3>
          <div className="space-y-3">
            {recommendedDomains.map((dom) => {
              const pct = calculateDomainProgress(dom, state.completedLessonIds);
              return (
                <button
                  key={dom.id}
                  type="button"
                  onClick={() => onNavigate('academy', dom.id)}
                  className="w-full text-left p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-blue-500 transition-colors"
                >
                  <div className="flex items-center justify-between text-sm font-semibold text-slate-900 dark:text-white">
                    <span>{dom.shortTitle}</span>
                    <span className="font-mono text-xs tabular-nums text-blue-600 dark:text-[#06B6D4]">{pct}%</span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-1">
                    {dom.lessons.find((l) => !state.completedLessonIds.includes(l.id))?.title ?? dom.title}
                  </p>
                  <div className="mt-2.5 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div className="h-full bg-blue-600 dark:bg-[#06B6D4]" style={{ width: `${pct}%` }} />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-3 p-6 rounded-xl bg-white dark:bg-[#151D2E] border border-slate-200 dark:border-slate-800 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-slate-950 dark:text-white">Recent badges</h3>
              <Award className="w-4 h-4 text-amber-500" />
            </div>
            <div className="space-y-3">
              {recentUnlocked.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Complete your first lesson or quiz to unlock your first achievement badge.
                </p>
              ) : (
                recentUnlocked.map((ach) => (
                  <div key={ach.id} className="text-sm">
                    <p className="font-semibold text-slate-900 dark:text-white">{ach.title}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{ach.criteria}</p>
                  </div>
                ))
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('achievements')}
            className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-[#06B6D4] hover:underline"
          >
            View all achievements <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>
    </div>
  );
}
