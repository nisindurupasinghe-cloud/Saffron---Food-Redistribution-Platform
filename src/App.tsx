import React, { useEffect, useState } from 'react';
import {
  AccessibilitySettings,
  Language,
  Role,
  ScreenId,
  SurplusListing,
} from './types';
import { INITIAL_LISTING, MOCK_VOLUNTEERS } from './data/mockData';
import { evaluateSmartMatch } from './engines/smartMatch';
import { AppShell } from './components/AppShell';
import { SplashScreen } from './components/SplashScreen';
import { RoleHomePage } from './components/RoleHomePage';
import { OnboardingScreens } from './screens/OnboardingScreens';
import { DonorScreens } from './screens/DonorScreens';
import { VolunteerScreens } from './screens/VolunteerScreens';
import { RecipientScreens } from './screens/RecipientScreens';
import { HubScreens } from './screens/HubScreens';
import { ImpactAndRulesScreens } from './screens/ImpactAndRulesScreens';

const getInitialDarkMode = (): boolean => {
  try {
    return window.localStorage.getItem('saffron_dark_mode') === 'true';
  } catch {
    return false;
  }
};

const DEFAULT_ACCESSIBILITY: AccessibilitySettings = {
  language: 'en',
  darkMode: false,
  lowDataMode: false,
  largeText: false,
  highContrast: false,
  offlineQueuePending: false,
  voiceAssistActive: false,
};

const ROLE_DEFAULT_SCREEN: Record<Role, ScreenId> = {
  volunteer: 'volunteer_match',
  donor: 'donor_post',
  recipient: 'recipient_table',
  hub: 'hub_incoming',
};

