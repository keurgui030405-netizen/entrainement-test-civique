import { useState } from 'react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { ArrowLeft, CheckCircle2, RotateCcw, Trash2 } from 'lucide-react';
import { getObjectiveDefinition } from '../../lib/questionBank';
import { dismissError, getErrors, type ErrorReviewItem } from '../../lib/progressStore';

interface ErrorsScreenProps {
  onNavigate: (screen: string, data?: any) => void;
  onBack: () => void;
}

export const ErrorsScreen = ({ onNavigate, onBack }: ErrorsScreenProps) => {
  const objective = getObjectiveDefinition(localStorage.getItem('userObjective'));
  const [refreshKey, setRefreshKey] = useState(0);
  const errors = getErrors(objective.id);

  const handleDismiss = (questionId: string) => {
    dismissError(objective.id, questionId);
    setRefreshKey((key) => key + 1);
  };

  const reviewAll = () => {
    onNavigate('quiz', { type: 'errors', refreshKey });
  };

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
              {objective.title} · {errors.length} question{errors.length > 1 ? 's' : ''} à revoir
            </p>
          </div>
        </div>

        {errors.length > 0 && (
          <div className="mb-6">
            <Button onClick={reviewAll} fullWidth size="lg">
              <RotateCcw className="w-5 h-5 mr-2" />
              Réviser toutes mes erreurs
            </Button>
          </div>
        )}

        {errors.length === 0 ? (
          <Card padding="lg" className="text-center">
            <CheckCircle2 className="w-10 h-10 text-success mx-auto mb-3" />
            <h2 className="mb-2">Aucune erreur à revoir</h2>
            <p className="text-muted-foreground mb-6">
              Les mauvaises réponses apparaîtront ici après vos quiz.
            </p>
            <Button onClick={() => onNavigate('themes')} variant="outline">
              Aller à la révision
            </Button>
          </Card>
        ) : (
          <div className="space-y-4">
            {errors.map((item) => (
              <ErrorCard
                key={item.question.id}
                item={item}
                onReview={() =>
                  onNavigate('quiz', {
                    type: 'errors',
                    questionIds: [item.question.id],
                  })
                }
                onDismiss={() => handleDismiss(item.question.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

function ErrorCard({
  item,
  onReview,
  onDismiss,
}: {
  item: ErrorReviewItem;
  onReview: () => void;
  onDismiss: () => void;
}) {
  const lastAnswer =
    typeof item.progress.lastAnswer === 'number'
      ? item.question.options[item.progress.lastAnswer]
      : 'Non renseignée';
  const correctAnswer = item.question.options[item.question.correctAnswer];

  return (
    <Card padding="lg">
      <div className="mb-4">
        <div className="flex items-center justify-between gap-3 mb-3">
          <span className="text-sm text-muted-foreground">{item.question.theme}</span>
          <span className="text-xs bg-destructive/10 text-destructive px-3 py-1 rounded-full">
            {item.progress.wrongAttempts} erreur{item.progress.wrongAttempts > 1 ? 's' : ''}
          </span>
        </div>
        <h3 className="mb-4">{item.question.question}</h3>
      </div>

      <div className="space-y-3 mb-4">
        <div className="p-3 rounded-xl bg-destructive/10 border-l-4 border-destructive">
          <div className="text-xs text-destructive mb-1">Votre dernière réponse</div>
          <div className="text-destructive">{lastAnswer}</div>
        </div>
        <div className="p-3 rounded-xl bg-success/10 border-l-4 border-success">
          <div className="text-xs text-success mb-1">Bonne réponse</div>
          <div className="text-success">{correctAnswer}</div>
        </div>
        <div className="p-3 rounded-xl bg-accent border-l-4 border-primary">
          <div className="text-xs text-muted-foreground mb-1">Explication</div>
          <div className="text-sm">{item.question.explanation}</div>
        </div>
      </div>

      <div className="flex gap-2">
        <Button variant="outline" size="sm" onClick={onReview} className="flex-1">
          Réviser
        </Button>
        <Button variant="ghost" size="sm" onClick={onDismiss} aria-label="Masquer cette erreur">
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>
    </Card>
  );
}
