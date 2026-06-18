import { Home, BookOpen, ClipboardCheck, FileText, TrendingUp, Settings } from 'lucide-react';
import { motion } from 'motion/react';

interface BottomNavProps {
  active: string;
  onNavigate: (screen: string) => void;
}

export const BottomNav = ({ active, onNavigate }: BottomNavProps) => {
  const navItems = [
    { id: 'home', icon: Home, label: 'Accueil' },
    { id: 'themes', icon: BookOpen, label: 'Révision' },
    { id: 'flashcards', icon: FileText, label: 'Fiches' },
    { id: 'exam', icon: ClipboardCheck, label: 'Examen' },
    { id: 'progression', icon: TrendingUp, label: 'Progrès' },
    { id: 'settings', icon: Settings, label: 'Réglages' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-border safe-area-inset-bottom md:hidden z-50">
      <div className="flex justify-around items-center h-16">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = active === item.id;

          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className="flex flex-col items-center justify-center flex-1 h-full relative"
            >
              {isActive && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute inset-x-2 top-0 h-1 bg-primary rounded-b-full"
                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                />
              )}
              <Icon
                className={`w-6 h-6 mb-1 ${isActive ? 'text-primary' : 'text-muted-foreground'}`}
                strokeWidth={isActive ? 2.5 : 2}
              />
              <span className={`text-xs ${isActive ? 'text-primary' : 'text-muted-foreground'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