export function App() {
  const [view, setView] = useState<'splash' | 'home' | 'app'>('splash');
  const [role, setRole] = useState<Role>('volunteer');
  const [screen, setScreen] = useState<ScreenId>('volunteer_match');
  const [listing, setListing] = useState<SurplusListing>(INITIAL_LISTING);
  const [accessibility, setAccessibility] = useState<AccessibilitySettings>(() => ({
    ...DEFAULT_ACCESSIBILITY,
    darkMode: getInitialDarkMode(),
  }));
  const [toast, setToast] = useState<string | null>(null);

  // Sync dark mode class on <html> once inside the app workspace and persist preference
  useEffect(() => {
    const isDark = view === 'app' && accessibility.darkMode && !accessibility.highContrast;
    document.documentElement.classList.toggle('dark', isDark);
    try {
      window.localStorage.setItem('saffron_dark_mode', String(accessibility.darkMode));
    } catch {
      // ignore storage errors
    }
  }, [view, accessibility.darkMode, accessibility.highContrast]);

  // Live Rescue Window countdown tick
  useEffect(() => {
    const activeStages = ['posted', 'matched', 'picked_up'];
    if (!activeStages.includes(listing.stage)) return;

    const timer = window.setInterval(() => {
      setListing((prev) => ({
        ...prev,
        countdownSeconds: Math.max(0, prev.countdownSeconds - 1),
      }));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [listing.stage]);

  // Auto-dismiss toast
  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(id);
  }, [toast]);

  const showToast = (msg: string) => setToast(msg);

  const handleSelectRole = (nextRole: Role) => {
    setRole(nextRole);
    setScreen(ROLE_DEFAULT_SCREEN[nextRole]);
  };

  const handleNavigate = (nextScreen: ScreenId, roleOverride?: Role) => {
    if (roleOverride) setRole(roleOverride);
    setScreen(nextScreen);
  };

  const handleToggleAccessibility = (key: keyof AccessibilitySettings) => {
    setAccessibility((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleChangeLanguage = (language: Language) => {
    setAccessibility((prev) => ({ ...prev, language }));
  };

  const handleResetDemo = () => {
    setListing(INITIAL_LISTING);
    setAccessibility((prev) => ({ ...DEFAULT_ACCESSIBILITY, darkMode: prev.darkMode }));
    setRole('volunteer');
    setScreen('volunteer_match');
    showToast('Moratuwa Rescue Window scenario reset.');
  };

  const matchResults = evaluateSmartMatch(listing, MOCK_VOLUNTEERS, true);
  const kasunMatch =
    matchResults.find((m) => m.candidate.id === 'vol-kasun') || matchResults[0];

  const renderScreen = () => {
    if (screen === 'welcome' || screen === 'otp_join' || screen === 'safety_lesson') {
      return (
        <OnboardingScreens
          screen={screen}
          role={role}
          accessibility={accessibility}
          onSelectRole={setRole}
          onChangeLanguage={handleChangeLanguage}
          onToggleLowData={() => handleToggleAccessibility('lowDataMode')}
          onNavigate={(s) => handleNavigate(s)}
        />
      );
    }

    if (
      screen === 'donor_home' ||
      screen === 'donor_post' ||
      screen === 'donor_tracker' ||
      screen === 'donor_impact'
    ) {
      return (
        <DonorScreens
          screen={screen}
          listing={listing}
          accessibility={accessibility}
          onPublishListing={(patch) => {
            setListing((prev) => ({ ...prev, ...patch }));
            showToast('Rescue Window started! Smart Match sent to nearby volunteers.');
          }}
          onNavigate={(s) => handleNavigate(s, 'donor')}
        />
      );
    }

    if (
      screen === 'volunteer_home' ||
      screen === 'volunteer_match' ||
      screen === 'volunteer_route' ||
      screen === 'volunteer_pickup'
    ) {
      return (
        <VolunteerScreens
          screen={screen}
          listing={listing}
          kasunMatch={kasunMatch}
          accessibility={accessibility}
          onAcceptRescue={() => {
            setListing((prev) => ({ ...prev, stage: 'matched' }));
            showToast("Rescue accepted! Chamari's Bakery sees your 4-min ETA.");
          }}
          onReleaseRescue={() => {
            setListing((prev) => ({ ...prev, stage: 'posted' }));
            showToast('Released safely. Streak protected & next volunteer notified.');
          }}
          onCompletePickup={() => {
            setListing((prev) => ({
              ...prev,
              stage: 'picked_up',
              proofPhotoTaken: true,
            }));
            showToast('Pickup proof logged! Sevana Hall sees you arriving ~8:27 PM.');
          }}
          onReportIssue={(reason) => {
            setListing((prev) => ({ ...prev, stage: 'flagged', flaggedReason: reason }));
            showToast('Issue reported. Listing paused safely for review.');
          }}
          onNavigate={(s) => handleNavigate(s, s === 'hub_incoming' ? 'hub' : 'volunteer')}
        />
      );
    }

    if (
      screen === 'recipient_table' ||
      screen === 'recipient_code' ||
      screen === 'recipient_sms'
    ) {
      return (
        <RecipientScreens
          screen={screen}
          listing={listing}
          accessibility={accessibility}
          onReserveMeal={() => {
            setListing((prev) => ({ ...prev, reservedByRecipient: true }));
            showToast('Meal reserved! Private code 4721 ready.');
          }}
          onSendThankYou={() => {
            setListing((prev) => ({ ...prev, thankYouSent: true }));
            showToast('Anonymous thank-you delivered to kitchen.');
          }}
          onReportIssue={(reason) => {
            setListing((prev) => ({ ...prev, stage: 'flagged', flaggedReason: reason }));
            showToast('Safety issue reported. Listing paused.');
          }}
          onNavigate={(s) => handleNavigate(s, 'recipient')}
        />
      );
    }

    if (screen === 'hub_incoming' || screen === 'hub_complete') {
      return (
        <HubScreens
          screen={screen}
          listing={listing}
          accessibility={accessibility}
          onConfirmHubHandover={() => {
            setListing((prev) => ({ ...prev, stage: 'at_hub' }));
            showToast('Handover verified! Donor & Volunteer updated instantly.');
          }}
          onCompleteCollection={() => {
            setListing((prev) => ({ ...prev, stage: 'completed' }));
            showToast('Collection verified! Meal rescued safely.');
          }}
          onReportIssue={(reason) => {
            setListing((prev) => ({ ...prev, stage: 'flagged', flaggedReason: reason }));
            showToast('Handover issue flagged. Listing paused.');
          }}
          onNavigate={(s) => handleNavigate(s, 'hub')}
        />
      );
    }

    return (
      <ImpactAndRulesScreens
        screen={screen}
        listing={listing}
        accessibility={accessibility}
      />
    );
  };

  if (view === 'splash') {
    return <SplashScreen onEnter={() => setView('home')} />;
  }

  if (view === 'home') {
    return (
      <RoleHomePage
        language={accessibility.language}
        onChangeLanguage={handleChangeLanguage}
        onSelectRoleAndEnter={(selectedRole) => {
          handleSelectRole(selectedRole);
          setView('app');
        }}
      />
    );
  }

  return (
    <div className="animate-app-enter">
      <AppShell
        role={role}
        screen={screen}
        stage={listing.stage}
        accessibility={accessibility}
        onSelectRole={handleSelectRole}
        onNavigate={handleNavigate}
        onGoHome={() => setView('home')}
        onChangeLanguage={handleChangeLanguage}
        onToggleAccessibility={handleToggleAccessibility}
        onResetDemo={handleResetDemo}
      >
        {toast && (
          <div className="rounded-2xl bg-stone-900 dark:bg-stone-800 dark:border dark:border-stone-700 text-white px-4 py-2.5 text-xs font-semibold shadow-md animate-app-enter">
            {toast}
          </div>
        )}
        <div key={screen} className="animate-app-enter">
          {renderScreen()}
        </div>
      </AppShell>
    </div>
  );
}

export default App;
