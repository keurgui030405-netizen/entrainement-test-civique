import { Card } from './Card';
import { LucideIcon } from 'lucide-react';
import { motion } from 'motion/react';

interface QuickActionCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  color?: 'primary' | 'success' | 'destructive';
  onClick: () => void;
}

export const QuickActionCard = ({
  icon: Icon,
  title,
  description,
  color = 'primary',
  onClick
}: QuickActionCardProps) => {
  const colors = {
    primary: 'text-primary bg-accent',
    success: 'text-success bg-success/10',
    destructive: 'text-destructive bg-destructive/10',
  };

  return (
    <motion.div whileTap={{ scale: 0.98 }}>
      <Card hover onClick={onClick} padding="lg">
        <div className="flex items-start gap-4">
          <div className={`w-12 h-12 rounded-xl ${colors[color]} flex items-center justify-center flex-shrink-0`}>
            <Icon className="w-6 h-6" />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="mb-1">{title}</h4>
            <p className="text-sm text-muted-foreground line-clamp-2">{description}</p>
          </div>
        </div>
      </Card>
    </motion.div>
  );
};
