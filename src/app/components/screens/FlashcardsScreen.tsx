import { useEffect, useMemo, useState } from 'react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { ProgressBar } from '../ui/ProgressBar';
import { ArrowLeft, ChevronLeft, ChevronRight, RotateCw } from 'lucide-react';
import { motion } from 'motion/react';
import {
  getLessonsByTheme,
  getLessonThemesForObjective,
  getObjectiveDefinition,
  type Lesson,
} from '../../lib/questionBank';
import { getThemeProgress, recordLessonViewed } from '../../lib/progressStore';

interface FlashcardsScreenProps {
  onBack: () => void;
}

export const FlashcardsScreen = ({ onBack }: FlashcardsScreenProps) => {
  const objective = getObjectiveDefinition(localStorage.getItem('userObjective'));
  const themes = useMemo(() => getLessonThemesForObjective(objective.id), [objective.id]);
  const [selectedTheme, setSelectedTheme] = useState<string | null>(null);
  const [currentCard, setCurrentCard] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const selectedThemeSummary = themes.find((theme) => theme.id === selectedTheme);
  const lessons = useMemo(
    () => (selectedTheme ? getLessonsByTheme(objective.id, selectedTheme) : []),
    [objective.id, selectedTheme],
  );
  const card = lessons[currentCard];

  useEffect(() => {
    if (card) {
      recordLessonViewed(card);
    }
  }, [card]);

  const handleThemeSelect = (themeId: string) => {
    setSelectedTheme(themeId);
    setCurrentCard(0);
    setIsFlipped(false);
  };

  const handleNext = () => {
    setIsFlipped(false);
    setCurrentCard((prev) => Math.min(prev + 1, lessons.length - 1));
  };

  const handlePrevious = () => {
    setIsFlipped(false);
    setCurrentCard((prev) => Math.max(prev - 1, 0));
  };

  if (!selectedTheme) {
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
              <h1 className="mb-2">Fiches de révision</h1>
              <p className="text-muted-foreground">
                {objective.title} · leçons classées par thème
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {themes.map((theme) => (
              <LessonThemeCard
                key={theme.id}
                objectiveId={objective.id}
                themeId={theme.id}
                themeName={theme.name}
                lessonCount={theme.lessonCount}
                onClick={() => handleThemeSelect(theme.id)}
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!card) {
    return (
      <div className="min-h-screen bg-background pb-20 md:pb-6 md:pl-64">
        <div className="max-w-2xl mx-auto p-6">
          <button
            onClick={() => setSelectedTheme(null)}
            className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-secondary mb-6"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <Card padding="lg">
            <h2 className="mb-2">Aucune fiche disponible</h2>
            <p className="text-muted-foreground">Ce thème ne contient pas encore de leçons.</p>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-6 md:pl-64">
      <div className="max-w-2xl mx-auto p-6">
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={() => {
              setSelectedTheme(null);
              setCurrentCard(0);
              setIsFlipped(false);
            }}
            className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-secondary"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex-1">
            <h2>
              {getThemeIcon(selectedThemeSummary?.name ?? '')} {selectedThemeSummary?.name}
            </h2>
            <p className="text-muted-foreground">
              Fiche {currentCard + 1} / {lessons.length}
            </p>
          </div>
        </div>

        <div className="mb-6" style={{ perspective: '1000px' }}>
          <motion.div
            onClick={() => setIsFlipped(!isFlipped)}
            animate={{ rotateY: isFlipped ? 180 : 0 }}
            transition={{ duration: 0.6, type: 'spring' }}
            style={{
              transformStyle: 'preserve-3d',
              cursor: 'pointer',
            }}
            className="relative min-h-[28rem]"
          >
            <Card
              padding="lg"
              className="absolute inset-0 flex items-center justify-center text-center overflow-y-auto"
              style={{
                backfaceVisibility: 'hidden',
              }}
            >
              <div>
                <div className="text-sm text-muted-foreground mb-4">Question</div>
                <h2 className="mb-6">{card.question}</h2>
                <div className="flex items-center justify-center gap-2 text-primary">
                  <RotateCw className="w-4 h-4" />
                  <span className="text-sm">Cliquer pour révéler la réponse</span>
                </div>
              </div>
            </Card>

            <Card
              padding="lg"
              className="absolute inset-0 flex items-center justify-center text-center bg-accent overflow-y-auto"
              style={{
                backfaceVisibility: 'hidden',
                transform: 'rotateY(180deg)',
              }}
            >
              <FlashcardAnswer lesson={card} />
            </Card>
          </motion.div>
        </div>

        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={handlePrevious}
            className="flex-1"
            disabled={currentCard === 0}
          >
            <ChevronLeft className="w-5 h-5 mr-1" />
            Précédent
          </Button>
          <Button
            onClick={handleNext}
            className="flex-1"
            disabled={currentCard === lessons.length - 1}
          >
            Suivant
            <ChevronRight className="w-5 h-5 ml-1" />
          </Button>
        </div>

        <div className="flex gap-2 justify-center mt-6">
          {lessons.map((lesson, index) => (
            <div
              key={lesson.id}
              className={`h-2 rounded-full transition-all ${
                index === currentCard ? 'w-8 bg-primary' : 'w-2 bg-border'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

function LessonThemeCard({
  objectiveId,
  themeId,
  themeName,
  lessonCount,
  onClick,
}: {
  objectiveId: string;
  themeId: string;
  themeName: string;
  lessonCount: number;
  onClick: () => void;
}) {
  const progress = getThemeProgress(objectiveId, themeId);

  return (
    <Card hover onClick={onClick} padding="lg">
      <div className="flex items-center gap-4">
        <div className="text-4xl">{getThemeIcon(themeName)}</div>
        <div className="flex-1">
          <h3 className="mb-1">{themeName}</h3>
          <p className="text-sm text-muted-foreground mb-3">
            {progress.viewedLessons}/{lessonCount} fiche{lessonCount > 1 ? 's' : ''} vues
          </p>
          <ProgressBar
            value={progress.lessonProgress}
            color={progress.lessonProgress >= 80 ? 'success' : 'primary'}
            size="md"
          />
        </div>
        <ChevronRight className="w-5 h-5 text-muted-foreground" />
      </div>
    </Card>
  );
}

function FlashcardAnswer({ lesson }: { lesson: Lesson }) {
  return (
    <div>
      <div className="text-sm text-muted-foreground mb-4">Réponse</div>
      {lesson.answers.length > 0 && (
        <div className="space-y-2 mb-5">
          {lesson.answers.map((answer, index) => (
            <div key={`${lesson.id}-answer-${index}`} className="font-medium text-primary">
              {answer}
            </div>
          ))}
        </div>
      )}
      <p className="mb-6">{lesson.explanation}</p>
      <div className="flex items-center justify-center gap-2 text-primary">
        <RotateCw className="w-4 h-4" />
        <span className="text-sm">Cliquer pour revenir</span>
      </div>
    </div>
  );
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
