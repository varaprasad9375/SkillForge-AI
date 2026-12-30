import type { UserProgressState } from '../types';
import { INITIAL_COMMUNITY_POSTS } from './careers';

export const STORAGE_KEY = 'skillforge_state_v2';

export function createInitialState(): UserProgressState {
  return {
    profile: {
      name: 'Guest Learner',
      email: '',
      role: 'Learner · Free Access',
      currentLevel: 'Beginner',
      targetCareerId: 'software-developer',
      tutorLanguage: 'en',
      dailyGoalHours: 2,
      streakDays: 1,
      isSignedIn: false,
    },
    completedLessonIds: [
      'ai-ml-l1',
      'software-web-l1',
    ],
    savedLessonIds: [],
    quizScores: {},
    assessmentScores: {},
    solvedCodingIds: [],
    solvedDsaIds: [],
    practicedInterviewIds: [],
    projectChecks: {},
    submissions: [],
    dailyTasks: [
      {
        id: 'task-1',
        title: 'Explore Advanced concepts inside any Learning Academy course',
        meta: 'Learning Academy · 15 domains',
        targetPage: 'academy',
        completed: false,
      },
      {
        id: 'task-2',
        title: 'Solve Two Sum Indices in Programming Lab',
        meta: 'Arrays · Easy · Works offline',
        targetPage: 'lab',
        completed: false,
      },
      {
        id: 'task-3',
        title: 'Practice 2 technical or HR interview questions',
        meta: 'Interview Prep · 15 min',
        targetPage: 'interviews',
        completed: false,
      },
      {
        id: 'task-4',
        title: 'Pick your target role in Career Roadmap',
        meta: 'Career Roadmap · Live readiness',
        targetPage: 'roadmap',
        completed: false,
      },
    ],
    weeklyMinutes: [45, 60, 30, 90, 50, 75, 40],
    totalActiveSeconds: 0,
    mockInterviewsCompleted: 0,
    notifications: [
      {
        id: 'notif-1',
        title: 'SkillForge AI is free to use and works both online and offline',
        time: 'Just now',
        read: false,
        kind: 'system',
      },
      {
        id: 'notif-2',
        title: 'Advanced & Expert concepts are now unlocked across all 15 domains',
        time: 'Just now',
        read: false,
        kind: 'progress',
      },
    ],
    communityPosts: INITIAL_COMMUNITY_POSTS,
    resume: {
      fullName: '',
      headline: 'Aspiring Software & AI Engineer',
      email: '',
      phone: '',
      location: '',
      github: '',
      linkedin: '',
      summary:
        'Motivated learner focused on building reliable full-stack applications, clean APIs, and practical AI projects with measurable outcomes.',
      education: '',
      skills: 'JavaScript, TypeScript, React, Python, SQL, Git',
      internships: '',
      certifications: '',
      achievements: '',
      projects: [
        {
          id: 'rp-1',
          title: 'Personal Portfolio Project',
          tech: 'React · TypeScript · Tailwind CSS',
          bullet: 'Built a responsive, offline-capable web application with clean accessibility and modular architecture.',
        },
      ],
      template: 'modern',
    },
  };
}

export function loadSavedState(): UserProgressState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<UserProgressState>;
    const defaults = createInitialState();
    return {
      ...defaults,
      ...parsed,
      profile: { ...defaults.profile, ...(parsed.profile ?? {}) },
      resume: { ...defaults.resume, ...(parsed.resume ?? {}) },
    };
  } catch {
    return createInitialState();
  }
}

export function saveState(state: UserProgressState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}
