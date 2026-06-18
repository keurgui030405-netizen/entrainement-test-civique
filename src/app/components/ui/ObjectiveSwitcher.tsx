import { BookOpenCheck } from 'lucide-react';
import { OBJECTIVES, type ObjectiveId } from '../../lib/questionBank';

interface ObjectiveSwitcherProps {
  value: ObjectiveId;
  onChange: (objective: ObjectiveId) => void;
  compact?: boolean;
}

const objectiveOrder: ObjectiveId[] = ['nationalite', 'resident', 'pluriannuelle'];

export const ObjectiveSwitcher = ({ value, onChange, compact = false }: ObjectiveSwitcherProps) => {
  return (
    <div className={`bg-accent border border-primary/20 rounded-2xl ${compact ? 'p-3' : 'p-4'}`}>
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-primary text-primary-foreground flex items-center justify-center flex-shrink-0">
          <BookOpenCheck className="w-5 h-5" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-xs text-muted-foreground mb-1">Parcours actuel</div>
          <label className="sr-only" htmlFor="objective-switcher">
            Changer de parcours
          </label>
          <select
            id="objective-switcher"
            value={value}
            onChange={(event) => onChange(event.target.value as ObjectiveId)}
            className="w-full bg-card text-foreground border border-border rounded-xl px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
          >
            {objectiveOrder.map((objectiveId) => (
              <option key={objectiveId} value={objectiveId}>
                {OBJECTIVES[objectiveId].title}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
};
