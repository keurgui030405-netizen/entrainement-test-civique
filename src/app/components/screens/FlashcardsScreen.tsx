import { useState } from 'react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { ArrowLeft, ChevronLeft, ChevronRight, RotateCw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface FlashcardsScreenProps {
  onBack: () => void;
}

export const FlashcardsScreen = ({ onBack }: FlashcardsScreenProps) => {
  const [selectedTheme, setSelectedTheme] = useState<string | null>(null);
  const [currentCard, setCurrentCard] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const themes = [
    { id: 'institutions', icon: '🏛️', title: 'Institutions', cards: 12 },
    { id: 'histoire', icon: '📜', title: 'Histoire', cards: 18 },
    { id: 'valeurs', icon: '⚖️', title: 'Valeurs', cards: 10 },
    { id: 'citoyennete', icon: '🗳️', title: 'Citoyenneté', cards: 15 },
  ];

  const flashcards = [
    {
      front: 'Le Président de la République',
      back: 'Chef de l\'État français, élu au suffrage universel direct pour un mandat de 5 ans renouvelable. Il nomme le Premier ministre et préside le Conseil des ministres.',
    },
    {
      front: 'L\'Assemblée nationale',
      back: 'Chambre basse du Parlement français, composée de 577 députés élus au suffrage universel direct pour 5 ans. Vote les lois et contrôle le gouvernement.',
    },
    {
      front: 'Le Sénat',
      back: 'Chambre haute du Parlement français, composée de 348 sénateurs élus au suffrage indirect pour 6 ans. Partage le pouvoir législatif avec l\'Assemblée nationale.',
    },
  ];

  const handleNext = () => {
    setIsFlipped(false);
    setCurrentCard((prev) => (prev + 1) % flashcards.length);
  };

  const handlePrevious = () => {
    setIsFlipped(false);
    setCurrentCard((prev) => (prev - 1 + flashcards.length) % flashcards.length);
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
                Cartes mémo pour réviser les concepts clés
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {themes.map((theme) => (
              <Card
                key={theme.id}
                hover
                onClick={() => setSelectedTheme(theme.id)}
                padding="lg"
              >
                <div className="flex items-center gap-4">
                  <div className="text-4xl">{theme.icon}</div>
                  <div className="flex-1">
                    <h3 className="mb-1">{theme.title}</h3>
                    <p className="text-sm text-muted-foreground">
                      {theme.cards} fiche{theme.cards > 1 ? 's' : ''}
                    </p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-muted-foreground" />
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const card = flashcards[currentCard];

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-6 md:pl-64">
      <div className="max-w-2xl mx-auto p-6">
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={() => setSelectedTheme(null)}
            className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-secondary"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex-1">
            <h2>🏛️ Institutions</h2>
            <p className="text-muted-foreground">
              Fiche {currentCard + 1} / {flashcards.length}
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
            className="relative h-96"
          >
            <Card
              padding="lg"
              className="absolute inset-0 flex items-center justify-center text-center"
              style={{
                backfaceVisibility: 'hidden',
              }}
            >
              <div>
                <div className="text-sm text-muted-foreground mb-4">Question</div>
                <h2 className="mb-6">{card.front}</h2>
                <div className="flex items-center justify-center gap-2 text-primary">
                  <RotateCw className="w-4 h-4" />
                  <span className="text-sm">Cliquez pour révéler la réponse</span>
                </div>
              </div>
            </Card>

            <Card
              padding="lg"
              className="absolute inset-0 flex items-center justify-center text-center bg-accent"
              style={{
                backfaceVisibility: 'hidden',
                transform: 'rotateY(180deg)',
              }}
            >
              <div>
                <div className="text-sm text-muted-foreground mb-4">Réponse</div>
                <p className="mb-6">{card.back}</p>
                <div className="flex items-center justify-center gap-2 text-primary">
                  <RotateCw className="w-4 h-4" />
                  <span className="text-sm">Cliquez pour revenir</span>
                </div>
              </div>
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
            disabled={currentCard === flashcards.length - 1}
          >
            Suivant
            <ChevronRight className="w-5 h-5 ml-1" />
          </Button>
        </div>

        <div className="flex gap-2 justify-center mt-6">
          {flashcards.map((_, index) => (
            <div
              key={index}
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
