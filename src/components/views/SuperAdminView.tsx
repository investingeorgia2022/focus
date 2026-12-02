import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Building2,
  CheckCircle2,
  Copy,
  CreditCard,
  Globe2,
  KeyRound,
  Lock,
  Plus,
  Server,
  Settings,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Unlock,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useFocusApp } from '../../context/FocusAppContext';
import { APP_EXTENDED_COPY } from '../../i18n/appCopy';
import { ENTERPRISE_COPY } from '../../i18n/enterpriseCopy';
import {
  formatLocaleDateTime,
  localizeAuditLog,
  localizeOrganization,
  localizeStatus,
} from '../../i18n/entityLocalizer';
import { useI18n } from '../../i18n/I18nContext';
import type {
  PlatformPlanConfigRecord,
  PlatformSettingsRecord,
  SubscriptionPlanTier,
} from '../../server/types';
import type { InvitationDetails } from '../../services/focusApiClient';
import { getSafeLogoUrl } from '../../shared/safeImageUrl';
import type { PlatformSection } from '../../types/navigation';

type PlatformTab = 'tenants' | 'governance' | 'plansSettings' | 'auditSecurity';

export function SuperAdminView({
  onNavigate,
}: {
  onNavigate: (section: PlatformSection) => void;
}) {
  const { locale } = useI18n();
  const ext = APP_EXTENDED_COPY[locale];
  const ent = ENTERPRISE_COPY[locale];

  const {
    workspace,
    busy,
    error,
    lastErrorCode,
    notice,
    platformControlOverview,
    businessOnboardingInvites,
    stepUpVerifiedUntil,
    selectSuperAdminOrg,
    formatMoney,
    verifyPlatformStepUp,
    loadPlatformControlOverview,
    createSuperAdminInvite,
    updateSuperAdminAccount,
    revokeOrgAdminAccess,
    updatePlatformSettings,
    upsertPlatformPlan,
    createBusinessOnboardingInvite,
    revokeBusinessOnboardingInvite,
    regenerateBusinessOnboardingInvite,
  } = useFocusApp();

  const [tab, setTab] = useState<PlatformTab>('tenants');
  const [stepUpModalOpen, setStepUpModalOpen] = useState(false);
  const [stepUpPasswordInput, setStepUpPasswordInput] = useState('');

  // Invite secondary Super Admin state
  const [newSaName, setNewSaName] = useState('');
  const [newSaEmail, setNewSaEmail] = useState('');
  const [latestSaInvite, setLatestSaInvite] = useState<InvitationDetails | null>(null);
  const [saInviteCopied, setSaInviteCopied] = useState(false);

  // Business onboarding invite state
  const [bizCompanyName, setBizCompanyName] = useState('');
  const [bizOwnerEmail, setBizOwnerEmail] = useState('');
  const [bizPlanTier, setBizPlanTier] = useState<SubscriptionPlanTier>('growth');
  const [bizSeatLimit, setBizSeatLimit] = useState('100');
  const [bizMaxUses, setBizMaxUses] = useState('1');
  const [bizExpiresDays, setBizExpiresDays] = useState('14');
  const [bizNotes, setBizNotes] = useState('');
  const [latestBizInvite, setLatestBizInvite] = useState<{
    code: string;
    token: string;
  } | null>(null);
  const [bizCopiedField, setBizCopiedField] = useState<'code' | 'link' | null>(null);

  // Global Platform Settings state
  const [platformName, setPlatformName] = useState('FOCUS Rewards');
  const [supportEmail, setSupportEmail] = useState('support@focusrewards.com');
  const [allowAdditionalSuperAdmins, setAllowAdditionalSuperAdmins] = useState(true);
  const [requireStepUpForSensitiveActions, setRequireStepUpForSensitiveActions] = useState(true);
  const [defaultSeatLimit, setDefaultSeatLimit] = useState('100');
  const [sessionTtlDays, setSessionTtlDays] = useState('7');
  const [trialEnabled, setTrialEnabled] = useState(true);
  const [defaultTrialDays, setDefaultTrialDays] = useState('14');
  const [trialDefaultPlanTier, setTrialDefaultPlanTier] =
    useState<SubscriptionPlanTier>('growth');
  const [trialSeatLimit, setTrialSeatLimit] = useState('25');
  const [allowManagerToAdminPromotion, setAllowManagerToAdminPromotion] = useState(true);

  // Plan tier draft state
  const [planDrafts, setPlanDrafts] = useState<Record<string, PlatformPlanConfigRecord>>({});

  const overview = workspace?.platformOverview;

  useEffect(() => {
    if (overview) {
      void loadPlatformControlOverview();
    }
  }, [Boolean(overview), loadPlatformControlOverview]);

  useEffect(() => {
    if (lastErrorCode === 'STEP_UP_REQUIRED') {
      setStepUpModalOpen(true);
    }
  }, [lastErrorCode]);

  useEffect(() => {
    const settings: PlatformSettingsRecord | undefined =
      platformControlOverview?.platformSettings ?? overview?.platformSettings;
    if (settings) {
      setPlatformName(settings.platformName);
      setSupportEmail(settings.supportEmail);
      setAllowAdditionalSuperAdmins(settings.allowAdditionalSuperAdmins);
      setRequireStepUpForSensitiveActions(settings.requireStepUpForSensitiveActions);
      setDefaultSeatLimit(String(settings.defaultSeatLimit));
      setSessionTtlDays(String(settings.sessionTtlDays));
      setTrialEnabled(settings.trialEnabled ?? true);
      setDefaultTrialDays(String(settings.defaultTrialDays ?? 14));
      setTrialDefaultPlanTier(settings.trialDefaultPlanTier ?? 'growth');
      setTrialSeatLimit(String(settings.trialSeatLimit ?? 25));
      setAllowManagerToAdminPromotion(settings.allowManagerToAdminPromotion ?? true);
    }
  }, [platformControlOverview?.platformSettings, overview?.platformSettings]);

  useEffect(() => {
    const plans = platformControlOverview?.platformPlans ?? overview?.platformPlans ?? [];
    if (plans.length > 0) {
      const nextDrafts: Record<string, PlatformPlanConfigRecord> = {};
      for (const plan of plans) {
        nextDrafts[plan.tier] = { ...plan };
      }
      setPlanDrafts(nextDrafts);
    }
  }, [platformControlOverview?.platformPlans, overview?.platformPlans]);

  const isStepUpActive = useMemo(() => {
    if (!stepUpVerifiedUntil) return false;
    const ms = Date.parse(stepUpVerifiedUntil);
    return Number.isFinite(ms) && ms > Date.now();
  }, [stepUpVerifiedUntil]);

  if (!workspace || !overview) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="luxury-card rounded-2xl p-8 text-center">
          <Shield className="mx-auto h-10 w-10 text-[#8B6D1B] dark:text-[#FFE26A]" aria-hidden="true" />
          <h1 className="font-display mt-3 text-xl font-bold text-slate-950 dark:text-[#FFFFFF]">
            {ext.superAdmin.permissionTitle}
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-[#A3A3A3]">
            {ext.superAdmin.permissionBody}
          </p>
        </div>
      </div>
    );
  }

  const isRootActor =
    platformControlOverview?.isRootSuperAdmin ??
    Boolean(workspace.currentUser.isRootSuperAdmin);

  const metrics = platformControlOverview?.metrics ?? {
    totalOrganizations: overview.organizations.length,
    activeOrganizations: overview.organizations.filter(
      (o) => o.subscriptionStatus === 'active' || o.subscriptionStatus === 'trialing'
    ).length,
    suspendedOrganizations: overview.organizations.filter(
      (o) => o.subscriptionStatus === 'suspended' || o.accessBlocked
    ).length,
    totalUsers: overview.totalUsers,
    totalFocusMinutes: 0,
    totalSecurityDenials: overview.securityEventsCount ?? 0,
  };

  const superAdmins = platformControlOverview?.superAdmins ?? overview.superAdmins ?? [];
  const pendingInvites = platformControlOverview?.pendingSuperAdminInvites ?? [];
  const platformPlans = platformControlOverview?.platformPlans ?? overview.platformPlans ?? [];
  const auditChain = platformControlOverview?.auditChain ??
    overview.auditIntegrity ?? { valid: true, totalChecked: 0 };
  const securityEvents = platformControlOverview?.recentSecurityEvents ?? [];
  const auditLogs = platformControlOverview?.recentAuditLogs ?? workspace.auditLogs;

  const tenantRows =
    platformControlOverview?.organizations ??
    overview.organizations.map((org) => ({
      organization: org,
      subscription: null,
      totalUsers: 0,
      activeUsers: 0,
      occupiedSeats: 0,
      ownersAndAdmins: [],
    }));

  const handleVerifyStepUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stepUpPasswordInput.trim()) return;
    const ok = await verifyPlatformStepUp(stepUpPasswordInput);
    if (ok) {
      setStepUpPasswordInput('');
      setStepUpModalOpen(false);
    }
  };

  const handleInviteSuperAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSaName.trim() || !newSaEmail.trim()) return;
    const inv = await createSuperAdminInvite({
      displayName: newSaName.trim(),
      email: newSaEmail.trim(),
    });
    if (inv) {
      setLatestSaInvite(inv);
      setSaInviteCopied(false);
      setNewSaName('');
      setNewSaEmail('');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    await updatePlatformSettings({
      platformName: platformName.trim(),
      supportEmail: supportEmail.trim(),
      allowAdditionalSuperAdmins,
      requireStepUpForSensitiveActions,
      defaultSeatLimit: Math.max(1, Number(defaultSeatLimit) || 100),
      sessionTtlDays: Math.max(1, Number(sessionTtlDays) || 7),
      trialEnabled,
      defaultTrialDays: Math.max(1, Math.min(90, Number(defaultTrialDays) || 14)),
      trialDefaultPlanTier,
      trialSeatLimit: Math.max(1, Number(trialSeatLimit) || 25),
      allowManagerToAdminPromotion,
    });
  };

  const handleCreateBusinessInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await createBusinessOnboardingInvite({
      intendedCompanyName: bizCompanyName.trim() || undefined,
      intendedEmail: bizOwnerEmail.trim() || undefined,
      planTier: bizPlanTier,
      seatLimit: Math.max(1, Number(bizSeatLimit) || 100),
      maxUses: Math.max(1, Number(bizMaxUses) || 1),
      expiresInDays: Math.max(1, Number(bizExpiresDays) || 14),
      notes: bizNotes.trim() || undefined,
    });
    if (res) {
      setLatestBizInvite({ code: res.code, token: res.token });
      setBizCopiedField(null);
      setBizCompanyName('');
      setBizOwnerEmail('');
      setBizNotes('');
    }
  };

  const handlePlanDraftChange = (
    tier: SubscriptionPlanTier,
    field: keyof PlatformPlanConfigRecord,
    value: string | boolean
  ) => {
    setPlanDrafts((prev) => {
      const existing = prev[tier];
      if (!existing) return prev;
      return {
        ...prev,
        [tier]: {
          ...existing,
          [field]:
            field === 'monthlyPriceUsd' ||
            field === 'includedSeats' ||
            field === 'perExtraSeatUsd'
              ? Math.max(0, Number(value) || 0)
              : value,
        },
      };
    });
  };

  const tabItems: Array<{ id: PlatformTab; label: string; icon: typeof Globe2 }> = [
    { id: 'tenants', label: ent.platformTabs.tenants, icon: Globe2 },
    { id: 'governance', label: ent.platformTabs.governance, icon: ShieldCheck },
    { id: 'plansSettings', label: ent.platformTabs.plansSettings, icon: Settings },
    { id: 'auditSecurity', label: ent.platformTabs.auditSecurity, icon: Activity },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* Header with Root Protection Status & Step-Up Action */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2DED5] pb-5 dark:border-white/[0.08]">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-semibold text-[#8B6D1B] dark:text-[#FFE26A]">
              {ext.superAdmin.governanceTagline}
            </p>
            {isRootActor && (
              <span className="inline-flex items-center gap-1 rounded-md border border-[#A88932]/50 bg-[#D4AF37]/15 px-2 py-0.5 font-mono text-[10px] font-bold tracking-wide text-[#8B6D1B] dark:border-[#F5C518]/45 dark:bg-[#F5C518]/15 dark:text-[#FFE26A]">
                <ShieldCheck className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>{ent.governance.rootProtectedBadge}</span>
              </span>
            )}
          </div>
          <h1 className="font-display mt-1.5 text-3xl font-bold tracking-tight text-slate-950 dark:text-[#FFFFFF]">
            {ext.superAdmin.heading}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-600 dark:text-[#A3A3A3]">
            {ext.superAdmin.subheading}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setStepUpModalOpen(true)}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-4 text-xs font-semibold transition-all ${
              isStepUpActive
                ? 'border-emerald-400/50 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/40 dark:bg-emerald-500/10 dark:text-emerald-300'
                : 'border-[#A88932]/50 bg-[#D4AF37]/10 text-[#8B6D1B] hover:bg-[#D4AF37]/20 dark:border-[#F5C518]/40 dark:bg-[#171307] dark:text-[#FFE26A]'
            }`}
          >
            {isStepUpActive ? (
              <Unlock className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <KeyRound className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span>{isStepUpActive ? ent.stepUp.badgeVerified : ent.stepUp.verifyBtn}</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('subscriptions')}
            className="btn-gold-luxury inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 text-xs"
          >
            <CreditCard className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{ext.superAdmin.openSubscriptionsBtn}</span>
          </button>
        </div>
      </div>

      {/* Role Authority Banner */}
      <div
        className={`mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-xs ${
          isRootActor
            ? 'border-[#F5C518]/35 bg-[#D4AF37]/10 text-[#8B6D1B] dark:border-[#F5C518]/30 dark:bg-[#171307]/85 dark:text-[#FFE26A]'
            : 'border-[#E2DED5] bg-[#F7F6F2] text-slate-700 dark:border-white/[0.1] dark:bg-[#111111] dark:text-[#A3A3A3]'
        }`}
      >
        <div className="flex items-center gap-2 font-semibold">
          <Shield className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            {isRootActor ? ent.governance.rootActorNote : ent.governance.secondaryReadOnlyNote}
          </span>
        </div>
        {!isStepUpActive && (
          <button
            type="button"
            onClick={() => setStepUpModalOpen(true)}
            className="font-semibold underline underline-offset-2"
          >
            {ent.stepUp.badgeRequired}
          </button>
        )}
      </div>

      {error && (
        <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-200">
          {error}
        </div>
      )}
      {notice && (
        <div className="mt-4 rounded-xl border border-[#F5C518]/35 bg-[#D4AF37]/10 px-4 py-2.5 text-xs font-semibold text-[#8B6D1B] dark:border-[#F5C518]/30 dark:bg-[#171307]/85 dark:text-[#FFE26A]">
          {notice}
        </div>
      )}

      {/* Platform-Wide KPIs */}
      <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="luxury-card rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-[#A3A3A3]">
            <span>{ext.superAdmin.totalOrgs}</span>
            <Globe2 className="h-4 w-4 text-[#8B6D1B] dark:text-[#FFE26A]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-mono text-3xl font-extrabold tabular-nums text-slate-950 dark:text-[#FFFFFF]">
            {metrics.totalOrganizations}
          </p>
        </div>
        <div className="luxury-card rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-[#A3A3A3]">
            <span>{ext.superAdmin.totalUsers}</span>
            <Users className="h-4 w-4 text-[#8B6D1B] dark:text-[#FFE26A]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-mono text-3xl font-extrabold tabular-nums text-slate-950 dark:text-[#FFFFFF]">
            {metrics.totalUsers}
          </p>
        </div>
        <div className="luxury-card rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-[#A3A3A3]">
            <span>{ext.superAdmin.pendingOrders}</span>
            <AlertTriangle
              className="h-4 w-4 text-[#8B6D1B] dark:text-[#FFE26A]"
              aria-hidden="true"
            />
          </div>
          <p className="mt-2 font-mono text-3xl font-extrabold tabular-nums text-slate-950 dark:text-[#FFFFFF]">
            {overview.totalActiveRedemptions}
          </p>
        </div>
        <div className="luxury-card-gold rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-[#E8D59A]">
            <span>{ext.superAdmin.mrrLabel}</span>
            <Shield className="h-4 w-4 text-[#8B6D1B] dark:text-[#FFE26A]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-mono text-3xl font-extrabold tabular-nums text-[#8B6D1B] dark:text-[#FFE26A]">
            {formatMoney(overview.totalMonthlyRecurringRevenue)}
          </p>
        </div>
      </div>

      {/* Platform Control Center Navigation Tabs */}
      <div className="mt-8 flex flex-wrap gap-1.5 border-b border-[#E2DED5] pb-3 dark:border-white/[0.08]">
        {tabItems.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-xl px-4 text-xs font-semibold transition-all ${
                active
                  ? 'btn-gold-luxury'
                  : 'luxury-card text-slate-700 hover:bg-[#F7F6F2] dark:text-[#A3A3A3] dark:hover:border-[#F5C518]/30 dark:hover:text-[#FFFFFF]'
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: Organizations & Tenants */}
      {tab === 'tenants' && (
        <div className="mt-6 space-y-8">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-950 dark:text-[#FFFFFF]">
              {ext.superAdmin.switchContextLabel}
            </h2>
            {tenantRows.length === 0 ? (
              <div className="luxury-card mt-4 rounded-2xl p-10 text-center">
                <Globe2 className="mx-auto h-9 w-9 text-slate-400 dark:text-[#A3A3A3]" aria-hidden="true" />
                <p className="mt-2.5 text-sm font-medium text-slate-600 dark:text-[#A3A3A3]">
                  {ext.superAdmin.emptyOrgs}
                </p>
              </div>
            ) : (
              <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2">
                {tenantRows.map((entry) => {
                  const org = entry.organization;
                  const isSelected = workspace.organization.id === org.id;
                  const localOrg = localizeOrganization(org, locale);
                  const safeLogo = getSafeLogoUrl(org.logoUrl);
                  const isHealthy =
                    org.subscriptionStatus === 'active' || org.subscriptionStatus === 'trialing';
                  return (
                    <div
                      key={org.id}
                      className={`rounded-2xl p-6 transition-all ${
                        isSelected
                          ? 'luxury-card-gold'
                          : 'luxury-card hover:border-[#F5C518]/30'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-center gap-3">
                          {safeLogo ? (
                            <img
                              src={safeLogo}
                              alt={localOrg.name}
                              className="h-11 w-11 shrink-0 rounded-xl border border-[#F5C518]/30 object-cover bg-[#0A0A0A]"
                            />
                          ) : (
                            <div className="orb-gold-luxury flex h-11 w-11 shrink-0 items-center justify-center rounded-xl">
                              <Building2 className="h-5 w-5" aria-hidden="true" />
                            </div>
                          )}
                          <div>
                            <p className="text-xs font-semibold text-[#8B6D1B] dark:text-[#FFE26A]">
                              {ext.superAdmin.domainWork} · {org.currency} · {org.timezone}
                            </p>
                            <h3 className="font-display text-lg font-bold text-slate-950 dark:text-[#FFFFFF]">
                              {localOrg.name}
                            </h3>
                            {org.customSubdomain && (
                              <p dir="ltr" className="font-mono text-[11px] text-slate-500 dark:text-[#A3A3A3]">
                                {org.customSubdomain}.focusrewards.com
                              </p>
                            )}
                          </div>
                        </div>
                        <span className="shrink-0 font-mono text-sm font-bold tabular-nums text-slate-950 dark:text-[#FFFFFF]">
                          {formatMoney(org.monthlyPriceEstimate)} {ext.superAdmin.perMonthShort}
                        </span>
                      </div>

                      <p className="mt-3 text-xs text-slate-600 dark:text-[#A3A3A3]">{localOrg.tagline}</p>

                      <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                        <span
                          className={`font-semibold ${
                            isHealthy
                              ? 'text-[#8B6D1B] dark:text-[#FFE26A]'
                              : 'text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          {localizeStatus(org.subscriptionStatus, locale)}
                        </span>
                        <span aria-hidden="true" className="text-slate-300 dark:text-white/20">·</span>
                        <span className="font-mono tabular-nums text-slate-500 dark:text-[#A3A3A3]">
                          {localOrg.subscriptionPlan}
                        </span>
                        {org.accessBlocked && (
                          <>
                            <span aria-hidden="true" className="text-slate-300 dark:text-white/20">·</span>
                            <span className="inline-flex items-center gap-1 font-semibold text-rose-600 dark:text-rose-400">
                              <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />
                              <span>{ext.subscriptions.blockedBadge}</span>
                            </span>
                          </>
                        )}
                      </div>

                      {/* Organization Owners & Admins Governance List */}
                      <div className="mt-4 border-t border-[#E2DED5] pt-3 dark:border-white/[0.08]">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-[#A3A3A3]">
                          {ent.governance.orgAdminsHeading}
                        </p>
                        {entry.ownersAndAdmins.length === 0 ? (
                          <p className="mt-1.5 text-xs text-slate-500 dark:text-[#A3A3A3]">
                            {ent.governance.noOrgAdmins}
                          </p>
                        ) : (
                          <ul className="mt-2 space-y-2">
                            {entry.ownersAndAdmins.map((adminUser) => (
                              <li
                                key={adminUser.id}
                                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E2DED5] bg-[#F7F6F2]/70 px-3 py-2 text-xs dark:border-white/[0.06] dark:bg-[#0B0B0B]"
                              >
                                <div className="min-w-0">
                                  <p className="truncate font-semibold text-slate-950 dark:text-[#FFFFFF]">
                                    {adminUser.displayName} ·{' '}
                                    <span className="text-[#8B6D1B] dark:text-[#FFE26A]">
                                      {ext.roles[adminUser.role] ?? adminUser.role}
                                    </span>
                                  </p>
                                  <p dir="ltr" className="truncate font-mono text-[11px] text-slate-500 dark:text-[#A3A3A3]">
                                    {adminUser.email}
                                  </p>
                                </div>
                                <div className="flex shrink-0 items-center gap-1.5">
                                  <button
                                    type="button"
                                    disabled={busy}
                                    onClick={() =>
                                      void revokeOrgAdminAccess(org.id, adminUser.id, {
                                        mode: 'demote_to_employee',
                                      })
                                    }
                                    className="rounded-lg border border-[#A88932]/40 bg-[#D4AF37]/10 px-2.5 py-1 text-[11px] font-semibold text-[#8B6D1B] hover:bg-[#D4AF37]/20 disabled:opacity-50 dark:border-[#F5C518]/35 dark:text-[#FFE26A]"
                                  >
                                    {ent.governance.demoteBtn}
                                  </button>
                                  <button
                                    type="button"
                                    disabled={busy}
                                    onClick={() =>
                                      void revokeOrgAdminAccess(org.id, adminUser.id, {
                                        mode: 'suspend',
                                      })
                                    }
                                    className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
                                  >
                                    {ent.governance.suspendAdminBtn}
                                  </button>
                                </div>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5 border-t border-[#E2DED5] pt-4 dark:border-white/[0.08]">
                        <span className="font-mono text-xs font-medium tabular-nums text-slate-500 dark:text-[#A3A3A3]">
                          {ent.governance.occupiedSeatsLabel}: {entry.occupiedSeats}/{org.seatLimit}{' '}
                          {ext.admin.seatsSuffix}
                        </span>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={async () => {
                            await selectSuperAdminOrg(org.id);
                            onNavigate('admin');
                          }}
                          className="btn-gold-luxury min-h-[40px] rounded-xl px-4 text-xs disabled:opacity-60"
                        >
                          {ext.superAdmin.openOrgAdmin}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Commercial & Production Deployment Readiness */}
          <section className="luxury-card rounded-2xl p-6">
            <div className="flex items-center gap-2">
              <Server className="h-4 w-4 text-[#8B6D1B] dark:text-[#FFE26A]" aria-hidden="true" />
              <h2 className="font-display text-base font-bold text-slate-950 dark:text-[#FFFFFF]">
                {ext.admin.commercialReadinessHeading}
              </h2>
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-[#A3A3A3]">
              {ext.admin.commercialReadinessSub}
            </p>
            <div className="mt-4 grid grid-cols-1 divide-y divide-[#E2DED5] border-t border-[#E2DED5] dark:divide-white/[0.08] dark:border-white/[0.08] md:grid-cols-2 lg:grid-cols-3 lg:divide-y-0 lg:gap-4 lg:pt-4">
              {(
                [
                  {
                    title: ext.admin.readinessItems.database,
                    note: ext.admin.readinessItems.databaseNote,
                    status: ext.admin.readinessStatusActiveLocal,
                    tone: 'local',
                  },
                  {
                    title: ext.admin.readinessItems.auth,
                    note: ext.admin.readinessItems.authNote,
                    status: ext.admin.readinessStatusActiveLocal,
                    tone: 'local',
                  },
                  {
                    title: ext.admin.readinessItems.email,
                    note: ext.admin.readinessItems.emailNote,
                    status: ext.admin.readinessStatusNotConfigured,
                    tone: 'pending',
                  },
                  {
                    title: ext.admin.readinessItems.push,
                    note: ext.admin.readinessItems.pushNote,
                    status: ext.admin.readinessStatusBrowserOnly,
                    tone: 'browser',
                  },
                  {
                    title: ext.admin.readinessItems.billing,
                    note: ext.admin.readinessItems.billingNote,
                    status: ext.admin.readinessStatusNotConfigured,
                    tone: 'pending',
                  },
                  {
                    title: ext.admin.readinessItems.backups,
                    note: ext.admin.readinessItems.backupsNote,
                    status: ext.admin.readinessStatusActiveLocal,
                    tone: 'local',
                  },
                ] as const
              ).map((item) => (
                <div
                  key={item.title}
                  className="py-3 lg:border-b lg:border-[#E2DED5] lg:pb-4 lg:dark:border-white/[0.08]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-bold text-slate-950 dark:text-[#FFFFFF]">{item.title}</p>
                    <span
                      className={`shrink-0 text-[11px] font-bold ${
                        item.tone === 'local'
                          ? 'text-[#8B6D1B] dark:text-[#FFE26A]'
                          : item.tone === 'browser'
                          ? 'text-[#8B6D1B] dark:text-[#E8D59A]'
                          : 'text-slate-500 dark:text-[#A3A3A3]'
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-slate-600 dark:text-[#A3A3A3]">
                    {item.note}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: Super Admin Governance */}
      {tab === 'governance' && (
        <div className="mt-6 space-y-6">
          {isRootActor && (
            <form onSubmit={handleInviteSuperAdmin} className="luxury-card rounded-2xl p-6">
              <h2 className="font-display text-base font-bold text-slate-950 dark:text-[#FFFFFF]">
                {ent.governance.inviteTitle}
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-[#A3A3A3]">
                {ent.governance.inviteSubtitle}
              </p>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <input
                  type="text"
                  required
                  minLength={2}
                  value={newSaName}
                  onChange={(e) => setNewSaName(e.target.value)}
                  placeholder={ent.governance.namePlaceholder}
                  className="min-h-[42px] rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3 text-sm text-slate-950 outline-none focus:border-[#F5C518] dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                />
                <input
                  type="email"
                  required
                  dir="ltr"
                  value={newSaEmail}
                  onChange={(e) => setNewSaEmail(e.target.value)}
                  placeholder={ent.governance.emailPlaceholder}
                  className="min-h-[42px] rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3 text-sm text-slate-950 outline-none focus:border-[#F5C518] dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="btn-gold-luxury inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl px-5 text-xs"
                >
                  <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{ent.governance.inviteBtn}</span>
                </button>
              </div>
            </form>
          )}

          {latestSaInvite && (
            <div className="luxury-card-gold flex flex-col justify-between gap-3 rounded-2xl p-4 sm:flex-row sm:items-center">
              <div className="min-w-0 text-xs">
                <p className="font-bold text-slate-950 dark:text-[#FFFFFF]">
                  {ent.governance.inviteIssuedTitle}: {latestSaInvite.email}
                </p>
                <p
                  dir="ltr"
                  className="mt-1 truncate font-mono text-[11px] text-[#8B6D1B] dark:text-[#FFE26A]"
                >
                  {`${typeof window !== 'undefined' ? window.location.origin : ''}/?invite=${latestSaInvite.token}`}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const url = `${window.location.origin}/?invite=${latestSaInvite.token}`;
                    void navigator.clipboard?.writeText(url);
                    setSaInviteCopied(true);
                  }}
                  className="btn-gold-luxury inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-3 text-xs"
                >
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{saInviteCopied ? ent.orgAdmin.copiedNotice : ent.orgAdmin.copyLinkBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setLatestSaInvite(null)}
                  className="rounded p-1.5 text-slate-500 hover:bg-[#F5C518]/20 dark:text-[#A3A3A3]"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}

          <section className="luxury-card rounded-2xl p-6">
            <h2 className="font-display text-base font-bold text-slate-950 dark:text-[#FFFFFF]">
              {ent.governance.superAdminsHeading}
            </h2>
            <ul className="mt-4 divide-y divide-[#E2DED5] dark:divide-white/[0.08]">
              {superAdmins.map((sa) => (
                <li
                  key={sa.id}
                  className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-bold text-slate-950 dark:text-[#FFFFFF]">
                        {sa.displayName}
                      </p>
                      {sa.isRootSuperAdmin && (
                        <span className="inline-flex items-center gap-1 rounded-md border border-[#A88932]/50 bg-[#D4AF37]/15 px-2 py-0.5 font-mono text-[10px] font-bold text-[#8B6D1B] dark:border-[#F5C518]/45 dark:text-[#FFE26A]">
                          <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                          <span>{ent.governance.rootProtectedBadge}</span>
                        </span>
                      )}
                      <span
                        className={`text-xs font-semibold ${
                          sa.status === 'active'
                            ? 'text-[#8B6D1B] dark:text-[#FFE26A]'
                            : sa.status === 'invited'
                            ? 'text-[#A88932] dark:text-[#E8D59A]'
                            : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {localizeStatus(sa.status, locale)}
                      </span>
                    </div>
                    <p dir="ltr" className="mt-0.5 font-mono text-xs text-slate-500 dark:text-[#A3A3A3]">
                      {sa.email}
                    </p>
                  </div>

                  {!sa.isRootSuperAdmin && isRootActor && (
                    <div className="flex flex-wrap items-center gap-2">
                      {sa.status === 'suspended' ? (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            void updateSuperAdminAccount(sa.id, { action: 'reactivate' })
                          }
                          className="btn-gold-luxury min-h-[34px] rounded-lg px-3 text-xs"
                        >
                          {ent.governance.reactivateBtn}
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            void updateSuperAdminAccount(sa.id, { action: 'suspend' })
                          }
                          className="min-h-[34px] rounded-lg border border-[#E2DED5] px-3 text-xs font-semibold text-slate-700 hover:bg-[#F7F6F2] disabled:opacity-50 dark:border-white/[0.12] dark:text-[#A3A3A3] dark:hover:bg-white/[0.06]"
                        >
                          {ent.governance.suspendBtn}
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          void updateSuperAdminAccount(sa.id, { action: 'revoke' })
                        }
                        className="min-h-[34px] rounded-lg border border-rose-200 bg-rose-50 px-3 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
                      >
                        {ent.governance.revokeBtn}
                      </button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </section>

          {pendingInvites.length > 0 && (
            <section className="luxury-card rounded-2xl p-6">
              <h2 className="font-display text-base font-bold text-slate-950 dark:text-[#FFFFFF]">
                {ent.governance.pendingInvitesHeading}
              </h2>
              <ul className="mt-3 divide-y divide-[#E2DED5] dark:divide-white/[0.08]">
                {pendingInvites.map((inv) => (
                  <li
                    key={inv.id}
                    className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-slate-950 dark:text-[#FFFFFF]">
                        {inv.displayName}
                      </p>
                      <p dir="ltr" className="font-mono text-slate-500 dark:text-[#A3A3A3]">
                        {inv.email}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-semibold text-[#8B6D1B] dark:text-[#FFE26A]">
                        {inv.status}
                      </span>
                      <span className="font-mono text-slate-500 dark:text-[#A3A3A3]">
                        {formatLocaleDateTime(inv.expiresAt, locale)}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Platform-Controlled Business Onboarding Invitations (BIZ-) */}
          <section className="luxury-card rounded-2xl p-6">
            <h2 className="font-display text-base font-bold text-slate-950 dark:text-[#FFFFFF]">
              {ent.governance.businessInvitesHeading}
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-[#A3A3A3]">
              {ent.governance.businessInvitesSubtitle}
            </p>

            <form onSubmit={handleCreateBusinessInvite} className="mt-4 space-y-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <input
                  type="text"
                  value={bizCompanyName}
                  onChange={(e) => setBizCompanyName(e.target.value)}
                  placeholder={ent.governance.intendedCompanyPlaceholder}
                  className="min-h-[40px] rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3 text-sm text-slate-950 outline-none focus:border-[#F5C518] dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                />
                <input
                  type="email"
                  dir="ltr"
                  value={bizOwnerEmail}
                  onChange={(e) => setBizOwnerEmail(e.target.value)}
                  placeholder={ent.governance.intendedEmailPlaceholder}
                  className="min-h-[40px] rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3 text-sm text-slate-950 outline-none focus:border-[#F5C518] dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                />
                <select
                  aria-label={ent.governance.planTierLabel}
                  value={bizPlanTier}
                  onChange={(e) => setBizPlanTier(e.target.value as SubscriptionPlanTier)}
                  className="min-h-[40px] rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3 text-xs font-semibold text-slate-950 outline-none focus:border-[#F5C518] dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                >
                  <option value="starter">Starter</option>
                  <option value="growth">Growth</option>
                  <option value="enterprise">Enterprise</option>
                </select>
                <input
                  type="number"
                  min={1}
                  max={10000}
                  aria-label={ent.governance.seatLimitLabel}
                  value={bizSeatLimit}
                  onChange={(e) => setBizSeatLimit(e.target.value)}
                  placeholder={ent.governance.seatLimitLabel}
                  className="min-h-[40px] rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3 font-mono text-sm tabular-nums text-slate-950 outline-none focus:border-[#F5C518] dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 dark:text-[#A3A3A3]">
                    {ent.governance.maxUsesLabel}
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={500}
                    value={bizMaxUses}
                    onChange={(e) => setBizMaxUses(e.target.value)}
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3 font-mono text-sm tabular-nums text-slate-950 outline-none focus:border-[#F5C518] dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 dark:text-[#A3A3A3]">
                    {ent.governance.expiresInDaysLabel}
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={365}
                    value={bizExpiresDays}
                    onChange={(e) => setBizExpiresDays(e.target.value)}
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3 font-mono text-sm tabular-nums text-slate-950 outline-none focus:border-[#F5C518] dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                  />
                </div>
                <div className="sm:col-span-2 flex items-end gap-2">
                  <input
                    type="text"
                    value={bizNotes}
                    onChange={(e) => setBizNotes(e.target.value)}
                    placeholder={ent.governance.notesPlaceholder}
                    className="min-h-[40px] flex-1 rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3 text-sm text-slate-950 outline-none focus:border-[#F5C518] dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                  />
                  <button
                    type="submit"
                    disabled={busy}
                    className="btn-gold-luxury inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl px-4 text-xs disabled:opacity-50"
                  >
                    <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="whitespace-nowrap">{ent.governance.createBusinessInviteBtn}</span>
                  </button>
                </div>
              </div>
            </form>

            {latestBizInvite && (
              <div className="luxury-card-gold mt-4 flex flex-col justify-between gap-3 rounded-2xl p-4 sm:flex-row sm:items-center">
                <div className="min-w-0 text-xs">
                  <p className="font-bold text-slate-950 dark:text-[#FFFFFF]">
                    {ent.governance.issuedBusinessBannerTitle}
                  </p>
                  <p dir="ltr" className="mt-1 font-mono text-sm font-bold text-[#8B6D1B] dark:text-[#FFE26A]">
                    {latestBizInvite.code}
                  </p>
                  <p
                    dir="ltr"
                    className="mt-0.5 truncate font-mono text-[11px] text-slate-600 dark:text-[#A3A3A3]"
                  >
                    {`${typeof window !== 'undefined' ? window.location.origin : ''}/?businessInvite=${latestBizInvite.code}`}
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      void navigator.clipboard?.writeText(latestBizInvite.code);
                      setBizCopiedField('code');
                    }}
                    className="btn-gold-luxury inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-3 text-xs"
                  >
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {bizCopiedField === 'code'
                        ? ent.orgAdmin.copiedNotice
                        : ent.governance.copyCodeBtn}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const url = `${window.location.origin}/?businessInvite=${latestBizInvite.code}`;
                      void navigator.clipboard?.writeText(url);
                      setBizCopiedField('link');
                    }}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#F5C518]/45 bg-[#D4AF37]/10 px-3 text-xs font-semibold text-[#8B6D1B] dark:text-[#FFE26A]"
                  >
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {bizCopiedField === 'link'
                        ? ent.orgAdmin.copiedNotice
                        : ent.governance.copyLinkBtn}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setLatestBizInvite(null)}
                    className="rounded p-1.5 text-slate-500 hover:bg-[#F5C518]/20 dark:text-[#A3A3A3]"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}

            {businessOnboardingInvites.length === 0 ? (
              <p className="mt-4 text-xs text-slate-500 dark:text-[#A3A3A3]">
                {ent.governance.noBusinessInvites}
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {businessOnboardingInvites.map((inv) => (
                  <div
                    key={inv.id}
                    className="rounded-xl border border-[#E2DED5] bg-[#F7F6F2]/70 p-4 dark:border-white/[0.08] dark:bg-[#0A0A0A]"
                  >
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span dir="ltr" className="font-mono text-xs font-bold text-[#8B6D1B] dark:text-[#FFE26A]">
                            {inv.codePreview}
                          </span>
                          <span className="text-xs font-bold text-slate-950 dark:text-[#FFFFFF]">
                            {inv.intendedCompanyName || (inv.planTier ?? 'growth').toUpperCase()}
                          </span>
                          <span className="rounded-md border border-[#F5C518]/35 bg-[#D4AF37]/10 px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-[#8B6D1B] dark:text-[#FFE26A]">
                            {inv.status}
                          </span>
                          <span className="font-mono text-xs tabular-nums text-slate-600 dark:text-[#A3A3A3]">
                            {ent.governance.usesLabel}: {inv.usedCount}/{inv.maxUses}
                          </span>
                        </div>
                        <p className="mt-1 font-mono text-[11px] text-slate-500 dark:text-[#A3A3A3]">
                          {inv.planTier ?? 'growth'} · {inv.seatLimit ?? '-'} seats
                          {inv.intendedEmail ? ` · ${inv.intendedEmail}` : ''} ·{' '}
                          {formatLocaleDateTime(inv.expiresAt, locale)}
                        </p>
                      </div>

                      {inv.status === 'pending' && (
                        <div className="flex shrink-0 flex-wrap items-center gap-2">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={async () => {
                              const next = await regenerateBusinessOnboardingInvite(inv.id);
                              if (next) {
                                setLatestBizInvite({ code: next.code, token: next.token });
                                setBizCopiedField(null);
                              }
                            }}
                            className="min-h-[32px] rounded-lg border border-[#F5C518]/40 bg-[#D4AF37]/10 px-3 text-xs font-semibold text-[#8B6D1B] hover:bg-[#D4AF37]/20 dark:text-[#FFE26A]"
                          >
                            {ent.governance.regenerateBtn}
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void revokeBusinessOnboardingInvite(inv.id)}
                            className="min-h-[32px] rounded-lg border border-rose-200 bg-rose-50 px-3 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
                          >
                            {ent.governance.revokeBtn}
                          </button>
                        </div>
                      )}
                    </div>

                    {inv.redeemedRegistrations.length > 0 && (
                      <div className="mt-3 border-t border-[#E2DED5] pt-2.5 text-xs dark:border-white/[0.08]">
                        <p className="font-semibold text-slate-600 dark:text-[#A3A3A3]">
                          {ent.governance.redeemedByLabel}:
                        </p>
                        <div className="mt-1.5 flex flex-wrap gap-2">
                          {inv.redeemedRegistrations.map((orgEntry) => (
                            <span
                              key={`${inv.id}-${orgEntry.organizationId}`}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-[#F5C518]/30 bg-[#D4AF37]/10 px-2.5 py-1 text-[11px] font-medium text-slate-900 dark:text-[#FFE26A]"
                            >
                              <span>{orgEntry.organizationName}</span>
                              <span dir="ltr" className="font-mono opacity-80">
                                ({orgEntry.ownerEmail})
                              </span>
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 3: Global Plans & Settings */}
      {tab === 'plansSettings' && (
        <div className="mt-6 space-y-6">
          <form onSubmit={handleSaveSettings} className="luxury-card rounded-2xl p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold text-slate-950 dark:text-[#FFFFFF]">
                {ent.plansSettings.settingsHeading}
              </h2>
              {!isRootActor && (
                <span className="text-xs font-semibold text-slate-500 dark:text-[#A3A3A3]">
                  {ent.governance.rootProtectedBadge}
                </span>
              )}
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-[#A3A3A3]">
                  {ent.plansSettings.platformNameLabel}
                </label>
                <input
                  type="text"
                  disabled={!isRootActor || busy}
                  value={platformName}
                  onChange={(e) => setPlatformName(e.target.value)}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3 text-sm text-slate-950 outline-none focus:border-[#F5C518] disabled:opacity-60 dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-[#A3A3A3]">
                  {ent.plansSettings.supportEmailLabel}
                </label>
                <input
                  type="email"
                  dir="ltr"
                  disabled={!isRootActor || busy}
                  value={supportEmail}
                  onChange={(e) => setSupportEmail(e.target.value)}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3 text-sm text-slate-950 outline-none focus:border-[#F5C518] disabled:opacity-60 dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-[#A3A3A3]">
                  {ent.plansSettings.defaultSeatLimitLabel}
                </label>
                <input
                  type="number"
                  min={1}
                  disabled={!isRootActor || busy}
                  value={defaultSeatLimit}
                  onChange={(e) => setDefaultSeatLimit(e.target.value)}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3 font-mono text-sm tabular-nums text-slate-950 outline-none focus:border-[#F5C518] disabled:opacity-60 dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-[#A3A3A3]">
                  {ent.plansSettings.sessionTtlDaysLabel}
                </label>
                <input
                  type="number"
                  min={1}
                  max={90}
                  disabled={!isRootActor || busy}
                  value={sessionTtlDays}
                  onChange={(e) => setSessionTtlDays(e.target.value)}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3 font-mono text-sm tabular-nums text-slate-950 outline-none focus:border-[#F5C518] disabled:opacity-60 dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                />
              </div>
            </div>

            <div className="mt-4 space-y-2.5">
              <label className="flex items-center gap-2.5 text-sm text-slate-800 dark:text-[#A3A3A3]">
                <input
                  type="checkbox"
                  disabled={!isRootActor || busy}
                  checked={allowAdditionalSuperAdmins}
                  onChange={(e) => setAllowAdditionalSuperAdmins(e.target.checked)}
                  className="h-4 w-4 accent-[#F5C518]"
                />
                <span>{ent.plansSettings.allowAdditionalSuperAdminsLabel}</span>
              </label>
              <label className="flex items-center gap-2.5 text-sm text-slate-800 dark:text-[#A3A3A3]">
                <input
                  type="checkbox"
                  disabled={!isRootActor || busy}
                  checked={requireStepUpForSensitiveActions}
                  onChange={(e) => setRequireStepUpForSensitiveActions(e.target.checked)}
                  className="h-4 w-4 accent-[#F5C518]"
                />
                <span>{ent.plansSettings.requireStepUpLabel}</span>
              </label>
              <label className="flex items-center gap-2.5 text-sm text-slate-800 dark:text-[#A3A3A3]">
                <input
                  type="checkbox"
                  disabled={!isRootActor || busy}
                  checked={trialEnabled}
                  onChange={(e) => setTrialEnabled(e.target.checked)}
                  className="h-4 w-4 accent-[#F5C518]"
                />
                <span>{ent.plansSettings.trialEnabledLabel}</span>
              </label>
              <label className="flex items-center gap-2.5 text-sm text-slate-800 dark:text-[#A3A3A3]">
                <input
                  type="checkbox"
                  disabled={!isRootActor || busy}
                  checked={allowManagerToAdminPromotion}
                  onChange={(e) => setAllowManagerToAdminPromotion(e.target.checked)}
                  className="h-4 w-4 accent-[#F5C518]"
                />
                <span>{ent.plansSettings.allowManagerToAdminLabel}</span>
              </label>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 border-t border-[#E2DED5] pt-4 dark:border-white/[0.08] sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-[#A3A3A3]">
                  {ent.plansSettings.defaultTrialDaysLabel}
                </label>
                <input
                  type="number"
                  min={1}
                  max={90}
                  disabled={!isRootActor || busy}
                  value={defaultTrialDays}
                  onChange={(e) => setDefaultTrialDays(e.target.value)}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3 font-mono text-sm tabular-nums text-slate-950 outline-none focus:border-[#F5C518] disabled:opacity-60 dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-[#A3A3A3]">
                  {ent.plansSettings.trialDefaultPlanLabel}
                </label>
                <select
                  disabled={!isRootActor || busy}
                  value={trialDefaultPlanTier}
                  onChange={(e) => setTrialDefaultPlanTier(e.target.value as SubscriptionPlanTier)}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3 text-xs font-semibold text-slate-950 outline-none focus:border-[#F5C518] disabled:opacity-60 dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                >
                  <option value="starter">Starter</option>
                  <option value="growth">Growth</option>
                  <option value="enterprise">Enterprise</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-[#A3A3A3]">
                  {ent.plansSettings.trialSeatLimitLabel}
                </label>
                <input
                  type="number"
                  min={1}
                  max={10000}
                  disabled={!isRootActor || busy}
                  value={trialSeatLimit}
                  onChange={(e) => setTrialSeatLimit(e.target.value)}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3 font-mono text-sm tabular-nums text-slate-950 outline-none focus:border-[#F5C518] disabled:opacity-60 dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                />
              </div>
            </div>

            {isRootActor && (
              <div className="mt-5 flex justify-end">
                <button
                  type="submit"
                  disabled={busy}
                  className="btn-gold-luxury min-h-[40px] rounded-xl px-5 text-xs"
                >
                  {ent.plansSettings.saveSettingsBtn}
                </button>
              </div>
            )}
          </form>

          <section className="space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-950 dark:text-[#FFFFFF]">
              {ent.plansSettings.plansHeading}
            </h2>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {platformPlans.map((plan) => {
                const draft = planDrafts[plan.tier] ?? plan;
                return (
                  <div key={plan.tier} className="luxury-card rounded-2xl p-5">
                    <div className="flex items-center justify-between gap-2 border-b border-[#E2DED5] pb-3 dark:border-white/[0.08]">
                      <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#8B6D1B] dark:text-[#FFE26A]">
                        {plan.tier}
                      </span>
                      <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-[#A3A3A3]">
                        <input
                          type="checkbox"
                          disabled={!isRootActor || busy}
                          checked={draft.active}
                          onChange={(e) =>
                            handlePlanDraftChange(plan.tier, 'active', e.target.checked)
                          }
                          className="h-4 w-4 accent-[#F5C518]"
                        />
                        <span>{ent.plansSettings.planActiveLabel}</span>
                      </label>
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-semibold text-slate-500 dark:text-[#A3A3A3]">
                          {ent.plansSettings.planNameLabel}
                        </label>
                        <input
                          type="text"
                          disabled={!isRootActor || busy}
                          value={draft.name}
                          onChange={(e) =>
                            handlePlanDraftChange(plan.tier, 'name', e.target.value)
                          }
                          className="mt-1 min-h-[38px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3 text-xs font-semibold text-slate-950 outline-none focus:border-[#F5C518] disabled:opacity-60 dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-500 dark:text-[#A3A3A3]">
                          {ent.plansSettings.monthlyPriceLabel}
                        </label>
                        <input
                          type="number"
                          min={0}
                          disabled={!isRootActor || busy}
                          value={draft.monthlyPriceUsd}
                          onChange={(e) =>
                            handlePlanDraftChange(plan.tier, 'monthlyPriceUsd', e.target.value)
                          }
                          className="mt-1 min-h-[38px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3 font-mono text-xs tabular-nums text-slate-950 outline-none focus:border-[#F5C518] disabled:opacity-60 dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-500 dark:text-[#A3A3A3]">
                          {ent.plansSettings.includedSeatsLabel}
                        </label>
                        <input
                          type="number"
                          min={1}
                          disabled={!isRootActor || busy}
                          value={draft.includedSeats}
                          onChange={(e) =>
                            handlePlanDraftChange(plan.tier, 'includedSeats', e.target.value)
                          }
                          className="mt-1 min-h-[38px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3 font-mono text-xs tabular-nums text-slate-950 outline-none focus:border-[#F5C518] disabled:opacity-60 dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-500 dark:text-[#A3A3A3]">
                          {ent.plansSettings.extraSeatPriceLabel}
                        </label>
                        <input
                          type="number"
                          min={0}
                          disabled={!isRootActor || busy}
                          value={draft.perExtraSeatUsd}
                          onChange={(e) =>
                            handlePlanDraftChange(plan.tier, 'perExtraSeatUsd', e.target.value)
                          }
                          className="mt-1 min-h-[38px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3 font-mono text-xs tabular-nums text-slate-950 outline-none focus:border-[#F5C518] disabled:opacity-60 dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                        />
                      </div>
                    </div>

                    {isRootActor && (
                      <div className="mt-4 flex justify-end">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void upsertPlatformPlan(draft)}
                          className="btn-gold-luxury min-h-[36px] rounded-xl px-4 text-xs"
                        >
                          {ent.plansSettings.savePlanBtn}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* TAB 4: Audit & Security */}
      {tab === 'auditSecurity' && (
        <div className="mt-6 space-y-6">
          {/* Hash-Chain Integrity Banner */}
          <div
            className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-5 ${
              auditChain.valid
                ? 'luxury-card-gold'
                : 'border-rose-300 bg-rose-50 dark:border-rose-900/70 dark:bg-rose-950/30'
            }`}
          >
            <div className="flex items-center gap-3">
              {auditChain.valid ? (
                <CheckCircle2
                  className="h-6 w-6 shrink-0 text-[#8B6D1B] dark:text-[#FFE26A]"
                  aria-hidden="true"
                />
              ) : (
                <ShieldAlert className="h-6 w-6 shrink-0 text-rose-600 dark:text-rose-400" aria-hidden="true" />
              )}
              <div>
                <p className="font-display text-sm font-bold text-slate-950 dark:text-[#FFFFFF]">
                  {auditChain.valid
                    ? ent.auditSecurity.chainValidBadge
                    : ent.auditSecurity.chainBrokenBadge}
                </p>
                <p className="mt-0.5 font-mono text-xs text-slate-600 dark:text-[#A3A3A3]">
                  {auditChain.totalChecked} {ent.auditSecurity.entriesCheckedSuffix}
                  {auditChain.brokenAtSequence !== undefined
                    ? ` · #${auditChain.brokenAtSequence}`
                    : ''}
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#A88932]/40 bg-[#D4AF37]/10 px-3 py-1 font-mono text-xs font-bold text-[#8B6D1B] dark:border-[#F5C518]/35 dark:text-[#FFE26A]">
              <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{metrics.totalSecurityDenials}</span>
            </span>
          </div>

          {/* Security Denials & Cross-Tenant Alerts */}
          <section className="luxury-card rounded-2xl p-6">
            <h2 className="font-display text-base font-bold text-slate-950 dark:text-[#FFFFFF]">
              {ent.auditSecurity.securityDenialsHeading}
            </h2>
            {securityEvents.length === 0 ? (
              <p className="mt-4 text-xs text-slate-500 dark:text-[#A3A3A3]">
                {ent.auditSecurity.noSecurityDenials}
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-[#E2DED5] dark:divide-white/[0.08]">
                {securityEvents.map((ev) => {
                  const localAudit = localizeAuditLog(ev, locale);
                  return (
                    <li
                      key={ev.id}
                      className="flex flex-col justify-between gap-1 py-3 sm:flex-row sm:items-center"
                    >
                      <div>
                        <p className="text-xs font-bold text-rose-600 dark:text-rose-400">
                          {localAudit.action} · {ev.actorEmail ?? ev.actorRole}
                        </p>
                        <p className="mt-0.5 text-sm text-slate-800 dark:text-[#FFFFFF]">
                          {localAudit.summary}
                        </p>
                      </div>
                      <span className="shrink-0 font-mono text-xs tabular-nums text-slate-500 dark:text-[#A3A3A3]">
                        {formatLocaleDateTime(ev.createdAt, locale)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {/* Global Audit Stream */}
          <section className="luxury-card rounded-2xl p-6">
            <h2 className="font-display text-base font-bold text-slate-950 dark:text-[#FFFFFF]">
              {ent.auditSecurity.allAuditHeading}
            </h2>
            {auditLogs.length === 0 ? (
              <p className="mt-4 text-xs text-slate-500 dark:text-[#A3A3A3]">
                {ext.superAdmin.emptyAudit}
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-[#E2DED5] dark:divide-white/[0.08]">
                {auditLogs.slice(0, 25).map((log) => {
                  const localAudit = localizeAuditLog(log, locale);
                  const orgRec = overview.organizations.find((o) => o.id === log.organizationId);
                  const orgName = orgRec ? localizeOrganization(orgRec, locale).name : log.organizationId;
                  return (
                    <li
                      key={log.id}
                      className="flex flex-col justify-between gap-1 py-3 sm:flex-row sm:items-center"
                    >
                      <div>
                        <p className="text-xs font-bold text-[#8B6D1B] dark:text-[#FFE26A]">
                          {log.sequence ? `#${log.sequence} · ` : ''}
                          {orgName} · {localAudit.action}
                        </p>
                        <p className="mt-0.5 text-sm text-slate-800 dark:text-[#FFFFFF]">
                          {localAudit.summary}
                        </p>
                      </div>
                      <span className="shrink-0 font-mono text-xs tabular-nums text-slate-500 dark:text-[#A3A3A3]">
                        {formatLocaleDateTime(log.createdAt, locale)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      )}

      {/* Step-Up Password Verification Modal */}
      {stepUpModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setStepUpModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#050505]/85 p-4 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="luxury-card-gold w-full max-w-md rounded-2xl p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="orb-gold-luxury flex h-9 w-9 items-center justify-center rounded-xl">
                  <KeyRound className="h-4 w-4" aria-hidden="true" />
                </div>
                <h2 className="font-display text-lg font-bold text-slate-950 dark:text-[#FFFFFF]">
                  {ent.stepUp.modalTitle}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setStepUpModalOpen(false)}
                className="rounded-lg p-1 text-slate-500 hover:bg-[#F5C518]/20 dark:text-[#A3A3A3]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-[#A3A3A3]">
              {ent.stepUp.modalSubtitle}
            </p>
            <form onSubmit={handleVerifyStepUpSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-[#E8D59A]">
                  {ent.stepUp.passwordLabel}
                </label>
                <input
                  type="password"
                  required
                  autoFocus
                  value={stepUpPasswordInput}
                  onChange={(e) => setStepUpPasswordInput(e.target.value)}
                  placeholder={ent.stepUp.passwordPlaceholder}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3 text-sm text-slate-950 outline-none focus:border-[#F5C518] dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setStepUpModalOpen(false)}
                  className="min-h-[40px] rounded-xl border border-[#E2DED5] px-4 text-xs font-semibold text-slate-700 hover:bg-[#F7F6F2] dark:border-white/[0.12] dark:text-[#A3A3A3] dark:hover:bg-white/[0.06]"
                >
                  {ent.stepUp.cancelBtn}
                </button>
                <button
                  type="submit"
                  disabled={busy || !stepUpPasswordInput.trim()}
                  className="btn-gold-luxury min-h-[40px] rounded-xl px-5 text-xs disabled:opacity-50"
                >
                  {ent.stepUp.submitBtn}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
