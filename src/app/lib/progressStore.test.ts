import { beforeEach, describe, expect, it } from 'vitest';
import {
  clearObjectiveProgress,
  getCompletedAssessmentSessions,
  getErrors,
  getObjectiveEvolutionSummary,
  getWeakAreaSummaries,
  readProgressState,
  recordAnswer,
  recordAssessmentSession,
} from './progressStore';
import { getQuestionBank } from './questionBank';

const STORAGE_KEY = 'civicExamProgress:v1';

function createStorage() {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
    removeItem: (key: string) => values.delete(key),
    clear: () => values.clear(),
  };
}

describe('progressStore', () => {
  beforeEach(() => {
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      value: createStorage(),
    });
  });

  it('migrates version 1 progress while preserving question and lesson data', () => {
    const legacy = {
      version: 1,
      objectives: {
        nationalite: {
          questions: { 'n-quiz-1': { questionId: 'n-quiz-1', attempts: 1 } },
          lessons: { 'n-lesson-1': { lessonId: 'n-lesson-1', viewedCount: 1 } },
        },
      },
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(legacy));

    const state = readProgressState();

    expect(state.version).toBe(2);
    expect(state.objectives.nationalite?.questions['n-quiz-1']).toBeTruthy();
    expect(state.objectives.nationalite?.lessons['n-lesson-1']).toBeTruthy();
    expect(state.objectives.nationalite?.sessions).toEqual({});
  });

  it('falls back to an empty state for corrupt storage', () => {
    localStorage.setItem(STORAGE_KEY, '{not-json');
    expect(readProgressState()).toEqual({ version: 2, objectives: {} });
  });

  it('records sessions and keeps history isolated by objective', () => {
    recordAssessmentSession({
      id: 'nationalite-session',
      objective: 'nationalite',
      mode: 'quiz',
      score: 8,
      totalQuestions: 10,
      questionIds: ['n-quiz-1'],
      themeIds: ['theme-a'],
      completedAt: '2026-01-02T00:00:00.000Z',
    });
    recordAssessmentSession({
      id: 'resident-session',
      objective: 'resident',
      mode: 'exam',
      score: 30,
      totalQuestions: 40,
      questionIds: ['cr-quiz-1'],
      themeIds: ['theme-b'],
      completedAt: '2026-01-03T00:00:00.000Z',
    });

    expect(getCompletedAssessmentSessions('nationalite')).toHaveLength(1);
    expect(getCompletedAssessmentSessions('resident')).toHaveLength(1);
  });

  it('does not duplicate a session when the same completion is recorded twice', () => {
    const input = {
      id: 'same-session',
      objective: 'nationalite',
      mode: 'exam' as const,
      score: 32,
      totalQuestions: 40,
      questionIds: ['n-quiz-1'],
      themeIds: ['theme-a'],
    };

    recordAssessmentSession(input);
    recordAssessmentSession({ ...input, score: 33 });

    expect(getCompletedAssessmentSessions('nationalite')).toHaveLength(1);
    expect(getCompletedAssessmentSessions('nationalite')[0].score).toBe(33);
  });

  it('calculates trend and weak areas from question and session data', () => {
    const question = getQuestionBank('nationalite')[0];
    recordAnswer(question, (question.correctAnswer + 1) % question.options.length);
    recordAssessmentSession({
      id: 'older',
      objective: 'nationalite',
      mode: 'quiz',
      score: 5,
      totalQuestions: 10,
      questionIds: [question.id],
      themeIds: [question.themeId],
      completedAt: '2026-01-01T00:00:00.000Z',
    });
    recordAssessmentSession({
      id: 'recent',
      objective: 'nationalite',
      mode: 'quiz',
      score: 9,
      totalQuestions: 10,
      questionIds: [question.id],
      themeIds: [question.themeId],
      completedAt: '2026-01-02T00:00:00.000Z',
    });

    const summary = getObjectiveEvolutionSummary('nationalite');
    expect(summary.totalSessions).toBe(2);
    expect(summary.trend.direction).toBe('up');
    expect(getErrors('nationalite')).toHaveLength(1);
    expect(getWeakAreaSummaries('nationalite')[0].themeId).toBe(question.themeId);
  });

  it('clears all progress for one objective without affecting another', () => {
    recordAssessmentSession({
      id: 'nationalite-session',
      objective: 'nationalite',
      mode: 'quiz',
      score: 1,
      totalQuestions: 1,
      questionIds: ['n-quiz-1'],
      themeIds: ['theme-a'],
    });
    recordAssessmentSession({
      id: 'resident-session',
      objective: 'resident',
      mode: 'quiz',
      score: 1,
      totalQuestions: 1,
      questionIds: ['cr-quiz-1'],
      themeIds: ['theme-b'],
    });

    clearObjectiveProgress('nationalite');

    expect(getCompletedAssessmentSessions('nationalite')).toEqual([]);
    expect(getCompletedAssessmentSessions('resident')).toHaveLength(1);
  });
});
