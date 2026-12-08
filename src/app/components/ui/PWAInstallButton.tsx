import { CheckCircle2, Download, Smartphone } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  fullWidth?: boolean;
}

export function PWAInstallButton({ fullWidth = false }: PWAInstallButtonProps) {
  const { canInstall, isInstalled, install } = usePWAInstall();
  const showInstallHelp = async () => {
    if (canInstall) {
      await install();
      return;
    }

    window.alert(
      "Installation PWA:\n\nAndroid Chrome/Edge: ouvrez le menu du navigateur puis choisissez Installer l'application.\n\niPhone/iPad Safari: touchez Partager puis Ajouter à l'écran d'accueil.",
    );
  };

  return (
    <button
      type="button"
      onClick={showInstallHelp}
      disabled={isInstalled}
      className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border px-4 py-2 text-sm transition-colors ${
        fullWidth ? 'w-full' : ''
      } ${
        isInstalled
          ? 'border-success/30 bg-success/10 text-success'
          : canInstall
          ? 'border-primary bg-primary text-primary-foreground hover:opacity-90'
          : 'border-primary/30 bg-accent text-primary hover:bg-accent/80'
      }`}
    >
      {isInstalled ? (
        <CheckCircle2 className="w-4 h-4" />
      ) : canInstall ? (
        <Download className="w-4 h-4" />
      ) : (
        <Smartphone className="w-4 h-4" />
      )}
      <span>
        {isInstalled
          ? 'Application installée'
          : canInstall
          ? "Installer l'application"
          : "Aide à l'installation"}
      </span>
    </button>
  );
}
