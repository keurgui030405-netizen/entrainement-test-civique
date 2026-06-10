import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { ArrowLeft, RotateCcw, Trash2 } from 'lucide-react';

interface ErrorsScreenProps {
  onNavigate: (screen: string, data?: any) => void;
  onBack: () => void;
}

export const ErrorsScreen = ({ onNavigate, onBack }: ErrorsScreenProps) => {
  const errors = [
    {
      theme: '🏛️ Institutions',
      question: 'Combien de députés compte l\'Assemblée nationale ?',
      yourAnswer: '650 députés',
      correctAnswer: '577 députés',
      attempts: 2,
    },
    {
      theme: '📜 Histoire',
      question: 'En quelle année a eu lieu la Révolution française ?',
      yourAnswer: '1792',
      correctAnswer: '1789',
      attempts: 1,
    },
    {
      theme: '🗳️ Citoyenneté',
      question: 'À partir de quel âge peut-on voter en France ?',
      yourAnswer: '16 ans',
      correctAnswer: '18 ans',
      attempts: 3,
    },
  ];

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-6 md:pl-64">
      <div className="max-w-4xl mx-auto p-6">
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={onBack}
            className="md:hidden w-10 h-10 flex items-center justify-center rounded-xl hover:bg-secondary"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="mb-2">Mes erreurs</h1>
            <p className="text-muted-foreground">
              {errors.length} question{errors.length > 1 ? 's' : ''} à réviser
            </p>
          </div>
        </div>

        <div className="mb-6">
          <Button
            onClick={() => onNavigate('quiz', { type: 'errors' })}
            fullWidth
            size="lg"
          >
            <RotateCcw className="w-5 h-5 mr-2" />
            Réviser toutes mes erreurs
          </Button>
        </div>

        <div className="space-y-4">
          {errors.map((error, index) => (
            <Card key={index} padding="lg">
              <div className="mb-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm text-muted-foreground">{error.theme}</span>
                  <span className="text-xs bg-destructive/10 text-destructive px-3 py-1 rounded-full">
                    {error.attempts} tentative{error.attempts > 1 ? 's' : ''}
                  </span>
                </div>
                <h3 className="mb-4">{error.question}</h3>
              </div>

              <div className="space-y-3 mb-4">
                <div className="p-3 rounded-xl bg-destructive/10 border-l-4 border-destructive">
                  <div className="text-xs text-destructive mb-1">Votre réponse</div>
                  <div className="text-destructive">{error.yourAnswer}</div>
                </div>
                <div className="p-3 rounded-xl bg-success/10 border-l-4 border-success">
                  <div className="text-xs text-success mb-1">Bonne réponse</div>
                  <div className="text-success">{error.correctAnswer}</div>
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onNavigate('quiz', { question: index })}
                  className="flex-1"
                >
                  Réviser
                </Button>
                <Button variant="ghost" size="sm">
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};
