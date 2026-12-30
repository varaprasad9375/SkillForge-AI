export type ThemeMode = 'dark' | 'light';

export type NavPage =
  | 'dashboard'
  | 'academy'
  | 'lab'
  | 'dsa'
  | 'tutor'
  | 'interviews'
  | 'mock'
  | 'projects'
  | 'assessments'
  | 'roadmap'
  | 'resume'
  | 'community'
  | 'achievements'
  | 'settings';

export type LearningLevel = 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';

export type DomainTrack = 'Technology' | 'Data & AI' | 'Security & Cloud' | 'Business & Leadership';

export type CodeLanguage = 'javascript' | 'python' | 'java' | 'cpp' | 'c';

export type TutorMode = 'beginner' | 'detailed' | 'interview' | 'example' | 'debug' | 'quiz';

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Lesson {
  id: string;
  domainId: string;
  level: LearningLevel;
  title: string;
  durationMinutes: number;
  objectives: string[];
  concept: string;
  example: string;
  demonstration: string;
  exercises: string[];
  quiz: QuizQuestion[];
  interviewQuestions: string[];
  summary: string;
}

export interface LearningDomain {
  id: string;
  number: string;
  title: string;
  shortTitle: string;
  track: DomainTrack;
  summary: string;
  iconKey: string;
  accent: 'blue' | 'cyan' | 'purple' | 'emerald' | 'amber';
  topics: string[];
  advancedConcepts: string[];
  estimatedHours: number;
  featuredImage?: string;
  lessons: Lesson[];
}

export interface TestCase {
  id: string;
  label: string;
  inputArgs: unknown[];
  expected: unknown;
  hidden?: boolean;
}

export interface CodingProblem {
  id: string;
  title: string;
  category: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  prompt: string;
  constraints: string[];
  hints: string[];
  solutionExplanation: string;
  functionName: string;
  starterCode: Record<CodeLanguage, string>;
  testCases: TestCase[];
}

export interface SubmissionRecord {
  id: string;
  problemId: string;
  problemTitle: string;
  language: CodeLanguage;
  passed: number;
  total: number;
  runtimeMs: number;
  timestamp: string;
  status: 'Passed' | 'Failed' | 'Drafted';
}

export interface DsaProblem {
  id: string;
  title: string;
  category: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  timeComplexity: string;
  spaceComplexity: string;
  pattern: string;
}

export interface InterviewQuestion {
  id: string;
  category: 'Technical' | 'HR' | 'Aptitude';
  subcategory: string;
  company?: string;
  question: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  keyPoints: string[];
  sampleAnswer: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  domain: string;
  description: string;
  requirements: string[];
  techStack: string[];
  architecture: string;
  roadmapSteps: string[];
  testingNotes: string;
  githubGuide: string;
}

export interface RoadmapStep {
  id: string;
  title: string;
  domainId: string;
  prerequisite?: string;
  tools: string[];
  milestone: string;
}

export interface CareerPath {
  id: string;
  title: string;
  subtitle: string;
  requiredDomainIds: string[];
  steps: RoadmapStep[];
  recommendedProjects: string[];
  certifications: string[];
  interviewFocus: string[];
  portfolioChecklist: string[];
}

export interface ResumeProject {
  id: string;
  title: string;
  tech: string;
  bullet: string;
}

export interface ResumeData {
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  github: string;
  linkedin: string;
  summary: string;
  education: string;
  skills: string;
  internships: string;
  certifications: string;
  achievements: string;
  projects: ResumeProject[];
  template: 'modern' | 'minimal';
}

export interface DailyTask {
  id: string;
  title: string;
  meta: string;
  targetPage: NavPage;
  completed: boolean;
}

export interface NotificationItem {
  id: string;
  title: string;
  time: string;
  read: boolean;
  kind: 'progress' | 'achievement' | 'system';
}

export interface CommunityPost {
  id: string;
  author: string;
  role: string;
  topic: string;
  title: string;
  body: string;
  upvotes: number;
  replies: { id: string; author: string; text: string; createdAt: string }[];
  createdAt: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  criteria: string;
  category: string;
  unlocked: boolean;
  progress: number;
  target: number;
}

export interface MockInterviewReport {
  overallScore: number;
  technicalKnowledge: number;
  communication: number;
  problemSolving: number;
  answerClarity: number;
  summary: string;
  strengths: string[];
  weaknesses: string[];
  improvements: string[];
}

export interface UserProfile {
  name: string;
  email: string;
  role: string;
  currentLevel: LearningLevel;
  targetCareerId: string;
  tutorLanguage: 'en' | 'te';
  dailyGoalHours: number;
  streakDays: number;
  isSignedIn: boolean;
}

export interface UserProgressState {
  profile: UserProfile;
  completedLessonIds: string[];
  savedLessonIds: string[];
  quizScores: Record<string, number>;
  assessmentScores: Record<string, number>;
  solvedCodingIds: string[];
  solvedDsaIds: string[];
  practicedInterviewIds: string[];
  projectChecks: Record<string, string[]>;
  submissions: SubmissionRecord[];
  dailyTasks: DailyTask[];
  weeklyMinutes: number[]; // 7 entries Mon-Sun
  totalActiveSeconds: number;
  mockInterviewsCompleted: number;
  notifications: NotificationItem[];
  communityPosts: CommunityPost[];
  resume: ResumeData;
}

export interface TutorMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  mode?: TutorMode;
  language?: 'en' | 'te';
  timestamp: string;
  error?: boolean;
}
