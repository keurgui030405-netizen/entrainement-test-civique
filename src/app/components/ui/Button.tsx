import { ButtonHTMLAttributes, forwardRef } from 'react';
import { motion } from 'motion/react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'success' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', fullWidth = false, className = '', children, ...props }, ref) => {
    const baseStyles = 'rounded-2xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed';

    const variants = {
      primary: 'bg-primary text-primary-foreground hover:opacity-90 active:scale-[0.98]',
      secondary: 'bg-secondary text-secondary-foreground hover:bg-muted active:scale-[0.98]',
      outline: 'border-2 border-primary text-primary hover:bg-accent active:scale-[0.98]',
      ghost: 'text-foreground hover:bg-secondary active:scale-[0.98]',
      success: 'bg-success text-success-foreground hover:opacity-90 active:scale-[0.98]',
      danger: 'bg-destructive text-destructive-foreground hover:opacity-90 active:scale-[0.98]',
    };

    const sizes = {
      sm: 'px-4 py-2 min-h-[40px]',
      md: 'px-6 py-3 min-h-[52px]',
      lg: 'px-8 py-4 min-h-[60px]',
    };

    return (
      <motion.button
        ref={ref}
        whileTap={{ scale: 0.98 }}
        className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
        {...props}
      >
        {children}
      </motion.button>
    );
  }
);

Button.displayName = 'Button';
