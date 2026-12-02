import { ArrowRight, KeyRound, Lock, LogIn, ShieldCheck, Sparkles } from 'lucide-react';
import { MotionConfig } from 'motion/react';
import { AuthPortalModal } from './components/focus-ui/AuthPortalModal';
import { AppSplashOverlay } from './components/pwa/PWAControls';
import { ActivityView } from './components/views/ActivityView';
import { AdminControlCenterView } from './components/views/AdminControlCenterView';
import { CustomerLoyaltyView } from './components/views/CustomerLoyaltyView';
import { FocusSessionView } from './components/views/FocusSessionView';
import { HomeDashboardView } from './components/views/HomeDashboardView';
import { LandingOverview } from './components/views/LandingOverview';
import { PricingView } from './components/views/PricingView';
import { ProfileView } from './components/views/ProfileView';
import { RewardsStoreView } from './components/views/RewardsStoreView';
import { SubscriptionManagementView } from './components/views/SubscriptionManagementView';
import { SuperAdminView } from './components/views/SuperAdminView';
import { TeacherDashboardView } from './components/views/TeacherDashboardView';
import { type AuthModalTab, FocusAppProvider, useFocusApp } from './context/FocusAppContext';
import { ThemeProvider } from './context/ThemeContext';
import { APP_EXTENDED_COPY } from './i18n/appCopy';
import { ENTERPRISE_COPY } from './i18n/enterpriseCopy';
import { localizeApiError } from './i18n/entityLocalizer';
import { I18nProvider, useI18n } from './i18n/I18nContext';
import { WorkModule } from './modules/work/WorkModule';
import { PlatformShell } from './platform/components/PlatformShell';
import { getActivePlatformSection } from './platform/routing/routes';
import { useBrowserRouter } from './platform/routing/useBrowserRouter';

function NotFoundView({
  pathname,
  onReturnOverview,
}: {
  pathname: string;
  onReturnOverview: () => void;
}) {
  const { t } = useI18n();
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="luxury-card rounded-2xl p-6 sm:p-8">
        <p className="font-mono text-xs text-slate-500 dark:text-[#A3A3A3]">{pathname}</p>
        <h1 className="font-display mt-2 text-2xl font-bold tracking-tight text-slate-950 dark:text-[#FFFFFF]">
          {t.common.pageNotFoundTitle}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-[#A3A3A3]">
          {t.common.pageNotFoundDescription}
        </p>
        <button
          type="button"
          onClick={onReturnOverview}
          className="btn-gold-luxury mt-6 inline-flex min-h-[44px] items-center justify-center rounded-xl px-5 py-2.5 text-sm"
        >
          {t.common.returnToOverview}
        </button>
      </div>
    </div>
  );
}

