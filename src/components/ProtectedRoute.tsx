import React from 'react';
import { Navigate } from 'react-router-dom';
import { APP_ENV } from '../config/env';
import { ROLE_HOME_ROUTE, ROUTES } from '../config/routes';
import { useAuth } from '../context/AuthContext';
import { DbUserRole } from '../types/database';

interface ProtectedRouteProps {
  allowedRoles: DbUserRole[];
  requireOnboarding?: boolean;
  children: React.ReactElement;
}

/**
 * Enforces authentication, onboarding completion, and role scoping in Production Mode.
 * In Demo Mode, routes stay freely accessible so all roles can be previewed quickly.
 */
export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  allowedRoles,
  requireOnboarding = true,
  children,
}) => {
  const { profile, loading, isAuthenticated, needsOnboarding } = useAuth();

  if (APP_ENV.isDemo) {
    return children;
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF7F2] dark:bg-[#12100E] text-stone-600 dark:text-stone-300 text-sm font-semibold">
        Loading Saffron…
      </div>
    );
  }

  if (!isAuthenticated || !profile) {
    return <Navigate to={ROUTES.auth} replace />;
  }

  if (requireOnboarding && needsOnboarding) {
    return <Navigate to={ROUTES.onboarding} replace />;
  }

  if (!allowedRoles.includes(profile.role)) {
    if (profile.role === 'admin') {
      return <Navigate to={ROUTES.admin} replace />;
    }
    return <Navigate to={ROLE_HOME_ROUTE[profile.role]} replace />;
  }

  return children;
};
