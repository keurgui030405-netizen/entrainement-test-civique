import { Home, BookOpen, ClipboardCheck, FileText, TrendingUp, Settings } from 'lucide-react';
import { motion } from 'motion/react';
import { type ObjectiveId } from '../../lib/questionBank';
import { ObjectiveSwitcher } from './ObjectiveSwitcher';
import { PWAInstallButton } from './PWAInstallButton';

interface SidebarProps {
  active: string;
  objective: ObjectiveId;
  onObjectiveChange: (objective: ObjectiveId) => void;
  onNavigate: (screen: string) => void;
}

export const Sidebar = ({ active, objective, onObjectiveChange, onNavigate }: SidebarProps) => {
  const navItems = [
    { id: 'home', icon: Home, label: 'Accueil' },
    { id: 'themes', icon: BookOpen, label: 'Révision' },
    { id: 'flashcards', icon: FileText, label: 'Fiches' },
    { id: 'exam', icon: ClipboardCheck, label: 'Examen blanc' },
    { id: 'progression', icon: TrendingUp, label: 'Progression' },
    { id: 'settings', icon: Settings, label: 'Réglages' },
  ];

  return (
    <aside className="hidden md:flex fixed left-0 top-0 bottom-0 w-64 bg-sidebar border-r border-sidebar-border flex-col">
      <div className="p-6 border-b border-sidebar-border">
        <h1 className="flex items-center gap-2">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
            <span className="text-primary-foreground">🇫🇷</span>
          </div>
          <div>
            <div className="text-sidebar-foreground">Examen Civique</div>
            <div className="text-xs text-muted-foreground">Préparation officielle</div>
          </div>
        </h1>
      </div>

      <nav className="flex-1 p-4">
        <div className="mb-4">
          <ObjectiveSwitcher value={objective} onChange={onObjectiveChange} compact />
        </div>
        <div className="mb-4">
          <PWAInstallButton fullWidth />
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = active === item.id;

          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 mb-1 rounded-xl transition-colors relative ${
                isActive
                  ? 'bg-sidebar-accent text-sidebar-primary'
                  : 'text-sidebar-foreground hover:bg-sidebar-accent/50'
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="activeSidebar"
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-primary rounded-r-full"
                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                />
              )}
              <Icon className="w-5 h-5" strokeWidth={isActive ? 2.5 : 2} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-sidebar-border">
        <div className="px-4 py-3 bg-accent rounded-xl">
          <div className="text-xs text-muted-foreground mb-1">Version</div>
          <div className="text-sm">1.0.0 · Gratuit & Open Source</div>
        </div>
      </div>
    </aside>
  );
};
