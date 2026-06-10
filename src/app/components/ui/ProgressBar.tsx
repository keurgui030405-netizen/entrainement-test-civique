import { motion } from 'motion/react';

interface ProgressBarProps {
  value: number;
  max?: number;
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
  color?: 'primary' | 'success' | 'destructive';
  className?: string;
}

export const ProgressBar = ({
  value,
  max = 100,
  showLabel = false,
  size = 'md',
  color = 'primary',
  className = ''
}: ProgressBarProps) => {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100));

  const sizes = {
    sm: 'h-1.5',
    md: 'h-2.5',
    lg: 'h-3',
  };

  const colors = {
    primary: 'bg-primary',
    success: 'bg-success',
    destructive: 'bg-destructive',
  };

  return (
    <div className={`w-full ${className}`}>
      {showLabel && (
        <div className="flex justify-between items-center mb-2">
          <span className="text-muted-foreground">{Math.round(percentage)}%</span>
        </div>
      )}
      <div className={`w-full bg-secondary rounded-full overflow-hidden ${sizes[size]}`}>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className={`${sizes[size]} ${colors[color]} rounded-full`}
        />
      </div>
    </div>
  );
};
