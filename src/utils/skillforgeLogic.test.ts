import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateAtsScore,
  calculateCareerReadiness,
  calculateDomainProgress,
  calculateOverallProgress,
  computeAchievements,
  evaluateJsSubmission,
  formatStudyDuration,
  getWeeklyChartData,
  gradeQuiz,
} from './skillforgeLogic';
import { LEARNING_DOMAINS } from '../data/domains';
import { CAREER_PATHS } from '../data/careers';
import { CODING_PROBLEMS } from '../data/practice';
import { createInitialState } from '../data/initialState';

test('calculateDomainProgress computes accurate rounded percentages', () => {
  const aiDomain = LEARNING_DOMAINS[0];
  assert.equal(calculateDomainProgress(aiDomain, []), 0);
  assert.equal(calculateDomainProgress(aiDomain, [aiDomain.lessons[0].id]), 25);
  assert.equal(
    calculateDomainProgress(
      aiDomain,
      aiDomain.lessons.map((l) => l.id)
    ),
    100
  );
});

test('calculateOverallProgress aggregates across all 15 domains', () => {
  const aiDomain = LEARNING_DOMAINS[0];
  const ids = [aiDomain.lessons[0].id, aiDomain.lessons[1].id, aiDomain.lessons[2].id];
  const summary = calculateOverallProgress(LEARNING_DOMAINS, ids);
  assert.equal(summary.totalLessons, 60);
  assert.equal(summary.completedLessons, 3);
  assert.equal(summary.skillsMastered, 1);
  assert.equal(summary.percent, 5);
});

test('gradeQuiz computes score and per-question correctness', () => {
  const quiz = LEARNING_DOMAINS[0].lessons[0].quiz;
  const perfect = gradeQuiz(quiz, {
    [quiz[0].id]: quiz[0].correctIndex,
    [quiz[1].id]: quiz[1].correctIndex,
    [quiz[2].id]: quiz[2].correctIndex,
  });
  assert.equal(perfect.scorePercent, 100);
  assert.equal(perfect.correct, 3);

  const partial = gradeQuiz(quiz, {
    [quiz[0].id]: quiz[0].correctIndex,
    [quiz[1].id]: (quiz[1].correctIndex + 1) % 4,
  });
  assert.equal(partial.correct, 1);
  assert.equal(partial.scorePercent, 33);
});

test('calculateCareerReadiness combines lessons, assessments, and practice', () => {
  const path = CAREER_PATHS[0];
  const zero = calculateCareerReadiness(path, LEARNING_DOMAINS, {
    completedLessonIds: [],
    assessmentScores: {},
    solvedCodingIds: [],
    solvedDsaIds: [],
  });
  assert.equal(zero, 0);

  const populated = calculateCareerReadiness(path, LEARNING_DOMAINS, {
    completedLessonIds: LEARNING_DOMAINS.flatMap((d) => d.lessons.map((l) => l.id)),
    assessmentScores: Object.fromEntries(path.requiredDomainIds.map((id) => [id, 100])),
    solvedCodingIds: ['a', 'b', 'c', 'd', 'e'],
    solvedDsaIds: ['1', '2', '3', '4', '5'],
  });
  assert.equal(populated, 100);
});

test('calculateAtsScore validates resume completeness', () => {
  const state = createInitialState();
  assert.equal(state.profile.isSignedIn, false);
  assert.equal(state.profile.email, '');
  assert.equal(state.resume.fullName, '');
  assert.equal(state.resume.email, '');

  const full = calculateAtsScore({
    ...state.resume,
    fullName: 'Learner Name',
    headline: 'Software Engineer',
    email: 'learner@example.com',
    phone: '555-0100',
    location: 'Remote',
    github: 'https://github.com/example',
    linkedin: 'https://linkedin.com/in/example',
    summary: 'Full-stack engineer focused on reliable TypeScript APIs, React apps, testing, and cloud delivery across teams.',
    education: 'B.S. Computer Science',
    skills: 'TypeScript, React, Node.js, PostgreSQL, Docker, Testing',
    projects: [
      { id: 'p1', title: 'Project One', tech: 'React', bullet: 'Built responsive web application with unit tests.' },
      { id: 'p2', title: 'Project Two', tech: 'Node.js', bullet: 'Designed REST API with structured validation.' },
    ],
    internships: 'Software Intern — shipped feature improvements.',
    certifications: 'Cloud Foundations',
    achievements: 'Top hackathon finalist',
  });
  assert.equal(full.score, 100);

  const empty = calculateAtsScore({
    ...state.resume,
    fullName: '',
    summary: 'Short',
    skills: 'Python',
    projects: [],
    certifications: '',
    achievements: '',
  });
  assert.ok(empty.score < 35);
});

test('all 15 domains expose advanced and expert concepts', () => {
  assert.equal(LEARNING_DOMAINS.length, 15);
  for (const domain of LEARNING_DOMAINS) {
    assert.ok(domain.advancedConcepts.length >= 4, `${domain.id} should list at least 4 advanced concepts`);
    const levels = new Set(domain.lessons.map((l) => l.level));
    assert.ok(levels.has('Advanced'), `${domain.id} missing Advanced lesson`);
    assert.ok(levels.has('Expert'), `${domain.id} missing Expert lesson`);
  }
});

test('computeAchievements unlocks expected milestones from state', () => {
  const state = createInitialState();
  const ach = computeAchievements(state);
  const firstLesson = ach.find((a) => a.id === 'ach-first-lesson');
  assert.equal(firstLesson?.unlocked, true);
});

test('evaluateJsSubmission runs Two Sum sample and hidden test cases', () => {
  const problem = CODING_PROBLEMS[0];
  const res = evaluateJsSubmission(problem.starterCode.javascript, problem.functionName, problem.testCases);
  assert.equal(res.error, undefined);
  assert.equal(res.passedCount, problem.testCases.length);
});

test('formatStudyDuration and getWeeklyChartData format cleanly', () => {
  assert.equal(formatStudyDuration(65), '01m 05s');
  assert.equal(formatStudyDuration(3723), '1h 02m 03s');
  const chart = getWeeklyChartData([60, 120, 0, 90, 45, 30, 15], 2);
  assert.equal(chart.length, 7);
  assert.equal(chart[1].hours, 2);
  assert.equal(chart[0].goalHours, 2);
});
