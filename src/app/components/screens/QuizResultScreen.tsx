import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { motion } from 'motion/react';
import { Trophy, Target, AlertCircle, RotateCcw, Home } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useEffect } from 'react';

interface QuizResultScreenProps {
  score: number;
  total: number;
  onNavigate: (screen: string, data?: any) => void;
}

export const QuizResultScreen = ({ score = 8, total = 10, onNavigate }: QuizResultScreenProps) => {
  const percentage = Math.round((score / total) * 100);
  const isPassed = percentage >= 70;

  useEffect(() => {
    if (isPassed) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });
    }
  }, [isPassed]);

  const weakThemes = [
    { name: 'Le Président', icon: '🏛️', mistakes: 2 },
    { name: 'Le Parlement', icon: '📜', mistakes: 1 },
  ];

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-6 md:pl-64">
      <div className="max-w-2xl mx-auto p-6">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.3 }}
        >
          <Card
            padding="lg"
            className={`mb-6 text-center ${
              isPassed
                ? 'bg-gradient-to-br from-success to-success/80 border-success'
                : 'bg-gradient-to-br from-primary to-primary/80 border-primary'
            }`}
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring' }}
              className="w-20 h-20 mx-auto mb-4 bg-white rounded-full flex items-center justify-center"
            >
              <Trophy className={`w-10 h-10 ${isPassed ? 'text-success' : 'text-primary'}`} />
            </motion.div>
            <h1 className="text-white mb-2">
              {isPassed ? 'Félicitations !' : 'Bon travail !'}
            </h1>
            <p className="text-white/90 mb-6">
              {isPassed
                ? 'Vous avez réussi ce quiz avec succès'
                : 'Continuez vos efforts, vous progressez bien'}
            </p>
            <div className="text-6xl text-white mb-2">
              {percentage}%
            </div>
            <div className="text-white/80">
              {score} bonnes réponses sur {total}
            </div>
          </Card>
        </motion.div>

        <div className="grid grid-cols-2 gap-4 mb-6">
          <Card padding="lg" className="text-center">
            <Target className="w-8 h-8 text-primary mx-auto mb-2" />
            <div className="text-2xl mb-1">{score}</div>
            <div className="text-sm text-muted-foreground">Bonnes réponses</div>
          </Card>
          <Card padding="lg" className="text-center">
            <AlertCircle className="w-8 h-8 text-destructive mx-auto mb-2" />
            <div className="text-2xl mb-1">{total - score}</div>
            <div className="text-sm text-muted-foreground">Erreurs</div>
          </Card>
        </div>

        {weakThemes.length > 0 && (
          <div className="mb-6">
            <h3 className="mb-4">Points à améliorer</h3>
            <div className="space-y-3">
              {weakThemes.map((theme) => (
                <Card key={theme.name} padding="lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="text-2xl">{theme.icon}</div>
                      <div>
                        <div>{theme.name}</div>
                        <div className="text-sm text-muted-foreground">
                          {theme.mistakes} {theme.mistakes > 1 ? 'erreurs' : 'erreur'}
                        </div>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onNavigate('quiz', { theme: theme.name })}
                    >
                      Réviser
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-3">
          <Button
            onClick={() => onNavigate('errors')}
            variant="outline"
            fullWidth
            size="lg"
          >
            <RotateCcw className="w-5 h-5 mr-2" />
            Revoir mes erreurs
          </Button>
          <Button
            onClick={() => onNavigate('home')}
            fullWidth
            size="lg"
          >
            <Home className="w-5 h-5 mr-2" />
            Retour à l'accueil
          </Button>
        </div>
      </div>
    </div>
  );
};
