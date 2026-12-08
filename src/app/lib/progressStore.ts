import {
  getLessonBank,
  getQuestionBank,
  normalizeObjectiveId,
  type Lesson,
  type ObjectiveId,
  type Question,
} from './questionBank';

const STORAGE_KEY = 'civicExamProgress:v1';
const CURRENT_PROGRESS_VERSION = 2;
const RECENT_SESSION_LIMIT = 5;
const LOW_SCORE_THRESHOLD = 70;

export interface QuestionProgress {
  questionId: string;
  themeId: string;
  theme: string;
  attempts: number;
  correctAttempts: number;
  wrongAttempts: number;
  currentCorrectStreak: number;
  mastered: boolean;
  lastAnswer: number | null;
  lastAnsweredAt: string;
}

export interface LessonProgress {
  lessonId: string;
  themeId: string;
  theme: string;
  viewedCount: number;
  mastered: boolean;
  lastViewedAt: string;
}

export type AssessmentMode = 'quiz' | 'questionnaire' | 'quick' | 'errors' | 'exam';
export type EvolutionTrendDirection = 'up' | 'down' | 'neutral';

export interface CompletedAssessmentSession {
  id: string;
  objective: ObjectiveId;
  mode: AssessmentMode;
  score: number;
  totalQuestions: number;
  percentage: number;
  completedAt: string;
  durationSeconds: number | null;
  questionIds: string[];
  themeIds: string[];
}

export interface ObjectiveProgress {
  questions: Record<string, QuestionProgress>;
  lessons: Record<string, LessonProgress>;
  sessions: Record<string, CompletedAssessmentSession>;
}

export interface ProgressState {
  version: 2;
  objectives: Partial<Record<ObjectiveId, ObjectiveProgress>>;
}

interface LegacyProgressState {
  version: 1;
  objectives?: Partial<Record<ObjectiveId, Partial<ObjectiveProgress>>>;
}

export interface RecordAssessmentSessionInput {
  id?: string;
  objective: string | null | undefined;
  mode: AssessmentMode;
  score: number;
  totalQuestions: number;
  durationSeconds?: number | null;
  questionIds: string[];
  themeIds: string[];
  completedAt?: string;
}

export interface ThemeProgressSummary {
  themeId: string;
  theme: string;
  totalQuestions: number;
  answeredQuestions: number;
  masteredQuestions: number;
  wrongQuestions: number;
  totalLessons: number;
  viewedLessons: number;
  masteredLessons: number;
  quizProgress: number;
  lessonProgress: number;
  overallProgress: number;
}

export interface ErrorReviewItem {
  question: Question;
  progress: QuestionProgress;
}

export interface EvolutionTrend {
  direction: EvolutionTrendDirection;
  delta: number;
}

export interface ObjectiveEvolutionSummary {
  totalSessions: number;
  bestScorePercentage: number;
  recentAveragePercentage: number;
  trend: EvolutionTrend;
  lastSession: CompletedAssessmentSession | null;
}

export interface WeakAreaSummary {
  themeId: string;
  theme: string;
  unresolvedErrors: number;
  lowScoreSessions: number;
  lastPracticedAt: string | null;
}

export function recordAnswer(question: Question, selectedAnswer: number): QuestionProgress {
  const state = readProgressState();
  const objective = ensureObjectiveProgress(state, question.objective);
  const existing = objective.questions[question.id];
  const isCorrect = selectedAnswer === question.correctAnswer;
  const now = new Date().toISOString();
  const correctAttempts = (existing?.correctAttempts ?? 0) + (isCorrect ? 1 : 0);
  const wrongAttempts = (existing?.wrongAttempts ?? 0) + (isCorrect ? 0 : 1);
  const currentCorrectStreak = isCorrect ? (existing?.currentCorrectStreak ?? 0) + 1 : 0;

  const updated: QuestionProgress = {
    questionId: question.id,
    themeId: question.themeId,
    theme: question.theme,
    attempts: (existing?.attempts ?? 0) + 1,
    correctAttempts,
    wrongAttempts,
    currentCorrectStreak,
    mastered: currentCorrectStreak >= 2,
    lastAnswer: selectedAnswer,
    lastAnsweredAt: now,
  };

  objective.questions[question.id] = updated;
  writeProgressState(state);
  return updated;
}

