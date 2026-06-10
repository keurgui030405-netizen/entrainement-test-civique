import { motion, AnimatePresence } from 'motion/react';
import { Download, X } from 'lucide-react';
import { Button } from './Button';
import { Card } from './Card';

interface UpdateAvailableModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpdate: () => void;
}

export const UpdateAvailableModal = ({ isOpen, onClose, onUpdate }: UpdateAvailableModalProps) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-6"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="w-full max-w-md"
          >
            <Card padding="lg" className="relative">
              <button
                onClick={onClose}
                className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-lg hover:bg-secondary"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="text-center">
                <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
                  <Download className="w-8 h-8 text-white" />
                </div>
                <h2 className="mb-2">Mise à jour disponible</h2>
                <p className="text-muted-foreground mb-6">
                  Une nouvelle version de l'application est disponible avec des améliorations et de nouvelles questions.
                </p>
                <div className="space-y-3">
                  <Button onClick={onUpdate} fullWidth>
                    Mettre à jour maintenant
                  </Button>
                  <Button onClick={onClose} variant="ghost" fullWidth>
                    Plus tard
                  </Button>
                </div>
              </div>
            </Card>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
