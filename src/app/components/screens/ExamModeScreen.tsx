import { useEffect, useMemo, useRef, useState } from 'react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { ProgressBar } from '../ui/ProgressBar';
import { AlertCircle, CheckCircle2, ChevronDown, ChevronUp, Clock } from 'lucide-react';
import { getObjectiveDefinition, getQuestionBank, type Question } from '../../lib/questionBank';
import { recordAnswer, recordAssessmentSession } from '../../lib/progressStore';
import { getElapsedDuration } from '../../lib/assessmentTiming';

const EXAM_QUESTION_COUNT = 40;
const EXAM_DURATION_SECONDS = 45 * 60;
const PASSING_SCORE = 32;
const SITUATION_QUESTION_TARGET = 12;

interface ExamModeScreenProps {
  onNavigate: (screen: string, data?: any) => void;
  onBack: () => void;
}

export const ExamModeScreen = ({ onNavigate, onBack }: ExamModeScreenProps) => {
  const objective = getObjectiveDefinition(localStorage.getItem('userObjective'));
  const questions = useMemo(() => buildExamQuestions(getQuestionBank(objective.id)), [objective.id]);
  const [timeLeft, setTimeLeft] = useState(EXAM_DURATION_SECONDS);
  const timeLeftRef = useRef(EXAM_DURATION_SECONDS);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [showQuestionNavigator, setShowQuestionNavigator] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState<(number | null)[]>(
    () => new Array(questions.length).fill(null),
  );
  const sessionIdRef = useRef(`${objective.id}:exam:${Date.now()}`);
  const isFinishedRef = useRef(false);

  const totalQuestions = questions.length;
  const answeredCount = selectedAnswers.filter((answer) => answer !== null).length;
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const isLowTime = timeLeft < 5 * 60;
  const question = questions[currentQuestion];
  const situationCount = questions.filter(isSituationQuestion).length;
  const knowledgeCount = totalQuestions - situationCount;

  useEffect(() => {
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          timeLeftRef.current = 0;
          window.clearInterval(timer);
          finishExam();
          return 0;
        }

        const nextTimeLeft = prev - 1;
        timeLeftRef.current = nextTimeLeft;
        return nextTimeLeft;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [selectedAnswers, questions]);

  const selectAnswer = (answerIndex: number) => {
    const nextAnswers = [...selectedAnswers];
    nextAnswers[currentQuestion] = answerIndex;
    setSelectedAnswers(nextAnswers);
  };

  const finishExam = () => {
    if (isFinishedRef.current) return;

    isFinishedRef.current = true;

    let score = 0;

    questions.forEach((examQuestion, index) => {
      const selectedAnswer = selectedAnswers[index];
      if (selectedAnswer === null) return;

      recordAnswer(examQuestion, selectedAnswer);

      if (selectedAnswer === examQuestion.correctAnswer) {
        score += 1;
      }
    });

    const session = recordAssessmentSession({
      id: sessionIdRef.current,
      objective: objective.id,
      mode: 'exam',
      score,
      totalQuestions,
      durationSeconds: getElapsedDuration(EXAM_DURATION_SECONDS, timeLeftRef.current),
      questionIds: questions.map((item) => item.id),
      themeIds: questions.map((item) => item.themeId),
    });

    onNavigate('quiz-result', {
      score,
      total: totalQuestions,
      passingScore: PASSING_SCORE,
      mode: 'exam',
      objective: objective.id,
      sessionId: session.id,
    });
  };

  if (!question) {
    return (
      <div className="min-h-screen bg-background pb-20 md:pb-6 md:pl-64">
        <div className="max-w-3xl mx-auto p-6">
          <Card padding="lg">
            <h2 className="mb-2">Examen indisponible</h2>
            <p className="text-muted-foreground">
              Le parcours actuel ne contient pas assez de questions pour générer un examen blanc.
            </p>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-6 md:pl-64">
      <div className="max-w-3xl mx-auto p-3 sm:p-6">
        <Card padding="sm" className="mb-3 sm:mb-6 sticky top-0 sm:top-6 z-10 bg-card/95 backdrop-blur-sm">
          <div className="flex items-center justify-between gap-3 sm:gap-4 min-w-0">
            <div>
              <div className="text-sm text-muted-foreground mb-1">Examen blanc · {objective.title}</div>
              <div className="text-sm sm:text-base">
                <span>
                  {answeredCount} / {totalQuestions} répondu{answeredCount > 1 ? 's' : ''}
                </span>
              </div>
              <div className="hidden sm:block text-xs text-muted-foreground mt-1">
                Objectif: {PASSING_SCORE}/{EXAM_QUESTION_COUNT} bonnes réponses
              </div>
            </div>
            <div className={`text-center ${isLowTime ? 'text-destructive' : ''}`}>
              <div className="flex items-center justify-center gap-1 sm:gap-2 mb-0 sm:mb-1">
                <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span className="hidden sm:inline text-sm">Temps restant</span>
              </div>
              <div className="text-xl sm:text-2xl tabular-nums">
                {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
              </div>
            </div>
          </div>
          <ProgressBar value={(answeredCount / totalQuestions) * 100} size="sm" className="mt-2 sm:mt-4" />
        </Card>

        <Card padding="sm" className="mb-3 sm:mb-6 sm:p-6">
          <div className="flex items-center justify-between gap-3 mb-3 sm:mb-4">
            <div className="text-sm text-muted-foreground">
              Question {currentQuestion + 1} / {totalQuestions}
            </div>
            <span className="text-xs bg-accent text-accent-foreground px-3 py-1 rounded-full">
              {isSituationQuestion(question) ? 'Mise en situation' : 'Connaissance'}
            </span>
          </div>

          <h2 className="mb-2">{question.question}</h2>
          <div className="text-sm text-muted-foreground mb-4 sm:mb-6">{question.theme}</div>

          <div className="space-y-2 sm:space-y-3">
            {question.options.map((answer, index) => (
              <button
                key={`${question.id}-${index}`}
                onClick={() => selectAnswer(index)}
                className={`w-full p-3 sm:p-4 rounded-2xl border-2 text-left transition-all ${
                  selectedAnswers[currentQuestion] === index
                    ? 'border-primary bg-accent'
                    : 'border-border hover:border-primary/50 hover:bg-accent/50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-8 h-8 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                      selectedAnswers[currentQuestion] === index
                        ? 'border-primary bg-primary text-white'
                        : 'border-border'
                    }`}
                  >
                    <span className="text-sm">{String.fromCharCode(65 + index)}</span>
                  </div>
                  <span>{answer}</span>
                </div>
              </button>
            ))}
          </div>
        </Card>

        <div className="mb-3 sm:mb-6">
          <button
            type="button"
            aria-expanded={showQuestionNavigator}
            onClick={() => setShowQuestionNavigator((isOpen) => !isOpen)}
            className="w-full flex items-center justify-between gap-3 rounded-2xl border-2 border-border px-4 py-3 text-left hover:border-primary/50 hover:bg-accent/50 transition-colors"
          >
            <span className="text-sm">
              Naviguer dans les questions · {answeredCount}/{totalQuestions} répondues
            </span>
            {showQuestionNavigator ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </button>

          {showQuestionNavigator && (
            <div className="grid grid-cols-8 md:grid-cols-10 gap-2 mt-3">
              {questions.map((_, index) => (
                <button
                  type="button"
                  key={index}
                  aria-label={`Aller à la question ${index + 1}`}
                  aria-current={index === currentQuestion ? 'step' : undefined}
                  onClick={() => setCurrentQuestion(index)}
                  className={`aspect-square rounded-lg border-2 flex items-center justify-center transition-all text-sm ${
                    index === currentQuestion
                      ? 'border-primary bg-primary text-white'
                      : selectedAnswers[index] !== null
                      ? 'border-success bg-success/10 text-success'
                      : 'border-border hover:border-primary/50'
                  }`}
                >
                  {index + 1}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="sticky bottom-0 z-10 -mx-3 px-3 py-3 bg-background/95 backdrop-blur-sm sm:static sm:mx-0 sm:px-0 sm:py-0 sm:bg-transparent">
          <div className="flex gap-2 sm:gap-3">
          <Button
            variant="outline"
            onClick={() => setCurrentQuestion(Math.max(currentQuestion - 1, 0))}
            className="flex-1"
            disabled={currentQuestion === 0}
          >
            Précédent
          </Button>

          {currentQuestion < totalQuestions - 1 ? (
            <Button onClick={() => setCurrentQuestion(currentQuestion + 1)} className="flex-1">
              Suivant
            </Button>
          ) : (
            <Button onClick={finishExam} className="flex-1" disabled={answeredCount === 0}>
              Terminer l'examen
            </Button>
          )}
          </div>
        </div>

        <Card padding="lg" className="mt-6 bg-accent border-primary/20">
          <div className="flex items-start gap-3">
            {answeredCount === totalQuestions ? (
              <CheckCircle2 className="w-5 h-5 text-success mt-0.5" />
            ) : (
              <AlertCircle className="w-5 h-5 text-primary mt-0.5" />
            )}
            <div className="text-sm text-muted-foreground">
              {answeredCount < totalQuestions
                ? `Il reste ${totalQuestions - answeredCount} question${
                    totalQuestions - answeredCount > 1 ? 's' : ''
                  } sans réponse.`
                : 'Toutes les questions ont une réponse.'}
              <div className="mt-1">
                Tirage: {knowledgeCount} connaissances · {situationCount} mises en situation.
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

function buildExamQuestions(allQuestions: Question[]): Question[] {
  const available = shuffleQuestions(allQuestions).filter((question) => question.options.length === 4);
  const situations = available.filter(isSituationQuestion);
  const knowledge = available.filter((question) => !isSituationQuestion(question));
  const selectedSituations = takeBalancedByTheme(situations, SITUATION_QUESTION_TARGET);
  const selectedKnowledge = takeBalancedByTheme(
    knowledge.filter((question) => !selectedSituations.some((selected) => selected.id === question.id)),
    EXAM_QUESTION_COUNT - selectedSituations.length,
  );
  const selected = [...selectedSituations, ...selectedKnowledge];

  if (selected.length < EXAM_QUESTION_COUNT) {
    const selectedIds = new Set(selected.map((question) => question.id));
    selected.push(
      ...takeBalancedByTheme(
        available.filter((question) => !selectedIds.has(question.id)),
        EXAM_QUESTION_COUNT - selected.length,
      ),
    );
  }

  return shuffleQuestions(selected).slice(0, EXAM_QUESTION_COUNT);
}

function takeBalancedByTheme(questions: Question[], count: number): Question[] {
  const byTheme = new Map<string, Question[]>();

  for (const question of questions) {
    const themeQuestions = byTheme.get(question.themeId) ?? [];
    themeQuestions.push(question);
    byTheme.set(question.themeId, themeQuestions);
  }

  const selected: Question[] = [];
  const themeBuckets = Array.from(byTheme.values()).map(shuffleQuestions);

  while (selected.length < count && themeBuckets.some((bucket) => bucket.length > 0)) {
    for (const bucket of themeBuckets) {
      const question = bucket.shift();
      if (question) selected.push(question);
      if (selected.length >= count) break;
    }
  }

  return selected;
}

function isSituationQuestion(question: Question): boolean {
  const text = `${question.question} ${question.options.join(' ')}`.toLowerCase();
  const situationMarkers = [
    'vous ',
    'votre ',
    'vos ',
    'que devez-vous',
    'que pouvez-vous',
    'que faut-il',
    'dans le cadre',
    'lorsque',
    'si vous',
    'un candidat',
    'une personne',
    'un étranger',
    'une étrangère',
    'entretien',
    'situation',
  ];

  return situationMarkers.some((marker) => text.includes(marker));
}

function shuffleQuestions(questions: Question[]): Question[] {
  return [...questions].sort(() => Math.random() - 0.5);
}
