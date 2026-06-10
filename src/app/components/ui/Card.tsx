import { HTMLAttributes, ReactNode } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  hover?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

export const Card = ({ children, hover = false, padding = 'md', className = '', ...props }: CardProps) => {
  const baseStyles = 'bg-card rounded-2xl border border-border shadow-sm';
  const hoverStyles = hover ? 'hover:shadow-md transition-shadow duration-200 cursor-pointer active:scale-[0.99]' : '';

  const paddings = {
    none: '',
    sm: 'p-3',
    md: 'p-4',
    lg: 'p-6',
  };

  return (
    <div className={`${baseStyles} ${hoverStyles} ${paddings[padding]} ${className}`} {...props}>
      {children}
    </div>
  );
};
