import {
  getLessonBank,
  getQuestionBank,
  normalizeObjectiveId,
  type Lesson,
  type ObjectiveId,
  type Question,
} from './questionBank';

const STORAGE_KEY = 'civicExamProgress:v1';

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

export interface ObjectiveProgress {
  questions: Record<string, QuestionProgress>;
  lessons: Record<string, LessonProgress>;
}

export interface ProgressState {
  version: 1;
  objectives: Partial<Record<ObjectiveId, ObjectiveProgress>>;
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
    const parsed = JSON.parse(raw) as ProgressState;
    if (parsed.version !== 1 || !parsed.objectives) return createEmptyState();
    return parsed;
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
    };
  }

  return state.objectives[objective];
}

function createEmptyState(): ProgressState {
  return {
    version: 1,
    objectives: {},
  };
}

function percentage(value: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((value / total) * 100);
}
