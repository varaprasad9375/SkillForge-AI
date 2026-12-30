import { useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  Code2,
  Compass,
  Moon,
  Sun,
  Terminal,
  Target,
  TrendingUp,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BrandLogo, DomainIcon, SafeImage } from './BrandAndIcons';
import { PWAInstallButton } from './PwaAndAuth';
import { LEARNING_DOMAINS } from '../data/domains';
import { LANDING_FAQS } from '../data/careers';
import { INTERVIEW_COMPANIES } from '../data/practice';
import type { DomainTrack, NavPage, ThemeMode } from '../types';

interface LandingPageProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onEnterWorkspace: (page?: NavPage, domainId?: string) => void;
  onOpenAuth: () => void;
  isSignedIn: boolean;
  userName: string;
  weeklyChartData: { day: string; hours: number; goalHours: number }[];
  overallPercent: number;
  streakDays: number;
}

const TRACK_FILTERS: Array<'All' | DomainTrack> = [
  'All',
  'Technology',
  'Data & AI',
  'Security & Cloud',
  'Business & Leadership',
];

const TESTIMONIALS = [
  {
    name: 'Priya Venkatesh',
    role: 'Junior Backend Engineer',
    org: 'FinStack Solutions',
    quote:
      'Before SkillForge AI, I bounced between scattered videos without knowing what to build next. Following the structured Software & Web levels and running mock interviews got me through three technical rounds in six weeks.',
  },
  {
    name: 'Sai Krishna Rao',
    role: 'Data Analyst Intern',
    org: 'Northstar Logistics',
    quote:
      'Being able to ask the AI Tutor for explanations in Telugu when recursion and SQL window functions felt confusing completely changed how quickly I picked up concepts.',
  },
  {
    name: 'Neha Deshmukh',
    role: 'Cloud Associate',
    org: 'Stratos Systems',
    quote:
      'Watching my real-time readiness score climb as I finished Docker lessons, quizzes, and lab exercises kept me consistent without feeling overwhelmed.',
  },
];

const SAMPLE_SNIPPET = `function findOptimalPath(skills, targetRole) {
  const readiness = skills.reduce((sum, s) => sum + s.score, 0) / skills.length;
  return {
    role: targetRole,
    readiness: Math.round(readiness) + '%',
    nextStep: skills.sort((a, b) => a.score - b.score)[0].topic
  };
}`;

