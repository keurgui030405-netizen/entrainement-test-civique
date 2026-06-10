import { Card } from './Card';
import { ProgressBar } from './ProgressBar';
import { ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';

interface ThemeCardProps {
  icon: string;
  title: string;
  progress: number;
  totalQuestions: number;
  masteryLevel: 'beginner' | 'intermediate' | 'advanced' | 'master';
  onClick: () => void;
}

export const ThemeCard = ({ icon, title, progress, totalQuestions, masteryLevel, onClick }: ThemeCardProps) => {
  const masteryColors = {
    beginner: 'text-muted-foreground',
    intermediate: 'text-primary',
    advanced: 'text-success',
    master: 'text-success',
  };

  const masteryLabels = {
    beginner: 'Débutant',
    intermediate: 'Intermédiaire',
    advanced: 'Avancé',
    master: 'Maîtrisé',
  };

  return (
    <motion.div whileTap={{ scale: 0.98 }}>
      <Card hover onClick={onClick} padding="lg">
        <div className="flex items-start gap-4">
          <div className="text-4xl">{icon}</div>
          <div className="flex-1">
            <h3 className="mb-1">{title}</h3>
            <div className={`text-sm mb-3 ${masteryColors[masteryLevel]}`}>
              {masteryLabels[masteryLevel]} · {totalQuestions} questions
            </div>
            <ProgressBar
              value={progress}
              max={100}
              color={progress >= 80 ? 'success' : 'primary'}
              size="md"
            />
          </div>
          <ChevronRight className="w-5 h-5 text-muted-foreground" />
        </div>
      </Card>
    </motion.div>
  );
};
