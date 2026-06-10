import { useState } from 'react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { ProgressBar } from '../ui/ProgressBar';
import { ArrowLeft, Clock, Check, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface QuizScreenProps {
  onNavigate: (screen: string, data?: any) => void;
  onBack: () => void;
}

export const QuizScreen = ({ onNavigate, onBack }: QuizScreenProps) => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [score, setScore] = useState(0);

  const questions = [
    {
      question: 'Qui est le chef de l\'État en France ?',
      answers: [
        'Le Premier ministre',
        'Le Président de la République',
        'Le Président de l\'Assemblée nationale',
        'Le Président du Sénat',
      ],
      correctAnswer: 1,
      explanation: 'Le Président de la République est le chef de l\'État français, élu au suffrage universel direct pour un mandat de 5 ans renouvelable.',
    },
    {
      question: 'Quelle est la devise de la République française ?',
      answers: [
        'Unité, Égalité, Fraternité',
        'Liberté, Égalité, Fraternité',
        'Liberté, Justice, Solidarité',
        'Honneur, Patrie, Fraternité',
      ],
      correctAnswer: 1,
      explanation: 'La devise de la République française est "Liberté, Égalité, Fraternité". Elle est héritée de la Révolution française de 1789.',
    },
  ];

  const question = questions[currentQuestion];
  const isCorrect = selectedAnswer === question.correctAnswer;
  const progress = ((currentQuestion + 1) / questions.length) * 100;

  const handleAnswerSelect = (index: number) => {
    if (showExplanation) return;
    setSelectedAnswer(index);
    setShowExplanation(true);
    if (index === question.correctAnswer) {
      setScore(score + 1);
    }
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
      setSelectedAnswer(null);
      setShowExplanation(false);
    } else {
      onNavigate('quiz-result', { score, total: questions.length });
    }
  };

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-6 md:pl-64">
      <div className="max-w-3xl mx-auto p-6">
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={onBack}
            className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-secondary"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Clock className="w-4 h-4" />
            <span>15:24</span>
          </div>
        </div>

        <div className="mb-8">
          <div className="flex items-center justify-between mb-3">
            <span className="text-muted-foreground">
              Question {currentQuestion + 1} / {questions.length}
            </span>
            <span className="text-muted-foreground">
              Score: {score}/{currentQuestion + (showExplanation ? 1 : 0)}
            </span>
          </div>
          <ProgressBar value={progress} size="lg" />
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={currentQuestion}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
          >
            <Card padding="lg" className="mb-6">
              <h2 className="mb-6">{question.question}</h2>
              <div className="space-y-3">
                {question.answers.map((answer, index) => {
                  const isSelected = selectedAnswer === index;
                  const isCorrectAnswer = index === question.correctAnswer;
                  const showAsCorrect = showExplanation && isCorrectAnswer;
                  const showAsWrong = showExplanation && isSelected && !isCorrect;

                  return (
                    <motion.button
                      key={index}
                      onClick={() => handleAnswerSelect(index)}
                      disabled={showExplanation}
                      whileTap={{ scale: showExplanation ? 1 : 0.98 }}
                      className={`w-full p-4 rounded-2xl border-2 text-left transition-all duration-200 ${
                        showAsCorrect
                          ? 'border-success bg-success/10 text-success'
                          : showAsWrong
                          ? 'border-destructive bg-destructive/10 text-destructive'
                          : isSelected
                          ? 'border-primary bg-accent'
                          : 'border-border hover:border-primary/50 hover:bg-accent/50'
                      } ${showExplanation ? 'cursor-default' : 'cursor-pointer'}`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-8 h-8 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                            showAsCorrect
                              ? 'border-success bg-success text-white'
                              : showAsWrong
                              ? 'border-destructive bg-destructive text-white'
                              : isSelected
                              ? 'border-primary bg-primary text-white'
                              : 'border-border'
                          }`}
                        >
                          {showAsCorrect ? (
                            <Check className="w-5 h-5" />
                          ) : showAsWrong ? (
                            <X className="w-5 h-5" />
                          ) : (
                            <span className="text-sm">{String.fromCharCode(65 + index)}</span>
                          )}
                        </div>
                        <span className="flex-1">{answer}</span>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </Card>

            {showExplanation && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <Card
                  padding="lg"
                  className={`mb-6 ${
                    isCorrect ? 'border-success bg-success/5' : 'border-destructive bg-destructive/5'
                  }`}
                >
                  <div className="flex items-start gap-3 mb-3">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                        isCorrect ? 'bg-success text-white' : 'bg-destructive text-white'
                      }`}
                    >
                      {isCorrect ? <Check className="w-5 h-5" /> : <X className="w-5 h-5" />}
                    </div>
                    <div>
                      <h4 className={isCorrect ? 'text-success' : 'text-destructive'}>
                        {isCorrect ? 'Bonne réponse !' : 'Réponse incorrecte'}
                      </h4>
                    </div>
                  </div>
                  <p className="text-foreground">{question.explanation}</p>
                </Card>
                <Button onClick={handleNext} fullWidth size="lg">
                  {currentQuestion < questions.length - 1 ? 'Question suivante' : 'Voir les résultats'}
                </Button>
              </motion.div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};
