import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Building2,
  CheckCircle2,
  Copy,
  CreditCard,
  DollarSign,
  Edit3,
  KeyRound,
  Lock,
  Plus,
  RefreshCw,
  Search,
  Settings,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Ticket,
  Trash2,
  Unlock,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useFocusApp } from '../../context/FocusAppContext';
import { APP_EXTENDED_COPY } from '../../i18n/appCopy';
import {
  formatLocaleDateTime,
  localizeAuditLog,
  localizeOrganization,
  localizeStatus,
} from '../../i18n/entityLocalizer';
import { useI18n } from '../../i18n/I18nContext';
import type {
  GlobalFinancialDashboardPayload,
  PlatformPlanConfigRecord,
  PlatformSettingsRecord,
  SubscriptionBillingCycle,
  SubscriptionDashboardBundle,
  SubscriptionPlanTier,
  SupportedCurrency,
} from '../../server/types';
import type { InvitationDetails } from '../../services/focusApiClient';
import { getSafeLogoUrl } from '../../shared/safeImageUrl';
import type { PlatformSection } from '../../types/navigation';

type PlatformTab =
  | 'overview'
  | 'organizations'
  | 'subscriptions'
  | 'financials'
  | 'businessOwners'
  | 'invitations'
  | 'settings'
  | 'audit';

