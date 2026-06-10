import { useState } from 'react';
import { Button } from '../ui/Button';
import { motion, AnimatePresence } from 'motion/react';
import { WifiOff, BookOpen, TrendingUp, Target, ChevronRight } from 'lucide-react';

interface OnboardingScreenProps {
  onComplete: () => void;
}

export const OnboardingScreen = ({ onComplete }: OnboardingScreenProps) => {
  const [step, setStep] = useState(0);

  const steps = [
    {
      icon: WifiOff,
      title: 'Apprenez partout',
      description: 'Application entièrement hors ligne. Étudiez dans le métro, le train, sans connexion internet.',
      features: ['100% gratuit', 'Open source', 'Respecte votre vie privée'],
    },
    {
      icon: BookOpen,
      title: 'Méthode éprouvée',
      description: 'Révision par thèmes officiels avec des questions conformes à l\'examen réel.',
      features: ['Révision ciblée', 'Examen blanc', 'Suivi des erreurs'],
    },
    {
      icon: TrendingUp,
      title: 'Suivez vos progrès',
      description: 'Statistiques détaillées et recommandations personnalisées pour optimiser votre révision.',
      features: ['Tableau de bord', 'Statistiques', 'Conseils adaptés'],
    },
  ];

  const currentStep = steps[step];
  const Icon = currentStep.icon;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="flex-1 flex flex-col items-center justify-center p-6 max-w-lg mx-auto w-full">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="w-full text-center"
          >
            <div className="w-20 h-20 mx-auto mb-8 bg-accent rounded-3xl flex items-center justify-center">
              <Icon className="w-10 h-10 text-primary" />
            </div>

            <h2 className="mb-4">{currentStep.title}</h2>
            <p className="text-muted-foreground mb-8 max-w-md mx-auto">
              {currentStep.description}
            </p>

            <div className="space-y-3 mb-12">
              {currentStep.features.map((feature, index) => (
                <motion.div
                  key={feature}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 + index * 0.1 }}
                  className="flex items-center justify-center gap-2 text-foreground"
                >
                  <div className="w-6 h-6 bg-success rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <span>{feature}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="p-6 max-w-lg mx-auto w-full">
        <div className="flex gap-2 justify-center mb-6">
          {steps.map((_, index) => (
            <div
              key={index}
              className={`h-2 rounded-full transition-all duration-300 ${
                index === step ? 'w-8 bg-primary' : 'w-2 bg-border'
              }`}
            />
          ))}
        </div>

        <div className="flex gap-3">
          {step < steps.length - 1 ? (
            <>
              <Button variant="ghost" onClick={onComplete} className="flex-1">
                Passer
              </Button>
              <Button onClick={() => setStep(step + 1)} className="flex-1">
                Suivant
                <ChevronRight className="w-5 h-5 ml-1" />
              </Button>
            </>
          ) : (
            <Button onClick={onComplete} fullWidth>
              Commencer
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};