export function recordAssessmentSession(input: RecordAssessmentSessionInput): CompletedAssessmentSession {
  const state = readProgressState();
  const objectiveId = normalizeObjectiveId(input.objective);
  const objective = ensureObjectiveProgress(state, objectiveId);
  const completedAt = input.completedAt ?? new Date().toISOString();
  const percentageValue = percentage(input.score, input.totalQuestions);
  const id = input.id ?? createSessionId(objectiveId, input.mode, completedAt, input.questionIds);

  const session: CompletedAssessmentSession = {
    id,
    objective: objectiveId,
    mode: input.mode,
    score: input.score,
    totalQuestions: input.totalQuestions,
    percentage: percentageValue,
    completedAt,
    durationSeconds: input.durationSeconds ?? null,
    questionIds: unique(input.questionIds),
    themeIds: unique(input.themeIds),
  };

  objective.sessions[id] = session;
  writeProgressState(state);
  return session;
}

export function recordLessonViewed(lesson: Lesson): LessonProgress {
  const state = readProgressState();
  const objective = ensureObjectiveProgress(state, lesson.objective);
  const existing = objective.lessons[lesson.id];
  const viewedCount = (existing?.viewedCount ?? 0) + 1;

  const updated: LessonProgress = {
    lessonId: lesson.id,
    themeId: lesson.themeId,
    theme: lesson.theme,
    viewedCount,
    mastered: viewedCount >= 2,
    lastViewedAt: new Date().toISOString(),
  };

  objective.lessons[lesson.id] = updated;
  writeProgressState(state);
  return updated;
}

export function getQuestionProgress(
  objective: string | null | undefined,
  questionId: string,
): QuestionProgress | null {
  const objectiveId = normalizeObjectiveId(objective);
  return readProgressState().objectives[objectiveId]?.questions[questionId] ?? null;
}

export function getLessonProgress(
  objective: string | null | undefined,
  lessonId: string,
): LessonProgress | null {
  const objectiveId = normalizeObjectiveId(objective);
  return readProgressState().objectives[objectiveId]?.lessons[lessonId] ?? null;
}

export function getErrors(objective: string | null | undefined): ErrorReviewItem[] {
  const objectiveId = normalizeObjectiveId(objective);
  const questionProgress = readProgressState().objectives[objectiveId]?.questions ?? {};
  const questionsById = new Map(getQuestionBank(objectiveId).map((question) => [question.id, question]));

  return Object.values(questionProgress)
    .filter((progress) => progress.wrongAttempts > 0 && !progress.mastered)
    .map((progress) => {
      const question = questionsById.get(progress.questionId);
      return question ? { question, progress } : null;
    })
    .filter((item): item is ErrorReviewItem => item !== null)
    .sort((a, b) => b.progress.lastAnsweredAt.localeCompare(a.progress.lastAnsweredAt));
}

export function dismissError(objective: string | null | undefined, questionId: string) {
  const objectiveId = normalizeObjectiveId(objective);
  const state = readProgressState();
  const progress = state.objectives[objectiveId]?.questions[questionId];

  if (!progress) return;

  progress.mastered = true;
  progress.currentCorrectStreak = Math.max(progress.currentCorrectStreak, 2);
  writeProgressState(state);
}

export function getCompletedAssessmentSessions(
  objective: string | null | undefined,
): CompletedAssessmentSession[] {
  const objectiveId = normalizeObjectiveId(objective);
  const sessions = readProgressState().objectives[objectiveId]?.sessions ?? {};

  return Object.values(sessions).sort((a, b) => b.completedAt.localeCompare(a.completedAt));
}

export function getObjectiveEvolutionSummary(
  objective: string | null | undefined,
): ObjectiveEvolutionSummary {
  const sessions = getCompletedAssessmentSessions(objective);
  const totalSessions = sessions.length;
  const bestScorePercentage = totalSessions === 0 ? 0 : Math.max(...sessions.map((session) => session.percentage));
  const recentSessions = sessions.slice(0, RECENT_SESSION_LIMIT);
  const comparisonSize = Math.min(RECENT_SESSION_LIMIT, Math.floor(totalSessions / 2));
  const trendRecentSessions = sessions.slice(0, comparisonSize);
  const trendEarlierSessions = sessions.slice(comparisonSize, comparisonSize * 2);
  const recentAveragePercentage = averagePercentage(recentSessions);
  const trendRecentAveragePercentage = averagePercentage(trendRecentSessions);
  const trendEarlierAveragePercentage = averagePercentage(trendEarlierSessions);
  const lastSession = sessions[0] ?? null;

  return {
    totalSessions,
    bestScorePercentage,
    recentAveragePercentage,
    trend: calculateTrend(trendRecentAveragePercentage, trendEarlierAveragePercentage, totalSessions),
    lastSession,
  };
}

