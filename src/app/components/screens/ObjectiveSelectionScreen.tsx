import { useState } from 'react';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { motion } from 'motion/react';
import { CheckCircle2, Circle } from 'lucide-react';

interface ObjectiveSelectionScreenProps {
  onComplete: (objective: string) => void;
}

export const ObjectiveSelectionScreen = ({ onComplete }: ObjectiveSelectionScreenProps) => {
  const [selected, setSelected] = useState<string | null>(null);

  const objectives = [
    {
      id: 'resident',
      title: 'Carte de résident',
      description: 'Carte de résident de 10 ans pour étrangers résidant en France',
      duration: '10 ans',
    },
    {
      id: 'pluriannuelle',
      title: 'Carte pluriannuelle',
      description: 'Carte de séjour pluriannuelle de 2 à 4 ans',
      duration: '2-4 ans',
    },
    {
      id: 'nationalite',
      title: 'NationalitÃ© franÃ§aise',
      description: 'Acquisition de la nationalité française par décret ou mariage',
      duration: 'Définitive',
    },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col p-6 pb-24 md:pb-6">
      <div className="max-w-2xl mx-auto w-full flex-1 flex flex-col">
        <div className="mb-8 text-center">
          <h1 className="mb-3">Quel est votre objectif ?</h1>
          <p className="text-muted-foreground">
            Sélectionnez votre objectif pour personnaliser votre parcours de révision
          </p>
        </div>

        <div className="space-y-4 mb-8 flex-1">
          {objectives.map((objective) => {
            const isSelected = selected === objective.id;

            return (
              <motion.div key={objective.id} whileTap={{ scale: 0.98 }}>
                <Card
                  hover
                  onClick={() => setSelected(objective.id)}
                  className={`transition-all duration-200 ${
                    isSelected ? 'ring-2 ring-primary shadow-lg' : ''
                  }`}
                  padding="lg"
                >
                  <div className="flex items-start gap-4">
                    <div className="pt-1">
                      {isSelected ? (
                        <CheckCircle2 className="w-6 h-6 text-primary" />
                      ) : (
                        <Circle className="w-6 h-6 text-border" />
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <h3>{objective.title}</h3>
                        <span className="text-xs bg-accent text-accent-foreground px-3 py-1 rounded-full whitespace-nowrap">
                          {objective.duration}
                        </span>
                      </div>
                      <p className="text-muted-foreground">{objective.description}</p>
                    </div>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>

        <div className="space-y-3">
          <Button
            onClick={() => selected && onComplete(selected)}
            disabled={!selected}
            fullWidth
            size="lg"
          >
            Continuer
          </Button>
          <Button variant="ghost" onClick={() => onComplete('skip')} fullWidth>
            Je choisirai plus tard
          </Button>
        </div>
      </div>
    </div>
  );
};