export function LandingPage({
  theme,
  onToggleTheme,
  onEnterWorkspace,
  onOpenAuth,
  isSignedIn,
  userName,
  weeklyChartData,
  overallPercent,
  streakDays,
}: LandingPageProps) {
  const [selectedTrack, setSelectedTrack] = useState<'All' | DomainTrack>('All');
  const [openFaq, setOpenFaq] = useState<number>(0);

  const visibleDomains =
    selectedTrack === 'All'
      ? LEARNING_DOMAINS
      : LEARNING_DOMAINS.filter((d) => d.track === selectedTrack);

  return (
    <div className="min-h-screen bg-[#F4F6FB] text-slate-900 dark:bg-[#080B14] dark:text-[#F8FAFC] transition-colors">
      {/* 1. Clean 3-Zone Top Bar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/85 dark:bg-[#080B14]/85 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          <a href="#top" className="shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-md">
            <BrandLogo />
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300" aria-label="Primary">
            <a href="#domains" className="hover:text-slate-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              Domains
            </a>
            <a href="#features" className="hover:text-slate-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              Features
            </a>
            <a href="#interviews" className="hover:text-slate-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              Interviews
            </a>
            <a href="#projects" className="hover:text-slate-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              Projects
            </a>
            <a href="#faq" className="hover:text-slate-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#151D2E] transition-colors focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => onEnterWorkspace('dashboard')}
              className="px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#080B14]"
            >
              Open Workspace
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        {/* 2. Hero Section */}
        <section className="max-w-7xl mx-auto px-5 sm:px-8 pt-14 pb-20 lg:pt-20 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-sm font-medium text-blue-600 dark:text-[#06B6D4] mb-4">
                Learn Smart. Code Better. Build Skills. Crack Interviews.
              </p>
              <h1 className="text-[clamp(2.25rem,4.1vw,3.6rem)] font-extrabold tracking-tight leading-[1.08] text-slate-950 dark:text-[#F8FAFC] [text-wrap:balance]">
                Your Journey From Beginner to Industry Expert Starts Here.
              </h1>
              <p className="mt-5 text-base sm:text-lg leading-relaxed text-slate-600 dark:text-[#94A3B8] max-w-xl">
                Master programming, AI, data science, cybersecurity, cloud computing, and professional skills with personalized AI-powered learning and interview preparation.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => onEnterWorkspace('dashboard')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  Start Learning Free
                  <ArrowRight className="w-4 h-4" />
                </button>
                <a
                  href="#domains"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-[#151D2E] text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  Explore Learning Paths
                </a>
                <PWAInstallButton />
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                <span>100% free to sign in &amp; use · Works online and offline</span>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="font-semibold text-blue-600 dark:text-[#06B6D4] hover:underline"
                >
                  {isSignedIn ? `Account: ${userName}` : 'Sign in free'}
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-72 sm:h-96 lg:h-full min-h-[320px] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-[#101625]">
                <SafeImage
                  src="/src/assets/images/hero_skillforge_workspace_1798608284034.jpg"
                  alt="SkillForge AI futuristic learning workspace preview"
                  fallbackLabel="SkillForge AI Workspace Overview"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#080B14]/70 via-transparent to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-100">
                  <span>Free Access · 15 Domains · Offline &amp; Online Ready</span>
                  <span className="font-mono tabular-nums text-[#06B6D4]">Live Progress {overallPercent}%</span>
                </div>
              </div>
            </div>
          </div>

          {/* Trusted Learning Ecosystem Metrics Strip */}
          <div className="mt-12 pt-8 border-t border-slate-200 dark:border-slate-800/80 grid grid-cols-2 lg:grid-cols-4 gap-8">
            <div>
              <p className="text-2xl sm:text-3xl font-bold tabular-nums text-slate-950 dark:text-white">15</p>
              <p className="mt-1 text-sm text-slate-600 dark:text-[#94A3B8]">Structured skill domains</p>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-bold tabular-nums text-slate-950 dark:text-white">4 Levels</p>
              <p className="mt-1 text-sm text-slate-600 dark:text-[#94A3B8]">Beginner to Expert per track</p>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-bold tabular-nums text-slate-950 dark:text-white">10 Roadmaps</p>
              <p className="mt-1 text-sm text-slate-600 dark:text-[#94A3B8]">Dependency-mapped career paths</p>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-bold tabular-nums text-slate-950 dark:text-white">15 Projects</p>
              <p className="mt-1 text-sm text-slate-600 dark:text-[#94A3B8]">Portfolio-ready build blueprints</p>
            </div>
          </div>
        </section>

        {/* 3. Trusted Ecosystem Strip */}
        <section className="border-y border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#101625]/70">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <p className="text-sm font-medium text-slate-600 dark:text-[#94A3B8] shrink-0">
              Built around skills used across modern engineering teams
            </p>
            <div className="flex flex-wrap items-center gap-x-8 gap-y-2 text-sm font-semibold text-slate-700 dark:text-slate-300">
              <span>Python & TypeScript</span>
              <span>React & FastAPI</span>
              <span>PostgreSQL</span>
              <span>Docker & Cloud</span>
              <span>AI & RAG</span>
            </div>
          </div>
        </section>

        {/* 4. All 15 Skill Categories */}
        <section id="domains" className="max-w-7xl mx-auto px-5 sm:px-8 py-20">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 dark:text-white">
                Fifteen domains from core code to executive communication
              </h2>
              <p className="mt-3 text-slate-600 dark:text-[#94A3B8] max-w-2xl">
                Every category includes Beginner, Intermediate, Advanced, and Expert lessons, quizzes, practical exercises, interview questions, and progress tracking.
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5 p-1 rounded-lg bg-slate-200/70 dark:bg-[#101625] border border-slate-200 dark:border-slate-800 self-start">
              {TRACK_FILTERS.map((track) => (
                <button
                  key={track}
                  type="button"
                  onClick={() => setSelectedTrack(track)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                    selectedTrack === track
                      ? 'bg-white dark:bg-[#151D2E] text-slate-950 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
                  }`}
                >
                  {track}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {visibleDomains.map((domain) => (
              <button
                key={domain.id}
                type="button"
                onClick={() => onEnterWorkspace('academy', domain.id)}
                className="group text-left p-6 rounded-xl bg-white dark:bg-[#151D2E] border border-slate-200 dark:border-slate-800 hover:border-blue-500/60 dark:hover:border-blue-500/60 transition-colors flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {domain.number} · {domain.track}
                    </span>
                    <span className="text-blue-600 dark:text-[#06B6D4]">
                      <DomainIcon iconKey={domain.iconKey} className="w-5 h-5" />
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-slate-950 dark:text-white group-hover:text-blue-600 dark:group-hover:text-[#06B6D4] transition-colors">
                    {domain.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-[#94A3B8]">
                    {domain.summary}
                  </p>
                </div>
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>{domain.topics.length} topics · {domain.lessons.length} levels</span>
                  <span className="inline-flex items-center gap-1 font-medium text-blue-600 dark:text-[#06B6D4]">
                    Open path <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* 5. How the Platform Works */}
        <section className="border-y border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#101625]/60">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-20">
            <h2 className="text-3xl font-bold tracking-tight text-slate-950 dark:text-white mb-10">
              How SkillForge AI moves you from theory to job-ready
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              {[
                { idx: '01', title: 'Diagnose & pick a roadmap', body: 'Choose from 10 target roles and see skill prerequisites mapped against your current progress.' },
                { idx: '02', title: 'Learn across 4 levels', body: 'Complete structured lessons with objectives, concepts, examples, exercises, and instant quizzes.' },
                { idx: '03', title: 'Code & ask the AI Tutor', body: 'Run JavaScript test cases safely in the lab and get step-by-step explanations in English or Telugu.' },
                { idx: '04', title: 'Interview & ship projects', body: 'Practice company-aligned questions, take AI mock interviews, and export an ATS-friendly resume.' },
              ].map((step) => (
                <div key={step.idx} className="pt-5 border-t border-slate-300 dark:border-slate-700">
                  <span className="text-xs font-mono tabular-nums text-blue-600 dark:text-[#06B6D4]">{step.idx}</span>
                  <h3 className="mt-2 text-lg font-semibold text-slate-950 dark:text-white">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-[#94A3B8]">{step.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6. AI-Powered Features Bento */}
        <section id="features" className="max-w-7xl mx-auto px-5 sm:px-8 py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-7 p-8 rounded-2xl bg-white dark:bg-[#151D2E] border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-6">
              <div>
                <p className="text-xs font-medium text-blue-600 dark:text-[#06B6D4] mb-3">AI Personal Tutor</p>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 dark:text-white">
                  Personalized tutoring in six modes — in English or Telugu
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-[#94A3B8] max-w-xl">
                  Switch effortlessly between Explain Like Beginner, Detailed Explanation, Interview Answer, Practical Example, Debug My Code, and Quiz Me. Every prompt uses your real progress snapshot so guidance matches your level.
                </p>
                <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-2.5 text-sm text-slate-700 dark:text-slate-300">
                  <span>Beginner Mode</span>
                  <span>Interview Answer</span>
                  <span>Debug My Code</span>
                  <span>Detailed Theory</span>
                  <span>Practical Example</span>
                  <span>Quiz Generator</span>
                </div>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => onEnterWorkspace('tutor')}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 dark:text-[#06B6D4] hover:underline"
                >
                  Open AI Personal Tutor <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 min-h-[260px]">
              <SafeImage
                src="/src/assets/images/domain_ai_ml_1798608284356.jpg"
                alt="Neural network cube lattice representing SkillForge AI tutoring engine"
                fallbackLabel="AI & Machine Learning Curriculum"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </section>

        {/* 7. Programming Practice Preview */}
        <section className="max-w-7xl mx-auto px-5 sm:px-8 pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center rounded-2xl bg-white dark:bg-[#101625] border border-slate-200 dark:border-slate-800 p-6 sm:p-10">
            <div className="lg:col-span-5">
              <div className="inline-flex items-center gap-2 text-sm font-medium text-blue-600 dark:text-[#06B6D4] mb-3">
                <Terminal className="w-4 h-4" />
                Programming Lab & DSA
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 dark:text-white">
                Practice across C, C++, Java, Python, and JavaScript
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-[#94A3B8]">
                Work through sample and hidden test cases, complexity breakdowns, hints, and submission history. JavaScript runs inside a browser-isolated sandbox so untrusted code never touches the server.
              </p>
              <button
                type="button"
                onClick={() => onEnterWorkspace('lab')}
                className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 dark:hover:bg-blue-500 text-white text-sm font-semibold transition-colors"
              >
                <Code2 className="w-4 h-4" />
                Launch Programming Lab
              </button>
            </div>
            <div className="lg:col-span-7 rounded-xl bg-[#080B14] border border-slate-800 p-5 overflow-x-auto">
              <div className="flex items-center justify-between text-xs text-slate-400 pb-3 mb-3 border-b border-slate-800">
                <span className="font-mono">readiness_check.js</span>
                <span>Browser Sandbox</span>
              </div>
              <pre className="font-mono text-xs sm:text-[13px] leading-relaxed text-slate-200">
                <code>{SAMPLE_SNIPPET}</code>
              </pre>
            </div>
          </div>
        </section>

        {/* 8. Interview Preparation Preview */}
        <section id="interviews" className="border-y border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#101625]/60">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 text-sm font-medium text-blue-600 dark:text-[#06B6D4] mb-3">
                <Target className="w-4 h-4" />
                Interview Center & AI Mock Studio
              </div>
              <h2 className="text-3xl font-bold tracking-tight text-slate-950 dark:text-white">
                Technical, HR, aptitude, and realistic AI mock evaluations
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-[#94A3B8]">
                Prepare with structured talking points, follow-up mock interview questions, and calibrated feedback across technical knowledge, problem-solving, communication, and clarity.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onEnterWorkspace('interviews')}
                  className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors"
                >
                  Open Interview Center
                </button>
                <button
                  type="button"
                  onClick={() => onEnterWorkspace('mock')}
                  className="px-5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-[#151D2E] text-sm font-semibold transition-colors"
                >
                  Try AI Mock Interview
                </button>
              </div>
            </div>
            <div className="lg:col-span-6 p-6 rounded-xl bg-[#F4F6FB] dark:bg-[#151D2E] border border-slate-200 dark:border-slate-800">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-4">
                Company-aligned practice categories (not guaranteed actual questions)
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {INTERVIEW_COMPANIES.filter((c) => c !== 'All').map((company) => (
                  <button
                    key={company}
                    type="button"
                    onClick={() => onEnterWorkspace('interviews')}
                    className="py-3 px-4 rounded-lg bg-white dark:bg-[#101625] border border-slate-200 dark:border-slate-800 hover:border-blue-500 text-sm font-semibold text-slate-800 dark:text-slate-200 transition-colors"
                  >
                    {company}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 9. Real-Time Analytics Dashboard Preview */}
        <section className="max-w-7xl mx-auto px-5 sm:px-8 py-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <div className="inline-flex items-center gap-2 text-sm font-medium text-blue-600 dark:text-[#06B6D4] mb-2">
                <TrendingUp className="w-4 h-4" />
                Real-Time Learning Analytics
              </div>
              <h2 className="text-3xl font-bold tracking-tight text-slate-950 dark:text-white">
                Track weekly momentum, skill mastery, and readiness live
              </h2>
            </div>
            <p className="text-sm text-slate-600 dark:text-[#94A3B8] tabular-nums">
              Current streak: {streakDays} days · Overall progress: {overallPercent}%
            </p>
          </div>
          <div className="rounded-2xl bg-white dark:bg-[#151D2E] border border-slate-200 dark:border-slate-800 p-6">
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={weeklyChartData}>
                  <defs>
                    <linearGradient id="landingArea" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#06B6D4" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#1E293B' : '#E2E8F0'} />
                  <XAxis dataKey="day" stroke={theme === 'dark' ? '#94A3B8' : '#64748B'} fontSize={12} />
                  <YAxis stroke={theme === 'dark' ? '#94A3B8' : '#64748B'} fontSize={12} unit="h" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: theme === 'dark' ? '#101625' : '#FFFFFF',
                      borderColor: theme === 'dark' ? '#334155' : '#E2E8F0',
                      color: theme === 'dark' ? '#F8FAFC' : '#0F172A',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="hours"
                    name="Study Hours"
                    stroke="#3B82F6"
                    strokeWidth={2.5}
                    fill="url(#landingArea)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        {/* 10. Projects & Portfolio Section */}
        <section id="projects" className="max-w-7xl mx-auto px-5 sm:px-8 pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 min-h-[280px]">
              <SafeImage
                src="/src/assets/images/project_showcase_lab_1798608286154.jpg"
                alt="Developer workstation building full-stack portfolio projects"
                fallbackLabel="Real-World Projects & Portfolio"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="lg:col-span-6 p-8 rounded-2xl bg-white dark:bg-[#151D2E] border border-slate-200 dark:border-slate-800 flex flex-col justify-center">
              <div className="inline-flex items-center gap-2 text-sm font-medium text-blue-600 dark:text-[#06B6D4] mb-3">
                <Compass className="w-4 h-4" />
                Projects & ATS Resume Builder
              </div>
              <h2 className="text-3xl font-bold tracking-tight text-slate-950 dark:text-white">
                Build fifteen guided projects and ship a clean portfolio
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-[#94A3B8]">
                Every Beginner, Intermediate, and Advanced project comes with requirements, architecture notes, testing checklists, and GitHub publishing steps—paired with an ATS-ready Resume Builder with PDF export.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onEnterWorkspace('projects')}
                  className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors"
                >
                  Browse Project Blueprints
                </button>
                <button
                  type="button"
                  onClick={() => onEnterWorkspace('resume')}
                  className="px-5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-[#101625] text-sm font-semibold transition-colors"
                >
                  Open Resume Builder
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 11. Testimonials */}
        <section className="border-y border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#101625]/60">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-20">
            <h2 className="text-3xl font-bold tracking-tight text-slate-950 dark:text-white mb-10">
              How learners put SkillForge AI to work
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {TESTIMONIALS.map((t) => (
                <article
                  key={t.name}
                  className="p-6 rounded-xl bg-[#F4F6FB] dark:bg-[#151D2E] border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-6"
                >
                  <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                    “{t.quote}”
                  </p>
                  <div className="pt-4 border-t border-slate-200 dark:border-slate-800 text-xs">
                    <p className="font-semibold text-slate-950 dark:text-white">{t.name}</p>
                    <p className="mt-0.5 text-slate-600 dark:text-[#94A3B8]">
                      {t.role} · {t.org}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 12. FAQ Accordion */}
        <section id="faq" className="max-w-4xl mx-auto px-5 sm:px-8 py-20">
          <h2 className="text-3xl font-bold tracking-tight text-slate-950 dark:text-white mb-8 text-center">
            Frequently asked questions
          </h2>
          <div className="divide-y divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800">
            {LANDING_FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="w-full py-5 flex items-center justify-between gap-4 text-left text-base font-semibold text-slate-950 dark:text-white hover:text-blue-600 dark:hover:text-[#06B6D4] transition-colors"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`w-5 h-5 shrink-0 transition-transform ${isOpen ? 'rotate-180 text-blue-600 dark:text-[#06B6D4]' : 'text-slate-500'}`}
                    />
                  </button>
                  {isOpen && (
                    <p className="pb-5 text-sm leading-relaxed text-slate-600 dark:text-[#94A3B8] max-w-3xl">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* 13. Final Call To Action */}
        <section className="max-w-7xl mx-auto px-5 sm:px-8 pb-20">
          <div className="rounded-2xl bg-[#101625] border border-slate-800 px-6 sm:px-12 py-14 text-center">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white [text-wrap:balance]">
              Ready to build real engineering habits every day?
            </h2>
            <p className="mt-3 text-slate-300 max-w-xl mx-auto text-sm sm:text-base">
              Launch your personalized dashboard with 15 learning domains, live analytics, coding practice, AI tutoring, and interview prep.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-4">
              <button
                type="button"
                onClick={() => onEnterWorkspace('dashboard')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors"
              >
                Start Learning Free
                <ArrowRight className="w-4 h-4" />
              </button>
              {!isSignedIn && (
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="px-6 py-3 rounded-lg border border-slate-700 text-slate-100 hover:bg-[#151D2E] text-sm font-semibold transition-colors"
                >
                  Sign in free
                </button>
              )}
              <button
                type="button"
                onClick={() => onEnterWorkspace('roadmap')}
                className="px-6 py-3 rounded-lg border border-slate-700 text-slate-100 hover:bg-[#151D2E] text-sm font-semibold transition-colors"
              >
                View Career Roadmaps
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Professional Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#080B14]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <BrandLogo />
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              Free to sign in &amp; use · Offline &amp; online ready
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs text-slate-600 dark:text-slate-400">
            <button type="button" onClick={() => onEnterWorkspace('academy')} className="hover:text-slate-950 dark:hover:text-white">
              Learning Academy
            </button>
            <button type="button" onClick={() => onEnterWorkspace('lab')} className="hover:text-slate-950 dark:hover:text-white">
              Programming Lab
            </button>
            <button type="button" onClick={() => onEnterWorkspace('tutor')} className="hover:text-slate-950 dark:hover:text-white">
              AI Tutor
            </button>
            <button type="button" onClick={() => onEnterWorkspace('resume')} className="hover:text-slate-950 dark:hover:text-white">
              Resume Builder
            </button>
            <PWAInstallButton compact />
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">© 2026 SkillForge AI</p>
        </div>
      </footer>
    </div>
  );
}
