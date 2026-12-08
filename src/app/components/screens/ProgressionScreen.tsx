import { Card } from '../ui/Card';
import { ProgressBar } from '../ui/ProgressBar';
import { ArrowLeft, AlertCircle, Award, BookOpen, Target, TrendingUp } from 'lucide-react';
import {
  getLessonThemesForObjective,
  getObjectiveDefinition,
  getQuestionThemesForObjective,
  type ObjectiveId,
  type ThemeSummary,
} from '../../lib/questionBank';
import {
  getObjectiveEvolutionSummary,
  getObjectiveProgressSummary,
  getThemeProgress,
  getWeakAreaSummaries,
  type ThemeProgressSummary,
  type WeakAreaSummary,
} from '../../lib/progressStore';

interface ProgressionScreenProps {
  objective: ObjectiveId;
  onBack: () => void;
}

export const ProgressionScreen = ({ objective, onBack }: ProgressionScreenProps) => {
  const objectiveDefinition = getObjectiveDefinition(objective);
  const summary = getObjectiveProgressSummary(objective);
  const evolution = getObjectiveEvolutionSummary(objective);
  const weakAreas = getWeakAreaSummaries(objective).slice(0, 3);
  const themes = getCombinedThemeSummaries(objective).map((theme) => ({
    ...theme,
    progress: getThemeProgress(objective, theme.id),
  }));
  const masteredThemes = themes.filter((theme) => theme.progress.overallProgress >= 80).length;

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
            <p className="text-muted-foreground">{objectiveDefinition.title}</p>
          </div>
        </div>

        <Card padding="lg" className="mb-6 bg-gradient-to-br from-primary to-[#000074] text-white border-0">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="text-white/80 mb-1">Progression globale</div>
              <h2 className="text-white">{summary.overallProgress}% complété</h2>
            </div>
            <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center">
              <Target className="w-7 h-7 text-white" />
            </div>
          </div>
          <ProgressBar value={summary.overallProgress} color="success" size="lg" className="mb-3" />
          <div className="text-white/90 text-sm">
            Quiz {summary.quizProgress}% · Fiches {summary.lessonProgress}%
          </div>
        </Card>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <StatCard
            icon={TrendingUp}
            value={`${summary.masteredQuestions}/${summary.totalQuestions}`}
            label="Questions maîtrisées"
            tone="success"
          />
          <StatCard
            icon={BookOpen}
            value={`${summary.viewedLessons}/${summary.totalLessons}`}
            label="Fiches vues"
            tone="primary"
          />
          <StatCard
            icon={AlertCircle}
            value={String(summary.errors)}
            label="Erreurs à revoir"
            tone={summary.errors > 0 ? 'danger' : 'success'}
          />
          <StatCard
            icon={Award}
            value={`${masteredThemes}/${themes.length}`}
            label="Thèmes avancés"
            tone="success"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <EvolutionCard
            title="Sessions"
            value={String(evolution.totalSessions)}
            detail={evolution.totalSessions > 0 ? 'Questionnaires termines' : 'Aucun questionnaire termine'}
          />
          <EvolutionCard
            title="Meilleur score"
            value={`${evolution.bestScorePercentage}%`}
            detail={evolution.totalSessions > 0 ? 'Depuis le debut' : 'En attente'}
          />
          <EvolutionCard
            title="Moyenne recente"
            value={`${evolution.recentAveragePercentage}%`}
            detail={getTrendText(evolution.trend.direction, evolution.trend.delta)}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <ProgressPanel
            title="Quiz"
            value={summary.quizProgress}
            detail={`${summary.masteredQuestions} questions maîtrisées sur ${summary.totalQuestions}`}
          />
          <ProgressPanel
            title="Fiches"
            value={summary.lessonProgress}
            detail={`${summary.viewedLessons} fiches vues sur ${summary.totalLessons}`}
          />
        </div>

        <div className="mb-6">
          <h3 className="mb-4">Zones a renforcer</h3>
          {weakAreas.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {weakAreas.map((area) => (
                <WeakAreaCard key={area.themeId} area={area} />
              ))}
            </div>
          ) : (
            <Card padding="lg">
              <div className="flex items-start gap-3">
                <Award className="w-5 h-5 text-success mt-0.5" />
                <div>
                  <h4 className="mb-1">Aucune zone faible detectee</h4>
                  <p className="text-sm text-muted-foreground">
                    Terminez des questionnaires pour obtenir des recommandations plus precises.
                  </p>
                </div>
              </div>
            </Card>
          )}
        </div>

        <div>
          <h3 className="mb-4">Progression par thème</h3>
          <div className="space-y-4">
            {themes.map((theme) => (
              <ThemeProgressCard key={theme.id} theme={theme} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

function StatCard({
  icon: Icon,
  value,
  label,
  tone,
}: {
  icon: typeof Target;
  value: string;
  label: string;
  tone: 'primary' | 'success' | 'danger';
}) {
  const color = tone === 'success' ? 'text-success' : tone === 'danger' ? 'text-destructive' : 'text-primary';

  return (
    <Card padding="lg" className="text-center">
      <Icon className={`w-8 h-8 ${color} mx-auto mb-2`} />
      <div className="text-2xl mb-1">{value}</div>
      <div className="text-sm text-muted-foreground">{label}</div>
    </Card>
  );
}

function EvolutionCard({ title, value, detail }: { title: string; value: string; detail: string }) {
  return (
    <Card padding="lg">
      <div className="flex items-center justify-between mb-2">
        <h3>{title}</h3>
        <TrendingUp className="w-5 h-5 text-primary" />
      </div>
      <div className="text-3xl mb-1">{value}</div>
      <p className="text-sm text-muted-foreground">{detail}</p>
    </Card>
  );
}

function ProgressPanel({ title, value, detail }: { title: string; value: number; detail: string }) {
  return (
    <Card padding="lg">
      <div className="flex items-center justify-between mb-3">
        <h3>{title}</h3>
        <span>{value}%</span>
      </div>
      <ProgressBar value={value} color={value >= 80 ? 'success' : value >= 40 ? 'primary' : 'destructive'} size="lg" />
      <p className="text-sm text-muted-foreground mt-3">{detail}</p>
    </Card>
  );
}

function WeakAreaCard({ area }: { area: WeakAreaSummary }) {
  return (
    <Card padding="lg">
      <div className="flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-destructive mt-0.5 flex-shrink-0" />
        <div>
          <h4 className="mb-2">{area.theme}</h4>
          <div className="space-y-1 text-sm text-muted-foreground">
            <div>{area.unresolvedErrors} erreur{area.unresolvedErrors > 1 ? 's' : ''} a revoir</div>
            <div>
              {area.lowScoreSessions} session{area.lowScoreSessions > 1 ? 's' : ''} difficile
              {area.lowScoreSessions > 1 ? 's' : ''}
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}

function ThemeProgressCard({
  theme,
}: {
  theme: ThemeSummary & {
    progress: ThemeProgressSummary;
  };
}) {
  const progress = theme.progress;

  return (
    <Card padding="lg">
      <div className="flex items-center gap-4">
        <div className="text-2xl">{getThemeIcon(theme.name)}</div>
        <div className="flex-1">
          <div className="flex items-center justify-between gap-3 mb-2">
            <h4>{theme.name}</h4>
            <span>{progress.overallProgress}%</span>
          </div>
          <ProgressBar
            value={progress.overallProgress}
            color={progress.overallProgress >= 80 ? 'success' : progress.overallProgress >= 40 ? 'primary' : 'destructive'}
            size="md"
          />
          <div className="grid grid-cols-3 gap-2 mt-3 text-xs text-muted-foreground">
            <span>{progress.masteredQuestions}/{progress.totalQuestions} quiz</span>
            <span>{progress.viewedLessons}/{progress.totalLessons} fiches</span>
            <span>{progress.wrongQuestions} erreurs</span>
          </div>
        </div>
      </div>
    </Card>
  );
}

function getTrendText(direction: 'up' | 'down' | 'neutral', delta: number): string {
  if (direction === 'up') return `En hausse de ${delta} points`;
  if (direction === 'down') return `En baisse de ${Math.abs(delta)} points`;
  return 'Tendance stable';
}

function getCombinedThemeSummaries(objective: ObjectiveId): ThemeSummary[] {
  const themes = new Map<string, ThemeSummary>();

  for (const theme of [...getQuestionThemesForObjective(objective), ...getLessonThemesForObjective(objective)]) {
    const existing = themes.get(theme.id);
    if (existing) {
      existing.questionCount += theme.questionCount;
      existing.lessonCount += theme.lessonCount;
    } else {
      themes.set(theme.id, { ...theme });
    }
  }

  return Array.from(themes.values()).sort((a, b) => a.name.localeCompare(b.name, 'fr'));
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
