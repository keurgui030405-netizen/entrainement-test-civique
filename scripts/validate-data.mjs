import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dataRoot = path.join(root, 'src', 'data', 'raw');
const datasets = [
  { prefix: 'cr', quiz: 'cr-quizz.json', lessons: 'cr-lessons.json' },
  { prefix: 'csp', quiz: 'csp-quizz.json', lessons: 'csp-lessons.json' },
  { prefix: 'n', quiz: 'n-quizz.json', lessons: 'n-lessons.json' },
];

const errors = [];

function readJson(filename) {
  const filePath = path.join(dataRoot, filename);
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (error) {
    errors.push(`${filename}: unable to parse JSON (${error.message})`);
    return [];
  }
}

for (const dataset of datasets) {
  const quiz = readJson(dataset.quiz);
  const lessons = readJson(dataset.lessons);

  if (!Array.isArray(quiz)) errors.push(`${dataset.quiz}: expected an array`);
  if (!Array.isArray(lessons)) errors.push(`${dataset.lessons}: expected an array`);
  if (!Array.isArray(quiz) || !Array.isArray(lessons)) continue;

  quiz.forEach((question, index) => {
    const label = `${dataset.quiz}[${index}]`;
    if (!question || typeof question !== 'object') {
      errors.push(`${label}: expected an object`);
      return;
    }
    if (typeof question.t !== 'string' || !question.t.trim()) errors.push(`${label}.t: required text`);
    if (typeof question.q !== 'string' || !question.q.trim()) errors.push(`${label}.q: required text`);
    if (!Array.isArray(question.o) || question.o.length < 2) errors.push(`${label}.o: expected at least two options`);
    if (!Number.isInteger(question.a) || question.a < 0 || question.a >= (question.o?.length ?? 0)) {
      errors.push(`${label}.a: answer index is outside the options array`);
    }
    if (typeof question.r !== 'string' || !question.r.trim()) errors.push(`${label}.r: required explanation`);
  });

  const lessonIds = new Set();
  lessons.forEach((lesson, index) => {
    const label = `${dataset.lessons}[${index}]`;
    if (!lesson || typeof lesson !== 'object') {
      errors.push(`${label}: expected an object`);
      return;
    }
    if (!Number.isInteger(lesson.questionId)) errors.push(`${label}.questionId: required integer`);
    if (lessonIds.has(lesson.questionId)) errors.push(`${label}.questionId: duplicate id ${lesson.questionId}`);
    lessonIds.add(lesson.questionId);
    for (const field of ['questionTitle', 'questionTheme', 'answerInfo']) {
      if (typeof lesson[field] !== 'string' || !lesson[field].trim()) errors.push(`${label}.${field}: required text`);
    }
    if (lesson.explanation !== null && (typeof lesson.explanation !== 'string' || !lesson.explanation.trim())) {
      errors.push(`${label}.explanation: expected text or null`);
    }
    if (lesson.explanation === null) console.warn(`${label}.explanation: source explanation is null`);
    if (!Array.isArray(lesson.answers) || lesson.answers.length === 0) errors.push(`${label}.answers: expected answers`);
  });

  if (quiz.length !== lessons.length) {
    errors.push(`${dataset.prefix}: quiz/lesson count mismatch (${quiz.length}/${lessons.length})`);
  }
}

if (errors.length > 0) {
  console.error(`Dataset validation failed with ${errors.length} error(s):`);
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  console.log('Dataset validation passed for all six files.');
}