export function getWeakAreaSummaries(objective: string | null | undefined): WeakAreaSummary[] {
  const objectiveId = normalizeObjectiveId(objective);
  const state = readProgressState().objectives[objectiveId];
  const questionProgress = state?.questions ?? {};
  const sessions = Object.values(state?.sessions ?? {});
  const questions = getQuestionBank(objectiveId);
  const themeNames = new Map(questions.map((question) => [question.themeId, question.theme]));
  const weakAreas = new Map<string, WeakAreaSummary>();

  for (const progress of Object.values(questionProgress)) {
    if (progress.wrongAttempts <= 0 || progress.mastered) continue;

    const existing = weakAreas.get(progress.themeId) ?? createWeakArea(progress.themeId, progress.theme);
    existing.unresolvedErrors += 1;
    existing.lastPracticedAt = maxDate(existing.lastPracticedAt, progress.lastAnsweredAt);
    weakAreas.set(progress.themeId, existing);
  }

  for (const session of sessions) {
    if (session.percentage >= LOW_SCORE_THRESHOLD) continue;

    for (const themeId of session.themeIds) {
      const existing = weakAreas.get(themeId) ?? createWeakArea(themeId, themeNames.get(themeId) ?? themeId);
      existing.lowScoreSessions += 1;
      existing.lastPracticedAt = maxDate(existing.lastPracticedAt, session.completedAt);
      weakAreas.set(themeId, existing);
    }
  }

  return Array.from(weakAreas.values()).sort((a, b) => {
    const severity = b.unresolvedErrors + b.lowScoreSessions - (a.unresolvedErrors + a.lowScoreSessions);
    if (severity !== 0) return severity;
    return (b.lastPracticedAt ?? '').localeCompare(a.lastPracticedAt ?? '');
  });
}

export function getThemeProgress(
  objective: string | null | undefined,
  themeId: string,
): ThemeProgressSummary {
  const objectiveId = normalizeObjectiveId(objective);
  const state = readProgressState().objectives[objectiveId];
  const questions = getQuestionBank(objectiveId).filter((question) => question.themeId === themeId);
  const lessons = getLessonBank(objectiveId).filter((lesson) => lesson.themeId === themeId);
  const questionProgress = state?.questions ?? {};
  const lessonProgress = state?.lessons ?? {};
  const answeredQuestions = questions.filter((question) => questionProgress[question.id]?.attempts > 0).length;
  const masteredQuestions = questions.filter((question) => questionProgress[question.id]?.mastered).length;
  const wrongQuestions = questions.filter((question) => {
    const progress = questionProgress[question.id];
    return progress?.wrongAttempts > 0 && !progress.mastered;
  }).length;
  const viewedLessons = lessons.filter((lesson) => lessonProgress[lesson.id]?.viewedCount > 0).length;
  const masteredLessons = lessons.filter((lesson) => lessonProgress[lesson.id]?.mastered).length;
  const quizProgress = percentage(masteredQuestions, questions.length);
  const lessonProgressValue = percentage(viewedLessons, lessons.length);

  return {
    themeId,
    theme: questions[0]?.theme ?? lessons[0]?.theme ?? themeId,
    totalQuestions: questions.length,
    answeredQuestions,
    masteredQuestions,
    wrongQuestions,
    totalLessons: lessons.length,
    viewedLessons,
    masteredLessons,
    quizProgress,
    lessonProgress: lessonProgressValue,
    overallProgress: Math.round((quizProgress + lessonProgressValue) / 2),
  };
}

