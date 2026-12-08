import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useRegisterSW } from 'virtual:pwa-register/react';

import { BottomNav } from './components/ui/BottomNav';
import { OfflineBanner } from './components/ui/OfflineBanner';
import { Sidebar } from './components/ui/Sidebar';
import { UpdateAvailableModal } from './components/ui/UpdateAvailableModal';
import { PWAInstallPrompt } from './components/ui/PWAInstallPrompt';
import { useOnlineStatus } from './hooks/useOnlineStatus';

import { SplashScreen } from './components/screens/SplashScreen';
import { OnboardingScreen } from './components/screens/OnboardingScreen';
import { ObjectiveSelectionScreen } from './components/screens/ObjectiveSelectionScreen';
import { HomeScreen } from './components/screens/HomeScreen';
import { ThemesScreen } from './components/screens/ThemesScreen';
import { ThemeDetailScreen } from './components/screens/ThemeDetailScreen';
import { QuizScreen } from './components/screens/QuizScreen';
import { QuizResultScreen } from './components/screens/QuizResultScreen';
import { ExamModeScreen } from './components/screens/ExamModeScreen';
import { ErrorsScreen } from './components/screens/ErrorsScreen';
import { ProgressionScreen } from './components/screens/ProgressionScreen';
import { FlashcardsScreen } from './components/screens/FlashcardsScreen';
import { SettingsScreen } from './components/screens/SettingsScreen';
import { normalizeObjectiveId, type ObjectiveId } from './lib/questionBank';

type Screen =
  | 'splash'
  | 'onboarding'
  | 'objective-selection'
  | 'home'
  | 'themes'
  | 'theme-detail'
  | 'quiz'
  | 'quiz-result'
  | 'exam'
  | 'errors'
  | 'progression'
  | 'flashcards'
  | 'settings';

interface NavigationState {
  screen: Screen;
  data?: any;
}

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<NavigationState>({ screen: 'splash' });
  const [history, setHistory] = useState<NavigationState[]>([]);
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false);
  const [objective, setObjective] = useState<ObjectiveId>(() =>
    normalizeObjectiveId(localStorage.getItem('userObjective')),
  );
  const isOnline = useOnlineStatus();
  const {
    offlineReady: [offlineReady, setOfflineReady],
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    immediate: true,
  });

  useEffect(() => {
    const hasSeenOnboarding = localStorage.getItem('hasSeenOnboarding');
    if (hasSeenOnboarding) {
      setHasCompletedOnboarding(true);
      setCurrentScreen({ screen: 'home' });
    }
  }, []);

  const navigate = (screen: string, data?: any) => {
    const nextScreen = screen as Screen;
    setHistory([...history, currentScreen]);
    setCurrentScreen({ screen: nextScreen, data });
  };

  const goBack = () => {
    if (history.length > 0) {
      const previous = history[history.length - 1];
      setHistory(history.slice(0, -1));
      setCurrentScreen(previous);
    }
  };

  const handleOnboardingComplete = () => {
    localStorage.setItem('hasSeenOnboarding', 'true');
    setHasCompletedOnboarding(true);
    setCurrentScreen({ screen: 'objective-selection' });
  };

  const handleObjectiveComplete = (objective: string) => {
    if (objective !== 'skip') {
      handleObjectiveChange(normalizeObjectiveId(objective));
    }
    setCurrentScreen({ screen: 'home' });
  };

  const handleObjectiveChange = (nextObjective: ObjectiveId) => {
    localStorage.setItem('userObjective', nextObjective);
    setObjective(nextObjective);
  };

  const handleUpdate = () => {
    updateServiceWorker(true);
  };

  const showNavigation =
    currentScreen.screen !== 'splash' &&
    currentScreen.screen !== 'onboarding' &&
    currentScreen.screen !== 'objective-selection' &&
    currentScreen.screen !== 'exam';

  const renderScreen = () => {
    switch (currentScreen.screen) {
      case 'splash':
        return <SplashScreen onComplete={() => setCurrentScreen({ screen: 'onboarding' })} />;

      case 'onboarding':
        return <OnboardingScreen onComplete={handleOnboardingComplete} />;

      case 'objective-selection':
        return <ObjectiveSelectionScreen onComplete={handleObjectiveComplete} />;

      case 'home':
        return (
          <HomeScreen
            objective={objective}
            onObjectiveChange={handleObjectiveChange}
            onNavigate={navigate}
          />
        );

      case 'themes':
        return <ThemesScreen onNavigate={navigate} onBack={goBack} />;

      case 'theme-detail':
        return <ThemeDetailScreen data={currentScreen.data} onNavigate={navigate} onBack={goBack} />;

      case 'quiz':
        return <QuizScreen data={currentScreen.data} onNavigate={navigate} onBack={goBack} />;

      case 'quiz-result':
        return (
          <QuizResultScreen
            score={currentScreen.data?.score || 8}
            total={currentScreen.data?.total || 10}
            passingScore={currentScreen.data?.passingScore}
            mode={currentScreen.data?.mode}
            objective={currentScreen.data?.objective}
            sessionId={currentScreen.data?.sessionId}
            onNavigate={navigate}
          />
        );

      case 'exam':
        return <ExamModeScreen onNavigate={navigate} onBack={goBack} />;

      case 'errors':
        return <ErrorsScreen onNavigate={navigate} onBack={goBack} />;

      case 'progression':
        return <ProgressionScreen objective={objective} onBack={goBack} />;

      case 'flashcards':
        return <FlashcardsScreen onBack={goBack} />;

      case 'settings':
        return <SettingsScreen onBack={goBack} />;

      default:
        return (
          <HomeScreen
            objective={objective}
            onObjectiveChange={handleObjectiveChange}
            onNavigate={navigate}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <OfflineBanner
        isOnline={isOnline}
        offlineReady={offlineReady}
        onDismissOfflineReady={() => setOfflineReady(false)}
      />
      <PWAInstallPrompt isOnline={isOnline} offlineReady={offlineReady} />

      {showNavigation && (
        <Sidebar
          active={currentScreen.screen}
          objective={objective}
          onObjectiveChange={handleObjectiveChange}
          onNavigate={navigate}
        />
      )}

      <AnimatePresence mode="wait">
        <motion.div
          key={currentScreen.screen}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          {renderScreen()}
        </motion.div>
      </AnimatePresence>

      {showNavigation && <BottomNav active={currentScreen.screen} onNavigate={navigate} />}

      <UpdateAvailableModal
        isOpen={needRefresh}
        onClose={() => setNeedRefresh(false)}
        onUpdate={handleUpdate}
      />
    </div>
  );
}