export function SuperAdminView({
  onNavigate,
}: {
  onNavigate: (section: PlatformSection) => void;
}) {
  const { locale } = useI18n();
  const ext = APP_EXTENDED_COPY[locale];

  const {
    workspace,
    busy,
    error,
    lastErrorCode,
    notice,
    platformControlOverview,
    businessOnboardingInvites,
    stepUpVerifiedUntil,
    formatMoney,
    verifyPlatformStepUp,
    loadPlatformControlOverview,
    fetchGlobalFinancials,
    fetchSubscriptionDashboard,
    runSubscriptionExpirationChecks,
    performSubscriptionAction,
    deleteBusinessSubscription,
    createPlatformOrganization,
    updatePlatformOrganizationCommercial,
    updatePlatformBusinessOwner,
    createSuperAdminInvite,
    updateSuperAdminAccount,
    updatePlatformSettings,
    upsertPlatformPlan,
    createBusinessOnboardingInvite,
    revokeBusinessOnboardingInvite,
    regenerateBusinessOnboardingInvite,
  } = useFocusApp();

  const [tab, setTab] = useState<PlatformTab>('overview');
  const [stepUpModalOpen, setStepUpModalOpen] = useState(false);
  const [stepUpPasswordInput, setStepUpPasswordInput] = useState('');

  // Financial & subscription live bundles
  const [financials, setFinancials] = useState<GlobalFinancialDashboardPayload | null>(null);
  const [financialReportMode, setFinancialReportMode] = useState<'monthly' | 'annual'>('monthly');
  const [subDashboard, setSubDashboard] = useState<SubscriptionDashboardBundle | null>(null);
  const [subStatusFilter, setSubStatusFilter] = useState<string>('all');

  // Organizations filter, create, edit & delete state
  const [orgSearch, setOrgSearch] = useState('');
  const [orgStatusFilter, setOrgStatusFilter] = useState<string>('all');
  const [showCreateOrgForm, setShowCreateOrgForm] = useState(false);
  const [newOrgName, setNewOrgName] = useState('');
  const [newOrgEmail, setNewOrgEmail] = useState('');
  const [newOrgPhone, setNewOrgPhone] = useState('');
  const [newOrgCountry, setNewOrgCountry] = useState('US');
  const [newOrgCurrency, setNewOrgCurrency] = useState<SupportedCurrency>('USD');
  const [newOrgPlanTier, setNewOrgPlanTier] = useState<SubscriptionPlanTier>('growth');
  const [newOrgBillingCycle, setNewOrgBillingCycle] = useState<SubscriptionBillingCycle>('monthly');
  const [newOrgSeatLimit, setNewOrgSeatLimit] = useState('50');
  const [newOrgStartTrial, setNewOrgStartTrial] = useState(false);
  const [newOrgRecordPayment, setNewOrgRecordPayment] = useState(false);
  const [newOrgGenerateInvite, setNewOrgGenerateInvite] = useState(true);
  const [newOrgIntendedOwnerEmail, setNewOrgIntendedOwnerEmail] = useState('');

  // Inline edit org commercial details
  const [editingOrgId, setEditingOrgId] = useState<string | null>(null);
  const [editOrgName, setEditOrgName] = useState('');
  const [editOrgContactEmail, setEditOrgContactEmail] = useState('');
  const [editOrgContactPhone, setEditOrgContactPhone] = useState('');
  const [editOrgPlanTier, setEditOrgPlanTier] = useState<SubscriptionPlanTier>('growth');
  const [editOrgMonthlyPrice, setEditOrgMonthlyPrice] = useState('490');
  const [editOrgSeatLimit, setEditOrgSeatLimit] = useState('50');

  // Protected org delete modal state
  const [deletingOrg, setDeletingOrg] = useState<{ id: string; name: string } | null>(null);
  const [deleteConfirmName, setDeleteConfirmName] = useState('');
  const [deleteReason, setDeleteReason] = useState('');

  // Business Owners reassign state
  const [reassignOwnerId, setReassignOwnerId] = useState<string | null>(null);
  const [reassignTargetOrgId, setReassignTargetOrgId] = useState<string>('');

  // Business Owner Invitation Codes (`BIZ-`) state
  const [bizTargetOrgId, setBizTargetOrgId] = useState<string>('');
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
    orgName?: string;
  } | null>(null);
  const [bizCopiedField, setBizCopiedField] = useState<'code' | 'link' | null>(null);

  // Secondary Super Admin invite state
  const [newSaName, setNewSaName] = useState('');
  const [newSaEmail, setNewSaEmail] = useState('');
  const [latestSaInvite, setLatestSaInvite] = useState<InvitationDetails | null>(null);
  const [saInviteCopied, setSaInviteCopied] = useState(false);

  // Platform Settings state
  const [platformName, setPlatformName] = useState('FOCUS Rewards');
  const [supportEmail, setSupportEmail] = useState('support@focusrewards.com');
  const [defaultLanguage, setDefaultLanguage] = useState<'en' | 'he' | 'ka'>('en');
  const [globalNotificationBanner, setGlobalNotificationBanner] = useState('');
  const [allowSelfServeSignup, setAllowSelfServeSignup] = useState(true);
  const [requireEmailVerification, setRequireEmailVerification] = useState(false);
  const [mfaPolicy, setMfaPolicy] = useState<'optional' | 'recommended' | 'required_for_admins'>('required_for_admins');
  const [dataRetentionDays, setDataRetentionDays] = useState('365');
  const [allowAdditionalSuperAdmins, setAllowAdditionalSuperAdmins] = useState(true);
  const [requireStepUpForSensitiveActions, setRequireStepUpForSensitiveActions] = useState(true);
  const [defaultSeatLimit, setDefaultSeatLimit] = useState('100');
  const [sessionTtlDays, setSessionTtlDays] = useState('7');
  const [trialEnabled, setTrialEnabled] = useState(true);
  const [defaultTrialDays, setDefaultTrialDays] = useState('14');
  const [trialDefaultPlanTier, setTrialDefaultPlanTier] = useState<SubscriptionPlanTier>('growth');
  const [trialSeatLimit, setTrialSeatLimit] = useState('25');
  const [allowManagerToAdminPromotion, setAllowManagerToAdminPromotion] = useState(true);
  const [featureControls, setFeatureControls] = useState({
    freeTrialSignup: true,
    employeeSelfRewards: true,
    customBranding: true,
    apiWebhooks: false,
  });

  // Plan tier drafts
  const [planDrafts, setPlanDrafts] = useState<Record<string, PlatformPlanConfigRecord>>({});

  // Audit filter
  const [auditFilter, setAuditFilter] = useState<'all' | 'security'>('all');

  const overview = workspace?.platformOverview;
  const isPlatformAdmin = workspace?.currentUser.role === 'platform:platform_admin';

  const refreshAllPlatformData = useCallback(async () => {
    if (!isPlatformAdmin) return;
    await loadPlatformControlOverview();
    const [fin, subs] = await Promise.all([
      fetchGlobalFinancials(),
      fetchSubscriptionDashboard({ status: 'all' }),
    ]);
    if (fin) setFinancials(fin);
    if (subs) setSubDashboard(subs);
  }, [isPlatformAdmin, loadPlatformControlOverview, fetchGlobalFinancials, fetchSubscriptionDashboard]);

  useEffect(() => {
    if (isPlatformAdmin) {
      void refreshAllPlatformData();
    }
  }, [isPlatformAdmin, refreshAllPlatformData]);

  useEffect(() => {
    if (lastErrorCode === 'STEP_UP_REQUIRED' || lastErrorCode === 'SECURITY_STEP_UP_REQUIRED') {
      setStepUpModalOpen(true);
    }
  }, [lastErrorCode]);

  useEffect(() => {
    const s = platformControlOverview?.platformSettings;
    if (!s) return;
    setPlatformName(s.platformName);
    setSupportEmail(s.supportEmail);
    setDefaultLanguage(s.defaultLanguage ?? 'en');
    setGlobalNotificationBanner(s.globalNotificationBanner ?? '');
    setAllowSelfServeSignup(s.allowSelfServeSignup !== false);
    setRequireEmailVerification(Boolean(s.requireEmailVerification));
    setMfaPolicy(s.mfaPolicy ?? 'required_for_admins');
    setDataRetentionDays(String(s.dataRetentionDays ?? 365));
    setAllowAdditionalSuperAdmins(s.allowAdditionalSuperAdmins);
    setRequireStepUpForSensitiveActions(s.requireStepUpForSensitiveActions);
    setDefaultSeatLimit(String(s.defaultSeatLimit));
    setSessionTtlDays(String(s.sessionTtlDays));
    setTrialEnabled(s.trialEnabled !== false);
    setDefaultTrialDays(String(s.defaultTrialDays ?? 14));
    setTrialDefaultPlanTier(s.trialDefaultPlanTier ?? 'growth');
    setTrialSeatLimit(String(s.trialSeatLimit ?? 25));
    setAllowManagerToAdminPromotion(s.allowManagerToAdminPromotion !== false);
    if (s.featureControls) {
      setFeatureControls({
        freeTrialSignup: s.featureControls.freeTrialSignup !== false,
        employeeSelfRewards: s.featureControls.employeeSelfRewards !== false,
        customBranding: s.featureControls.customBranding !== false,
        apiWebhooks: Boolean(s.featureControls.apiWebhooks),
      });
    }
  }, [platformControlOverview?.platformSettings]);

  useEffect(() => {
    const plans = platformControlOverview?.platformPlans;
    if (!plans) return;
    const next: Record<string, PlatformPlanConfigRecord> = {};
    for (const p of plans) {
      next[p.tier] = { ...p };
    }
    setPlanDrafts(next);
  }, [platformControlOverview?.platformPlans]);

  const stepUpActive = useMemo(() => {
    if (!stepUpVerifiedUntil) return false;
    return new Date(stepUpVerifiedUntil).getTime() > Date.now();
  }, [stepUpVerifiedUntil]);

  const organizations = useMemo(
    () => platformControlOverview?.organizations ?? [],
    [platformControlOverview?.organizations]
  );

  const filteredOrganizations = useMemo(() => {
    const q = orgSearch.trim().toLowerCase();
    return organizations.filter((item) => {
      const statusMatch =
        orgStatusFilter === 'all' ||
        item.organization.subscriptionStatus === orgStatusFilter ||
        item.subscription?.status === orgStatusFilter;
      if (!statusMatch) return false;
      if (!q) return true;
      return (
        item.organization.name.toLowerCase().includes(q) ||
        item.organization.id.toLowerCase().includes(q) ||
        (item.subscription?.contactEmail ?? '').toLowerCase().includes(q) ||
        item.ownersAndAdmins.some((u) => u.email.toLowerCase().includes(q))
      );
    });
  }, [organizations, orgSearch, orgStatusFilter]);

  const filteredSubscriptions = useMemo(() => {
    const rows = subDashboard?.items ?? [];
    if (subStatusFilter === 'all') return rows;
    if (subStatusFilter === 'trial') return rows.filter((r) => r.subscription.isTrial);
    return rows.filter((r) => r.subscription.status === subStatusFilter);
  }, [subDashboard?.items, subStatusFilter]);

  if (!workspace || !isPlatformAdmin) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="luxury-card rounded-2xl p-8 text-center">
          <ShieldAlert className="mx-auto h-10 w-10 text-[#F5C518]" aria-hidden="true" />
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

  const metrics = platformControlOverview?.metrics;
  const businessOwners = platformControlOverview?.businessOwners ?? [];
  const auditChain = platformControlOverview?.auditChain ?? overview?.auditIntegrity;
  const officialRootEmail =
    platformControlOverview?.officialRootOwnerEmail ??
    platformControlOverview?.platformSettings?.officialRootOwnerEmail ??
    'noamiosefi@gmail.com';
  const isRootSuperAdmin = Boolean(
    platformControlOverview?.isRootSuperAdmin ?? workspace.currentUser.isRootSuperAdmin
  );

  const handleStepUpVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await verifyPlatformStepUp(stepUpPasswordInput);
    if (ok) {
      setStepUpPasswordInput('');
      setStepUpModalOpen(false);
    }
  };

  const handleCreateOrganization = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await createPlatformOrganization({
      name: newOrgName.trim(),
      contactEmail: newOrgEmail.trim() || undefined,
      contactPhone: newOrgPhone.trim() || undefined,
      countryCode: newOrgCountry,
      currency: newOrgCurrency,
      planTier: newOrgPlanTier,
      billingCycle: newOrgBillingCycle,
      seatLimit: Math.max(1, Number(newOrgSeatLimit) || 50),
      startTrial: newOrgStartTrial,
      recordInitialPayment: newOrgStartTrial ? false : newOrgRecordPayment,
      generateOwnerInvite: newOrgGenerateInvite,
      intendedOwnerEmail: newOrgIntendedOwnerEmail.trim() || newOrgEmail.trim() || undefined,
    });
    if (res) {
      setNewOrgName('');
      setNewOrgEmail('');
      setNewOrgPhone('');
      setNewOrgIntendedOwnerEmail('');
      setShowCreateOrgForm(false);
      if (res.businessOwnerInvite) {
        setLatestBizInvite({
          code: res.businessOwnerInvite.code,
          token: res.businessOwnerInvite.token,
          orgName: res.organization.name,
        });
      }
      await refreshAllPlatformData();
    }
  };

  const startEditingOrg = (item: (typeof organizations)[number]) => {
    setEditingOrgId(item.organization.id);
    setEditOrgName(item.organization.name);
    setEditOrgContactEmail(item.subscription?.contactEmail ?? '');
    setEditOrgContactPhone(item.subscription?.contactPhone ?? '');
    setEditOrgPlanTier((item.subscription?.planTier as SubscriptionPlanTier) ?? 'growth');
    setEditOrgMonthlyPrice(String(item.subscription?.monthlyPriceUsd ?? 490));
    setEditOrgSeatLimit(String(item.subscription?.seatLimit ?? 50));
  };

  const handleSaveOrgCommercial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingOrgId) return;
    const ok = await updatePlatformOrganizationCommercial(editingOrgId, {
      name: editOrgName.trim(),
      contactEmail: editOrgContactEmail.trim() || undefined,
      contactPhone: editOrgContactPhone.trim() || undefined,
      planTier: editOrgPlanTier,
      monthlyPriceUsd: Math.max(0, Number(editOrgMonthlyPrice) || 0),
      seatLimit: Math.max(1, Number(editOrgSeatLimit) || 25),
    });
    if (ok) {
      setEditingOrgId(null);
      await refreshAllPlatformData();
    }
  };

  const handleDeleteOrganization = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deletingOrg) return;
    const res = await deleteBusinessSubscription(
      deletingOrg.id,
      deleteConfirmName.trim(),
      deleteReason.trim()
    );
    if (res) {
      setDeletingOrg(null);
      setDeleteConfirmName('');
      setDeleteReason('');
      await refreshAllPlatformData();
    }
  };

  const handleGenerateOrgBoundInvite = async (orgId: string, orgName: string, planTier?: SubscriptionPlanTier, seatLimit?: number) => {
    const res = await createBusinessOnboardingInvite({
      organizationId: orgId,
      intendedCompanyName: orgName,
      planTier: planTier ?? 'growth',
      seatLimit: seatLimit ?? 50,
      maxUses: 1,
      expiresInDays: 14,
    });
    if (res) {
      setLatestBizInvite({ code: res.code, token: res.token, orgName });
    }
  };

  const handleCreateBizInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetOrg = organizations.find((o) => o.organization.id === bizTargetOrgId);
    const res = await createBusinessOnboardingInvite({
      organizationId: bizTargetOrgId || undefined,
      intendedCompanyName: targetOrg?.organization.name || bizCompanyName.trim() || undefined,
      intendedEmail: bizOwnerEmail.trim() || undefined,
      planTier: bizPlanTier,
      seatLimit: Math.max(1, Number(bizSeatLimit) || 50),
      maxUses: Math.max(1, Number(bizMaxUses) || 1),
      expiresInDays: Math.max(1, Number(bizExpiresDays) || 14),
      notes: bizNotes.trim() || undefined,
    });
    if (res) {
      setLatestBizInvite({
        code: res.code,
        token: res.token,
        orgName: targetOrg?.organization.name || bizCompanyName.trim() || undefined,
      });
      setBizCompanyName('');
      setBizOwnerEmail('');
      setBizNotes('');
    }
  };

  const handleSubAction = async (
    orgId: string,
    action:
      | 'record_payment'
      | 'record_failed_payment'
      | 'mark_unpaid'
      | 'suspend'
      | 'reactivate'
      | 'cancel'
      | 'extend_contract',
    extra?: { paymentAmountUsd?: number; extendDays?: number; reason?: string }
  ) => {
    const res = await performSubscriptionAction(orgId, { action, ...extra });
    if (res) {
      setSubDashboard(res);
      await refreshAllPlatformData();
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const patch: Partial<PlatformSettingsRecord> = {
      platformName: platformName.trim(),
      supportEmail: supportEmail.trim(),
      defaultLanguage,
      globalNotificationBanner: globalNotificationBanner.trim() || undefined,
      allowSelfServeSignup,
      requireEmailVerification,
      mfaPolicy,
      dataRetentionDays: Math.max(30, Number(dataRetentionDays) || 365),
      allowAdditionalSuperAdmins,
      requireStepUpForSensitiveActions,
      defaultSeatLimit: Math.max(5, Number(defaultSeatLimit) || 100),
      sessionTtlDays: Math.max(1, Number(sessionTtlDays) || 7),
      trialEnabled,
      defaultTrialDays: Math.max(1, Number(defaultTrialDays) || 14),
      trialDefaultPlanTier,
      trialSeatLimit: Math.max(1, Number(trialSeatLimit) || 25),
      allowManagerToAdminPromotion,
      featureControls,
    };
    await updatePlatformSettings(patch);
  };

  const handleSavePlan = async (tier: SubscriptionPlanTier) => {
    const draft = planDrafts[tier];
    if (!draft) return;
    await upsertPlatformPlan({
      tier,
      name: draft.name,
      monthlyPriceUsd: Number(draft.monthlyPriceUsd) || 0,
      annualPriceUsd: Number(draft.annualPriceUsd) || Math.round((Number(draft.monthlyPriceUsd) || 0) * 10),
      includedSeats: Math.max(1, Number(draft.includedSeats) || 25),
      perExtraSeatUsd: Math.max(0, Number(draft.perExtraSeatUsd) || 0),
      active: draft.active,
    });
    await refreshAllPlatformData();
  };

  const handleInviteSa = async (e: React.FormEvent) => {
    e.preventDefault();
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

  const copyText = (text: string, field?: 'code' | 'link') => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard.writeText(text);
    }
    if (field) {
      setBizCopiedField(field);
      setTimeout(() => setBizCopiedField(null), 2000);
    }
  };

  const bizInviteUrl =
    latestBizInvite && typeof window !== 'undefined'
      ? `${window.location.origin}/?businessInvite=${encodeURIComponent(latestBizInvite.code)}`
      : '';

  const saInviteUrl =
    latestSaInvite && typeof window !== 'undefined'
      ? `${window.location.origin}/?invite=${encodeURIComponent(latestSaInvite.token)}`
      : '';

  const navTabs: Array<{ id: PlatformTab; label: string; icon: typeof ShieldCheck }> = [
    {
      id: 'overview',
      label: locale === 'he' ? 'סקירה גלובלית' : locale === 'ka' ? 'გლობალური მიმოხილვა' : 'Global Overview',
      icon: Activity,
    },
    {
      id: 'organizations',
      label: locale === 'he' ? 'ארגונים' : locale === 'ka' ? 'ორგანიზაციები' : 'Organizations',
      icon: Building2,
    },
    {
      id: 'subscriptions',
      label: locale === 'he' ? 'מנויים ותוכניות' : locale === 'ka' ? 'გამოწერები' : 'Subscriptions',
      icon: CreditCard,
    },
    {
      id: 'financials',
      label: locale === 'he' ? 'פיננסים גלובליים' : locale === 'ka' ? 'გლობალური ფინანსები' : 'Global Financials',
      icon: DollarSign,
    },
    {
      id: 'businessOwners',
      label: locale === 'he' ? 'בעלי עסקים' : locale === 'ka' ? 'ბიზნესის მფლობელები' : 'Business Owners',
      icon: Users,
    },
    {
      id: 'invitations',
      label: locale === 'he' ? 'קודי הזמנה' : locale === 'ka' ? 'მოწვევის კოდები' : 'Invitation Codes',
      icon: Ticket,
    },
    {
      id: 'settings',
      label: locale === 'he' ? 'הגדרות פלטפורמה' : locale === 'ka' ? 'პარამეტრები' : 'Platform Settings',
      icon: Settings,
    },
    {
      id: 'audit',
      label: locale === 'he' ? 'אבטחה וביקורת' : locale === 'ka' ? 'უსაფრთხოება და აუდიტი' : 'Security & Audit',
      icon: Shield,
    },
  ];

  const maxMonthlyChartVal = useMemo(() => {
    const rows = financials?.monthlyReport ?? [];
    return Math.max(
      1,
      ...rows.map((r) => Math.max(r.collectedRevenueUsd, r.mrrUsd))
    );
  }, [financials?.monthlyReport]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Private Root Platform Owner Header */}
      <div className="luxury-card-gold rounded-2xl p-6 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#8B6D1B] dark:text-[#FFE26A]">
              <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                {isRootSuperAdmin
                  ? locale === 'he'
                    ? 'בעל פלטפורמה ראשי · גישה פרטית'
                    : locale === 'ka'
                    ? 'პლატფორმის მთავარი მფლობელი · პრივატული კონსოლი'
                    : 'ROOT PLATFORM OWNER · PRIVATE GOVERNANCE CONSOLE'
                  : 'PLATFORM GOVERNANCE CONSOLE'}
              </span>
              <span className="text-slate-400 dark:text-white/30">·</span>
              <span className="font-mono text-[11px] text-slate-700 dark:text-[#E8D59A]">
                {officialRootEmail}
              </span>
            </div>
            <h1 className="font-display mt-2 text-2xl font-bold tracking-tight text-slate-950 dark:text-[#FFFFFF] sm:text-3xl">
              {locale === 'he'
                ? 'לוח ניהול בעל הפלטפורמה — FOCUS Rewards'
                : locale === 'ka'
                ? 'FOCUS Rewards — პლატფორმის მფლობელის კონსოლი'
                : 'FOCUS Rewards — Root Platform Owner Dashboard'}
            </h1>
            <p className="mt-1.5 max-w-3xl text-xs leading-relaxed text-slate-600 dark:text-[#A3A3A3]">
              {locale === 'he'
                ? 'ניהול מסחרי של ארגונים, מנויים, פיננסים גלובליים, בעלי עסקים, קודי הזמנה והגדרות אבטחה. חומת הפרטיות חוסמת גישה לנתוני עובדים, מפגשי מיקוד ומיקום GPS של לקוחות.'
                : locale === 'ka'
                ? 'ორგანიზაციების, გამოწერების, გლობალური ფინანსების, ბიზნესის მფლობელებისა და უსაფრთხოების მართვა. კონფიდენციალურობის ზღვარი ბლოკავს კლიენტების შიდა თანამშრომელთა მონაცემებს.'
                : 'Commercial organization governance, subscription billing, global financials, Business Owner management, and security audit logs. Customer employee dashboards, focus histories, GPS data, and internal analytics remain strictly isolated.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => void refreshAllPlatformData()}
              disabled={busy}
              className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#E2DED5] bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-[#F7F6F2] dark:border-white/[0.12] dark:bg-[#141414] dark:text-[#FFFFFF] dark:hover:bg-[#1E1E1E]"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${busy ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span>{locale === 'he' ? 'רענן נתונים' : locale === 'ka' ? 'განახლება' : 'Refresh'}</span>
            </button>
            <button
              type="button"
              onClick={() => setStepUpModalOpen(true)}
              className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                stepUpActive
                  ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                  : 'btn-gold-luxury'
              }`}
            >
              {stepUpActive ? (
                <Unlock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              )}
              <span>
                {stepUpActive
                  ? locale === 'he'
                    ? 'אימות מוגבר פעיל'
                    : locale === 'ka'
                    ? 'გაძლიერებული ავტორიზაცია აქტიურია'
                    : 'Step-Up Verified'
                  : locale === 'he'
                  ? 'אימות מוגבר לפעולות רגישות'
                  : locale === 'ka'
                  ? 'გაძლიერებული დადასტურება'
                  : 'Verify Step-Up'}
              </span>
            </button>
          </div>
        </div>

        {/* Section Navigation */}
        <div className="mt-6 flex items-center gap-1.5 overflow-x-auto border-t border-[#E2DED5] pt-4 dark:border-white/[0.08]">
          {navTabs.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex min-h-[38px] shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? 'btn-gold-luxury'
                    : 'border border-transparent text-slate-600 hover:bg-[#F7F6F2] hover:text-slate-950 dark:text-[#A3A3A3] dark:hover:bg-white/[0.05] dark:hover:text-[#FFFFFF]'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Notices & Errors */}
      {error && (
        <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-xs font-semibold text-rose-700 dark:text-rose-300">
          <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}
      {notice && !error && (
        <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-3 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{notice}</span>
        </div>
      )}

      {/* Newly Generated Business Owner Invite Code Banner */}
      {latestBizInvite && (
        <div className="luxury-card-gold mt-5 rounded-2xl p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#8B6D1B] dark:text-[#FFE26A]">
                {locale === 'he'
                  ? 'קוד הזמנה חדש לבעל עסק (מוצג פעם אחת)'
                  : locale === 'ka'
                  ? 'ახალი ბიზნესის მფლობელის მოწვევის კოდი'
                  : 'New Business Owner Invitation Code (Shown Once)'}
              </p>
              {latestBizInvite.orgName && (
                <p className="mt-0.5 text-xs text-slate-700 dark:text-[#E8D59A]">
                  {locale === 'he' ? 'משויך לארגון:' : 'Bound Organization:'} {latestBizInvite.orgName}
                </p>
              )}
              <p className="mt-2 font-mono text-lg font-bold tracking-wider text-slate-950 dark:text-[#FFFFFF]">
                {latestBizInvite.code}
              </p>
              <p className="mt-1 break-all font-mono text-[11px] text-slate-600 dark:text-[#A3A3A3]">
                {bizInviteUrl}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => copyText(latestBizInvite.code, 'code')}
                className="btn-gold-luxury inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs"
              >
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{bizCopiedField === 'code' ? 'Copied' : 'Copy Code'}</span>
              </button>
              <button
                type="button"
                onClick={() => copyText(bizInviteUrl, 'link')}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#E2DED5] bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 dark:border-white/[0.12] dark:bg-[#141414] dark:text-[#FFFFFF]"
              >
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{bizCopiedField === 'link' ? 'Copied' : 'Copy Link'}</span>
              </button>
              <button
                type="button"
                onClick={() => setLatestBizInvite(null)}
                aria-label="Close"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2DED5] text-slate-500 dark:border-white/[0.1] dark:text-[#A3A3A3]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 1: GLOBAL OVERVIEW ==================== */}
      {tab === 'overview' && (
        <div className="mt-6 space-y-6">
          {/* Executive KPI Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="luxury-card rounded-2xl p-5">
              <p className="text-xs font-medium text-slate-500 dark:text-[#A3A3A3]">
                Organizations (Active / Suspended)
              </p>
              <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-950 dark:text-[#FFFFFF]">
                {metrics?.totalOrganizations ?? organizations.length}
              </p>
              <p className="mt-1 font-mono text-xs tabular-nums text-slate-500 dark:text-[#A3A3A3]">
                {metrics?.activeOrganizations ?? 0} active · {metrics?.suspendedOrganizations ?? 0} suspended
              </p>
            </div>

            <div className="luxury-card rounded-2xl p-5">
              <p className="text-xs font-medium text-slate-500 dark:text-[#A3A3A3]">
                Business Owners
              </p>
              <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-950 dark:text-[#FFFFFF]">
                {metrics?.totalBusinessOwners ?? businessOwners.length}
              </p>
              <p className="mt-1 font-mono text-xs tabular-nums text-slate-500 dark:text-[#A3A3A3]">
                {businessOwners.filter((b) => b.user.status === 'active').length} active accounts
              </p>
            </div>

            <div className="luxury-card rounded-2xl p-5">
              <p className="text-xs font-medium text-slate-500 dark:text-[#A3A3A3]">
                Subscriptions Breakdown
              </p>
              <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-950 dark:text-[#FFFFFF]">
                {metrics?.activeSubscriptions ?? 0}{' '}
                <span className="text-sm font-normal text-slate-500 dark:text-[#A3A3A3]">active</span>
              </p>
              <p className="mt-1 font-mono text-xs tabular-nums text-slate-500 dark:text-[#A3A3A3]">
                {metrics?.trialSubscriptions ?? 0} trial · {metrics?.expiredSubscriptions ?? 0} expired ·{' '}
                {metrics?.cancelledSubscriptions ?? 0} cancelled
              </p>
            </div>

            <div className="luxury-card rounded-2xl p-5">
              <p className="text-xs font-medium text-slate-500 dark:text-[#A3A3A3]">
                Paying vs Unpaid Orgs
              </p>
              <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                {metrics?.payingOrganizations ?? financials?.summary.payingOrganizationsCount ?? 0}
                <span className="mx-1.5 text-slate-400 dark:text-white/25">/</span>
                <span className="text-amber-600 dark:text-amber-400">
                  {metrics?.unpaidOrganizations ?? financials?.summary.unpaidOrganizationsCount ?? 0}
                </span>
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-[#A3A3A3]">
                Paying active · Unpaid / overdue
              </p>
            </div>

            <div className="luxury-card-gold rounded-2xl p-5">
              <p className="text-xs font-medium text-[#8B6D1B] dark:text-[#E8D59A]">
                Active MRR (Recorded)
              </p>
              <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-950 dark:text-[#FFE26A]">
                {formatMoney(financials?.summary.mrrUsd ?? metrics?.mrrUsd ?? 0)}
              </p>
              <p className="mt-1 font-mono text-xs tabular-nums text-slate-600 dark:text-[#A3A3A3]">
                ARR: {formatMoney(financials?.summary.arrUsd ?? metrics?.arrUsd ?? 0)}
              </p>
            </div>

            <div className="luxury-card-gold rounded-2xl p-5">
              <p className="text-xs font-medium text-[#8B6D1B] dark:text-[#E8D59A]">
                Total Recorded Revenue
              </p>
              <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-950 dark:text-[#FFE26A]">
                {formatMoney(financials?.summary.totalRevenueUsd ?? metrics?.totalRevenueUsd ?? 0)}
              </p>
              <p className="mt-1 text-xs text-slate-600 dark:text-[#A3A3A3]">
                Real payments only · Zero simulated MRR
              </p>
            </div>

            <div className="luxury-card rounded-2xl p-5">
              <p className="text-xs font-medium text-slate-500 dark:text-[#A3A3A3]">
                Audit Hash Chain
              </p>
              <p
                className={`mt-2 font-mono text-xl font-bold ${
                  auditChain?.valid
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {auditChain?.valid ? 'VERIFIED' : 'CHECK REQUIRED'}
              </p>
              <p className="mt-1 font-mono text-xs tabular-nums text-slate-500 dark:text-[#A3A3A3]">
                {auditChain?.totalChecked ?? 0} chained events
              </p>
            </div>

            <div className="luxury-card rounded-2xl p-5">
              <p className="text-xs font-medium text-slate-500 dark:text-[#A3A3A3]">
                Security Denials Logged
              </p>
              <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-950 dark:text-[#FFFFFF]">
                {metrics?.totalSecurityDenials ?? 0}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-[#A3A3A3]">
                Privacy & cross-tenant protections active
              </p>
            </div>
          </div>

          {/* Privacy Architecture + Recent Platform Activity */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="luxury-card rounded-2xl p-6">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-950 dark:text-[#FFFFFF]">
                <ShieldCheck className="h-4 w-4 text-[#F5C518]" aria-hidden="true" />
                <span>Platform Privacy Boundary</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-[#A3A3A3]">
                By design and server-side enforcement, this private console exposes only commercial
                organization records, billing, subscriptions, Business Owners, and security audit
                logs. Individual employee dashboards, focus session histories, GPS telemetry, and
                internal organization analytics are permanently excluded and rejected with HTTP 403.
              </p>
              <div className="mt-4 space-y-2 border-t border-[#E2DED5] pt-4 text-xs dark:border-white/[0.08]">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 dark:text-[#A3A3A3]">Root Identity</span>
                  <span className="font-mono font-semibold text-slate-900 dark:text-[#FFE26A]">
                    {officialRootEmail}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 dark:text-[#A3A3A3]">Payment Gateway</span>
                  <span className="font-mono text-amber-600 dark:text-amber-400">
                    {financials?.paymentGatewayConnected ? 'Connected' : 'Manual Ledger Only'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 dark:text-[#A3A3A3]">Org Impersonation</span>
                  <span className="font-mono text-emerald-700 dark:text-emerald-400">
                    Disabled (403)
                  </span>
                </div>
              </div>
            </div>

            <div className="luxury-card rounded-2xl p-6 lg:col-span-2">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-slate-950 dark:text-[#FFFFFF]">
                  Recent Platform Admin Activity
                </h2>
                <button
                  type="button"
                  onClick={() => setTab('audit')}
                  className="text-xs font-semibold text-[#8B6D1B] hover:underline dark:text-[#FFE26A]"
                >
                  View Full Audit Log
                </button>
              </div>
              <div className="mt-4 divide-y divide-[#E2DED5] dark:divide-white/[0.06]">
                {(platformControlOverview?.recentAuditLogs ?? []).slice(0, 6).map((log) => (
                  <div key={log.id} className="flex items-start justify-between gap-4 py-2.5 text-xs">
                    <div className="min-w-0">
                      <p className="font-mono font-semibold text-slate-900 dark:text-[#FFFFFF]">
                        {log.action}
                      </p>
                      <p className="mt-0.5 truncate text-slate-600 dark:text-[#A3A3A3]">
                        {localizeAuditLog(log, locale).summary}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-[11px] tabular-nums text-slate-500 dark:text-[#A3A3A3]">
                      {formatLocaleDateTime(log.createdAt, locale)}
                    </span>
                  </div>
                ))}
                {(platformControlOverview?.recentAuditLogs ?? []).length === 0 && (
                  <p className="py-6 text-center text-xs text-slate-500 dark:text-[#A3A3A3]">
                    No platform administrative events recorded yet.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 2: ORGANIZATIONS (COMMERCIAL ONLY) ==================== */}
      {tab === 'organizations' && (
        <div className="mt-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={orgSearch}
                  onChange={(e) => setOrgSearch(e.target.value)}
                  placeholder="Search organizations or owner email..."
                  className="min-h-[40px] w-64 rounded-xl border border-[#E2DED5] bg-white ps-9 pe-3 text-xs text-slate-900 outline-none focus:border-[#D4AF37] dark:border-white/[0.1] dark:bg-[#0D0D0D] dark:text-[#FFFFFF]"
                />
              </div>
              <select
                value={orgStatusFilter}
                onChange={(e) => setOrgStatusFilter(e.target.value)}
                className="min-h-[40px] rounded-xl border border-[#E2DED5] bg-white px-3 text-xs font-medium text-slate-800 outline-none focus:border-[#D4AF37] dark:border-white/[0.1] dark:bg-[#0D0D0D] dark:text-[#FFFFFF]"
              >
                <option value="all">All Statuses</option>
                <option value="active">Active</option>
                <option value="trialing">Trialing</option>
                <option value="pending_payment">Pending Payment</option>
                <option value="suspended">Suspended</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
            <button
              type="button"
              onClick={() => setShowCreateOrgForm((prev) => !prev)}
              className="btn-gold-luxury inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Create New Organization</span>
            </button>
          </div>

          {showCreateOrgForm && (
            <form onSubmit={handleCreateOrganization} className="luxury-card-gold rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-slate-950 dark:text-[#FFFFFF]">
                  Provision Commercial Organization
                </h2>
                <button
                  type="button"
                  onClick={() => setShowCreateOrgForm(false)}
                  className="text-xs text-slate-500 hover:text-slate-900 dark:text-[#A3A3A3]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-[#E8D59A]">
                    Organization Name *
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={newOrgName}
                    onChange={(e) => setNewOrgName(e.target.value)}
                    placeholder="Apex Global Logistics"
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[#E2DED5] bg-white px-3 text-xs text-slate-950 outline-none focus:border-[#D4AF37] dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-[#E8D59A]">
                    Commercial Contact Email
                  </label>
                  <input
                    type="email"
                    dir="ltr"
                    value={newOrgEmail}
                    onChange={(e) => setNewOrgEmail(e.target.value)}
                    placeholder="billing@company.com"
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[#E2DED5] bg-white px-3 text-xs text-slate-950 outline-none focus:border-[#D4AF37] dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-[#E8D59A]">
                    Contact Phone
                  </label>
                  <input
                    type="tel"
                    dir="ltr"
                    value={newOrgPhone}
                    onChange={(e) => setNewOrgPhone(e.target.value)}
                    placeholder="+1 555 0100"
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[#E2DED5] bg-white px-3 text-xs text-slate-950 outline-none focus:border-[#D4AF37] dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-[#E8D59A]">
                    Subscription Plan
                  </label>
                  <select
                    value={newOrgPlanTier}
                    onChange={(e) => setNewOrgPlanTier(e.target.value as SubscriptionPlanTier)}
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[#E2DED5] bg-white px-3 text-xs text-slate-950 dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                  >
                    <option value="starter">Starter</option>
                    <option value="growth">Growth</option>
                    <option value="enterprise">Enterprise</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-[#E8D59A]">
                    Billing Cycle
                  </label>
                  <select
                    value={newOrgBillingCycle}
                    onChange={(e) => setNewOrgBillingCycle(e.target.value as SubscriptionBillingCycle)}
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[#E2DED5] bg-white px-3 text-xs text-slate-950 dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                  >
                    <option value="monthly">Monthly</option>
                    <option value="quarterly">Quarterly</option>
                    <option value="annual">Annual</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-[#E8D59A]">
                    Seat Limit
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={newOrgSeatLimit}
                    onChange={(e) => setNewOrgSeatLimit(e.target.value)}
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[#E2DED5] bg-white px-3 font-mono text-xs text-slate-950 dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-[#E8D59A]">
                    Country Code
                  </label>
                  <input
                    type="text"
                    maxLength={4}
                    value={newOrgCountry}
                    onChange={(e) => setNewOrgCountry(e.target.value.toUpperCase())}
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[#E2DED5] bg-white px-3 font-mono text-xs text-slate-950 dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-[#E8D59A]">
                    Currency
                  </label>
                  <select
                    value={newOrgCurrency}
                    onChange={(e) => setNewOrgCurrency(e.target.value as SupportedCurrency)}
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[#E2DED5] bg-white px-3 text-xs text-slate-950 dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                  >
                    <option value="USD">USD</option>
                    <option value="ILS">ILS</option>
                    <option value="GEL">GEL</option>
                    <option value="EUR">EUR</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-[#E8D59A]">
                    Intended Owner Email (for Invite)
                  </label>
                  <input
                    type="email"
                    dir="ltr"
                    value={newOrgIntendedOwnerEmail}
                    onChange={(e) => setNewOrgIntendedOwnerEmail(e.target.value)}
                    placeholder="founder@company.com"
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[#E2DED5] bg-white px-3 text-xs text-slate-950 dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-5 pt-1 text-xs font-semibold text-slate-700 dark:text-[#E8D59A]">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={newOrgStartTrial}
                    onChange={(e) => setNewOrgStartTrial(e.target.checked)}
                    className="h-4 w-4 accent-[#F5C518]"
                  />
                  <span>Start as Free Trial ($0 MRR)</span>
                </label>
                {!newOrgStartTrial && (
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={newOrgRecordPayment}
                      onChange={(e) => setNewOrgRecordPayment(e.target.checked)}
                      className="h-4 w-4 accent-[#F5C518]"
                    />
                    <span>Record Initial Payment Received</span>
                  </label>
                )}
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={newOrgGenerateInvite}
                    onChange={(e) => setNewOrgGenerateInvite(e.target.checked)}
                    className="h-4 w-4 accent-[#F5C518]"
                  />
                  <span>Generate Org-Bound Business Owner Code (BIZ-)</span>
                </label>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreateOrgForm(false)}
                  className="min-h-[40px] rounded-xl border border-[#E2DED5] px-4 text-xs font-semibold text-slate-700 dark:border-white/[0.1] dark:text-[#A3A3A3]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="btn-gold-luxury min-h-[40px] rounded-xl px-5 text-xs disabled:opacity-60"
                >
                  Create Organization
                </button>
              </div>
            </form>
          )}

          {/* Commercial Organizations Table */}
          <div className="space-y-3">
            {filteredOrganizations.map((item) => {
              const org = item.organization;
              const sub = item.subscription;
              const localizedOrg = localizeOrganization(org, locale);
              const logoUrl = getSafeLogoUrl(org.logoUrl);
              const isEditing = editingOrgId === org.id;

              return (
                <div key={org.id} className="luxury-card rounded-2xl p-5">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex min-w-0 items-start gap-3">
                      {logoUrl ? (
                        <img
                          src={logoUrl}
                          alt={localizedOrg.name}
                          className="h-10 w-10 shrink-0 rounded-xl border border-[#F5C518]/35 object-cover"
                        />
                      ) : (
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#F5C518]/30 bg-[#F5C518]/10 text-[#8B6D1B] dark:text-[#FFE26A]">
                          <Building2 className="h-5 w-5" aria-hidden="true" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-display text-base font-bold text-slate-950 dark:text-[#FFFFFF]">
                            {localizedOrg.name}
                          </h3>
                          <span className="font-mono text-[11px] text-slate-500 dark:text-[#A3A3A3]">
                            {org.id} · {localizeStatus(org.subscriptionStatus, locale)}
                          </span>
                        </div>
                        <p className="mt-1 font-mono text-xs tabular-nums text-slate-600 dark:text-[#A3A3A3]">
                          Plan: {sub?.planName ?? org.subscriptionPlan} ·{' '}
                          {sub ? `${formatMoney(sub.monthlyPriceUsd)}/mo` : '$0/mo'} · Seats:{' '}
                          {item.occupiedSeats}/{sub?.seatLimit ?? '∞'} · Payment:{' '}
                          {sub?.paymentStatus ?? 'n/a'}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-[#A3A3A3]">
                          Owner(s):{' '}
                          {item.ownersAndAdmins.length > 0
                            ? item.ownersAndAdmins.map((o) => `${o.displayName} (${o.email})`).join(', ')
                            : 'Unassigned — Generate a BIZ- invite code'}
                        </p>
                      </div>
                    </div>

                    {/* Commercial Actions Only — ZERO employee inspection / ZERO Open Org Admin */}
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          void handleGenerateOrgBoundInvite(
                            org.id,
                            org.name,
                            sub?.planTier as SubscriptionPlanTier | undefined,
                            sub?.seatLimit
                          )
                        }
                        className="btn-gold-luxury inline-flex min-h-[34px] items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs"
                      >
                        <Ticket className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Generate Owner Code</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => (isEditing ? setEditingOrgId(null) : startEditingOrg(item))}
                        className="inline-flex min-h-[34px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E2DED5] bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-[#F7F6F2] dark:border-white/[0.1] dark:bg-[#141414] dark:text-[#FFFFFF]"
                      >
                        <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Edit</span>
                      </button>
                      {org.id !== 'platform-root' && (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              void handleSubAction(
                                org.id,
                                org.subscriptionStatus === 'suspended' ? 'reactivate' : 'suspend',
                                { reason: 'Platform commercial action' }
                              )
                            }
                            className="inline-flex min-h-[34px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-700 dark:text-amber-300"
                          >
                            <span>{org.subscriptionStatus === 'suspended' ? 'Reactivate' : 'Suspend'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingOrg({ id: org.id, name: org.name })}
                            className="inline-flex min-h-[34px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-700 dark:text-rose-300"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Delete</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  {isEditing && (
                    <form
                      onSubmit={handleSaveOrgCommercial}
                      className="mt-4 grid grid-cols-1 gap-3 border-t border-[#E2DED5] pt-4 sm:grid-cols-3 dark:border-white/[0.08]"
                    >
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 dark:text-[#E8D59A]">
                          Organization Name
                        </label>
                        <input
                          type="text"
                          required
                          value={editOrgName}
                          onChange={(e) => setEditOrgName(e.target.value)}
                          className="mt-1 min-h-[38px] w-full rounded-lg border border-[#E2DED5] bg-[#F7F6F2] px-3 text-xs text-slate-950 dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 dark:text-[#E8D59A]">
                          Contact Email
                        </label>
                        <input
                          type="email"
                          dir="ltr"
                          value={editOrgContactEmail}
                          onChange={(e) => setEditOrgContactEmail(e.target.value)}
                          className="mt-1 min-h-[38px] w-full rounded-lg border border-[#E2DED5] bg-[#F7F6F2] px-3 text-xs text-slate-950 dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 dark:text-[#E8D59A]">
                          Contact Phone
                        </label>
                        <input
                          type="tel"
                          dir="ltr"
                          value={editOrgContactPhone}
                          onChange={(e) => setEditOrgContactPhone(e.target.value)}
                          className="mt-1 min-h-[38px] w-full rounded-lg border border-[#E2DED5] bg-[#F7F6F2] px-3 text-xs text-slate-950 dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 dark:text-[#E8D59A]">
                          Plan Tier
                        </label>
                        <select
                          value={editOrgPlanTier}
                          onChange={(e) => setEditOrgPlanTier(e.target.value as SubscriptionPlanTier)}
                          className="mt-1 min-h-[38px] w-full rounded-lg border border-[#E2DED5] bg-[#F7F6F2] px-3 text-xs text-slate-950 dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                        >
                          <option value="starter">Starter</option>
                          <option value="growth">Growth</option>
                          <option value="enterprise">Enterprise</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 dark:text-[#E8D59A]">
                          Monthly Price (USD)
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={editOrgMonthlyPrice}
                          onChange={(e) => setEditOrgMonthlyPrice(e.target.value)}
                          className="mt-1 min-h-[38px] w-full rounded-lg border border-[#E2DED5] bg-[#F7F6F2] px-3 font-mono text-xs text-slate-950 dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 dark:text-[#E8D59A]">
                          Seat Limit
                        </label>
                        <input
                          type="number"
                          min={1}
                          value={editOrgSeatLimit}
                          onChange={(e) => setEditOrgSeatLimit(e.target.value)}
                          className="mt-1 min-h-[38px] w-full rounded-lg border border-[#E2DED5] bg-[#F7F6F2] px-3 font-mono text-xs text-slate-950 dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                        />
                      </div>
                      <div className="flex justify-end gap-2 sm:col-span-3">
                        <button
                          type="button"
                          onClick={() => setEditingOrgId(null)}
                          className="min-h-[36px] rounded-lg border border-[#E2DED5] px-3.5 text-xs font-semibold text-slate-600 dark:border-white/[0.1] dark:text-[#A3A3A3]"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={busy}
                          className="btn-gold-luxury min-h-[36px] rounded-lg px-4 text-xs"
                        >
                          Save Commercial Details
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              );
            })}
            {filteredOrganizations.length === 0 && (
              <div className="luxury-card rounded-2xl p-8 text-center text-xs text-slate-500 dark:text-[#A3A3A3]">
                No customer organizations match your current filter.
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== TAB 3: SUBSCRIPTIONS & PLANS ==================== */}
      {tab === 'subscriptions' && (
        <div className="mt-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {(['all', 'active', 'trial', 'suspended', 'expired', 'cancelled'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setSubStatusFilter(st)}
                  className={`min-h-[36px] rounded-xl px-3.5 text-xs font-semibold capitalize ${
                    subStatusFilter === st
                      ? 'btn-gold-luxury'
                      : 'border border-[#E2DED5] bg-white text-slate-700 dark:border-white/[0.1] dark:bg-[#141414] dark:text-[#A3A3A3]'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={async () => {
                  const res = await runSubscriptionExpirationChecks();
                  if (res) setSubDashboard(res);
                }}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[#E2DED5] bg-white px-3.5 text-xs font-semibold text-slate-800 dark:border-white/[0.1] dark:bg-[#141414] dark:text-[#FFFFFF]"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Run Expiration Check</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('subscriptions')}
                className="btn-gold-luxury inline-flex min-h-[36px] items-center gap-1.5 rounded-xl px-4 text-xs"
              >
                <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Full Billing Manager</span>
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {filteredSubscriptions.map((row) => {
              const sub = row.subscription;
              return (
                <div key={sub.id} className="luxury-card rounded-2xl p-5">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="font-display text-sm font-bold text-slate-950 dark:text-[#FFFFFF]">
                        {row.organization.name}{' '}
                        <span className="font-mono text-xs font-normal text-slate-500 dark:text-[#A3A3A3]">
                          · {sub.planName} ({sub.billingCycle})
                        </span>
                      </p>
                      <p className="mt-1 font-mono text-xs tabular-nums text-slate-600 dark:text-[#A3A3A3]">
                        Status: {sub.status} {sub.isTrial ? '(Trial)' : ''} · Payment:{' '}
                        {sub.paymentStatus} · Price: {formatMoney(sub.monthlyPriceUsd)}/mo · Seats:{' '}
                        {row.activeUserCount}/{sub.seatLimit}
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] tabular-nums text-slate-500 dark:text-[#A3A3A3]">
                        Ends: {formatLocaleDateTime(sub.endDate, locale)} · Recorded Payments:{' '}
                        {row.payments.length}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          void handleSubAction(row.organization.id, 'record_payment', {
                            paymentAmountUsd: sub.monthlyPriceUsd,
                            reason: 'Manual payment recorded by Root Platform Owner',
                          })
                        }
                        className="btn-gold-luxury min-h-[32px] rounded-lg px-3 text-xs"
                      >
                        Record Payment
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void handleSubAction(row.organization.id, 'record_failed_payment', {
                            paymentAmountUsd: sub.monthlyPriceUsd,
                            reason: 'Failed payment attempt recorded',
                          })
                        }
                        className="min-h-[32px] rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 text-xs font-semibold text-rose-700 dark:text-rose-300"
                      >
                        Log Failed Payment
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void handleSubAction(row.organization.id, 'extend_contract', {
                            extendDays: 30,
                          })
                        }
                        className="min-h-[32px] rounded-lg border border-[#E2DED5] bg-white px-3 text-xs font-semibold text-slate-700 dark:border-white/[0.1] dark:bg-[#141414] dark:text-[#FFFFFF]"
                      >
                        +30d
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void handleSubAction(
                            row.organization.id,
                            sub.status === 'suspended' ? 'reactivate' : 'suspend'
                          )
                        }
                        className="min-h-[32px] rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 text-xs font-semibold text-amber-700 dark:text-amber-300"
                      >
                        {sub.status === 'suspended' ? 'Reactivate' : 'Suspend'}
                      </button>
                      {sub.status !== 'cancelled' && (
                        <button
                          type="button"
                          onClick={() => void handleSubAction(row.organization.id, 'cancel')}
                          className="min-h-[32px] rounded-lg border border-[#E2DED5] bg-white px-3 text-xs font-semibold text-slate-600 dark:border-white/[0.1] dark:bg-[#141414] dark:text-[#A3A3A3]"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
            {filteredSubscriptions.length === 0 && (
              <div className="luxury-card rounded-2xl p-8 text-center text-xs text-slate-500 dark:text-[#A3A3A3]">
                No subscriptions in this status category.
              </div>
            )}
          </div>

          {/* Subscription Plan Pricing Catalog */}
          <div className="luxury-card rounded-2xl p-6">
            <h2 className="font-display text-base font-bold text-slate-950 dark:text-[#FFFFFF]">
              Subscription Plan Catalog (Monthly & Annual Pricing)
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
              {(['starter', 'growth', 'enterprise'] as const).map((tier) => {
                const draft = planDrafts[tier];
                if (!draft) return null;
                return (
                  <div
                    key={tier}
                    className="rounded-xl border border-[#E2DED5] bg-[#F7F6F2] p-4 dark:border-white/[0.08] dark:bg-[#0A0A0A]"
                  >
                    <p className="font-display text-sm font-bold uppercase text-[#8B6D1B] dark:text-[#FFE26A]">
                      {tier}
                    </p>
                    <div className="mt-3 space-y-2.5 text-xs">
                      <div>
                        <label className="block text-[11px] text-slate-500 dark:text-[#A3A3A3]">
                          Display Name
                        </label>
                        <input
                          type="text"
                          value={draft.name}
                          onChange={(e) =>
                            setPlanDrafts((prev) => ({
                              ...prev,
                              [tier]: { ...draft, name: e.target.value },
                            }))
                          }
                          className="mt-1 min-h-[36px] w-full rounded-lg border border-[#E2DED5] bg-white px-2.5 text-xs dark:border-white/[0.1] dark:bg-[#141414] dark:text-[#FFFFFF]"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[11px] text-slate-500 dark:text-[#A3A3A3]">
                            Monthly ($ USD)
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={draft.monthlyPriceUsd}
                            onChange={(e) =>
                              setPlanDrafts((prev) => ({
                                ...prev,
                                [tier]: { ...draft, monthlyPriceUsd: Number(e.target.value) || 0 },
                              }))
                            }
                            className="mt-1 min-h-[36px] w-full rounded-lg border border-[#E2DED5] bg-white px-2.5 font-mono text-xs dark:border-white/[0.1] dark:bg-[#141414] dark:text-[#FFFFFF]"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-slate-500 dark:text-[#A3A3A3]">
                            Annual ($ USD)
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={draft.annualPriceUsd ?? draft.monthlyPriceUsd * 10}
                            onChange={(e) =>
                              setPlanDrafts((prev) => ({
                                ...prev,
                                [tier]: { ...draft, annualPriceUsd: Number(e.target.value) || 0 },
                              }))
                            }
                            className="mt-1 min-h-[36px] w-full rounded-lg border border-[#E2DED5] bg-white px-2.5 font-mono text-xs dark:border-white/[0.1] dark:bg-[#141414] dark:text-[#FFFFFF]"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[11px] text-slate-500 dark:text-[#A3A3A3]">
                            Included Seats
                          </label>
                          <input
                            type="number"
                            min={1}
                            value={draft.includedSeats}
                            onChange={(e) =>
                              setPlanDrafts((prev) => ({
                                ...prev,
                                [tier]: { ...draft, includedSeats: Number(e.target.value) || 1 },
                              }))
                            }
                            className="mt-1 min-h-[36px] w-full rounded-lg border border-[#E2DED5] bg-white px-2.5 font-mono text-xs dark:border-white/[0.1] dark:bg-[#141414] dark:text-[#FFFFFF]"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-slate-500 dark:text-[#A3A3A3]">
                            Extra Seat ($/mo)
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={draft.perExtraSeatUsd}
                            onChange={(e) =>
                              setPlanDrafts((prev) => ({
                                ...prev,
                                [tier]: { ...draft, perExtraSeatUsd: Number(e.target.value) || 0 },
                              }))
                            }
                            className="mt-1 min-h-[36px] w-full rounded-lg border border-[#E2DED5] bg-white px-2.5 font-mono text-xs dark:border-white/[0.1] dark:bg-[#141414] dark:text-[#FFFFFF]"
                          />
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleSavePlan(tier)}
                        disabled={busy}
                        className="btn-gold-luxury mt-2 min-h-[36px] w-full rounded-lg text-xs"
                      >
                        Save {tier.toUpperCase()} Plan
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 4: GLOBAL FINANCIALS ==================== */}
      {tab === 'financials' && (
        <div className="mt-6 space-y-6">
          {/* Honest Ledger Notice */}
          <div className="rounded-2xl border border-[#F5C518]/35 bg-[#F5C518]/10 px-5 py-3.5 text-xs text-[#8B6D1B] dark:border-[#F5C518]/25 dark:bg-[#1A1508] dark:text-[#FFE26A]">
            <strong>Real Recorded Ledger Only:</strong>{' '}
            {financials?.paymentGatewayConnected
              ? 'Connected payment processor ledger active.'
              : 'No external payment gateway is connected yet. All totals, MRR, ARR, and reports reflect actual recorded subscription payments only — never simulated revenue.'}
          </div>

          {/* Financial Summary Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="luxury-card-gold rounded-2xl p-5">
              <p className="text-xs text-[#8B6D1B] dark:text-[#E8D59A]">Total Recorded Revenue</p>
              <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-950 dark:text-[#FFE26A]">
                {formatMoney(financials?.summary.totalRevenueUsd ?? 0)}
              </p>
              <p className="mt-1 font-mono text-xs tabular-nums text-slate-600 dark:text-[#A3A3A3]">
                All-time collected payments
              </p>
            </div>
            <div className="luxury-card rounded-2xl p-5">
              <p className="text-xs text-slate-500 dark:text-[#A3A3A3]">Monthly / Annual Collected</p>
              <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-950 dark:text-[#FFFFFF]">
                {formatMoney(financials?.summary.monthlyRevenueUsd ?? 0)}
              </p>
              <p className="mt-1 font-mono text-xs tabular-nums text-slate-500 dark:text-[#A3A3A3]">
                YTD Annual: {formatMoney(financials?.summary.annualRevenueUsd ?? 0)}
              </p>
            </div>
            <div className="luxury-card rounded-2xl p-5">
              <p className="text-xs text-slate-500 dark:text-[#A3A3A3]">Active MRR / ARR</p>
              <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                {formatMoney(financials?.summary.mrrUsd ?? 0)}
              </p>
              <p className="mt-1 font-mono text-xs tabular-nums text-slate-500 dark:text-[#A3A3A3]">
                ARR: {formatMoney(financials?.summary.arrUsd ?? 0)}
              </p>
            </div>
            <div className="luxury-card rounded-2xl p-5">
              <p className="text-xs text-slate-500 dark:text-[#A3A3A3]">Outstanding & Failed</p>
              <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-rose-600 dark:text-rose-400">
                {formatMoney(financials?.summary.outstandingPaymentsUsd ?? 0)}
              </p>
              <p className="mt-1 font-mono text-xs tabular-nums text-slate-500 dark:text-[#A3A3A3]">
                {financials?.summary.failedPaymentsCount ?? 0} failed (
                {formatMoney(financials?.summary.failedPaymentsUsd ?? 0)})
              </p>
            </div>
          </div>

          {/* Revenue Growth Chart & Report Switcher */}
          <div className="luxury-card rounded-2xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-[#F5C518]" aria-hidden="true" />
                <h2 className="font-display text-base font-bold text-slate-950 dark:text-[#FFFFFF]">
                  Revenue Growth & Financial Reports
                </h2>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setFinancialReportMode('monthly')}
                  className={`min-h-[32px] rounded-lg px-3 text-xs font-semibold ${
                    financialReportMode === 'monthly'
                      ? 'btn-gold-luxury'
                      : 'border border-[#E2DED5] text-slate-600 dark:border-white/[0.1] dark:text-[#A3A3A3]'
                  }`}
                >
                  Monthly Report
                </button>
                <button
                  type="button"
                  onClick={() => setFinancialReportMode('annual')}
                  className={`min-h-[32px] rounded-lg px-3 text-xs font-semibold ${
                    financialReportMode === 'annual'
                      ? 'btn-gold-luxury'
                      : 'border border-[#E2DED5] text-slate-600 dark:border-white/[0.1] dark:text-[#A3A3A3]'
                  }`}
                >
                  Annual Report
                </button>
              </div>
            </div>

            {financialReportMode === 'monthly' ? (
              <div className="mt-6">
                <div className="grid h-48 grid-cols-6 items-end gap-3 border-b border-[#E2DED5] pb-3 sm:grid-cols-12 dark:border-white/[0.08]">
                  {(financials?.monthlyReport ?? []).map((pt) => {
                    const collectedPct = Math.round((pt.collectedRevenueUsd / maxMonthlyChartVal) * 100);
                    return (
                      <div key={pt.month} className="flex h-full flex-col items-center justify-end gap-1.5">
                        <span className="font-mono text-[10px] tabular-nums text-slate-500 dark:text-[#A3A3A3]">
                          {pt.collectedRevenueUsd > 0 ? `$${pt.collectedRevenueUsd}` : '$0'}
                        </span>
                        <div className="flex w-full items-end justify-center gap-0.5 h-32">
                          <div
                            title={`${pt.month}: Collected ${formatMoney(pt.collectedRevenueUsd)}`}
                            style={{ height: `${Math.max(4, collectedPct)}%` }}
                            className="w-full max-w-[22px] rounded-t-md bg-gradient-to-t from-[#B88714] to-[#FFE26A]"
                          />
                        </div>
                        <span className="font-mono text-[10px] tabular-nums text-slate-500 dark:text-[#A3A3A3]">
                          {pt.month.slice(5)}
                        </span>
                      </div>
                    );
                  })}
                </div>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-start text-xs">
                    <thead>
                      <tr className="border-b border-[#E2DED5] text-slate-500 dark:border-white/[0.08] dark:text-[#A3A3A3]">
                        <th className="py-2 text-start font-semibold">Month</th>
                        <th className="py-2 text-end font-semibold">Collected Revenue</th>
                        <th className="py-2 text-end font-semibold">MRR</th>
                        <th className="py-2 text-end font-semibold">Failed USD</th>
                        <th className="py-2 text-end font-semibold">New Subs</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2DED5] font-mono tabular-nums dark:divide-white/[0.06]">
                      {(financials?.monthlyReport ?? []).slice().reverse().slice(0, 6).map((row) => (
                        <tr key={row.month}>
                          <td className="py-2 text-slate-900 dark:text-[#FFFFFF]">{row.month}</td>
                          <td className="py-2 text-end text-[#8B6D1B] dark:text-[#FFE26A]">
                            {formatMoney(row.collectedRevenueUsd)}
                          </td>
                          <td className="py-2 text-end text-slate-700 dark:text-[#D4D4D4]">
                            {formatMoney(row.mrrUsd)}
                          </td>
                          <td className="py-2 text-end text-rose-600 dark:text-rose-400">
                            {formatMoney(row.failedRevenueUsd)}
                          </td>
                          <td className="py-2 text-end text-slate-700 dark:text-[#D4D4D4]">
                            {row.newSubscriptions}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-start text-xs">
                  <thead>
                    <tr className="border-b border-[#E2DED5] text-slate-500 dark:border-white/[0.08] dark:text-[#A3A3A3]">
                      <th className="py-2 text-start font-semibold">Year</th>
                      <th className="py-2 text-end font-semibold">Collected Revenue</th>
                      <th className="py-2 text-end font-semibold">New Subscriptions</th>
                      <th className="py-2 text-end font-semibold">Cancellations</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2DED5] font-mono tabular-nums dark:divide-white/[0.06]">
                    {(financials?.annualReport ?? []).map((row) => (
                      <tr key={row.year}>
                        <td className="py-2.5 text-slate-900 dark:text-[#FFFFFF]">{row.year}</td>
                        <td className="py-2.5 text-end text-[#8B6D1B] dark:text-[#FFE26A]">
                          {formatMoney(row.collectedRevenueUsd)}
                        </td>
                        <td className="py-2.5 text-end text-slate-700 dark:text-[#D4D4D4]">
                          {row.newSubscriptions}
                        </td>
                        <td className="py-2.5 text-end text-rose-600 dark:text-rose-400">
                          {row.cancellations}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Revenue by Plan & Revenue per Organization */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="luxury-card rounded-2xl p-6">
              <h3 className="font-display text-sm font-bold text-slate-950 dark:text-[#FFFFFF]">
                Revenue by Subscription Plan
              </h3>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-[#E2DED5] text-slate-500 dark:border-white/[0.08] dark:text-[#A3A3A3]">
                      <th className="py-2 text-start font-semibold">Plan</th>
                      <th className="py-2 text-end font-semibold">Paying</th>
                      <th className="py-2 text-end font-semibold">Total Orgs</th>
                      <th className="py-2 text-end font-semibold">MRR</th>
                      <th className="py-2 text-end font-semibold">Collected</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2DED5] font-mono tabular-nums dark:divide-white/[0.06]">
                    {(financials?.revenueByPlan ?? []).map((p) => (
                      <tr key={p.planTier}>
                        <td className="py-2.5 font-sans font-semibold text-slate-900 dark:text-[#FFFFFF]">
                          {p.planName}
                        </td>
                        <td className="py-2.5 text-end text-emerald-700 dark:text-emerald-400">
                          {p.payingOrganizationsCount}
                        </td>
                        <td className="py-2.5 text-end text-slate-500 dark:text-[#A3A3A3]">
                          {p.organizationsCount}
                        </td>
                        <td className="py-2.5 text-end text-slate-900 dark:text-[#FFFFFF]">
                          {formatMoney(p.mrrUsd)}
                        </td>
                        <td className="py-2.5 text-end text-[#8B6D1B] dark:text-[#FFE26A]">
                          {formatMoney(p.collectedRevenueUsd)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="luxury-card rounded-2xl p-6">
              <h3 className="font-display text-sm font-bold text-slate-950 dark:text-[#FFFFFF]">
                Revenue per Organization
              </h3>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-[#E2DED5] text-slate-500 dark:border-white/[0.08] dark:text-[#A3A3A3]">
                      <th className="py-2 text-start font-semibold">Organization</th>
                      <th className="py-2 text-start font-semibold">Plan</th>
                      <th className="py-2 text-end font-semibold">Monthly</th>
                      <th className="py-2 text-end font-semibold">Collected</th>
                      <th className="py-2 text-end font-semibold">Due</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2DED5] font-mono tabular-nums dark:divide-white/[0.06]">
                    {(financials?.revenuePerOrganization ?? []).map((o) => (
                      <tr key={o.organizationId}>
                        <td className="py-2.5 font-sans font-semibold text-slate-900 dark:text-[#FFFFFF]">
                          {o.organizationName}
                        </td>
                        <td className="py-2.5 font-sans text-slate-500 dark:text-[#A3A3A3]">
                          {o.planName}
                        </td>
                        <td className="py-2.5 text-end text-slate-800 dark:text-[#E5E5E5]">
                          {formatMoney(o.monthlyPriceUsd)}
                        </td>
                        <td className="py-2.5 text-end text-emerald-700 dark:text-emerald-400">
                          {formatMoney(o.totalCollectedUsd)}
                        </td>
                        <td className="py-2.5 text-end text-rose-600 dark:text-rose-400">
                          {formatMoney(o.outstandingBalanceUsd)}
                        </td>
                      </tr>
                    ))}
                    {(financials?.revenuePerOrganization ?? []).length === 0 && (
                      <tr>
                        <td colSpan={5} className="py-6 text-center font-sans text-slate-500">
                          No customer organizations recorded yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Recent Recorded Payments Ledger */}
          <div className="luxury-card rounded-2xl p-6">
            <h3 className="font-display text-sm font-bold text-slate-950 dark:text-[#FFFFFF]">
              Recent Recorded Payments
            </h3>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-[#E2DED5] text-slate-500 dark:border-white/[0.08] dark:text-[#A3A3A3]">
                    <th className="py-2 text-start font-semibold">Date</th>
                    <th className="py-2 text-start font-semibold">Organization</th>
                    <th className="py-2 text-start font-semibold">Method</th>
                    <th className="py-2 text-start font-semibold">Status</th>
                    <th className="py-2 text-end font-semibold">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2DED5] font-mono tabular-nums dark:divide-white/[0.06]">
                  {(financials?.recentPayments ?? []).map((p) => (
                    <tr key={p.id}>
                      <td className="py-2 text-slate-600 dark:text-[#A3A3A3]">
                        {formatLocaleDateTime(p.paidAt ?? p.createdAt, locale)}
                      </td>
                      <td className="py-2 font-sans font-semibold text-slate-900 dark:text-[#FFFFFF]">
                        {p.organizationName}
                      </td>
                      <td className="py-2 text-slate-600 dark:text-[#A3A3A3]">{p.method}</td>
                      <td
                        className={`py-2 font-semibold ${
                          p.status === 'paid'
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {p.status}
                      </td>
                      <td className="py-2 text-end text-[#8B6D1B] dark:text-[#FFE26A]">
                        {formatMoney(p.amountUsd)}
                      </td>
                    </tr>
                  ))}
                  {(financials?.recentPayments ?? []).length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-6 text-center font-sans text-slate-500">
                        No recorded payments yet. Record a payment under Subscriptions to update this ledger.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 5: BUSINESS OWNERS ==================== */}
      {tab === 'businessOwners' && (
        <div className="mt-6 space-y-4">
          <div className="luxury-card rounded-2xl p-6">
            <h2 className="font-display text-base font-bold text-slate-950 dark:text-[#FFFFFF]">
              Business Owner Accounts ({businessOwners.length})
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-[#A3A3A3]">
              Commercial governance over customer Business Owners. Regular employees remain strictly
              private inside each tenant workspace.
            </p>
            <div className="mt-4 space-y-3">
              {businessOwners.map((owner) => {
                const isReassigning = reassignOwnerId === owner.user.id;
                return (
                  <div
                    key={owner.user.id}
                    className="rounded-xl border border-[#E2DED5] bg-[#F7F6F2] p-4 dark:border-white/[0.08] dark:bg-[#0A0A0A]"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-bold text-slate-950 dark:text-[#FFFFFF]">
                          {owner.user.displayName}{' '}
                          <span className="font-mono text-xs font-normal text-slate-500 dark:text-[#A3A3A3]">
                            · {owner.user.email}
                          </span>
                        </p>
                        <p className="mt-1 font-mono text-xs text-slate-600 dark:text-[#A3A3A3]">
                          Org: {owner.organizationName} ({owner.organizationStatus}) · Plan:{' '}
                          {owner.subscriptionPlan} · Sub: {owner.subscriptionStatus} · Account:{' '}
                          {owner.user.status}
                        </p>
                        <p className="mt-0.5 font-mono text-[11px] text-slate-500 dark:text-[#A3A3A3]">
                          Created: {formatLocaleDateTime(owner.user.createdAt, locale)}
                          {' · '}Security Events: {owner.recentSecurityEvents.length}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            void updatePlatformBusinessOwner(owner.user.id, {
                              action: owner.user.status === 'suspended' ? 'reactivate' : 'suspend',
                              reason: 'Root Platform Owner account governance action',
                            })
                          }
                          className={`min-h-[34px] rounded-lg px-3 text-xs font-semibold ${
                            owner.user.status === 'suspended'
                              ? 'btn-gold-luxury'
                              : 'border border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                          }`}
                        >
                          {owner.user.status === 'suspended' ? 'Reactivate' : 'Suspend'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (isReassigning) {
                              setReassignOwnerId(null);
                            } else {
                              setReassignOwnerId(owner.user.id);
                              setReassignTargetOrgId(owner.organizationId);
                            }
                          }}
                          className="min-h-[34px] rounded-lg border border-[#E2DED5] bg-white px-3 text-xs font-semibold text-slate-800 dark:border-white/[0.1] dark:bg-[#141414] dark:text-[#FFFFFF]"
                        >
                          Reassign Org
                        </button>
                      </div>
                    </div>

                    {isReassigning && (
                      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#E2DED5] pt-3 dark:border-white/[0.08]">
                        <select
                          value={reassignTargetOrgId}
                          onChange={(e) => setReassignTargetOrgId(e.target.value)}
                          className="min-h-[36px] flex-1 rounded-lg border border-[#E2DED5] bg-white px-3 text-xs text-slate-900 dark:border-white/[0.1] dark:bg-[#141414] dark:text-[#FFFFFF]"
                        >
                          {organizations
                            .filter((o) => o.organization.id !== 'platform-root')
                            .map((o) => (
                              <option key={o.organization.id} value={o.organization.id}>
                                {o.organization.name} ({o.organization.id})
                              </option>
                            ))}
                        </select>
                        <button
                          type="button"
                          onClick={async () => {
                            const ok = await updatePlatformBusinessOwner(owner.user.id, {
                              action: 'reassign_org',
                              targetOrganizationId: reassignTargetOrgId,
                            });
                            if (ok) setReassignOwnerId(null);
                          }}
                          className="btn-gold-luxury min-h-[36px] rounded-lg px-4 text-xs"
                        >
                          Confirm Reassign
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
              {businessOwners.length === 0 && (
                <p className="py-6 text-center text-xs text-slate-500 dark:text-[#A3A3A3]">
                  No Business Owner accounts registered yet. Create an organization and issue a BIZ-
                  invitation code.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 6: INVITATION CODES (`BIZ-`) ==================== */}
      {tab === 'invitations' && (
        <div className="mt-6 space-y-6">
          <form onSubmit={handleCreateBizInvite} className="luxury-card-gold rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-base font-bold text-slate-950 dark:text-[#FFFFFF]">
              Generate Business Owner Invitation Code (BIZ-)
            </h2>
            <p className="text-xs text-slate-600 dark:text-[#A3A3A3]">
              Cryptographically hashed codes restricted exclusively to the Root Platform Owner. Bind
              strictly to an existing organization or allow provisioning a new business workspace.
              Never grants Platform Owner privileges.
            </p>
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-[#E8D59A]">
                  Bind to Organization
                </label>
                <select
                  value={bizTargetOrgId}
                  onChange={(e) => setBizTargetOrgId(e.target.value)}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[#E2DED5] bg-white px-3 text-xs text-slate-950 dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                >
                  <option value="">Create New Organization on Signup</option>
                  {organizations
                    .filter((o) => o.organization.id !== 'platform-root')
                    .map((o) => (
                      <option key={o.organization.id} value={o.organization.id}>
                        Bind strictly to: {o.organization.name}
                      </option>
                    ))}
                </select>
              </div>
              {!bizTargetOrgId && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-[#E8D59A]">
                    Intended Company Name
                  </label>
                  <input
                    type="text"
                    value={bizCompanyName}
                    onChange={(e) => setBizCompanyName(e.target.value)}
                    placeholder="Acme Corp"
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[#E2DED5] bg-white px-3 text-xs text-slate-950 dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                  />
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-[#E8D59A]">
                  Restrict to Owner Email (Optional)
                </label>
                <input
                  type="email"
                  dir="ltr"
                  value={bizOwnerEmail}
                  onChange={(e) => setBizOwnerEmail(e.target.value)}
                  placeholder="owner@client.com"
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[#E2DED5] bg-white px-3 text-xs text-slate-950 dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-[#E8D59A]">
                  Plan Tier
                </label>
                <select
                  value={bizPlanTier}
                  onChange={(e) => setBizPlanTier(e.target.value as SubscriptionPlanTier)}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[#E2DED5] bg-white px-3 text-xs text-slate-950 dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                >
                  <option value="starter">Starter</option>
                  <option value="growth">Growth</option>
                  <option value="enterprise">Enterprise</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-[#E8D59A]">
                  Max Uses / Expiration (Days)
                </label>
                <div className="mt-1 grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={bizMaxUses}
                    onChange={(e) => setBizMaxUses(e.target.value)}
                    placeholder="Uses"
                    className="min-h-[40px] w-full rounded-xl border border-[#E2DED5] bg-white px-3 font-mono text-xs text-slate-950 dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                  />
                  <input
                    type="number"
                    min={1}
                    max={180}
                    value={bizExpiresDays}
                    onChange={(e) => setBizExpiresDays(e.target.value)}
                    placeholder="Days"
                    className="min-h-[40px] w-full rounded-xl border border-[#E2DED5] bg-white px-3 font-mono text-xs text-slate-950 dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-[#E8D59A]">
                  Notes
                </label>
                <input
                  type="text"
                  value={bizNotes}
                  onChange={(e) => setBizNotes(e.target.value)}
                  placeholder="Enterprise contract Q4"
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[#E2DED5] bg-white px-3 text-xs text-slate-950 dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                />
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={busy}
                className="btn-gold-luxury inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-5 text-xs"
              >
                <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Generate Business Owner Code</span>
              </button>
            </div>
          </form>

          {/* Existing BIZ- Codes & Redemption History */}
          <div className="luxury-card rounded-2xl p-6">
            <h3 className="font-display text-sm font-bold text-slate-950 dark:text-[#FFFFFF]">
              Business Owner Invitation Codes & Redemptions ({businessOnboardingInvites.length})
            </h3>
            <div className="mt-4 space-y-2.5">
              {businessOnboardingInvites.map((inv) => (
                <div
                  key={inv.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2DED5] bg-[#F7F6F2] p-3.5 text-xs dark:border-white/[0.08] dark:bg-[#0A0A0A]"
                >
                  <div>
                    <p className="font-mono font-bold text-slate-950 dark:text-[#FFFFFF]">
                      {inv.codePreview}{' '}
                      <span className="font-sans font-normal text-slate-500 dark:text-[#A3A3A3]">
                        ·{' '}
                        {inv.targetOrganizationName
                          ? `Bound Org: ${inv.targetOrganizationName}`
                          : inv.intendedCompanyName || 'New Org on Signup'}
                      </span>
                    </p>
                    <p className="mt-0.5 font-mono text-[11px] text-slate-600 dark:text-[#A3A3A3]">
                      Status: {inv.status} · Uses: {inv.usedCount}/{inv.maxUses} · Expires:{' '}
                      {formatLocaleDateTime(inv.expiresAt, locale)}
                      {inv.intendedEmail ? ` · Email: ${inv.intendedEmail}` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        const res = await regenerateBusinessOnboardingInvite(inv.id);
                        if (res) {
                          setLatestBizInvite({
                            code: res.code,
                            token: res.token,
                            orgName: inv.targetOrganizationName || inv.intendedCompanyName,
                          });
                        }
                      }}
                      className="min-h-[32px] rounded-lg border border-[#E2DED5] bg-white px-3 text-xs font-semibold text-slate-800 dark:border-white/[0.1] dark:bg-[#141414] dark:text-[#FFFFFF]"
                    >
                      Regenerate
                    </button>
                    {inv.status === 'pending' && (
                      <button
                        type="button"
                        onClick={() => void revokeBusinessOnboardingInvite(inv.id)}
                        className="min-h-[32px] rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 text-xs font-semibold text-rose-700 dark:text-rose-300"
                      >
                        Revoke
                      </button>
                    )}
                  </div>
                </div>
              ))}
              {businessOnboardingInvites.length === 0 && (
                <p className="py-6 text-center text-xs text-slate-500 dark:text-[#A3A3A3]">
                  No Business Owner invitation codes created yet.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 7: PLATFORM SETTINGS ==================== */}
      {tab === 'settings' && (
        <div className="mt-6 space-y-6">
          <form onSubmit={handleSaveSettings} className="luxury-card rounded-2xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2DED5] pb-4 dark:border-white/[0.08]">
              <div>
                <h2 className="font-display text-base font-bold text-slate-950 dark:text-[#FFFFFF]">
                  Global Platform Settings & Policies
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-[#A3A3A3]">
                  Official Root Owner:{' '}
                  <span className="font-mono font-semibold text-[#8B6D1B] dark:text-[#FFE26A]">
                    {officialRootEmail}
                  </span>{' '}
                  (Immutable Root Identity)
                </p>
              </div>
              <button
                type="submit"
                disabled={busy}
                className="btn-gold-luxury min-h-[40px] rounded-xl px-5 text-xs"
              >
                Save Platform Settings
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-[#E8D59A]">
                  Platform Brand Name
                </label>
                <input
                  type="text"
                  value={platformName}
                  onChange={(e) => setPlatformName(e.target.value)}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3 text-xs dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-[#E8D59A]">
                  Global Support Email
                </label>
                <input
                  type="email"
                  dir="ltr"
                  value={supportEmail}
                  onChange={(e) => setSupportEmail(e.target.value)}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3 text-xs dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-[#E8D59A]">
                  Default Language
                </label>
                <select
                  value={defaultLanguage}
                  onChange={(e) => setDefaultLanguage(e.target.value as 'en' | 'he' | 'ka')}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3 text-xs dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                >
                  <option value="en">English (EN)</option>
                  <option value="he">Hebrew (HE)</option>
                  <option value="ka">Georgian (KA)</option>
                </select>
              </div>
              <div className="sm:col-span-3">
                <label className="block text-xs font-semibold text-slate-700 dark:text-[#E8D59A]">
                  Global Notification Banner (Optional)
                </label>
                <input
                  type="text"
                  value={globalNotificationBanner}
                  onChange={(e) => setGlobalNotificationBanner(e.target.value)}
                  placeholder="Optional maintenance or platform-wide announcement..."
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3 text-xs dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-[#E8D59A]">
                  Default Trial Days
                </label>
                <input
                  type="number"
                  min={1}
                  max={90}
                  value={defaultTrialDays}
                  onChange={(e) => setDefaultTrialDays(e.target.value)}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3 font-mono text-xs dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-[#E8D59A]">
                  Trial Default Plan
                </label>
                <select
                  value={trialDefaultPlanTier}
                  onChange={(e) => setTrialDefaultPlanTier(e.target.value as SubscriptionPlanTier)}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3 text-xs dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                >
                  <option value="starter">Starter</option>
                  <option value="growth">Growth</option>
                  <option value="enterprise">Enterprise</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-[#E8D59A]">
                  Trial Seat Limit
                </label>
                <input
                  type="number"
                  min={1}
                  value={trialSeatLimit}
                  onChange={(e) => setTrialSeatLimit(e.target.value)}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3 font-mono text-xs dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-[#E8D59A]">
                  MFA Policy
                </label>
                <select
                  value={mfaPolicy}
                  onChange={(e) =>
                    setMfaPolicy(e.target.value as 'optional' | 'recommended' | 'required_for_admins')
                  }
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3 text-xs dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                >
                  <option value="optional">Optional</option>
                  <option value="recommended">Recommended</option>
                  <option value="required_for_admins">Required for Admins</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-[#E8D59A]">
                  Session TTL (Days)
                </label>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={sessionTtlDays}
                  onChange={(e) => setSessionTtlDays(e.target.value)}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3 font-mono text-xs dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-[#E8D59A]">
                  Audit Data Retention (Days)
                </label>
                <input
                  type="number"
                  min={30}
                  max={3650}
                  value={dataRetentionDays}
                  onChange={(e) => setDataRetentionDays(e.target.value)}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3 font-mono text-xs dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 border-t border-[#E2DED5] pt-4 text-xs sm:grid-cols-2 lg:grid-cols-3 dark:border-white/[0.08]">
              <label className="flex items-center gap-2 font-medium text-slate-800 dark:text-[#E5E5E5]">
                <input
                  type="checkbox"
                  checked={trialEnabled}
                  onChange={(e) => setTrialEnabled(e.target.checked)}
                  className="h-4 w-4 accent-[#F5C518]"
                />
                <span>Enable Self-Serve Free Trials</span>
              </label>
              <label className="flex items-center gap-2 font-medium text-slate-800 dark:text-[#E5E5E5]">
                <input
                  type="checkbox"
                  checked={allowSelfServeSignup}
                  onChange={(e) => setAllowSelfServeSignup(e.target.checked)}
                  className="h-4 w-4 accent-[#F5C518]"
                />
                <span>Allow Public Business Signup</span>
              </label>
              <label className="flex items-center gap-2 font-medium text-slate-800 dark:text-[#E5E5E5]">
                <input
                  type="checkbox"
                  checked={requireStepUpForSensitiveActions}
                  onChange={(e) => setRequireStepUpForSensitiveActions(e.target.checked)}
                  className="h-4 w-4 accent-[#F5C518]"
                />
                <span>Require Step-Up Auth for Sensitive Actions</span>
              </label>
              <label className="flex items-center gap-2 font-medium text-slate-800 dark:text-[#E5E5E5]">
                <input
                  type="checkbox"
                  checked={requireEmailVerification}
                  onChange={(e) => setRequireEmailVerification(e.target.checked)}
                  className="h-4 w-4 accent-[#F5C518]"
                />
                <span>Require Email Verification Policy</span>
              </label>
              <label className="flex items-center gap-2 font-medium text-slate-800 dark:text-[#E5E5E5]">
                <input
                  type="checkbox"
                  checked={allowAdditionalSuperAdmins}
                  onChange={(e) => setAllowAdditionalSuperAdmins(e.target.checked)}
                  className="h-4 w-4 accent-[#F5C518]"
                />
                <span>Allow Secondary Platform Admins</span>
              </label>
              <label className="flex items-center gap-2 font-medium text-slate-800 dark:text-[#E5E5E5]">
                <input
                  type="checkbox"
                  checked={allowManagerToAdminPromotion}
                  onChange={(e) => setAllowManagerToAdminPromotion(e.target.checked)}
                  className="h-4 w-4 accent-[#F5C518]"
                />
                <span>Allow Org Manager-to-Admin Promotion</span>
              </label>
            </div>

            <div className="border-t border-[#E2DED5] pt-4 dark:border-white/[0.08]">
              <p className="text-xs font-bold text-slate-900 dark:text-[#FFFFFF]">
                Global Feature Controls
              </p>
              <div className="mt-2.5 flex flex-wrap gap-4 text-xs">
                {(
                  [
                    ['freeTrialSignup', 'Free Trial Signup'],
                    ['employeeSelfRewards', 'Employee Self-Rewards'],
                    ['customBranding', 'Custom Tenant Branding'],
                    ['apiWebhooks', 'API Webhooks'],
                  ] as const
                ).map(([key, label]) => (
                  <label
                    key={key}
                    className="flex items-center gap-2 font-medium text-slate-800 dark:text-[#E5E5E5]"
                  >
                    <input
                      type="checkbox"
                      checked={featureControls[key]}
                      onChange={(e) =>
                        setFeatureControls((prev) => ({ ...prev, [key]: e.target.checked }))
                      }
                      className="h-4 w-4 accent-[#F5C518]"
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>
            </div>
          </form>

          {/* Root & Secondary Platform Admin Governance */}
          {isRootSuperAdmin && (
            <div className="luxury-card rounded-2xl p-6 space-y-4">
              <h3 className="font-display text-sm font-bold text-slate-950 dark:text-[#FFFFFF]">
                Platform Owner & Secondary Platform Admins
              </h3>
              <div className="space-y-2">
                {(platformControlOverview?.superAdmins ?? []).map((sa) => (
                  <div
                    key={sa.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-4 py-3 text-xs dark:border-white/[0.08] dark:bg-[#0A0A0A]"
                  >
                    <div>
                      <p className="font-semibold text-slate-950 dark:text-[#FFFFFF]">
                        {sa.displayName} · <span className="font-mono">{sa.email}</span>
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500 dark:text-[#A3A3A3]">
                        {sa.isRootSuperAdmin
                          ? 'Protected Original Root Platform Owner (Cannot be deleted or downgraded)'
                          : `Secondary Platform Admin · ${sa.status}`}
                      </p>
                    </div>
                    {!sa.isRootSuperAdmin && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            void updateSuperAdminAccount(sa.id, {
                              action: sa.status === 'suspended' ? 'reactivate' : 'suspend',
                            })
                          }
                          className="min-h-[32px] rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 text-xs font-semibold text-amber-700 dark:text-amber-300"
                        >
                          {sa.status === 'suspended' ? 'Reactivate' : 'Suspend'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            void updateSuperAdminAccount(sa.id, { action: 'revoke' })
                          }
                          className="min-h-[32px] rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 text-xs font-semibold text-rose-700 dark:text-rose-300"
                        >
                          Revoke
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {allowAdditionalSuperAdmins && (
                <form
                  onSubmit={handleInviteSa}
                  className="grid grid-cols-1 gap-3 border-t border-[#E2DED5] pt-4 sm:grid-cols-3 dark:border-white/[0.08]"
                >
                  <input
                    type="text"
                    required
                    value={newSaName}
                    onChange={(e) => setNewSaName(e.target.value)}
                    placeholder="Secondary Admin Name"
                    className="min-h-[38px] rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3 text-xs dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                  />
                  <input
                    type="email"
                    dir="ltr"
                    required
                    value={newSaEmail}
                    onChange={(e) => setNewSaEmail(e.target.value)}
                    placeholder="admin@focusrewards.com"
                    className="min-h-[38px] rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3 text-xs dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                  />
                  <button
                    type="submit"
                    disabled={busy}
                    className="btn-gold-luxury min-h-[38px] rounded-xl px-4 text-xs"
                  >
                    Invite Secondary Platform Admin
                  </button>
                </form>
              )}

              {latestSaInvite && (
                <div className="rounded-xl border border-[#F5C518]/40 bg-[#F5C518]/10 p-3 text-xs">
                  <p className="font-semibold text-[#8B6D1B] dark:text-[#FFE26A]">
                    One-Time Platform Admin Invite Link ({latestSaInvite.email}):
                  </p>
                  <p className="mt-1 break-all font-mono text-[11px]">{saInviteUrl}</p>
                  <button
                    type="button"
                    onClick={() => {
                      copyText(saInviteUrl);
                      setSaInviteCopied(true);
                    }}
                    className="btn-gold-luxury mt-2 min-h-[30px] rounded-lg px-3 text-[11px]"
                  >
                    {saInviteCopied ? 'Copied' : 'Copy Invite Link'}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB 8: SECURITY & AUDIT LOGS ==================== */}
      {tab === 'audit' && (
        <div className="mt-6 space-y-5">
          <div className="luxury-card-gold rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <UserCheck className="h-5 w-5 text-[#F5C518]" aria-hidden="true" />
              <div>
                <p className="text-sm font-bold text-slate-950 dark:text-[#FFFFFF]">
                  Tamper-Evident SHA-256 Audit Chain:{' '}
                  <span
                    className={
                      auditChain?.valid
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }
                  >
                    {auditChain?.valid ? 'INTACT & VERIFIED' : 'INTEGRITY ALERT'}
                  </span>
                </p>
                <p className="font-mono text-xs text-slate-600 dark:text-[#A3A3A3]">
                  {auditChain?.totalChecked ?? 0} verified records ·{' '}
                  {metrics?.totalSecurityDenials ?? 0} security & privacy denials logged
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setAuditFilter('all')}
                className={`min-h-[34px] rounded-lg px-3.5 text-xs font-semibold ${
                  auditFilter === 'all'
                    ? 'btn-gold-luxury'
                    : 'border border-[#E2DED5] bg-white text-slate-700 dark:border-white/[0.1] dark:bg-[#141414] dark:text-[#A3A3A3]'
                }`}
              >
                All Platform Logs
              </button>
              <button
                type="button"
                onClick={() => setAuditFilter('security')}
                className={`min-h-[34px] rounded-lg px-3.5 text-xs font-semibold ${
                  auditFilter === 'security'
                    ? 'btn-gold-luxury'
                    : 'border border-[#E2DED5] bg-white text-slate-700 dark:border-white/[0.1] dark:bg-[#141414] dark:text-[#A3A3A3]'
                }`}
              >
                Security & Privacy Denials
              </button>
            </div>
          </div>

          <div className="luxury-card rounded-2xl p-6">
            <div className="divide-y divide-[#E2DED5] dark:divide-white/[0.06]">
              {(auditFilter === 'security'
                ? platformControlOverview?.recentSecurityEvents ?? []
                : platformControlOverview?.recentAuditLogs ?? []
              ).map((log) => (
                <div key={log.id} className="flex flex-wrap items-start justify-between gap-4 py-3 text-xs">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`font-mono font-bold ${
                          log.action.startsWith('SECURITY_')
                            ? 'text-rose-600 dark:text-rose-400'
                            : 'text-[#8B6D1B] dark:text-[#FFE26A]'
                        }`}
                      >
                        {log.action}
                      </span>
                      <span className="font-mono text-[11px] text-slate-500 dark:text-[#A3A3A3]">
                        · {log.actorEmail ?? log.actorId} ({log.actorRole}) · target:{' '}
                        {log.targetId ?? '—'}
                      </span>
                    </div>
                    <p className="mt-1 text-slate-700 dark:text-[#D4D4D4]">
                      {localizeAuditLog(log, locale).summary}
                    </p>
                  </div>
                  <div className="shrink-0 text-end font-mono text-[11px] tabular-nums text-slate-500 dark:text-[#A3A3A3]">
                    <p>{formatLocaleDateTime(log.createdAt, locale)}</p>
                    {log.sequence !== undefined && <p>#{log.sequence}</p>}
                  </div>
                </div>
              ))}
              {(auditFilter === 'security'
                ? platformControlOverview?.recentSecurityEvents ?? []
                : platformControlOverview?.recentAuditLogs ?? []
              ).length === 0 && (
                <p className="py-8 text-center text-xs text-slate-500 dark:text-[#A3A3A3]">
                  No audit records in this view.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================== STEP-UP AUTH MODAL ==================== */}
      {stepUpModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setStepUpModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#050505]/80 p-4 backdrop-blur-sm"
        >
          <form
            onSubmit={handleStepUpVerify}
            onClick={(e) => e.stopPropagation()}
            className="luxury-card-gold w-full max-w-md rounded-2xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-[#F5C518]" aria-hidden="true" />
                <h2 className="font-display text-base font-bold text-slate-950 dark:text-[#FFFFFF]">
                  Root Platform Owner Step-Up Verification
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setStepUpModalOpen(false)}
                className="text-slate-500 hover:text-slate-900 dark:text-[#A3A3A3]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs text-slate-600 dark:text-[#A3A3A3]">
              Re-enter your Root Platform Owner password to unlock sensitive governance actions for
              15 minutes.
            </p>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={stepUpPasswordInput}
              onChange={(e) => setStepUpPasswordInput(e.target.value)}
              placeholder="Enter Root Platform Owner password"
              className="min-h-[42px] w-full rounded-xl border border-[#E2DED5] bg-white px-3.5 text-sm text-slate-950 outline-none focus:border-[#D4AF37] dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setStepUpModalOpen(false)}
                className="min-h-[40px] rounded-xl border border-[#E2DED5] px-4 text-xs font-semibold text-slate-600 dark:border-white/[0.1] dark:text-[#A3A3A3]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="btn-gold-luxury min-h-[40px] rounded-xl px-5 text-xs"
              >
                Verify Identity
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ==================== PROTECTED PERMANENT DELETE MODAL ==================== */}
      {deletingOrg && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setDeletingOrg(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#050505]/80 p-4 backdrop-blur-sm"
        >
          <form
            onSubmit={handleDeleteOrganization}
            onClick={(e) => e.stopPropagation()}
            className="luxury-card w-full max-w-md rounded-2xl border-rose-500/40 p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-rose-600 dark:text-rose-400">
                Permanently Delete Organization
              </h2>
              <button
                type="button"
                onClick={() => setDeletingOrg(null)}
                className="text-slate-500"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-[#A3A3A3]">
              This permanently removes <strong>{deletingOrg.name}</strong> and its subscription
              workspace. Type the exact organization name and provide a written audit reason.
            </p>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-[#E8D59A]">
                Type exact name: {deletingOrg.name}
              </label>
              <input
                type="text"
                required
                value={deleteConfirmName}
                onChange={(e) => setDeleteConfirmName(e.target.value)}
                className="mt-1 min-h-[40px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3 text-xs dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-[#E8D59A]">
                Audit Reason *
              </label>
              <input
                type="text"
                required
                minLength={5}
                value={deleteReason}
                onChange={(e) => setDeleteReason(e.target.value)}
                placeholder="Contract terminated per customer written request"
                className="mt-1 min-h-[40px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3 text-xs dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeletingOrg(null)}
                className="min-h-[38px] rounded-xl border border-[#E2DED5] px-4 text-xs font-semibold text-slate-600 dark:border-white/[0.1] dark:text-[#A3A3A3]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy || deleteConfirmName.trim() !== deletingOrg.name}
                className="min-h-[38px] rounded-xl bg-rose-600 px-4 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
              >
                Confirm Permanent Delete
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
