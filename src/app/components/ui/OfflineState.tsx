import { WifiOff, RefreshCw } from 'lucide-react';
import { Button } from './Button';
import { Card } from './Card';

interface OfflineStateProps {
  onRetry?: () => void;
}

export const OfflineState = ({ onRetry }: OfflineStateProps) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] text-center p-6">
      <Card padding="lg" className="max-w-md bg-accent border-primary/20">
        <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
          <WifiOff className="w-8 h-8 text-primary" />
        </div>
        <h3 className="mb-2">Mode hors ligne</h3>
        <p className="text-muted-foreground mb-6">
          Vous êtes actuellement hors ligne. L'application fonctionne normalement avec les données enregistrées.
        </p>
        {onRetry && (
          <Button onClick={onRetry} variant="outline" fullWidth>
            <RefreshCw className="w-5 h-5 mr-2" />
            Vérifier la connexion
          </Button>
        )}
      </Card>
    </div>
  );
};
