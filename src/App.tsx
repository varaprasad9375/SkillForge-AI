import { useEffect, useState } from 'react';
import { LandingPage } from './components/LandingPage';
import { WorkspaceShell } from './components/WorkspaceShell';
import { DashboardView } from './components/DashboardView';
import { LearningAcademyView } from './components/LearningAcademyView';
import { ProgrammingLabView } from './components/ProgrammingLabView';
import { DsaPracticeView } from './components/DsaPracticeView';
import { AiTutorView } from './components/AiTutorView';
import { InterviewPrepView } from './components/InterviewPrepView';
import { MockInterviewView } from './components/MockInterviewView';
import { ProjectsView, SkillAssessmentsView } from './components/ProjectsAndAssessmentsView';
import { CareerRoadmapView } from './components/CareerRoadmapView';
import { ResumeBuilderView } from './components/ResumeBuilderView';
import {
  AchievementsView,
  CommunityView,
  SettingsView,
} from './components/CommunityAchievementsSettings';
import { FreeAuthModal, OfflineBanner } from './components/PwaAndAuth';
import { LEARNING_DOMAINS } from './data/domains';
import { createInitialState, loadSavedState, saveState } from './data/initialState';
import { calculateOverallProgress, getWeeklyChartData } from './utils/skillforgeLogic';
import type {
  CodeLanguage,
  NavPage,
  SubmissionRecord,
  ThemeMode,
  UserProgressState,
} from './types';

