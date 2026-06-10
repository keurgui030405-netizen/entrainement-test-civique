import { ThemeCard } from '../ui/ThemeCard';
import { ArrowLeft } from 'lucide-react';

interface ThemesScreenProps {
  onNavigate: (screen: string, data?: any) => void;
  onBack: () => void;
}

export const ThemesScreen = ({ onNavigate, onBack }: ThemesScreenProps) => {
  const themes = [
    {
      id: 'institutions',
      icon: '🏛️',
      title: 'Institutions françaises',
      progress: 45,
      totalQuestions: 48,
      masteryLevel: 'intermediate' as const,
    },
    {
      id: 'histoire',
      icon: '📜',
      title: 'Histoire de France',
      progress: 78,
      totalQuestions: 64,
      masteryLevel: 'advanced' as const,
    },
    {
      id: 'valeurs',
      icon: '⚖️',
      title: 'Valeurs de la République',
      progress: 92,
      totalQuestions: 42,
      masteryLevel: 'master' as const,
    },
    {
      id: 'citoyennete',
      icon: '🗳️',
      title: 'Citoyenneté',
      progress: 34,
      totalQuestions: 36,
      masteryLevel: 'beginner' as const,
    },
    {
      id: 'geographie',
      icon: '🗺️',
      title: 'Géographie française',
      progress: 56,
      totalQuestions: 52,
      masteryLevel: 'intermediate' as const,
    },
    {
      id: 'culture',
      icon: '🎨',
      title: 'Culture française',
      progress: 23,
      totalQuestions: 58,
      masteryLevel: 'beginner' as const,
    },
    {
      id: 'europe',
      icon: '🇪🇺',
      title: 'Union Européenne',
      progress: 67,
      totalQuestions: 44,
      masteryLevel: 'advanced' as const,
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
            <h1 className="mb-2">Révision par thème</h1>
            <p className="text-muted-foreground">
              Sélectionnez un thème pour commencer la révision
            </p>
          </div>
        </div>

        <div className="space-y-4">
          {themes.map((theme) => (
            <ThemeCard
              key={theme.id}
              icon={theme.icon}
              title={theme.title}
              progress={theme.progress}
              totalQuestions={theme.totalQuestions}
              masteryLevel={theme.masteryLevel}
              onClick={() => onNavigate('theme-detail', { themeId: theme.id })}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
