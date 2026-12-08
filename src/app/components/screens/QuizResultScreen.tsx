import { useEffect } from 'react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { motion } from 'motion/react';
import { AlertCircle, Home, RotateCcw, Target, TrendingUp, Trophy } from 'lucide-react';
import confetti from 'canvas-confetti';
import { getObjectiveEvolutionSummary } from '../../lib/progressStore';

interface QuizResultScreenProps {
  score: number;
  total: number;
  passingScore?: number;
  mode?: 'exam' | 'quiz';
  objective?: string;
  sessionId?: string;
  onNavigate: (screen: string, data?: any) => void;
}

export const QuizResultScreen = ({
  score = 8,
  total = 10,
  passingScore,
  mode = 'quiz',
  objective,
  onNavigate,
}: QuizResultScreenProps) => {
  const percentage = Math.round((score / total) * 100);
  const requiredScore = passingScore ?? Math.ceil(total * 0.7);
  const isPassed = score >= requiredScore;
  const isExam = mode === 'exam';
  const evolution = getObjectiveEvolutionSummary(objective ?? localStorage.getItem('userObjective'));
  const trendLabel = getTrendLabel(evolution.trend.direction, evolution.trend.delta);

  useEffect(() => {
    if (isPassed) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });
    }
  }, [isPassed]);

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
              {isPassed ? 'Félicitations !' : isExam ? 'Examen non validé' : 'Bon travail !'}
            </h1>
            <p className="text-white/90 mb-6">
              {isPassed
                ? isExam
                  ? "Vous avez atteint le seuil de réussite de l'examen blanc."
                  : 'Vous avez réussi ce quiz avec succès.'
                : isExam
                ? `Il faut au moins ${requiredScore} bonnes réponses pour valider l'examen blanc.`
                : 'Continuez vos efforts, vous progressez bien.'}
            </p>
            <div className="text-6xl text-white mb-2">{percentage}%</div>
            <div className="text-white/80">
              {score} bonnes réponses sur {total}
            </div>
            {isExam && (
              <div className="text-white/80 text-sm mt-2">
                Seuil de réussite: {requiredScore}/{total}
              </div>
            )}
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

        <Card padding="lg" className="mb-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h3>Evolution</h3>
              <p className="text-sm text-muted-foreground">
                {evolution.totalSessions > 0
                  ? `${evolution.totalSessions} session${evolution.totalSessions > 1 ? 's' : ''} terminee${
                      evolution.totalSessions > 1 ? 's' : ''
                    }`
                  : 'Aucune session terminee pour le moment'}
              </p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div>
              <div className="text-2xl">{evolution.bestScorePercentage}%</div>
              <div className="text-xs text-muted-foreground">Meilleur score</div>
            </div>
            <div>
              <div className="text-2xl">{evolution.recentAveragePercentage}%</div>
              <div className="text-xs text-muted-foreground">Moyenne recente</div>
            </div>
            <div>
              <div className="text-2xl">{trendLabel.value}</div>
              <div className="text-xs text-muted-foreground">{trendLabel.label}</div>
            </div>
          </div>
        </Card>

        <div className="space-y-3">
          <Button onClick={() => onNavigate('errors')} variant="outline" fullWidth size="lg">
            <RotateCcw className="w-5 h-5 mr-2" />
            Revoir mes erreurs
          </Button>
          <Button onClick={() => onNavigate('home')} fullWidth size="lg">
            <Home className="w-5 h-5 mr-2" />
            Retour à l'accueil
          </Button>
        </div>
      </div>
    </div>
  );
};

function getTrendLabel(direction: 'up' | 'down' | 'neutral', delta: number) {
  if (direction === 'up') return { value: `+${delta}`, label: 'Progression' };
  if (direction === 'down') return { value: String(delta), label: 'A surveiller' };
  return { value: 'Stable', label: 'Tendance' };
}