function getInitialTheme(): ThemeMode {
  try {
    return localStorage.getItem('skillforge_theme') === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [state, setState] = useState<UserProgressState>(() => loadSavedState());
  const [showWorkspace, setShowWorkspace] = useState<boolean>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('autostart') === '1';
  });
  const [activePage, setActivePage] = useState<NavPage>('dashboard');
  const [selectedDomainId, setSelectedDomainId] = useState<string | null>(null);
  const [tutorDraftPrompt, setTutorDraftPrompt] = useState<string | null>(null);
  const [authOpen, setAuthOpen] = useState(false);

  // Real-time study session timer driving live dashboard analytics
  const [sessionSeconds, setSessionSeconds] = useState(0);
  const [sessionRunning, setSessionRunning] = useState(true);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem('skillforge_theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    if (!showWorkspace || !sessionRunning) return;
    const id = window.setInterval(() => {
      setSessionSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [showWorkspace, sessionRunning]);

  const toggleTheme = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'));

  const handleNavigate = (page: NavPage = 'dashboard', domainId?: string) => {
    setActivePage(page);
    setSelectedDomainId(domainId ?? null);
    setShowWorkspace(true);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const pushNotification = (title: string, kind: 'progress' | 'achievement' | 'system' = 'progress') => {
    setState((prev) => ({
      ...prev,
      notifications: [
        { id: `n-${Date.now()}`, title, time: 'Just now', read: false, kind },
        ...prev.notifications.slice(0, 14),
      ],
    }));
  };

  const handleToggleLessonComplete = (lessonId: string) => {
    setState((prev) => {
      const exists = prev.completedLessonIds.includes(lessonId);
      const nextCompleted = exists
        ? prev.completedLessonIds.filter((id) => id !== lessonId)
        : [...prev.completedLessonIds, lessonId];
      return {
        ...prev,
        completedLessonIds: nextCompleted,
        weeklyMinutes: !exists
          ? prev.weeklyMinutes.map((m, idx) => (idx === 6 ? m + 25 : m))
          : prev.weeklyMinutes,
      };
    });
  };

  const handleToggleSaveLesson = (lessonId: string) => {
    setState((prev) => ({
      ...prev,
      savedLessonIds: prev.savedLessonIds.includes(lessonId)
        ? prev.savedLessonIds.filter((id) => id !== lessonId)
        : [...prev.savedLessonIds, lessonId],
    }));
  };

  const handleSaveQuizScore = (lessonId: string, scorePercent: number) => {
    setState((prev) => ({
      ...prev,
      quizScores: {
        ...prev.quizScores,
        [lessonId]: Math.max(prev.quizScores[lessonId] ?? 0, scorePercent),
      },
    }));
    pushNotification(`Quiz completed: scored ${scorePercent}%`);
  };

  const handleSaveAssessmentScore = (domainId: string, score: number) => {
    const dom = LEARNING_DOMAINS.find((d) => d.id === domainId);
    setState((prev) => ({
      ...prev,
      assessmentScores: { ...prev.assessmentScores, [domainId]: score },
    }));
    pushNotification(`Assessment recorded for ${dom?.shortTitle ?? domainId}: ${score}%`, 'achievement');
  };

  const handleRecordSubmission = (record: SubmissionRecord, solved: boolean) => {
    setState((prev) => ({
      ...prev,
      submissions: [record, ...prev.submissions.slice(0, 19)],
      solvedCodingIds:
        solved && !prev.solvedCodingIds.includes(record.problemId)
          ? [...prev.solvedCodingIds, record.problemId]
          : prev.solvedCodingIds,
    }));
    if (solved) {
      pushNotification(`All tests passed for ${record.problemTitle}`, 'achievement');
    }
  };

  const handleAskTutor = (prompt: string) => {
    setTutorDraftPrompt(prompt);
    handleNavigate('tutor');
  };

  const handleDebugWithTutor = (code: string, title: string, language: CodeLanguage) => {
    setTutorDraftPrompt(
      `Review and debug my ${language} solution for "${title}". Identify edge cases or complexity improvements:\n\n\`\`\`${language}\n${code}\n\`\`\``
    );
    handleNavigate('tutor');
  };

  const handleSignIn = (name: string, email: string) => {
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        name,
        email,
        isSignedIn: true,
      },
      resume: {
        ...prev.resume,
        fullName: prev.resume.fullName || name,
        email: prev.resume.email || email,
      },
    }));
    pushNotification(`Signed in free as ${name}`, 'system');
  };

  const handleSignOut = () => {
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        name: 'Guest Learner',
        email: '',
        isSignedIn: false,
      },
    }));
    pushNotification('Switched to free Guest access', 'system');
  };

  const overall = calculateOverallProgress(LEARNING_DOMAINS, state.completedLessonIds);
  const weeklyChartData = getWeeklyChartData(state.weeklyMinutes, state.profile.dailyGoalHours);

  return (
    <>
      {!showWorkspace ? (
        <LandingPage
          theme={theme}
          onToggleTheme={toggleTheme}
          onEnterWorkspace={handleNavigate}
          onOpenAuth={() => setAuthOpen(true)}
          isSignedIn={state.profile.isSignedIn}
          userName={state.profile.name}
          weeklyChartData={weeklyChartData}
          overallPercent={overall.percent}
          streakDays={state.profile.streakDays}
        />
      ) : (
        <WorkspaceShell
          activePage={activePage}
          onNavigate={handleNavigate}
          onBackToLanding={() => setShowWorkspace(false)}
          theme={theme}
          onToggleTheme={toggleTheme}
          profile={state.profile}
          notifications={state.notifications}
          onMarkNotificationsRead={() =>
            setState((prev) => ({
              ...prev,
              notifications: prev.notifications.map((n) => ({ ...n, read: true })),
            }))
          }
          onOpenAuth={() => setAuthOpen(true)}
          onSignOut={handleSignOut}
        >
      {activePage === 'dashboard' && (
        <DashboardView
          state={state}
          theme={theme}
          sessionSeconds={sessionSeconds}
          sessionRunning={sessionRunning}
          onToggleSession={() => setSessionRunning((r) => !r)}
          onResetSession={() => setSessionSeconds(0)}
          onToggleTask={(taskId) =>
            setState((prev) => ({
              ...prev,
              dailyTasks: prev.dailyTasks.map((t) =>
                t.id === taskId ? { ...t, completed: !t.completed } : t
              ),
            }))
          }
          onNavigate={handleNavigate}
        />
      )}

      {activePage === 'academy' && (
        <LearningAcademyView
          state={state}
          initialDomainId={selectedDomainId}
          onToggleLessonComplete={handleToggleLessonComplete}
          onToggleSaveLesson={handleToggleSaveLesson}
          onSaveQuizScore={handleSaveQuizScore}
          onAskTutor={handleAskTutor}
        />
      )}

      {activePage === 'lab' && (
        <ProgrammingLabView
          solvedIds={state.solvedCodingIds}
          submissions={state.submissions}
          onRecordSubmission={handleRecordSubmission}
          onDebugWithTutor={handleDebugWithTutor}
        />
      )}

      {activePage === 'dsa' && (
        <DsaPracticeView
          solvedIds={state.solvedDsaIds}
          onToggleSolved={(id) =>
            setState((prev) => ({
              ...prev,
              solvedDsaIds: prev.solvedDsaIds.includes(id)
                ? prev.solvedDsaIds.filter((x) => x !== id)
                : [...prev.solvedDsaIds, id],
            }))
          }
          onAskTutor={handleAskTutor}
        />
      )}

      {activePage === 'tutor' && (
        <AiTutorView
          state={state}
          initialPrompt={tutorDraftPrompt}
          onConsumePrompt={() => setTutorDraftPrompt(null)}
          onLanguageChange={(lang) =>
            setState((prev) => ({
              ...prev,
              profile: { ...prev.profile, tutorLanguage: lang },
            }))
          }
        />
      )}

      {activePage === 'interviews' && (
        <InterviewPrepView
          practicedIds={state.practicedInterviewIds}
          onTogglePracticed={(id) =>
            setState((prev) => ({
              ...prev,
              practicedInterviewIds: prev.practicedInterviewIds.includes(id)
                ? prev.practicedInterviewIds.filter((x) => x !== id)
                : [...prev.practicedInterviewIds, id],
            }))
          }
          onStartMock={() => handleNavigate('mock')}
        />
      )}

      {activePage === 'mock' && (
        <MockInterviewView
          onInterviewCompleted={() => {
            setState((prev) => ({
              ...prev,
              mockInterviewsCompleted: prev.mockInterviewsCompleted + 1,
            }));
            pushNotification('AI Mock Interview evaluation report generated', 'achievement');
          }}
        />
      )}

      {activePage === 'projects' && (
        <ProjectsView
          projectChecks={state.projectChecks}
          onToggleStep={(projectId, step) =>
            setState((prev) => {
              const current = prev.projectChecks[projectId] ?? [];
              const next = current.includes(step)
                ? current.filter((s) => s !== step)
                : [...current, step];
              return {
                ...prev,
                projectChecks: { ...prev.projectChecks, [projectId]: next },
              };
            })
          }
        />
      )}

      {activePage === 'assessments' && (
        <SkillAssessmentsView
          assessmentScores={state.assessmentScores}
          onSaveAssessmentScore={handleSaveAssessmentScore}
        />
      )}

      {activePage === 'roadmap' && (
        <CareerRoadmapView
          state={state}
          onSelectTargetCareer={(careerId) =>
            setState((prev) => ({
              ...prev,
              profile: { ...prev.profile, targetCareerId: careerId },
            }))
          }
          onNavigate={handleNavigate}
        />
      )}

      {activePage === 'resume' && (
        <ResumeBuilderView
          resume={state.resume}
          onChange={(next) => setState((prev) => ({ ...prev, resume: next }))}
        />
      )}

      {activePage === 'community' && (
        <CommunityView
          posts={state.communityPosts}
          authorName={state.profile.name}
          onAddPost={(title, topic, body) =>
            setState((prev) => ({
              ...prev,
              communityPosts: [
                {
                  id: `post-${Date.now()}`,
                  author: prev.profile.name,
                  role: prev.profile.role,
                  topic,
                  title,
                  body,
                  upvotes: 1,
                  replies: [],
                  createdAt: 'Just now',
                },
                ...prev.communityPosts,
              ],
            }))
          }
          onUpvote={(postId) =>
            setState((prev) => ({
              ...prev,
              communityPosts: prev.communityPosts.map((p) =>
                p.id === postId ? { ...p, upvotes: p.upvotes + 1 } : p
              ),
            }))
          }
          onReply={(postId, text) =>
            setState((prev) => ({
              ...prev,
              communityPosts: prev.communityPosts.map((p) =>
                p.id === postId
                  ? {
                      ...p,
                      replies: [
                        ...p.replies,
                        { id: `r-${Date.now()}`, author: prev.profile.name, text, createdAt: 'Just now' },
                      ],
                    }
                  : p
              ),
            }))
          }
        />
      )}

      {activePage === 'achievements' && <AchievementsView state={state} />}

      {activePage === 'settings' && (
        <SettingsView
          state={state}
          theme={theme}
          onToggleTheme={toggleTheme}
          onUpdateProfile={(patch) =>
            setState((prev) => ({ ...prev, profile: { ...prev.profile, ...patch } }))
          }
          onResetAllData={() => {
            setState(createInitialState());
            setSessionSeconds(0);
          }}
          onOpenAuth={() => setAuthOpen(true)}
          onSignOut={handleSignOut}
        />
      )}
        </WorkspaceShell>
      )}
      <OfflineBanner />
      <FreeAuthModal
        open={authOpen}
        profile={state.profile}
        onClose={() => setAuthOpen(false)}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
      />
    </>
  );
}
