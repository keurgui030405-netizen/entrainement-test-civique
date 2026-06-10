import { CheckCircle2, WifiOff } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

interface OfflineBannerProps {
  isOnline: boolean;
  offlineReady: boolean;
  onDismissOfflineReady: () => void;
}

export function OfflineBanner({ isOnline, offlineReady, onDismissOfflineReady }: OfflineBannerProps) {
  const shouldShow = !isOnline || offlineReady;

  return (
    <AnimatePresence>
      {shouldShow && (
        <motion.div
          initial={{ y: -24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -24, opacity: 0 }}
          className="fixed left-4 right-4 top-4 z-50 md:left-auto md:w-[360px]"
          role="status"
          aria-live="polite"
        >
          <div className="flex items-start gap-3 rounded-lg border border-border bg-background px-4 py-3 shadow-lg">
            <div className="mt-0.5">
              {isOnline ? (
                <CheckCircle2 className="h-5 w-5 text-success" />
              ) : (
                <WifiOff className="h-5 w-5 text-primary" />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">
                {isOnline ? 'Application disponible hors ligne' : 'Mode hors ligne'}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {isOnline
                  ? 'Les fichiers essentiels sont en cache pour continuer sans connexion.'
                  : 'Vous pouvez continuer avec le contenu deja enregistre sur cet appareil.'}
              </p>
            </div>

            {offlineReady && isOnline && (
              <button
                type="button"
                onClick={onDismissOfflineReady}
                className="rounded-md px-2 py-1 text-sm text-muted-foreground hover:bg-secondary hover:text-foreground"
              >
                OK
              </button>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