export function getObjectiveProgressSummary(objective: string | null | undefined) {
  const objectiveId = normalizeObjectiveId(objective);
  const questions = getQuestionBank(objectiveId);
  const lessons = getLessonBank(objectiveId);
  const state = readProgressState().objectives[objectiveId];
  const questionProgress = state?.questions ?? {};
  const lessonProgress = state?.lessons ?? {};
  const masteredQuestions = questions.filter((question) => questionProgress[question.id]?.mastered).length;
  const viewedLessons = lessons.filter((lesson) => lessonProgress[lesson.id]?.viewedCount > 0).length;
  const errors = getErrors(objectiveId).length;
  const quizProgress = percentage(masteredQuestions, questions.length);
  const lessonProgressValue = percentage(viewedLessons, lessons.length);

  return {
    objective: objectiveId,
    totalQuestions: questions.length,
    masteredQuestions,
    totalLessons: lessons.length,
    viewedLessons,
    errors,
    quizProgress,
    lessonProgress: lessonProgressValue,
    overallProgress: Math.round((quizProgress + lessonProgressValue) / 2),
  };
}

export function clearObjectiveProgress(objective: string | null | undefined) {
  const objectiveId = normalizeObjectiveId(objective);
  const state = readProgressState();
  delete state.objectives[objectiveId];
  writeProgressState(state);
}

export function readProgressState(): ProgressState {
  if (typeof localStorage === 'undefined') {
    return createEmptyState();
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyState();
    return migrateProgressState(JSON.parse(raw));
  } catch {
    return createEmptyState();
  }
}

function writeProgressState(state: ProgressState) {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function ensureObjectiveProgress(state: ProgressState, objective: ObjectiveId): ObjectiveProgress {
  if (!state.objectives[objective]) {
    state.objectives[objective] = {
      questions: {},
      lessons: {},
      sessions: {},
    };
  }

  return state.objectives[objective];
}

function createEmptyState(): ProgressState {
  return {
    version: CURRENT_PROGRESS_VERSION,
    objectives: {},
  };
}

function migrateProgressState(parsed: unknown): ProgressState {
  if (!parsed || typeof parsed !== 'object') return createEmptyState();

  const candidate = parsed as Partial<ProgressState | LegacyProgressState>;

  if (candidate.version === CURRENT_PROGRESS_VERSION && candidate.objectives) {
    return {
      version: CURRENT_PROGRESS_VERSION,
      objectives: normalizeObjectives(candidate.objectives),
    };
  }

  if (candidate.version === 1 && candidate.objectives) {
    return {
      version: CURRENT_PROGRESS_VERSION,
      objectives: normalizeObjectives(candidate.objectives),
    };
  }

  return createEmptyState();
}

function normalizeObjectives(
  objectives: Partial<Record<ObjectiveId, Partial<ObjectiveProgress>>> | undefined,
): ProgressState['objectives'] {
  const normalized: ProgressState['objectives'] = {};

  for (const objective of Object.keys(objectives ?? {}) as ObjectiveId[]) {
    const progress = objectives?.[objective];
    normalized[objective] = {
      questions: progress?.questions ?? {},
      lessons: progress?.lessons ?? {},
      sessions: progress?.sessions ?? {},
    };
  }

  return normalized;
}

function percentage(value: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((value / total) * 100);
}

function averagePercentage(sessions: CompletedAssessmentSession[]): number {
  if (sessions.length === 0) return 0;
  return Math.round(sessions.reduce((sum, session) => sum + session.percentage, 0) / sessions.length);
}

function calculateTrend(
  recentAverage: number,
  earlierAverage: number,
  totalSessions: number,
): EvolutionTrend {
  if (totalSessions < 2 || earlierAverage === 0) {
    return { direction: 'neutral', delta: 0 };
  }

  const delta = recentAverage - earlierAverage;
  const direction: EvolutionTrendDirection = Math.abs(delta) < 3 ? 'neutral' : delta > 0 ? 'up' : 'down';
  return { direction, delta };
}

function createWeakArea(themeId: string, theme: string): WeakAreaSummary {
  return {
    themeId,
    theme,
    unresolvedErrors: 0,
    lowScoreSessions: 0,
    lastPracticedAt: null,
  };
}

function maxDate(current: string | null, next: string): string {
  if (!current) return next;
  return next.localeCompare(current) > 0 ? next : current;
}

function unique(values: string[]): string[] {
  return Array.from(new Set(values));
}

function createSessionId(
  objective: ObjectiveId,
  mode: AssessmentMode,
  completedAt: string,
  questionIds: string[],
): string {
  return `${objective}:${mode}:${completedAt}:${questionIds.join(',')}`;
}
