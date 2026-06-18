import crLessons from '@/data/raw/cr-lessons.json';
import crQuiz from '@/data/raw/cr-quizz.json';
import cspLessons from '@/data/raw/csp-lessons.json';
import cspQuiz from '@/data/raw/csp-quizz.json';
import nLessons from '@/data/raw/n-lessons.json';
import nQuiz from '@/data/raw/n-quizz.json';

export type ObjectiveId = 'pluriannuelle' | 'resident' | 'nationalite';
export type SourcePrefix = 'csp' | 'cr' | 'n';

export interface ObjectiveDefinition {
  id: ObjectiveId;
  sourcePrefix: SourcePrefix;
  title: string;
  description: string;
}

export interface Question {
  id: string;
  objective: ObjectiveId;
  sourcePrefix: SourcePrefix;
  sourceIndex: number;
  theme: string;
  themeId: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export interface Lesson {
  id: string;
  objective: ObjectiveId;
  sourcePrefix: SourcePrefix;
  sourceQuestionId: number;
  theme: string;
  themeId: string;
  question: string;
  answerInfo: string;
  answers: string[];
  explanation: string;
}

export interface ThemeSummary {
  id: string;
  name: string;
  questionCount: number;
  lessonCount: number;
}

interface RawQuizQuestion {
  t: string;
  q: string;
  o: string[];
  a: number;
  r: string;
}

interface RawLesson {
  questionId: number;
  questionTitle: string;
  questionTheme: string;
  questionThemeId: string | null;
  answerInfo: string;
  answers: string[];
  explanation: string;
}

export const OBJECTIVES: Record<ObjectiveId, ObjectiveDefinition> = {
  pluriannuelle: {
    id: 'pluriannuelle',
    sourcePrefix: 'csp',
    title: 'Carte pluriannuelle',
    description: 'Questions et leçons pour la carte de séjour pluriannuelle.',
  },
  resident: {
    id: 'resident',
    sourcePrefix: 'cr',
    title: 'Carte de résident',
    description: 'Questions et leçons pour la carte de résident.',
  },
  nationalite: {
    id: 'nationalite',
    sourcePrefix: 'n',
    title: 'Nationalité française',
    description: 'Questions et leçons pour la nationalité française.',
  },
};

const rawDatasets: Record<
  ObjectiveId,
  {
    quiz: RawQuizQuestion[];
    lessons: RawLesson[];
  }
> = {
  pluriannuelle: {
    quiz: cspQuiz as RawQuizQuestion[],
    lessons: cspLessons as RawLesson[],
  },
  resident: {
    quiz: crQuiz as RawQuizQuestion[],
    lessons: crLessons as RawLesson[],
  },
  nationalite: {
    quiz: nQuiz as RawQuizQuestion[],
    lessons: nLessons as RawLesson[],
  },
};

export function normalizeObjectiveId(value: string | null | undefined): ObjectiveId {
  switch (value) {
    case 'pluriannuelle':
    case 'resident':
    case 'nationalite':
      return value;
    case 'naturalisation':
    case 'nationalité':
    case 'nationalite-francaise':
    case 'n':
      return 'nationalite';
    case 'cr':
      return 'resident';
    case 'csp':
      return 'pluriannuelle';
    default:
      return 'nationalite';
  }
}

export function getObjectiveDefinition(objective: string | null | undefined): ObjectiveDefinition {
  return OBJECTIVES[normalizeObjectiveId(objective)];
}

export function getQuestionBank(objective: string | null | undefined): Question[] {
  const objectiveId = normalizeObjectiveId(objective);
  const definition = OBJECTIVES[objectiveId];

  return rawDatasets[objectiveId].quiz.map((item, index) => ({
    id: `${definition.sourcePrefix}-quiz-${index + 1}`,
    objective: objectiveId,
    sourcePrefix: definition.sourcePrefix,
    sourceIndex: index,
    theme: item.t,
    themeId: createThemeId(item.t),
    question: item.q,
    options: item.o,
    correctAnswer: item.a,
    explanation: item.r,
  }));
}

export function getLessonBank(objective: string | null | undefined): Lesson[] {
  const objectiveId = normalizeObjectiveId(objective);
  const definition = OBJECTIVES[objectiveId];

  return rawDatasets[objectiveId].lessons.map((item) => ({
    id: `${definition.sourcePrefix}-lesson-${item.questionId}`,
    objective: objectiveId,
    sourcePrefix: definition.sourcePrefix,
    sourceQuestionId: item.questionId,
    theme: item.questionTheme,
    themeId: createThemeId(item.questionTheme),
    question: item.questionTitle,
    answerInfo: item.answerInfo,
    answers: item.answers,
    explanation: item.explanation,
  }));
}

export function getQuestionsByTheme(
  objective: string | null | undefined,
  themeId: string,
): Question[] {
  return getQuestionBank(objective).filter((question) => question.themeId === themeId);
}

export function getLessonsByTheme(
  objective: string | null | undefined,
  themeId: string,
): Lesson[] {
  return getLessonBank(objective).filter((lesson) => lesson.themeId === themeId);
}

export function getQuestionThemesForObjective(objective: string | null | undefined): ThemeSummary[] {
  const questions = getQuestionBank(objective);
  const themes = new Map<string, ThemeSummary>();

  for (const question of questions) {
    const existing = themes.get(question.themeId);
    if (existing) {
      existing.questionCount += 1;
    } else {
      themes.set(question.themeId, {
        id: question.themeId,
        name: question.theme,
        questionCount: 1,
        lessonCount: 0,
      });
    }
  }

  return Array.from(themes.values()).sort((a, b) => a.name.localeCompare(b.name, 'fr'));
}

export function getThemesForObjective(objective: string | null | undefined): ThemeSummary[] {
  const questions = getQuestionBank(objective);
  const lessons = getLessonBank(objective);
  const themes = new Map<string, ThemeSummary>();

  for (const question of questions) {
    const existing = themes.get(question.themeId);
    if (existing) {
      existing.questionCount += 1;
    } else {
      themes.set(question.themeId, {
        id: question.themeId,
        name: question.theme,
        questionCount: 1,
        lessonCount: 0,
      });
    }
  }

  for (const lesson of lessons) {
    const existing = themes.get(lesson.themeId);
    if (existing) {
      existing.lessonCount += 1;
    } else {
      themes.set(lesson.themeId, {
        id: lesson.themeId,
        name: lesson.theme,
        questionCount: 0,
        lessonCount: 1,
      });
    }
  }

  return Array.from(themes.values()).sort((a, b) => a.name.localeCompare(b.name, 'fr'));
}

export function getLessonThemesForObjective(objective: string | null | undefined): ThemeSummary[] {
  const lessons = getLessonBank(objective);
  const themes = new Map<string, ThemeSummary>();

  for (const lesson of lessons) {
    const existing = themes.get(lesson.themeId);
    if (existing) {
      existing.lessonCount += 1;
    } else {
      themes.set(lesson.themeId, {
        id: lesson.themeId,
        name: lesson.theme,
        questionCount: 0,
        lessonCount: 1,
      });
    }
  }

  return Array.from(themes.values()).sort((a, b) => a.name.localeCompare(b.name, 'fr'));
}

export function getDataSummary() {
  return Object.values(OBJECTIVES).map((objective) => ({
    objective: objective.id,
    sourcePrefix: objective.sourcePrefix,
    title: objective.title,
    questionCount: getQuestionBank(objective.id).length,
    lessonCount: getLessonBank(objective.id).length,
    themes: getThemesForObjective(objective.id),
  }));
}

function createThemeId(theme: string): string {
  return theme
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
