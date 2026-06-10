import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { ProgressBar } from '../ui/ProgressBar';
import { ArrowLeft, Play, ChevronRight } from 'lucide-react';

interface ThemeDetailScreenProps {
  onNavigate: (screen: string, data?: any) => void;
  onBack: () => void;
}

export const ThemeDetailScreen = ({ onNavigate, onBack }: ThemeDetailScreenProps) => {
  const subThemes = [
    { id: 'president', title: 'Le Président de la République', questions: 12, completed: 8 },
    { id: 'parlement', title: 'Le Parlement', questions: 14, completed: 6 },
    { id: 'gouvernement', title: 'Le Gouvernement', questions: 10, completed: 10 },
    { id: 'justice', title: 'Le système judiciaire', questions: 12, completed: 0 },
  ];

  const totalCompleted = subThemes.reduce((acc, st) => acc + st.completed, 0);
  const totalQuestions = subThemes.reduce((acc, st) => acc + st.questions, 0);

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
          <div className="text-3xl">🏛️</div>
          <div>
            <h1>Institutions françaises</h1>
            <p className="text-muted-foreground">4 sous-thèmes · 48 questions</p>
          </div>
        </div>

        <Card padding="lg" className="mb-6">
          <div className="mb-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-muted-foreground">Progression</span>
              <span>{Math.round((totalCompleted / totalQuestions) * 100)}%</span>
            </div>
            <ProgressBar value={(totalCompleted / totalQuestions) * 100} size="lg" />
          </div>
          <div className="text-sm text-muted-foreground">
            {totalCompleted} / {totalQuestions} questions maîtrisées
          </div>
        </Card>

        <div className="mb-6">
          <Button
            onClick={() => onNavigate('quiz', { theme: 'institutions' })}
            fullWidth
            size="lg"
            className="mb-3"
          >
            <Play className="w-5 h-5 mr-2" />
            Commencer la révision
          </Button>
        </div>

        <div>
          <h3 className="mb-4">Sous-thèmes</h3>
          <div className="space-y-3">
            {subThemes.map((subTheme) => (
              <Card
                key={subTheme.id}
                hover
                onClick={() => onNavigate('quiz', { subTheme: subTheme.id })}
                padding="lg"
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="flex-1">
                    <h4 className="mb-2">{subTheme.title}</h4>
                    <ProgressBar
                      value={(subTheme.completed / subTheme.questions) * 100}
                      color={subTheme.completed === subTheme.questions ? 'success' : 'primary'}
                      size="sm"
                    />
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-muted-foreground mb-1">
                      {subTheme.completed}/{subTheme.questions}
                    </div>
                    <ChevronRight className="w-5 h-5 text-muted-foreground ml-auto" />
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
