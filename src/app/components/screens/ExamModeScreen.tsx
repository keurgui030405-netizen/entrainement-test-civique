import { useState, useEffect } from 'react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { ProgressBar } from '../ui/ProgressBar';
import { Clock, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';

interface ExamModeScreenProps {
  onNavigate: (screen: string, data?: any) => void;
  onBack: () => void;
}

export const ExamModeScreen = ({ onNavigate, onBack }: ExamModeScreenProps) => {
  const [timeLeft, setTimeLeft] = useState(30 * 60);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<(number | null)[]>(new Array(20).fill(null));

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 0) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const isLowTime = timeLeft < 5 * 60;

  const totalQuestions = 20;
  const answeredCount = selectedAnswers.filter((a) => a !== null).length;

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-6 md:pl-64">
      <div className="max-w-3xl mx-auto p-6">
        <Card padding="lg" className="mb-6 sticky top-6 z-10 bg-card/95 backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-muted-foreground mb-1">Examen blanc</div>
              <div className="flex items-center gap-2">
                <span>
                  {answeredCount} / {totalQuestions} répondu{answeredCount > 1 ? 's' : ''}
                </span>
              </div>
            </div>
            <div className={`text-center ${isLowTime ? 'text-destructive' : ''}`}>
              <div className="flex items-center gap-2 mb-1">
                <Clock className="w-4 h-4" />
                <span className="text-sm">Temps restant</span>
              </div>
              <div className="text-2xl tabular-nums">
                {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
              </div>
            </div>
          </div>
        </Card>

        <Card padding="lg" className="mb-6">
          <h2 className="mb-6">
            Question {currentQuestion + 1}: Qui élit le Président de la République en France ?
          </h2>
          <div className="space-y-3">
            {[
              'Le Parlement',
              'Les citoyens français au suffrage universel direct',
              'Le Conseil constitutionnel',
              'Les députés et sénateurs',
            ].map((answer, index) => (
              <button
                key={index}
                onClick={() => {
                  const newAnswers = [...selectedAnswers];
                  newAnswers[currentQuestion] = index;
                  setSelectedAnswers(newAnswers);
                }}
                className={`w-full p-4 rounded-2xl border-2 text-left transition-all ${
                  selectedAnswers[currentQuestion] === index
                    ? 'border-primary bg-accent'
                    : 'border-border hover:border-primary/50 hover:bg-accent/50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-8 h-8 rounded-full border-2 flex items-center justify-center ${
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

        <div className="grid grid-cols-10 gap-2 mb-6">
          {Array.from({ length: totalQuestions }, (_, i) => (
            <button
              key={i}
              onClick={() => setCurrentQuestion(i)}
              className={`aspect-square rounded-lg border-2 flex items-center justify-center transition-all ${
                i === currentQuestion
                  ? 'border-primary bg-primary text-white'
                  : selectedAnswers[i] !== null
                  ? 'border-success bg-success/10 text-success'
                  : 'border-border hover:border-primary/50'
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>

        <div className="flex gap-3">
          {currentQuestion > 0 && (
            <Button
              variant="outline"
              onClick={() => setCurrentQuestion(currentQuestion - 1)}
              className="flex-1"
            >
              Précédent
            </Button>
          )}
          {currentQuestion < totalQuestions - 1 ? (
            <Button onClick={() => setCurrentQuestion(currentQuestion + 1)} className="flex-1">
              Suivant
            </Button>
          ) : (
            <Button
              onClick={() =>
                onNavigate('quiz-result', {
                  score: 16,
                  total: totalQuestions,
                })
              }
              className="flex-1"
              disabled={answeredCount < totalQuestions}
            >
              Terminer l'examen
            </Button>
          )}
        </div>

        {answeredCount < totalQuestions && (
          <Card padding="lg" className="mt-6 bg-accent border-primary/20">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-primary mt-0.5" />
              <div className="text-sm text-muted-foreground">
                Il reste {totalQuestions - answeredCount} question{totalQuestions - answeredCount > 1 ? 's' : ''} sans réponse
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};
