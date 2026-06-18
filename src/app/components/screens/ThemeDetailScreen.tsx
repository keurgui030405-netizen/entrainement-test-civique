import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { ProgressBar } from '../ui/ProgressBar';
import { ArrowLeft, HelpCircle, Play, Shuffle } from 'lucide-react';
import {
  getObjectiveDefinition,
  getQuestionThemesForObjective,
  getQuestionsByTheme,
} from '../../lib/questionBank';
import { getQuestionProgress, getThemeProgress } from '../../lib/progressStore';

interface ThemeDetailScreenProps {
  data?: {
    themeId?: string;
  };
  onNavigate: (screen: string, data?: any) => void;
  onBack: () => void;
}

export const ThemeDetailScreen = ({ data, onNavigate, onBack }: ThemeDetailScreenProps) => {
  const objective = getObjectiveDefinition(localStorage.getItem('userObjective'));
  const themes = getQuestionThemesForObjective(objective.id);
  const theme = themes.find((item) => item.id === data?.themeId) ?? themes[0];
  const questions = theme ? getQuestionsByTheme(objective.id, theme.id) : [];
  const progress = theme ? getThemeProgress(objective.id, theme.id) : null;

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-6 md:pl-64">
      <div className="max-w-4xl mx-auto p-6">
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={onBack}
            className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-secondary"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="text-3xl">{theme ? getThemeIcon(theme.name) : '📚'}</div>
          <div>
            <h1>{theme?.name ?? 'Thème indisponible'}</h1>
            <p className="text-muted-foreground">
              {questions.length} questions · {objective.title}
            </p>
          </div>
        </div>

        <Card padding="lg" className="mb-6">
          <div className="mb-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-muted-foreground">Progression du thème</span>
              <span>{progress?.quizProgress ?? 0}%</span>
            </div>
            <ProgressBar value={progress?.quizProgress ?? 0} size="lg" />
          </div>
          <div className="text-sm text-muted-foreground">
            {progress?.masteredQuestions ?? 0} maîtrisées · {progress?.answeredQuestions ?? 0}{' '}
            répondues · {progress?.wrongQuestions ?? 0} erreurs à revoir
          </div>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-8">
          <Button
            onClick={() => onNavigate('quiz', { themeId: theme?.id })}
            fullWidth
            size="lg"
            disabled={!theme || questions.length === 0}
          >
            <Play className="w-5 h-5 mr-2" />
            Commencer ce thème
          </Button>
          <Button
            variant="outline"
            onClick={() => onNavigate('quiz', { themeId: theme?.id, type: 'quick' })}
            fullWidth
            size="lg"
            disabled={!theme || questions.length === 0}
          >
            <Shuffle className="w-5 h-5 mr-2" />
            Quiz rapide
          </Button>
        </div>

        <div>
          <h3 className="mb-4">Aperçu des questions</h3>
          <div className="space-y-3">
            {questions.length === 0 && (
              <Card padding="lg">
                <p className="text-muted-foreground">Aucune question disponible pour ce thème.</p>
              </Card>
            )}

            {questions.slice(0, 12).map((question, index) => (
              <Card key={question.id} padding="lg">
                <div className="flex items-start gap-3">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                      getQuestionStatus(objective.id, question.id) === 'mastered'
                        ? 'bg-success text-success-foreground'
                        : getQuestionStatus(objective.id, question.id) === 'error'
                        ? 'bg-destructive text-destructive-foreground'
                        : 'bg-accent text-primary'
                    }`}
                  >
                    <HelpCircle className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground mb-1">
                      Question {index + 1}
                    </div>
                    <h4>{question.question}</h4>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

function getThemeIcon(theme: string): string {
  const normalized = theme.toLowerCase();

  if (normalized.includes('institution') || normalized.includes('politique')) return '🏛️';
  if (normalized.includes('histoire') || normalized.includes('culture')) return '📜';
  if (normalized.includes('géographie') || normalized.includes('geographie')) return '🗺️';
  if (normalized.includes('droit') || normalized.includes('devoir')) return '⚖️';
  if (normalized.includes('société') || normalized.includes('societe')) return '🗳️';
  if (normalized.includes('république') || normalized.includes('republique')) return '🇫🇷';

  return '📚';
}

function getQuestionStatus(objective: string, questionId: string): 'new' | 'answered' | 'error' | 'mastered' {
  const progress = getQuestionProgress(objective, questionId);

  if (!progress) return 'new';
  if (progress.mastered) return 'mastered';
  if (progress.wrongAttempts > 0) return 'error';
  return 'answered';
}
