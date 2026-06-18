import { QuickActionCard } from '../ui/QuickActionCard';
import { Card } from '../ui/Card';
import { ProgressBar } from '../ui/ProgressBar';
import { ObjectiveSwitcher } from '../ui/ObjectiveSwitcher';
import { PWAInstallButton } from '../ui/PWAInstallButton';
import { AlertCircle, Award, BookOpen, ChevronRight, ClipboardCheck, FileText, Play, Zap } from 'lucide-react';
import { motion } from 'motion/react';
import {
  getObjectiveDefinition,
  getQuestionThemesForObjective,
  type ObjectiveId,
  type ThemeSummary,
} from '../../lib/questionBank';
import { getObjectiveProgressSummary, getThemeProgress, type ThemeProgressSummary } from '../../lib/progressStore';

interface HomeScreenProps {
  objective: ObjectiveId;
  onObjectiveChange: (objective: ObjectiveId) => void;
  onNavigate: (screen: string, data?: any) => void;
}

export const HomeScreen = ({ objective, onObjectiveChange, onNavigate }: HomeScreenProps) => {
  const objectiveDefinition = getObjectiveDefinition(objective);
  const summary = getObjectiveProgressSummary(objective);
  const themesToReview = getThemesToReview(objective).slice(0, 3);
  const nextTheme = themesToReview[0];

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-6 md:pl-64">
      <div className="max-w-4xl mx-auto p-6">
        <div className="mb-6 md:hidden">
          <ObjectiveSwitcher value={objective} onChange={onObjectiveChange} />
          <div className="mt-3">
            <PWAInstallButton fullWidth />
          </div>
        </div>

        <div className="mb-8">
          <h1 className="mb-2">Bonjour</h1>
          <p className="text-muted-foreground">
            {objectiveDefinition.title} · {summary.errors} erreur{summary.errors > 1 ? 's' : ''} à revoir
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
                <h2 className="text-white">{summary.overallProgress}% complété</h2>
              </div>
              <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                <Award className="w-8 h-8 text-white" />
              </div>
            </div>
            <ProgressBar value={summary.overallProgress} color="success" size="lg" className="mb-3" />
            <div className="text-white/90 text-sm">
              Quiz {summary.quizProgress}% · Fiches {summary.lessonProgress}%
            </div>
          </Card>
        </motion.div>

        <div className="mb-8">
          <h3 className="mb-4">Actions rapides</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <QuickActionCard
              icon={Play}
              title={nextTheme ? 'Continuer la révision' : 'Démarrer la révision'}
              description={
                nextTheme
                  ? `${nextTheme.name} · ${nextTheme.progress.quizProgress}% maîtrisé`
                  : 'Choisir un thème de quiz'
              }
              color="primary"
              onClick={() =>
                nextTheme
                  ? onNavigate('theme-detail', { themeId: nextTheme.id })
                  : onNavigate('themes')
              }
            />
            <QuickActionCard
              icon={Zap}
              title="Quiz rapide"
              description="10 questions aléatoires du parcours actuel"
              color="success"
              onClick={() => onNavigate('quiz', { type: 'quick' })}
            />
            <QuickActionCard
              icon={AlertCircle}
              title="Revoir mes erreurs"
              description={`${summary.errors} question${summary.errors > 1 ? 's' : ''} à retravailler`}
              color="destructive"
              onClick={() => onNavigate('errors')}
            />
            <QuickActionCard
              icon={FileText}
              title="Fiches de révision"
              description={`${summary.viewedLessons}/${summary.totalLessons} fiches vues`}
              color="primary"
              onClick={() => onNavigate('flashcards')}
            />
            <QuickActionCard
              icon={ClipboardCheck}
              title="Examen blanc"
              description="40 questions · 45 minutes · seuil 32/40"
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
            {themesToReview.length === 0 ? (
              <Card padding="lg">
                <div className="flex items-start gap-3">
                  <BookOpen className="w-5 h-5 text-primary mt-1" />
                  <div>
                    <h4 className="mb-1">Aucun thème disponible</h4>
                    <p className="text-muted-foreground">
                      Sélectionnez un parcours ou démarrez un quiz pour initialiser votre suivi.
                    </p>
                  </div>
                </div>
              </Card>
            ) : (
              themesToReview.map((item) => (
                <Card
                  key={item.id}
                  hover
                  onClick={() => onNavigate('theme-detail', { themeId: item.id })}
                  padding="lg"
                >
                  <div className="flex items-center gap-4">
                    <div className="text-3xl">{getThemeIcon(item.name)}</div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <h4>{item.name}</h4>
                        <span className="text-sm text-muted-foreground">{item.progress.quizProgress}%</span>
                      </div>
                      <ProgressBar
                        value={item.progress.quizProgress}
                        color={item.progress.quizProgress >= 80 ? 'success' : 'primary'}
                        size="md"
                      />
                      <div className="text-xs text-muted-foreground mt-2">
                        {item.progress.masteredQuestions}/{item.progress.totalQuestions} maîtrisées ·{' '}
                        {item.progress.wrongQuestions} erreur{item.progress.wrongQuestions > 1 ? 's' : ''}
                      </div>
                    </div>
                  </div>
                </Card>
              ))
            )}
          </div>
        </div>

        <Card padding="lg" className="bg-accent border-primary/20">
          <div className="flex items-start gap-3">
            <BookOpen className="w-6 h-6 text-primary mt-1 flex-shrink-0" />
            <div>
              <h4 className="mb-1">Conseil du jour</h4>
              <p className="text-muted-foreground">
                Alternez quiz et fiches: les questions valident vos acquis, les leçons consolident les thèmes faibles.
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

function getThemesToReview(objective: ObjectiveId): Array<ThemeSummary & { progress: ThemeProgressSummary }> {
  return getQuestionThemesForObjective(objective)
    .map((theme) => ({
      ...theme,
      progress: getThemeProgress(objective, theme.id),
    }))
    .sort((a, b) => {
      if (b.progress.wrongQuestions !== a.progress.wrongQuestions) {
        return b.progress.wrongQuestions - a.progress.wrongQuestions;
      }

      return a.progress.quizProgress - b.progress.quizProgress;
    });
}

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
