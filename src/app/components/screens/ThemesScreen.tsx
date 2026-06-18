import { ThemeCard } from '../ui/ThemeCard';
import { ArrowLeft } from 'lucide-react';
import { getObjectiveDefinition, getQuestionThemesForObjective } from '../../lib/questionBank';
import { getThemeProgress } from '../../lib/progressStore';

interface ThemesScreenProps {
  onNavigate: (screen: string, data?: any) => void;
  onBack: () => void;
}

export const ThemesScreen = ({ onNavigate, onBack }: ThemesScreenProps) => {
  const objective = getObjectiveDefinition(localStorage.getItem('userObjective'));
  const themes = getQuestionThemesForObjective(objective.id);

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
            <h1 className="mb-2">Révision par thème</h1>
            <p className="text-muted-foreground">
              {objective.title} · {themes.length} thèmes de quiz
            </p>
          </div>
        </div>

        <div className="space-y-4">
          {themes.map((theme) => {
            const progress = getThemeProgress(objective.id, theme.id);

            return (
              <ThemeCard
                key={theme.id}
                icon={getThemeIcon(theme.name)}
                title={theme.name}
                progress={progress.quizProgress}
                totalQuestions={theme.questionCount}
                masteryLevel={getMasteryLevel(progress.quizProgress)}
                onClick={() => onNavigate('theme-detail', { themeId: theme.id })}
              />
            );
          })}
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

function getMasteryLevel(progress: number): 'beginner' | 'intermediate' | 'advanced' | 'master' {
  if (progress >= 90) return 'master';
  if (progress >= 70) return 'advanced';
  if (progress >= 35) return 'intermediate';
  return 'beginner';
}
