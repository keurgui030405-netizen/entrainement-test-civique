import { QuickActionCard } from '../ui/QuickActionCard';
import { Card } from '../ui/Card';
import { ProgressBar } from '../ui/ProgressBar';
import { Play, Zap, AlertCircle, BookOpen, Award, ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';

interface HomeScreenProps {
  onNavigate: (screen: string, data?: any) => void;
}

export const HomeScreen = ({ onNavigate }: HomeScreenProps) => {
  return (
    <div className="min-h-screen bg-background pb-20 md:pb-6 md:pl-64">
      <div className="max-w-4xl mx-auto p-6">
        <div className="mb-8">
          <h1 className="mb-2">Bonjour ! 👋</h1>
          <p className="text-muted-foreground">
            Continuez votre préparation à l'examen civique
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <Card padding="lg" className="bg-gradient-to-br from-primary to-[#000074] text-white border-0">
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="text-white/80 mb-1">Progression globale</div>
                <h2 className="text-white">64% complété</h2>
              </div>
              <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                <Award className="w-8 h-8 text-white" />
              </div>
            </div>
            <ProgressBar value={64} color="success" size="lg" className="mb-3" />
            <div className="text-white/90 text-sm">
              Encore 3 thèmes à réviser pour atteindre 80%
            </div>
          </Card>
        </motion.div>

        <div className="mb-8">
          <h3 className="mb-4">Actions rapides</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <QuickActionCard
              icon={Play}
              title="Continuer la révision"
              description="Histoire de France · 12 questions restantes"
              color="primary"
              onClick={() => onNavigate('quiz', { theme: 'histoire', continue: true })}
            />
            <QuickActionCard
              icon={Zap}
              title="Quiz rapide"
              description="10 questions aléatoires · 5 minutes"
              color="success"
              onClick={() => onNavigate('quiz', { type: 'quick' })}
            />
            <QuickActionCard
              icon={AlertCircle}
              title="Revoir mes erreurs"
              description="23 questions à réviser"
              color="destructive"
              onClick={() => onNavigate('errors')}
            />
            <QuickActionCard
              icon={BookOpen}
              title="Examen blanc"
              description="Simulation complète · 30 minutes"
              color="primary"
              onClick={() => onNavigate('exam')}
            />
          </div>
        </div>

        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h3>Thèmes à réviser</h3>
            <button
              onClick={() => onNavigate('themes')}
              className="text-primary hover:underline flex items-center gap-1"
            >
              Voir tout
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-3">
            {[
              { theme: 'Institutions', icon: '🏛️', progress: 45 },
              { theme: 'Histoire', icon: '📜', progress: 78 },
              { theme: 'Valeurs', icon: '⚖️', progress: 92 },
            ].map((item) => (
              <Card
                key={item.theme}
                hover
                onClick={() => onNavigate('theme-detail', { theme: item.theme.toLowerCase() })}
                padding="lg"
              >
                <div className="flex items-center gap-4">
                  <div className="text-3xl">{item.icon}</div>
                  <div className="flex-1">
                    <h4 className="mb-2">{item.theme}</h4>
                    <ProgressBar
                      value={item.progress}
                      color={item.progress >= 80 ? 'success' : 'primary'}
                      size="md"
                    />
                  </div>
                  <div className="text-sm text-muted-foreground">{item.progress}%</div>
                </div>
              </Card>
            ))}
          </div>
        </div>

        <Card padding="lg" className="bg-accent border-primary/20">
          <div className="flex items-start gap-3">
            <div className="text-2xl">💡</div>
            <div>
              <h4 className="mb-1">Conseil du jour</h4>
              <p className="text-muted-foreground">
                Révisez 15 minutes par jour pour une meilleure mémorisation. La régularité est plus efficace que les longues sessions.
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};
