import { Card } from '../ui/Card';
import { ProgressBar } from '../ui/ProgressBar';
import { ArrowLeft, TrendingUp, Target, Calendar, Award } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface ProgressionScreenProps {
  onBack: () => void;
}

export const ProgressionScreen = ({ onBack }: ProgressionScreenProps) => {
  const weeklyData = [
    { day: 'Lun', questions: 15 },
    { day: 'Mar', questions: 23 },
    { day: 'Mer', questions: 18 },
    { day: 'Jeu', questions: 30 },
    { day: 'Ven', questions: 12 },
    { day: 'Sam', questions: 25 },
    { day: 'Dim', questions: 20 },
  ];

  const themeProgress = [
    { theme: 'Institutions', icon: '🏛️', progress: 45, color: 'primary' },
    { theme: 'Histoire', icon: '📜', progress: 78, color: 'success' },
    { theme: 'Valeurs', icon: '⚖️', progress: 92, color: 'success' },
    { theme: 'Citoyenneté', icon: '🗳️', progress: 34, color: 'primary' },
    { theme: 'Géographie', icon: '🗺️', progress: 56, color: 'primary' },
    { theme: 'Culture', icon: '🎨', progress: 23, color: 'destructive' },
    { theme: 'UE', icon: '🇪🇺', progress: 67, color: 'success' },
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
            <h1 className="mb-2">Progression</h1>
            <p className="text-muted-foreground">Suivez vos performances et statistiques</p>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <Card padding="lg" className="text-center">
            <Target className="w-8 h-8 text-primary mx-auto mb-2" />
            <div className="text-2xl mb-1">64%</div>
            <div className="text-sm text-muted-foreground">Progression</div>
          </Card>
          <Card padding="lg" className="text-center">
            <TrendingUp className="w-8 h-8 text-success mx-auto mb-2" />
            <div className="text-2xl mb-1">143</div>
            <div className="text-sm text-muted-foreground">Questions réussies</div>
          </Card>
          <Card padding="lg" className="text-center">
            <Calendar className="w-8 h-8 text-primary mx-auto mb-2" />
            <div className="text-2xl mb-1">7</div>
            <div className="text-sm text-muted-foreground">Jours d'affilée</div>
          </Card>
          <Card padding="lg" className="text-center">
            <Award className="w-8 h-8 text-success mx-auto mb-2" />
            <div className="text-2xl mb-1">3</div>
            <div className="text-sm text-muted-foreground">Thèmes maîtrisés</div>
          </Card>
        </div>

        <Card padding="lg" className="mb-6">
          <h3 className="mb-4">Activité de la semaine</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="day" stroke="var(--muted-foreground)" />
                <YAxis stroke="var(--muted-foreground)" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--card)',
                    border: '1px solid var(--border)',
                    borderRadius: '0.75rem',
                  }}
                />
                <Bar dataKey="questions" fill="var(--primary)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="text-sm text-muted-foreground text-center mt-2">
            Moyenne: 20 questions par jour
          </div>
        </Card>

        <div>
          <h3 className="mb-4">Progression par thème</h3>
          <div className="space-y-4">
            {themeProgress.map((item) => (
              <Card key={item.theme} padding="lg">
                <div className="flex items-center gap-4 mb-3">
                  <div className="text-2xl">{item.icon}</div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <h4>{item.theme}</h4>
                      <span>{item.progress}%</span>
                    </div>
                    <ProgressBar
                      value={item.progress}
                      color={
                        item.progress >= 80
                          ? 'success'
                          : item.progress >= 50
                          ? 'primary'
                          : 'destructive'
                      }
                      size="md"
                    />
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
