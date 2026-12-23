import { useEffect, useRef, useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { Role, ScreenId } from './types';
import { APP_ENV } from './config/env';
import { ROLE_HOME_ROUTE, ROUTES, SCREEN_TO_ROUTE, routeToScreenAndRole } from './config/routes';
import { useRescueStore } from './hooks/useRescueStore';
import { useAuth } from './context/AuthContext';
import { urlHasAuthCallback } from './services/authService';
import { AppShell } from './components/AppShell';
import { ProtectedRoute } from './components/ProtectedRoute';
import { SplashScreen } from './components/SplashScreen';
import { RoleHomePage } from './components/RoleHomePage';
import { AuthPage } from './pages/AuthPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { AdminPage } from './pages/AdminPage';
import { DonorScreens } from './screens/DonorScreens';
import { VolunteerScreens } from './screens/VolunteerScreens';
import { RecipientScreens } from './screens/RecipientScreens';
import { HubScreens } from './screens/HubScreens';
import { ImpactAndRulesScreens } from './screens/ImpactAndRulesScreens';
import { DbProfile } from './types/database';

export function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const { profile, loading, authError, isAuthenticated, isSupabaseAuth, signOut } = useAuth();
  const [hadAuthCallback] = useState(() => urlHasAuthCallback());
  const handledCallbackRef = useRef(false);
  const currentMeta = routeToScreenAndRole(location.pathname);
  const isWorkspaceRoute = currentMeta !== null;
  const isStandaloneDarkRoute =
    location.pathname === ROUTES.auth ||
    location.pathname === ROUTES.onboarding ||
    location.pathname === ROUTES.admin;

  const {
    listing,
    accessibility,
    toast,
    busy,
    isOnline,
    queuedCount,
    kasunMatch,
    toggleAccessibility,
    changeLanguage,
    showToast,
    syncNow,
    actions,
  } = useRescueStore(isWorkspaceRoute || isStandaloneDarkRoute);

  const handleSelectRole = (nextRole: Role) => {
    navigate(ROLE_HOME_ROUTE[nextRole]);
  };

  const handleRoleFromHome = (nextRole: Role) => {
    // Production: Recipient stays frictionless; Donor/Volunteer/Hub go via Auth first
    if (APP_ENV.isProduction && nextRole !== 'recipient' && !isAuthenticated) {
      navigate(ROUTES.auth, { state: { role: nextRole } });
      return;
    }
    navigate(ROLE_HOME_ROUTE[nextRole]);
  };

  const handleAuthSuccess = (signedInProfile: DbProfile, replace = false) => {
    const incomplete =
      !signedInProfile.consent_accepted_at ||
      (signedInProfile.role === 'volunteer' && !signedInProfile.safety_lesson_completed_at);
    if (incomplete) {
      navigate(ROUTES.onboarding, { replace });
      return;
    }
    if (signedInProfile.role === 'admin') {
      navigate(ROUTES.admin, { replace });
      return;
    }
    navigate(ROLE_HOME_ROUTE[signedInProfile.role], { replace });
  };

  // If Supabase redirects a Magic Link back to Site URL (/ or /home), handle it smoothly
  useEffect(() => {
    if (!isSupabaseAuth || loading || handledCallbackRef.current) return;
    const onEntryRoute =
      location.pathname === ROUTES.splash || location.pathname === ROUTES.home;
    if (!onEntryRoute) return;

    if (authError) {
      handledCallbackRef.current = true;
      navigate(ROUTES.auth, { replace: true });
      return;
    }

    if (hadAuthCallback && profile) {
      handledCallbackRef.current = true;
      handleAuthSuccess(profile, true);
    }
  }, [isSupabaseAuth, loading, authError, hadAuthCallback, profile, location.pathname]);

  const handleOnboardingComplete = (profile: DbProfile) => {
    if (profile.role === 'admin') {
      navigate(ROUTES.admin);
      return;
    }
    navigate(ROLE_HOME_ROUTE[profile.role]);
  };

  const handleSignOut = async () => {
    await signOut();
    navigate(ROUTES.home);
  };

  const handleNavigateScreen = (nextScreen: ScreenId, roleOverride?: Role) => {
    if (roleOverride && nextScreen === 'welcome') {
      navigate(ROUTES.home);
      return;
    }
    navigate(SCREEN_TO_ROUTE[nextScreen]);
  };

  const handleResetDemo = () => {
    actions.resetDemo();
    navigate(ROUTES.volunteer);
  };

  const wrapInShell = (role: Role, screen: ScreenId, content: React.ReactNode) => (
    <div className="animate-app-enter">
      <AppShell
        role={role}
        screen={screen}
        stage={listing.stage}
        accessibility={accessibility}
        isAuthenticated={isAuthenticated}
        isOnline={isOnline}
        queuedCount={queuedCount}
        onSyncNow={() => {
          syncNow().catch(() => {});
        }}
        onSignOut={handleSignOut}
        onSelectRole={handleSelectRole}
        onNavigate={handleNavigateScreen}
        onGoHome={() => navigate(ROUTES.home)}
        onChangeLanguage={changeLanguage}
        onToggleAccessibility={toggleAccessibility}
        onResetDemo={handleResetDemo}
      >
        {toast && (
          <div className="rounded-2xl bg-stone-900 dark:bg-stone-800 dark:border dark:border-stone-700 text-white px-4 py-2.5 text-xs font-semibold shadow-md animate-app-enter">
            {toast}
          </div>
        )}
        <div key={screen} className="animate-app-enter">
          {content}
        </div>
      </AppShell>
    </div>
  );

  const donorView = (screen: 'donor_post' | 'donor_tracker' | 'donor_impact') => (
    <ProtectedRoute allowedRoles={['donor', 'admin']}>
      {wrapInShell(
        'donor',
        screen,
        <DonorScreens
          screen={screen}
          listing={listing}
          accessibility={accessibility}
          busy={busy}
          onPublishListing={actions.publishListing}
          onError={(msg) => showToast(`Error: ${msg}`)}
          onNavigate={(s) => handleNavigateScreen(s, 'donor')}
        />
      )}
    </ProtectedRoute>
  );

  const volunteerView = (screen: 'volunteer_match' | 'volunteer_pickup') => (
    <ProtectedRoute allowedRoles={['volunteer', 'admin']}>
      {wrapInShell(
        'volunteer',
        screen,
        <VolunteerScreens
          screen={screen}
          listing={listing}
          kasunMatch={kasunMatch}
          accessibility={accessibility}
          busy={busy}
          onAcceptRescue={actions.acceptRescue}
          onReleaseRescue={actions.releaseRescue}
          onCompletePickup={actions.completePickup}
          onReportIssue={actions.reportIssue}
          onError={(msg) => showToast(`Error: ${msg}`)}
          onNavigate={(s) => handleNavigateScreen(s, s === 'hub_incoming' ? 'hub' : 'volunteer')}
        />
      )}
    </ProtectedRoute>
  );

  const recipientView = (screen: 'recipient_table' | 'recipient_code' | 'recipient_sms') =>
    wrapInShell(
      'recipient',
      screen,
      <RecipientScreens
        screen={screen}
        listing={listing}
        accessibility={accessibility}
        busy={busy}
        onReserveMeal={actions.reserveMeal}
        onSendThankYou={actions.sendThankYou}
        onReportIssue={actions.reportIssue}
        onNavigate={(s) => handleNavigateScreen(s, 'recipient')}
      />
    );

  const hubView = (screen: 'hub_incoming' | 'hub_complete') => (
    <ProtectedRoute allowedRoles={['hub', 'admin']}>
      {wrapInShell(
        'hub',
        screen,
        <HubScreens
          screen={screen}
          listing={listing}
          accessibility={accessibility}
          busy={busy}
          onConfirmHubHandover={actions.confirmHubHandover}
          onCompleteCollection={actions.completeCollection}
          onReportIssue={actions.reportIssue}
          onNavigate={(s) => handleNavigateScreen(s, 'hub')}
        />
      )}
    </ProtectedRoute>
  );

  const impactOrRulesView = (screen: 'volunteer_impact' | 'match_inspector') => (
    <ProtectedRoute allowedRoles={['volunteer', 'admin']}>
      {wrapInShell(
        'volunteer',
        screen,
        <ImpactAndRulesScreens
          screen={screen}
          listing={listing}
          accessibility={accessibility}
        />
      )}
    </ProtectedRoute>
  );

  const authInitialRole =
    (location.state as { role?: Role } | null)?.role ?? 'volunteer';

  return (
    <Routes>
      <Route path={ROUTES.splash} element={<SplashScreen onEnter={() => navigate(ROUTES.home)} />} />
      <Route
        path={ROUTES.home}
        element={
          <RoleHomePage
            language={accessibility.language}
            isAuthenticated={isAuthenticated}
            authLoading={loading}
            onChangeLanguage={changeLanguage}
            onSelectRoleAndEnter={handleRoleFromHome}
            onAuthAction={() => {
              if (profile) {
                handleAuthSuccess(profile);
              } else {
                navigate(ROUTES.auth);
              }
            }}
          />
        }
      />
      <Route
        path={ROUTES.auth}
        element={
          <AuthPage
            language={accessibility.language}
            initialRole={authInitialRole}
            onBack={() => navigate(ROUTES.home)}
            onSuccess={handleAuthSuccess}
          />
        }
      />
      <Route
        path={ROUTES.onboarding}
        element={
          <OnboardingPage
            language={accessibility.language}
            onChangeLanguage={changeLanguage}
            onBack={() => navigate(ROUTES.home)}
            onComplete={handleOnboardingComplete}
          />
        }
      />
      <Route
        path={ROUTES.admin}
        element={
          <ProtectedRoute allowedRoles={['admin']} requireOnboarding={false}>
            <AdminPage
              stage={listing.stage}
              flaggedReason={listing.flaggedReason}
              onBack={() => navigate(ROUTES.home)}
            />
          </ProtectedRoute>
        }
      />

      {/* Donor */}
      <Route path={ROUTES.donor} element={donorView('donor_post')} />
      <Route path={ROUTES.donorLive} element={donorView('donor_tracker')} />
      <Route path={ROUTES.donorImpact} element={donorView('donor_impact')} />

      {/* Volunteer */}
      <Route path={ROUTES.volunteer} element={volunteerView('volunteer_match')} />
      <Route path={ROUTES.volunteerPickup} element={volunteerView('volunteer_pickup')} />
      <Route path={ROUTES.volunteerImpact} element={impactOrRulesView('volunteer_impact')} />
      <Route path={ROUTES.volunteerMatchRules} element={impactOrRulesView('match_inspector')} />

      {/* Recipient (intentionally open/frictionless for dignity) */}
      <Route path={ROUTES.recipient} element={recipientView('recipient_table')} />
      <Route path={ROUTES.recipientCode} element={recipientView('recipient_code')} />
      <Route path={ROUTES.recipientSms} element={recipientView('recipient_sms')} />

      {/* House Keeper / Hub */}
      <Route path={ROUTES.hub} element={hubView('hub_incoming')} />
      <Route path={ROUTES.hubVerify} element={hubView('hub_complete')} />

      <Route path="*" element={<Navigate to={ROUTES.home} replace />} />
    </Routes>
  );
}

export default App;
