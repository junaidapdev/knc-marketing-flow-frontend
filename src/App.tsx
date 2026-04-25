import { QueryClientProvider } from '@tanstack/react-query';
import { lazy, Suspense, type CSSProperties } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { CommandPalette } from './components/layout/CommandPalette';
import { ErrorBoundary } from './components/layout/ErrorBoundary';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { AuthProvider } from './contexts/AuthContext';
import { createQueryClient } from './lib/queryClient';
import { ROUTES } from './constants/routes';
import { GENERIC_LOADING } from './constants/copy';
import { COLORS, FONTS, FONT_SIZE, SPACING } from './constants/design';
import { Login } from './pages/Login';
import { NotFound } from './pages/NotFound';
import { Today } from './pages/Today';

const CalendarPage = lazy(() => import('./pages/Calendar'));
const PlanWizardPage = lazy(() => import('./pages/PlanWizard'));
const OffersPage = lazy(() => import('./pages/Offers'));
const ShopActivitiesPage = lazy(() => import('./pages/ShopActivities'));
const BudgetPage = lazy(() => import('./pages/Budget'));
const TemplatesPage = lazy(() => import('./pages/Templates'));
const SettingsPage = lazy(() => import('./pages/Settings'));
const MarketingPage = lazy(() => import('./pages/Marketing'));

const queryClient = createQueryClient();

const fallbackStyle: CSSProperties = {
  minHeight: '100vh',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontFamily: FONTS.body,
  fontSize: FONT_SIZE.sm,
  color: COLORS.textMuted,
  padding: SPACING.xl,
  background: COLORS.bg,
};

function RouteFallback(): JSX.Element {
  return <div style={fallbackStyle}>{GENERIC_LOADING}</div>;
}

function withShell(element: JSX.Element): JSX.Element {
  return (
    <ProtectedRoute>
      <Suspense fallback={<RouteFallback />}>{element}</Suspense>
    </ProtectedRoute>
  );
}

export function App(): JSX.Element {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <AuthProvider>
            <CommandPalette />
            <Routes>
              <Route path={ROUTES.LOGIN} element={<Login />} />
              <Route path={ROUTES.HOME} element={withShell(<Today />)} />
              <Route path={ROUTES.CALENDAR} element={withShell(<CalendarPage />)} />
              <Route path={ROUTES.PLAN_NEW} element={withShell(<PlanWizardPage />)} />
              <Route path={ROUTES.OFFERS} element={withShell(<OffersPage />)} />
              <Route path={ROUTES.SHOP_ACTIVITIES} element={withShell(<ShopActivitiesPage />)} />
              <Route path={ROUTES.BUDGET} element={withShell(<BudgetPage />)} />
              <Route path={ROUTES.TEMPLATES} element={withShell(<TemplatesPage />)} />
              <Route path={ROUTES.SETTINGS} element={withShell(<SettingsPage />)} />
              <Route path={ROUTES.MARKETING} element={withShell(<MarketingPage />)} />
              <Route path={ROUTES.NOT_FOUND} element={<NotFound />} />
            </Routes>
          </AuthProvider>
        </BrowserRouter>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
