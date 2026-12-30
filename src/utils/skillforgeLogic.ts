import type {
  Achievement,
  CareerPath,
  LearningDomain,
  QuizQuestion,
  ResumeData,
  TestCase,
  UserProgressState,
} from '../types';

export function clampPercentage(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function calculateDomainProgress(domain: LearningDomain, completedLessonIds: string[]): number {
  if (domain.lessons.length === 0) return 0;
  const completedSet = new Set(completedLessonIds);
  const done = domain.lessons.filter((l) => completedSet.has(l.id)).length;
  return clampPercentage((done / domain.lessons.length) * 100);
}

export function calculateOverallProgress(domains: LearningDomain[], completedLessonIds: string[]): {
  completedLessons: number;
  totalLessons: number;
  percent: number;
  skillsMastered: number;
} {
  const totalLessons = domains.reduce((sum, d) => sum + d.lessons.length, 0);
  const completedSet = new Set(completedLessonIds);
  let completedLessons = 0;
  let skillsMastered = 0;

  for (const domain of domains) {
    const doneInDomain = domain.lessons.filter((l) => completedSet.has(l.id)).length;
    completedLessons += doneInDomain;
    if (domain.lessons.length > 0 && doneInDomain >= Math.ceil(domain.lessons.length * 0.75)) {
      skillsMastered += 1;
    }
  }

  return {
    completedLessons,
    totalLessons,
    percent: totalLessons > 0 ? clampPercentage((completedLessons / totalLessons) * 100) : 0,
    skillsMastered,
  };
}

export function gradeQuiz(
  questions: QuizQuestion[],
  selectedAnswers: Record<string, number>
): { correct: number; total: number; scorePercent: number; details: { id: string; isCorrect: boolean }[] } {
  const total = questions.length;
  if (total === 0) {
    return { correct: 0, total: 0, scorePercent: 0, details: [] };
  }
  let correct = 0;
  const details = questions.map((q) => {
    const isCorrect = selectedAnswers[q.id] === q.correctIndex;
    if (isCorrect) correct += 1;
    return { id: q.id, isCorrect };
  });
  return {
    correct,
    total,
    scorePercent: clampPercentage((correct / total) * 100),
    details,
  };
}

export function calculateCareerReadiness(
  path: CareerPath,
  domains: LearningDomain[],
  state: Pick<UserProgressState, 'completedLessonIds' | 'assessmentScores' | 'solvedCodingIds' | 'solvedDsaIds'>
): number {
  const requiredDomains = domains.filter((d) => path.requiredDomainIds.includes(d.id));
  const lessonScore =
    requiredDomains.length > 0
      ? requiredDomains.reduce((sum, d) => sum + calculateDomainProgress(d, state.completedLessonIds), 0) /
        requiredDomains.length
      : 0;

  const assessmentValues = path.requiredDomainIds
    .map((id) => state.assessmentScores[id])
    .filter((v): v is number => typeof v === 'number');
  const assessmentScore =
    assessmentValues.length > 0
      ? assessmentValues.reduce((a, b) => a + b, 0) / path.requiredDomainIds.length
      : 0;

  const practiceCount = state.solvedCodingIds.length + state.solvedDsaIds.length;
  const practiceScore = Math.min(100, (practiceCount / 10) * 100);

  return clampPercentage(lessonScore * 0.55 + assessmentScore * 0.3 + practiceScore * 0.15);
}

export function calculateAtsScore(resume: ResumeData): { score: number; checklist: { label: string; ok: boolean }[] } {
  const checks = [
    { label: 'Contact info & links provided', ok: Boolean(resume.fullName.trim() && resume.email.trim() && (resume.github.trim() || resume.linkedin.trim())) },
    { label: 'Focused headline & role summary', ok: resume.summary.trim().length >= 45 },
    { label: 'Education details included', ok: resume.education.trim().length >= 15 },
    { label: 'Structured technical skills list (4+)', ok: resume.skills.split(',').filter((s) => s.trim()).length >= 4 },
    { label: 'At least 2 project entries with impact', ok: resume.projects.filter((p) => p.title.trim() && p.bullet.trim().length >= 20).length >= 2 },
    { label: 'Certifications or achievements listed', ok: Boolean(resume.certifications.trim() || resume.achievements.trim()) },
  ];
  const passed = checks.filter((c) => c.ok).length;
  return {
    score: clampPercentage((passed / checks.length) * 100),
    checklist: checks,
  };
}

export function computeAchievements(state: UserProgressState): Achievement[] {
  const quizCount = Object.keys(state.quizScores).length;
  const assessmentCount = Object.keys(state.assessmentScores).length;
  const totalSolved = state.solvedCodingIds.length + state.solvedDsaIds.length;
  const totalCompletedProjects = Object.values(state.projectChecks).filter((steps) => steps.length >= 2).length;

  return [
    {
      id: 'ach-first-lesson',
      title: 'First Step Forged',
      description: 'Complete your first structured lesson in any domain.',
      criteria: '1 lesson completed',
      category: 'Learning',
      progress: state.completedLessonIds.length,
      target: 1,
      unlocked: state.completedLessonIds.length >= 1,
    },
    {
      id: 'ach-five-lessons',
      title: 'Momentum Builder',
      description: 'Complete 5 lessons across the 15 learning domains.',
      criteria: '5 lessons completed',
      category: 'Learning',
      progress: Math.min(5, state.completedLessonIds.length),
      target: 5,
      unlocked: state.completedLessonIds.length >= 5,
    },
    {
      id: 'ach-quiz-scholar',
      title: 'Quiz Verified',
      description: 'Finish 3 lesson quizzes or domain assessments.',
      criteria: '3 quizzes or assessments',
      category: 'Assessments',
      progress: Math.min(3, quizCount + assessmentCount),
      target: 3,
      unlocked: quizCount + assessmentCount >= 3,
    },
    {
      id: 'ach-coder',
      title: 'Lab Practitioner',
      description: 'Solve 3 coding or DSA problems.',
      criteria: '3 problems solved',
      category: 'Practice',
      progress: Math.min(3, totalSolved),
      target: 3,
      unlocked: totalSolved >= 3,
    },
    {
      id: 'ach-streak',
      title: 'Consistent Learner',
      description: 'Maintain a 7-day learning streak.',
      criteria: '7-day streak',
      category: 'Habits',
      progress: Math.min(7, state.profile.streakDays),
      target: 7,
      unlocked: state.profile.streakDays >= 7,
    },
    {
      id: 'ach-builder',
      title: 'Portfolio Architect',
      description: 'Progress through 2+ milestones in any practical project.',
      criteria: '1 active project plan',
      category: 'Projects',
      progress: Math.min(1, totalCompletedProjects),
      target: 1,
      unlocked: totalCompletedProjects >= 1,
    },
    {
      id: 'ach-interview',
      title: 'Interview Ready',
      description: 'Practice 5 interview questions or complete an AI mock interview.',
      criteria: '5 practiced or 1 mock session',
      category: 'Interviews',
      progress: Math.min(5, state.practicedInterviewIds.length + state.mockInterviewsCompleted * 5),
      target: 5,
      unlocked: state.practicedInterviewIds.length >= 5 || state.mockInterviewsCompleted >= 1,
    },
  ];
}

export function formatStudyDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${hrs}h ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
  }
  return `${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
}

export function getWeeklyChartData(weeklyMinutes: number[], dailyGoalHours: number) {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const goalMinutes = Math.max(30, Math.round(dailyGoalHours * 60));
  return days.map((day, idx) => {
    const minutes = Math.max(0, Math.round(weeklyMinutes[idx] ?? 0));
    return {
      day,
      hours: Number((minutes / 60).toFixed(2)),
      minutes,
      goalHours: Number((goalMinutes / 60).toFixed(1)),
    };
  });
}

export interface JsTestResult {
  id: string;
  label: string;
  hidden: boolean;
  passed: boolean;
  expected: string;
  actual: string;
}

export function evaluateJsSubmission(
  code: string,
  functionName: string,
  testCases: TestCase[]
): { results: JsTestResult[]; passedCount: number; runtimeMs: number; error?: string } {
  const start = Date.now();
  try {
    // Runs strictly in the user's browser sandbox (never on the server)
    // eslint-disable-next-line no-new-func
    const factory = new Function(`"use strict"; ${code}\nreturn typeof ${functionName} === 'function' ? ${functionName} : null;`);
    const fn = factory();
    if (typeof fn !== 'function') {
      return {
        results: [],
        passedCount: 0,
        runtimeMs: Math.max(1, Date.now() - start),
        error: `Function "${functionName}" was not found. Keep the function name unchanged.`,
      };
    }

    const results: JsTestResult[] = testCases.map((tc) => {
      try {
        const clonedArgs = JSON.parse(JSON.stringify(tc.inputArgs));
        const output = fn(...clonedArgs);
        const passed = JSON.stringify(output) === JSON.stringify(tc.expected);
        return {
          id: tc.id,
          label: tc.label,
          hidden: Boolean(tc.hidden),
          passed,
          expected: JSON.stringify(tc.expected),
          actual: output === undefined ? 'undefined' : JSON.stringify(output),
        };
      } catch (err) {
        return {
          id: tc.id,
          label: tc.label,
          hidden: Boolean(tc.hidden),
          passed: false,
          expected: JSON.stringify(tc.expected),
          actual: err instanceof Error ? err.message : 'Runtime error',
        };
      }
    });

    return {
      results,
      passedCount: results.filter((r) => r.passed).length,
      runtimeMs: Math.max(1, Date.now() - start),
    };
  } catch (err) {
    return {
      results: [],
      passedCount: 0,
      runtimeMs: Math.max(1, Date.now() - start),
      error: err instanceof Error ? err.message : 'Syntax error in submitted code.',
    };
  }
}