function OrgAccessBlockedGate({
  blocked,
  onSignOut,
}: {
  blocked: { readonly code: string; readonly message: string };
  onSignOut: () => void;
}) {
  const { locale } = useI18n();
  const ext = APP_EXTENDED_COPY[locale];
  return (
    <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="luxury-card rounded-2xl !border-rose-400/50 p-8 text-center dark:!border-rose-900/60">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400">
          <Lock className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="font-display mt-4 text-2xl font-bold tracking-tight text-slate-950 dark:text-[#FFFFFF]">
          {ext.subscriptions.blockedScreenTitle}
        </h1>
        <p className="mt-2 text-sm font-semibold text-rose-700 dark:text-rose-400">
          {localizeApiError(blocked.message, locale)}
        </p>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-[#A3A3A3]">
          {ext.subscriptions.blockedScreenSubtitle}
        </p>
        <p className="mt-1 text-xs text-slate-500 dark:text-[#A3A3A3]">
          {ext.subscriptions.blockedScreenHelp}
        </p>
        <button
          type="button"
          onClick={onSignOut}
          className="btn-gold-luxury mt-6 inline-flex min-h-[44px] items-center justify-center rounded-xl px-5 py-2.5 text-sm"
        >
          {ext.subscriptions.blockedSignOutBtn}
        </button>
      </div>
    </div>
  );
}

function UnauthenticatedWorkspaceGate({
  setupRequired,
  trialEnabled,
  onOpenAuth,
  onReturnOverview,
}: {
  setupRequired: boolean;
  trialEnabled: boolean;
  onOpenAuth: (tab: AuthModalTab) => void;
  onReturnOverview: () => void;
}) {
  const { locale } = useI18n();
  const ent = ENTERPRISE_COPY[locale];
  const isHe = locale === 'he';
  return (
    <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="luxury-card-gold rounded-2xl p-8 text-center">
        <div className="orb-gold-luxury mx-auto flex h-12 w-12 items-center justify-center rounded-xl">
          <ShieldCheck className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="font-display mt-4 text-2xl font-bold tracking-tight text-slate-950 dark:text-[#FFFFFF]">
          {setupRequired
            ? isHe
              ? 'אתחול ראשוני של FOCUS Rewards'
              : 'Initialize FOCUS Rewards Platform'
            : ent.entryPortal.hubTitle}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-[#A3A3A3]">
          {setupRequired
            ? isHe
              ? 'טרם הוגדר מנהל מערכת. צרו את חשבון הבעלים הראשוני כדי להתחיל לנהל ארגונים וצוותים.'
              : 'No platform owner exists yet. Complete one-time initialization to configure your primary workspace.'
            : ent.entryPortal.hubSubtitle}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {setupRequired ? (
            <button
              type="button"
              onClick={() => onOpenAuth('setup')}
              className="btn-gold-luxury inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 py-2.5 text-sm"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>{isHe ? 'הגדרת מנהל ראשוני' : 'Initial Platform Setup'}</span>
            </button>
          ) : (
            <>
              {trialEnabled && (
                <button
                  type="button"
                  onClick={() => onOpenAuth('trial')}
                  className="btn-gold-luxury inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl px-5 py-2.5 text-sm"
                >
                  <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="whitespace-nowrap">{ent.entryPortal.optionTrialTitle}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => onOpenAuth('owner')}
                className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl border border-[#F5C518]/45 bg-[#D4AF37]/10 px-4 py-2.5 text-sm font-semibold text-[#8B6D1B] hover:bg-[#D4AF37]/20 dark:text-[#FFE26A]"
              >
                <span className="whitespace-nowrap">{ent.entryPortal.optionOwnerTitle}</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenAuth('signin')}
                className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl border border-[#E2DED5] bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 hover:border-[#F5C518] dark:border-white/[0.12] dark:bg-[#141414] dark:text-[#FFFFFF]"
              >
                <LogIn className="h-4 w-4 shrink-0 text-[#8B6D1B] dark:text-[#FFE26A]" aria-hidden="true" />
                <span className="whitespace-nowrap">{isHe ? 'כניסה לחשבון' : 'Sign In'}</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenAuth('code')}
                className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl border border-[#E2DED5] bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 hover:border-[#F5C518] dark:border-white/[0.12] dark:bg-[#141414] dark:text-[#FFFFFF]"
              >
                <KeyRound className="h-4 w-4 shrink-0 text-[#8B6D1B] dark:text-[#FFE26A]" aria-hidden="true" />
                <span className="whitespace-nowrap">{ent.entryPortal.secondaryCodeLink}</span>
              </button>
            </>
          )}
          <button
            type="button"
            onClick={onReturnOverview}
            className="inline-flex min-h-[44px] items-center rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-500 hover:text-slate-950 dark:text-[#A3A3A3] dark:hover:text-[#FFFFFF]"
          >
            {isHe ? 'חזרה לעמוד הראשי' : 'Overview'}
          </button>
        </div>
      </div>
    </div>
  );
}

function TrialStatusBanner({ onUpgrade }: { onUpgrade: () => void }) {
  const { locale } = useI18n();
  const ent = ENTERPRISE_COPY[locale];
  const { subscriptionSummary, workspace, hasAdminPermission } = useFocusApp();

  if (!subscriptionSummary?.isTrial) return null;

  const canUpgrade =
    workspace?.currentUser.role === 'work:owner' ||
    workspace?.currentUser.role === 'work:admin' ||
    hasAdminPermission('manage_settings');

  return (
    <div className="border-b border-[#F5C518]/30 bg-gradient-to-r from-[#1A1508] via-[#101010] to-[#1A1508] px-4 py-2.5 text-xs text-[#FFFFFF] sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-0.5 font-mono text-[11px] font-bold ${
              subscriptionSummary.trialExpired
                ? 'border-rose-500/40 bg-rose-950/50 text-rose-300'
                : 'border-[#F5C518]/50 bg-[#D4AF37]/15 text-[#FFE26A]'
            }`}
          >
            <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>
              {subscriptionSummary.trialExpired
                ? ent.trialBanner.expiredBadge
                : ent.trialBanner.activeBadge}
            </span>
          </span>
          <span className="font-mono font-bold tabular-nums text-[#FFE26A]">
            {subscriptionSummary.daysRemaining} {ent.trialBanner.daysRemainingSuffix}
          </span>
          <span className="hidden text-[#A3A3A3] sm:inline">· {ent.trialBanner.noAutoChargeNote}</span>
        </div>

        {canUpgrade && (
          <button
            type="button"
            onClick={onUpgrade}
            className="btn-gold-luxury inline-flex min-h-[32px] shrink-0 items-center gap-1.5 rounded-lg px-3.5 py-1 text-xs font-bold"
          >
            <span className="whitespace-nowrap">{ent.trialBanner.upgradePlanBtn}</span>
            <ArrowRight className="h-3.5 w-3.5 shrink-0 rtl:rotate-180" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}

function FocusApplication() {
  const { route, navigateTo } = useBrowserRouter();
  const {
    isAuthenticated,
    loading,
    publicBootstrap,
    orgAccessBlocked,
    subscriptionSummary,
    signOut,
    openAuthModal,
    setRequestedAdminTab,
  } = useFocusApp();
  const activeSection = getActivePlatformSection(route);
  const allowPublicSection =
    route.section === 'overview' || route.section === 'pricing';
  const showTrialBanner =
    isAuthenticated &&
    Boolean(subscriptionSummary?.isTrial) &&
    route.section !== 'overview' &&
    route.section !== 'pricing';

  return (
    <>
      <AppSplashOverlay />
      <PlatformShell
        activeSection={activeSection}
        onNavigate={(section) => navigateTo(section)}
      >
        {showTrialBanner && (
          <TrialStatusBanner
            onUpgrade={() => {
              setRequestedAdminTab('subscription');
              navigateTo('admin');
            }}
          />
        )}
        {orgAccessBlocked && !allowPublicSection ? (
          <OrgAccessBlockedGate
            blocked={orgAccessBlocked}
            onSignOut={() => {
              signOut();
              openAuthModal('signin');
            }}
          />
        ) : !isAuthenticated && !loading && !allowPublicSection && route.section !== 'not_found' ? (
          <UnauthenticatedWorkspaceGate
            setupRequired={Boolean(publicBootstrap?.setupRequired)}
            trialEnabled={publicBootstrap?.trialEnabled !== false}
            onOpenAuth={(tab) => openAuthModal(tab)}
            onReturnOverview={() => navigateTo('overview')}
          />
        ) : (
          <>
            {route.section === 'overview' && (
              <LandingOverview onSelectProduct={(section) => navigateTo(section)} />
            )}
            {route.section === 'home' && (
              <HomeDashboardView onNavigate={(section) => navigateTo(section)} />
            )}
            {route.section === 'focus' && (
              <FocusSessionView onNavigate={(section) => navigateTo(section)} />
            )}
            {(route.section === 'activity' || route.section === 'tasks') && (
              <ActivityView onNavigate={(section) => navigateTo(section)} />
            )}
            {route.section === 'rewards' && (
              <RewardsStoreView onNavigate={(section) => navigateTo(section)} />
            )}
            {route.section === 'profile' && (
              <ProfileView onNavigate={(section) => navigateTo(section)} />
            )}
            {(route.section === 'teams' || route.section === 'teacher') && (
              <TeacherDashboardView />
            )}
            {route.section === 'loyalty' && (
              <CustomerLoyaltyView onNavigate={(section) => navigateTo(section)} />
            )}
            {route.section === 'admin' && <AdminControlCenterView />}
            {route.section === 'super-admin' && (
              <SuperAdminView onNavigate={(section) => navigateTo(section)} />
            )}
            {route.section === 'subscriptions' && <SubscriptionManagementView />}
            {route.section === 'pricing' && <PricingView />}
            {route.section === 'work' && (
              <WorkModule
                activePage={route.page}
                onSelectPage={(page) => navigateTo('work', page)}
                onNavigatePlatform={(section) => navigateTo(section)}
              />
            )}
            {route.section === 'not_found' && (
              <NotFoundView
                pathname={route.pathname}
                onReturnOverview={() => navigateTo('overview')}
              />
            )}
          </>
        )}
      </PlatformShell>
      <AuthPortalModal onNavigate={(section) => navigateTo(section)} />
    </>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <I18nProvider>
          <FocusAppProvider>
            <FocusApplication />
          </FocusAppProvider>
        </I18nProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}
