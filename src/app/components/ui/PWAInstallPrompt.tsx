import { useState } from 'react';
import { CheckCircle2, Download, Smartphone, WifiOff, X } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';

interface PWAInstallPromptProps {
  isOnline: boolean;
  offlineReady: boolean;
}

export function PWAInstallPrompt({ isOnline, offlineReady }: PWAInstallPromptProps) {
  const { canInstall, isInstalled, install } = usePWAInstall();
  const [isDismissed, setIsDismissed] = useState(() => localStorage.getItem('pwaInstallDismissed') === 'true');
  const shouldShow = !isDismissed && (canInstall || isInstalled || offlineReady || !isOnline);

  const dismiss = () => {
    setIsDismissed(true);
    localStorage.setItem('pwaInstallDismissed', 'true');
  };

  if (!shouldShow) return null;

  return (
    <div className="fixed left-4 right-4 bottom-20 z-50 md:left-auto md:right-6 md:bottom-6 md:w-[360px]">
      <div className="rounded-2xl border border-border bg-card p-4 shadow-lg">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-accent text-primary flex items-center justify-center flex-shrink-0">
            {isInstalled ? (
              <CheckCircle2 className="w-5 h-5 text-success" />
            ) : !isOnline ? (
              <WifiOff className="w-5 h-5" />
            ) : canInstall ? (
              <Download className="w-5 h-5" />
            ) : (
              <Smartphone className="w-5 h-5" />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="font-medium">
              {isInstalled
                ? 'Application installée'
                : canInstall
                ? "Installer l'application"
                : !isOnline
                ? 'Mode hors ligne actif'
                : 'Accès hors ligne prêt'}
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              {isInstalled
                ? "Vous pouvez l'ouvrir comme une application native."
                : canInstall
                ? 'Ajoutez-la à votre écran d’accueil pour réviser sans navigateur.'
                : !isOnline
                ? 'Les contenus déjà mis en cache restent disponibles.'
                : 'Les fichiers essentiels sont enregistrés sur cet appareil.'}
            </p>

            {canInstall && (
              <button
                type="button"
                onClick={install}
                className="mt-3 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm text-primary-foreground hover:opacity-90"
              >
                <Download className="w-4 h-4" />
                Installer
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={dismiss}
            className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-secondary"
            aria-label="Masquer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
