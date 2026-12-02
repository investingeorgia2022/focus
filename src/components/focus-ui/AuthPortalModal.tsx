import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  CreditCard,
  KeyRound,
  LogIn,
  MailCheck,
  ShieldCheck,
  Sparkles,
  Ticket,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  BUSINESS_PLAN_CATALOG,
  type AuthModalTab,
  useFocusApp,
} from '../../context/FocusAppContext';
import { APP_EXTENDED_COPY } from '../../i18n/appCopy';
import { ENTERPRISE_COPY } from '../../i18n/enterpriseCopy';
import { localizeApiError, localizeOrganization } from '../../i18n/entityLocalizer';
import { useI18n } from '../../i18n/I18nContext';
import type {
  AppRole,
  SubscriptionBillingCycle,
  SubscriptionPlanTier,
  SupportedCurrency,
} from '../../server/types';
import {
  type BusinessOnboardingInvitePreviewPayload,
  focusApi,
  type InvitationPreviewPayload,
  type OrgAccessCodePreviewPayload,
} from '../../services/focusApiClient';
import type { PlatformSection } from '../../types/navigation';

function localizeBootstrapOrgName(rawName: string, locale: 'en' | 'he' | 'ka'): string {
  if (locale === 'en') return rawName;
  if (rawName === 'Meridian Coffee & Tech Group') {
    return locale === 'he' ? 'קבוצת מרידיאן קפה וטכנולוגיה' : 'Meridian Coffee & Tech ჯგუფი';
  }
  if (rawName === 'Global FOCUS Governance') {
    return locale === 'he' ? 'ניהול פלטפורמת FOCUS Rewards' : 'FOCUS გლობალური მართვა';
  }
  return rawName;
}

export function AuthPortalModal({
  onNavigate,
}: {
  onNavigate: (section: PlatformSection) => void;
}) {
  const { locale } = useI18n();
  const ext = APP_EXTENDED_COPY[locale];
  const ent = ENTERPRISE_COPY[locale];
  const entry = ent.entryPortal;

  const {
    authModalOpen,
    authModalTab,
    openAuthModal,
    closeAuthModal,
    pendingInviteToken,
    setPendingInviteToken,
    pendingBusinessInviteCode,
    setPendingBusinessInviteCode,
    pendingAccessCode,
    setPendingAccessCode,
    publicBootstrap,
    workspace,
    signIn,
    bootstrapInitialAdmin,
    acceptInvitation,
    registerBusinessOwner,
    startFreeTrial,
    registerWithBusinessInvite,
    registerWithOrgAccessCode,
    switchRole,
    busy,
    error,
    clearMessages,
    onboardingOpen,
    closeOnboarding,
  } = useFocusApp();

  useEffect(() => {
    if (!authModalOpen && !onboardingOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (onboardingOpen) closeOnboarding();
        else if (authModalOpen) closeAuthModal();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [authModalOpen, onboardingOpen, closeAuthModal, closeOnboarding]);

  // Sign In state (no manual role selector)
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Business Owner Paid Setup state
  const [ownerBizName, setOwnerBizName] = useState('');
  const [ownerFullName, setOwnerFullName] = useState('');
  const [ownerEmail, setOwnerEmail] = useState('');
  const [ownerPassword, setOwnerPassword] = useState('');
  const [ownerPhone, setOwnerPhone] = useState('');
  const [ownerCountry, setOwnerCountry] = useState('US');
  const [ownerCurrency, setOwnerCurrency] = useState<SupportedCurrency>('USD');
  const [ownerTimezone, setOwnerTimezone] = useState('UTC');
  const [ownerPlanTier, setOwnerPlanTier] = useState<SubscriptionPlanTier>('growth');
  const [ownerBillingCycle, setOwnerBillingCycle] = useState<SubscriptionBillingCycle>('monthly');
  const [ownerSeatLimit, setOwnerSeatLimit] = useState('50');
  const [ownerPaymentConfirmed, setOwnerPaymentConfirmed] = useState(false);

  // Free Trial state
  const [trialBizName, setTrialBizName] = useState('');
  const [trialOwnerName, setTrialOwnerName] = useState('');
  const [trialEmail, setTrialEmail] = useState('');
  const [trialPassword, setTrialPassword] = useState('');
  const [trialPhone, setTrialPhone] = useState('');

  // Organization Access Code (MGR- / EMP-) state
  const [codePreview, setCodePreview] = useState<OrgAccessCodePreviewPayload | null>(null);
  const [codePreviewError, setCodePreviewError] = useState<string | null>(null);
  const [codePreviewBusy, setCodePreviewBusy] = useState(false);
  const [codeUserName, setCodeUserName] = useState('');
  const [codeUserEmail, setCodeUserEmail] = useState('');
  const [codeUserPassword, setCodeUserPassword] = useState('');
  const [codeUserPhone, setCodeUserPhone] = useState('');

  // Platform Business Invite (BIZ-) state
  const [bizInvitePreview, setBizInvitePreview] =
    useState<BusinessOnboardingInvitePreviewPayload | null>(null);
  const [bizInvitePreviewError, setBizInvitePreviewError] = useState<string | null>(null);
  const [bizInvitePreviewBusy, setBizInvitePreviewBusy] = useState(false);
  const [bizInviteName, setBizInviteName] = useState('');
  const [bizInviteOwnerName, setBizInviteOwnerName] = useState('');
  const [bizInviteEmail, setBizInviteEmail] = useState('');
  const [bizInvitePassword, setBizInvitePassword] = useState('');
  const [bizInvitePhone, setBizInvitePhone] = useState('');
  const [bizInviteStartTrial, setBizInviteStartTrial] = useState(true);
  const [bizInvitePaymentConfirmed, setBizInvitePaymentConfirmed] = useState(false);

  // Initial Setup (first-run platform owner)
  const [setupName, setSetupName] = useState('');
  const [setupEmail, setSetupEmail] = useState('');
  const [setupOrgName, setSetupOrgName] = useState('');
  const [setupPassword, setSetupPassword] = useState('');

  // One-time invitation token
  const [invitePassword, setInvitePassword] = useState('');
  const [invitePreview, setInvitePreview] = useState<InvitationPreviewPayload | null>(null);
  const [invitePreviewError, setInvitePreviewError] = useState<string | null>(null);

  // Forgot password
  const [forgotEmail, setForgotEmail] = useState('');
  const [enteredResetCode, setEnteredResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [forgotStatus, setForgotStatus] = useState<string | null>(null);
  const [localBusy, setLocalBusy] = useState(false);

  const demoAuthEnabled = Boolean(
    publicBootstrap?.demoAuthEnabled &&
      (publicBootstrap.previewAccounts ?? []).some((acc) => acc.domain !== 'school')
  );
  const businessAccounts = demoAuthEnabled
    ? (publicBootstrap?.previewAccounts ?? []).filter((acc) => acc.domain !== 'school')
    : [];
  const setupRequired = Boolean(publicBootstrap?.setupRequired);
  const trialEnabled = publicBootstrap?.trialPolicy?.trialEnabled !== false;
  const trialDays = publicBootstrap?.trialPolicy?.defaultTrialDays ?? 14;

  // Map legacy 'register' tab requests to Business Free Trial (or Owner) cleanly
  const normalizedRequestedTab: AuthModalTab =
    authModalTab === 'register' ? (trialEnabled ? 'trial' : 'owner') : authModalTab;

  const effectiveTab: AuthModalTab =
    normalizedRequestedTab === 'setup' && !setupRequired
      ? 'signin'
      : normalizedRequestedTab === 'roles' && !demoAuthEnabled
      ? 'signin'
      : normalizedRequestedTab === 'trial' && !trialEnabled
      ? 'owner'
      : normalizedRequestedTab;

  // Preview one-time invite token
  useEffect(() => {
    const trimmed = pendingInviteToken.trim();
    if (!authModalOpen || effectiveTab !== 'invite' || trimmed.length < 16) {
      setInvitePreview(null);
      setInvitePreviewError(null);
      return;
    }
    let cancelled = false;
    focusApi
      .previewInvitation(trimmed)
      .then((info) => {
        if (!cancelled) {
          setInvitePreview(info);
          setInvitePreviewError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setInvitePreview(null);
          setInvitePreviewError(
            err instanceof Error ? localizeApiError(err.message, locale) : null
          );
        }
      });
    return () => {
      cancelled = true;
    };
  }, [authModalOpen, effectiveTab, pendingInviteToken, locale]);

  // Auto-preview org access code if prefilled via URL (?accessCode=...)
  const verifyOrgCode = async (rawCode: string) => {
    const trimmed = rawCode.trim();
    if (trimmed.length < 4) {
      setCodePreview(null);
      setCodePreviewError(null);
      return;
    }
    setCodePreviewBusy(true);
    setCodePreviewError(null);
    try {
      const info = await focusApi.previewOrgAccessCode(trimmed);
      setCodePreview(info);
    } catch (err) {
      setCodePreview(null);
      setCodePreviewError(err instanceof Error ? localizeApiError(err.message, locale) : 'Invalid code.');
    } finally {
      setCodePreviewBusy(false);
    }
  };

  useEffect(() => {
    if (authModalOpen && effectiveTab === 'code' && pendingAccessCode.trim().length >= 6 && !codePreview) {
      void verifyOrgCode(pendingAccessCode);
    }
  }, [authModalOpen, effectiveTab, pendingAccessCode]);

  // Auto-preview platform business invite if prefilled via URL (?businessInvite=...)
  const verifyBusinessInvite = async (rawCode: string) => {
    const trimmed = rawCode.trim();
    if (trimmed.length < 6) {
      setBizInvitePreview(null);
      setBizInvitePreviewError(null);
      return;
    }
    setBizInvitePreviewBusy(true);
    setBizInvitePreviewError(null);
    try {
      const info = await focusApi.previewBusinessOnboardingInvite(trimmed);
      setBizInvitePreview(info);
      if (info.intendedCompanyName && !bizInviteName) setBizInviteName(info.intendedCompanyName);
      if (info.intendedEmail && !bizInviteEmail) setBizInviteEmail(info.intendedEmail);
      if (!info.trialEnabled) setBizInviteStartTrial(false);
    } catch (err) {
      setBizInvitePreview(null);
      setBizInvitePreviewError(
        err instanceof Error ? localizeApiError(err.message, locale) : 'Invalid business invitation.'
      );
    } finally {
      setBizInvitePreviewBusy(false);
    }
  };

  useEffect(() => {
    if (
      authModalOpen &&
      effectiveTab === 'business_invite' &&
      pendingBusinessInviteCode.trim().length >= 6 &&
      !bizInvitePreview
    ) {
      void verifyBusinessInvite(pendingBusinessInviteCode);
    }
  }, [authModalOpen, effectiveTab, pendingBusinessInviteCode]);

  const navigateForRole = (role: AppRole) => {
    if (role === 'platform:platform_admin') {
      onNavigate('super-admin');
    } else if (
      role === 'work:owner' ||
      role === 'work:admin' ||
      role === 'work:branch_admin' ||
      role === 'work:manager'
    ) {
      onNavigate('admin');
    } else {
      onNavigate('home');
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const signedInRole = await signIn(loginEmail, loginPassword);
    if (signedInRole) {
      setLoginPassword('');
      navigateForRole(signedInRole);
    }
  };

  const handleOwnerRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const role = await registerBusinessOwner({
      businessName: ownerBizName.trim(),
      ownerName: ownerFullName.trim(),
      email: ownerEmail.trim(),
      password: ownerPassword,
      phoneNumber: ownerPhone.trim() || undefined,
      countryCode: ownerCountry,
      currency: ownerCurrency,
      timezone: ownerTimezone,
      planTier: ownerPlanTier,
      billingCycle: ownerBillingCycle,
      seatLimit: Math.max(1, Number(ownerSeatLimit) || 25),
      paymentConfirmed: ownerPaymentConfirmed,
    });
    if (role) {
      setOwnerPassword('');
      navigateForRole(role);
    }
  };

  const handleTrialSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const role = await startFreeTrial({
      businessName: trialBizName.trim(),
      ownerName: trialOwnerName.trim(),
      email: trialEmail.trim(),
      password: trialPassword,
      phoneNumber: trialPhone.trim() || undefined,
    });
    if (role) {
      setTrialPassword('');
      navigateForRole(role);
    }
  };

  const handleCodeRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const role = await registerWithOrgAccessCode({
      code: pendingAccessCode.trim(),
      displayName: codeUserName.trim(),
      email: codeUserEmail.trim(),
      password: codeUserPassword,
      phoneNumber: codeUserPhone.trim() || undefined,
    });
    if (role) {
      setCodeUserPassword('');
      navigateForRole(role);
    }
  };

  const handleBizInviteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const role = await registerWithBusinessInvite({
      codeOrToken: pendingBusinessInviteCode.trim(),
      businessName: bizInviteName.trim() || undefined,
      ownerName: bizInviteOwnerName.trim(),
      email: bizInviteEmail.trim(),
      password: bizInvitePassword,
      phoneNumber: bizInvitePhone.trim() || undefined,
      startTrial: bizInviteStartTrial,
      paymentConfirmed: bizInviteStartTrial ? false : bizInvitePaymentConfirmed,
    });
    if (role) {
      setBizInvitePassword('');
      navigateForRole(role);
    }
  };

  const handleSetupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const role = await bootstrapInitialAdmin({
      displayName: setupName,
      email: setupEmail,
      password: setupPassword,
      organizationName: setupOrgName || undefined,
    });
    if (role) {
      setSetupPassword('');
      navigateForRole(role);
    }
  };

  const handleAcceptInviteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const role = await acceptInvitation(pendingInviteToken.trim(), invitePassword);
    if (role) {
      setInvitePassword('');
      navigateForRole(role);
    }
  };

  const handleSendResetCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalBusy(true);
    setForgotStatus(null);
    clearMessages();
    try {
      const res = await focusApi.forgotPassword(forgotEmail);
      setForgotStatus(res.message);
    } catch (err) {
      setForgotStatus(
        err instanceof Error ? localizeApiError(err.message, locale) : ext.auth.resetErrorFallback
      );
    } finally {
      setLocalBusy(false);
    }
  };

  const handleResetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalBusy(true);
    try {
      await focusApi.resetPassword(forgotEmail, enteredResetCode, newPassword);
      setForgotStatus(ext.auth.resetSuccess);
      setEnteredResetCode('');
      setNewPassword('');
    } catch (err) {
      setForgotStatus(
        err instanceof Error ? localizeApiError(err.message, locale) : ext.auth.resetErrorFallback
      );
    } finally {
      setLocalBusy(false);
    }
  };

  const primaryPathways: ReadonlyArray<{
    id: AuthModalTab;
    title: string;
    desc: string;
    icon: typeof Building2;
  }> = [
    {
      id: 'owner',
      title: entry.optionOwnerTitle,
      desc: entry.optionOwnerDesc,
      icon: Building2,
    },
    ...(trialEnabled
      ? [
          {
            id: 'trial' as const,
            title: entry.optionTrialTitle,
            desc: entry.optionTrialDesc,
            icon: Sparkles,
          },
        ]
      : []),
    {
      id: 'signin',
      title: entry.optionSignInTitle,
      desc: entry.optionSignInDesc,
      icon: LogIn,
    },
  ];

  return (
    <>
      {authModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={closeAuthModal}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#050505]/85 p-4 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={(e) => e.stopPropagation()}
            className="luxury-card max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl p-6 sm:p-7"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-4 border-b border-[#E2DED5] pb-4 dark:border-white/[0.08]">
              <div className="flex items-center gap-3">
                <div className="orb-gold-luxury flex h-10 w-10 items-center justify-center rounded-xl">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-950 dark:text-[#FFFFFF]">
                    {entry.hubTitle}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-[#A3A3A3]">
                    {entry.hubSubtitle}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeAuthModal}
                aria-label={ext.auth.closeAria}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2DED5] text-slate-500 hover:bg-[#F7F6F2] dark:border-white/[0.1] dark:text-[#A3A3A3] dark:hover:bg-white/[0.06]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Clean 3-Pathway Business Entry Cards */}
            <div
              className={`mt-4 grid grid-cols-1 gap-2.5 ${
                primaryPathways.length === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'
              }`}
            >
              {primaryPathways.map((p) => {
                const Icon = p.icon;
                const active = effectiveTab === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => openAuthModal(p.id)}
                    className={`flex flex-col justify-between rounded-xl p-3.5 text-start transition-all ${
                      active
                        ? 'luxury-card-gold ring-1 ring-[#F5C518]/70'
                        : 'border border-[#E2DED5] bg-[#F7F6F2]/70 hover:border-[#F5C518]/45 dark:border-white/[0.08] dark:bg-[#0B0B0B]'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Icon
                        className="h-4 w-4 shrink-0 text-[#8B6D1B] dark:text-[#FFE26A]"
                        aria-hidden="true"
                      />
                      <span className="font-display text-xs font-bold text-slate-950 dark:text-[#FFFFFF]">
                        {p.title}
                      </span>
                    </div>
                    <p className="mt-1.5 text-[11px] leading-snug text-slate-600 dark:text-[#A3A3A3]">
                      {p.desc}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Secondary Invitation / Access Code / Admin Setup Links */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#E2DED5] pb-3 text-xs dark:border-white/[0.08]">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => openAuthModal('code')}
                  className={`inline-flex items-center gap-1 font-semibold transition-colors ${
                    effectiveTab === 'code'
                      ? 'text-[#8B6D1B] underline dark:text-[#FFE26A]'
                      : 'text-slate-600 hover:text-[#8B6D1B] dark:text-[#A3A3A3] dark:hover:text-[#FFE26A]'
                  }`}
                >
                  <Ticket className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{entry.secondaryCodeLink}</span>
                </button>
                <button
                  type="button"
                  onClick={() => openAuthModal('business_invite')}
                  className={`inline-flex items-center gap-1 font-semibold transition-colors ${
                    effectiveTab === 'business_invite'
                      ? 'text-[#8B6D1B] underline dark:text-[#FFE26A]'
                      : 'text-slate-600 hover:text-[#8B6D1B] dark:text-[#A3A3A3] dark:hover:text-[#FFE26A]'
                  }`}
                >
                  <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{entry.secondaryBizInviteLink}</span>
                </button>
                <button
                  type="button"
                  onClick={() => openAuthModal('invite')}
                  className={`font-semibold transition-colors ${
                    effectiveTab === 'invite'
                      ? 'text-[#8B6D1B] underline dark:text-[#FFE26A]'
                      : 'text-slate-600 hover:text-[#8B6D1B] dark:text-[#A3A3A3] dark:hover:text-[#FFE26A]'
                  }`}
                >
                  {ext.auth.inviteTab}
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                {setupRequired && (
                  <button
                    type="button"
                    onClick={() => openAuthModal('setup')}
                    className={`font-semibold ${
                      effectiveTab === 'setup'
                        ? 'text-[#8B6D1B] underline dark:text-[#FFE26A]'
                        : 'text-[#8B6D1B] dark:text-[#FFE26A]'
                    }`}
                  >
                    {ext.auth.setupTab}
                  </button>
                )}
                {demoAuthEnabled && (
                  <button
                    type="button"
                    onClick={() => openAuthModal('roles')}
                    className={`font-semibold ${
                      effectiveTab === 'roles'
                        ? 'text-[#8B6D1B] underline dark:text-[#FFE26A]'
                        : 'text-slate-500 dark:text-[#A3A3A3]'
                    }`}
                  >
                    {ext.auth.rolesTab}
                  </button>
                )}
              </div>
            </div>

            {error && (
              <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-200">
                {error}
              </div>
            )}

            {/* OPTION A: Business Owner Registration & Subscription */}
            {effectiveTab === 'owner' && (
              <form onSubmit={handleOwnerRegisterSubmit} className="mt-5 space-y-4">
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-[#E8D59A]">
                      {entry.businessNameLabel}
                    </label>
                    <input
                      type="text"
                      required
                      minLength={2}
                      value={ownerBizName}
                      onChange={(e) => setOwnerBizName(e.target.value)}
                      placeholder={entry.businessNamePlaceholder}
                      className="mt-1 min-h-[42px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3.5 text-sm text-slate-950 outline-none focus:border-[#D4AF37] dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-[#E8D59A]">
                      {entry.ownerNameLabel}
                    </label>
                    <input
                      type="text"
                      required
                      minLength={2}
                      value={ownerFullName}
                      onChange={(e) => setOwnerFullName(e.target.value)}
                      placeholder={entry.ownerNamePlaceholder}
                      className="mt-1 min-h-[42px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3.5 text-sm text-slate-950 outline-none focus:border-[#D4AF37] dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-[#E8D59A]">
                      {entry.workEmailLabel}
                    </label>
                    <input
                      type="email"
                      dir="ltr"
                      required
                      value={ownerEmail}
                      onChange={(e) => setOwnerEmail(e.target.value)}
                      placeholder={entry.workEmailPlaceholder}
                      className="mt-1 min-h-[42px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3.5 text-sm text-slate-950 outline-none focus:border-[#D4AF37] dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-[#E8D59A]">
                      {ext.auth.passwordLabel}
                    </label>
                    <input
                      type="password"
                      required
                      minLength={8}
                      autoComplete="new-password"
                      value={ownerPassword}
                      onChange={(e) => setOwnerPassword(e.target.value)}
                      placeholder={ext.auth.passwordMinPlaceholder}
                      className="mt-1 min-h-[42px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3.5 text-sm text-slate-950 outline-none focus:border-[#D4AF37] dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-[#E8D59A]">
                      {entry.phoneLabel}
                    </label>
                    <input
                      type="tel"
                      dir="ltr"
                      value={ownerPhone}
                      onChange={(e) => setOwnerPhone(e.target.value)}
                      placeholder={entry.phonePlaceholder}
                      className="mt-1 min-h-[42px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3.5 text-sm text-slate-950 outline-none focus:border-[#D4AF37] dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-[#A3A3A3]">
                      {entry.countryLabel}
                    </label>
                    <select
                      value={ownerCountry}
                      onChange={(e) => setOwnerCountry(e.target.value)}
                      className="mt-1 min-h-[38px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-2.5 text-xs font-semibold text-slate-950 dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                    >
                      <option value="US">US</option>
                      <option value="IL">IL</option>
                      <option value="GB">GB</option>
                      <option value="DE">DE</option>
                      <option value="GE">GE</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-[#A3A3A3]">
                      {entry.currencyLabel}
                    </label>
                    <select
                      value={ownerCurrency}
                      onChange={(e) => setOwnerCurrency(e.target.value as SupportedCurrency)}
                      className="mt-1 min-h-[38px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-2.5 text-xs font-semibold text-slate-950 dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                    >
                      <option value="USD">USD ($)</option>
                      <option value="ILS">ILS (₪)</option>
                      <option value="EUR">EUR (€)</option>
                      <option value="GBP">GBP (£)</option>
                      <option value="GEL">GEL (₾)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-[#A3A3A3]">
                      {entry.timezoneLabel}
                    </label>
                    <select
                      value={ownerTimezone}
                      onChange={(e) => setOwnerTimezone(e.target.value)}
                      className="mt-1 min-h-[38px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-2.5 text-xs text-slate-950 dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                    >
                      <option value="UTC">UTC</option>
                      <option value="America/New_York">New York</option>
                      <option value="Asia/Jerusalem">Jerusalem</option>
                      <option value="Europe/London">London</option>
                      <option value="Asia/Tbilisi">Tbilisi</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-[#A3A3A3]">
                      {entry.planLabel}
                    </label>
                    <select
                      value={ownerPlanTier}
                      onChange={(e) => {
                        const tier = e.target.value as SubscriptionPlanTier;
                        setOwnerPlanTier(tier);
                        const matched = BUSINESS_PLAN_CATALOG.find((p) => p.tier === tier);
                        if (matched) setOwnerSeatLimit(String(matched.includedSeats));
                      }}
                      className="mt-1 min-h-[38px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-2.5 text-xs font-semibold text-slate-950 dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                    >
                      {BUSINESS_PLAN_CATALOG.map((p) => (
                        <option key={p.tier} value={p.tier}>
                          {p.tier.toUpperCase()} (${p.monthlyPriceUsd})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-[#A3A3A3]">
                      {entry.billingCycleLabel}
                    </label>
                    <select
                      value={ownerBillingCycle}
                      onChange={(e) =>
                        setOwnerBillingCycle(e.target.value as SubscriptionBillingCycle)
                      }
                      className="mt-1 min-h-[38px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-2.5 text-xs font-semibold text-slate-950 dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                    >
                      <option value="monthly">{entry.cycleMonthly}</option>
                      <option value="quarterly">{entry.cycleQuarterly}</option>
                      <option value="annual">{entry.cycleAnnual}</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-[#A3A3A3]">
                      {entry.seatLimitLabel}
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={5000}
                      value={ownerSeatLimit}
                      onChange={(e) => setOwnerSeatLimit(e.target.value)}
                      className="mt-1 min-h-[38px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-2.5 font-mono text-xs tabular-nums text-slate-950 dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                    />
                  </div>
                </div>

                <label className="flex items-center gap-2.5 rounded-xl border border-[#F5C518]/35 bg-[#D4AF37]/10 px-4 py-3 text-xs font-semibold text-[#8B6D1B] dark:border-[#F5C518]/30 dark:bg-[#171307]/85 dark:text-[#FFE26A]">
                  <input
                    type="checkbox"
                    required
                    checked={ownerPaymentConfirmed}
                    onChange={(e) => setOwnerPaymentConfirmed(e.target.checked)}
                    className="h-4 w-4 accent-[#F5C518]"
                  />
                  <span>{entry.paymentConfirmLabel}</span>
                </label>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={busy || !ownerPaymentConfirmed}
                    className="btn-gold-luxury inline-flex min-h-[44px] items-center gap-2 rounded-xl px-6 text-sm disabled:opacity-60"
                  >
                    <CreditCard className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{entry.createBusinessBtn}</span>
                  </button>
                </div>
              </form>
            )}

            {/* OPTION B: Instant Free Trial ($0, no credit card, no auto-billing) */}
            {effectiveTab === 'trial' && trialEnabled && (
              <form onSubmit={handleTrialSubmit} className="mt-5 space-y-4">
                <div className="luxury-card-gold rounded-xl px-4 py-3 text-xs font-semibold text-[#8B6D1B] dark:text-[#FFE26A]">
                  {entry.trialGuaranteeNote}
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-[#E8D59A]">
                      {entry.businessNameLabel}
                    </label>
                    <input
                      type="text"
                      required
                      minLength={2}
                      value={trialBizName}
                      onChange={(e) => setTrialBizName(e.target.value)}
                      placeholder={entry.businessNamePlaceholder}
                      className="mt-1 min-h-[44px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3.5 text-sm text-slate-950 outline-none focus:border-[#D4AF37] dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-[#E8D59A]">
                      {entry.ownerNameLabel}
                    </label>
                    <input
                      type="text"
                      required
                      minLength={2}
                      value={trialOwnerName}
                      onChange={(e) => setTrialOwnerName(e.target.value)}
                      placeholder={entry.ownerNamePlaceholder}
                      className="mt-1 min-h-[44px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3.5 text-sm text-slate-950 outline-none focus:border-[#D4AF37] dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-[#E8D59A]">
                      {entry.workEmailLabel}
                    </label>
                    <input
                      type="email"
                      dir="ltr"
                      required
                      value={trialEmail}
                      onChange={(e) => setTrialEmail(e.target.value)}
                      placeholder={entry.workEmailPlaceholder}
                      className="mt-1 min-h-[44px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3.5 text-sm text-slate-950 outline-none focus:border-[#D4AF37] dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-[#E8D59A]">
                      {ext.auth.passwordLabel}
                    </label>
                    <input
                      type="password"
                      required
                      minLength={8}
                      autoComplete="new-password"
                      value={trialPassword}
                      onChange={(e) => setTrialPassword(e.target.value)}
                      placeholder={ext.auth.passwordMinPlaceholder}
                      className="mt-1 min-h-[44px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3.5 text-sm text-slate-950 outline-none focus:border-[#D4AF37] dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-[#E8D59A]">
                      {entry.phoneLabel}
                    </label>
                    <input
                      type="tel"
                      dir="ltr"
                      value={trialPhone}
                      onChange={(e) => setTrialPhone(e.target.value)}
                      placeholder={entry.phonePlaceholder}
                      className="mt-1 min-h-[44px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3.5 text-sm text-slate-950 outline-none focus:border-[#D4AF37] dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={busy}
                    className="btn-gold-luxury inline-flex min-h-[44px] items-center gap-2 rounded-xl px-6 text-sm disabled:opacity-60"
                  >
                    <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>
                      {entry.startTrialBtnPrefix} {trialDays} {entry.startTrialBtnSuffix}
                    </span>
                  </button>
                </div>
              </form>
            )}

            {/* OPTION C: Already Have an Account? (Email & Password ONLY — NO manual role picker) */}
            {effectiveTab === 'signin' && (
              <form onSubmit={handleLoginSubmit} className="mt-5 space-y-4">
                <p className="text-xs text-slate-600 dark:text-[#A3A3A3]">
                  {entry.signInAutoRouteNote}
                </p>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-[#E8D59A]">
                    {ext.auth.emailLabel}
                  </label>
                  <input
                    type="email"
                    dir="ltr"
                    required
                    autoComplete="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3.5 text-sm text-slate-950 outline-none transition-shadow focus:border-[#D4AF37] focus:ring-2 focus:ring-[#D4AF37]/20 dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-[#E8D59A]">
                    {ext.auth.passwordLabel}
                  </label>
                  <input
                    type="password"
                    required
                    autoComplete="current-password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3.5 text-sm text-slate-950 outline-none transition-shadow focus:border-[#D4AF37] focus:ring-2 focus:ring-[#D4AF37]/20 dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => openAuthModal('forgot')}
                    className="text-xs font-medium text-[#8B6D1B] hover:underline dark:text-[#FFE26A]"
                  >
                    {ext.auth.forgotLink}
                  </button>
                  <button
                    type="submit"
                    disabled={busy}
                    className="btn-gold-luxury inline-flex min-h-[44px] items-center gap-2 rounded-xl px-6 py-2.5 text-sm disabled:opacity-60"
                  >
                    <LogIn className="h-4 w-4" aria-hidden="true" />
                    <span>{ext.auth.signInTab}</span>
                  </button>
                </div>
              </form>
            )}

            {/* Organization Access Code Join (MGR-XXXX / EMP-XXXX) */}
            {effectiveTab === 'code' && (
              <div className="mt-5 space-y-4">
                <div className="flex flex-col gap-2 sm:flex-row">
                  <div className="flex-1">
                    <label className="block text-xs font-semibold text-slate-700 dark:text-[#E8D59A]">
                      {entry.codePromptLabel}
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={pendingAccessCode}
                      onChange={(e) => {
                        setPendingAccessCode(e.target.value);
                        setCodePreview(null);
                      }}
                      placeholder={entry.codePlaceholder}
                      className="mt-1 min-h-[42px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3.5 font-mono text-sm uppercase text-slate-950 outline-none focus:border-[#D4AF37] dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                    />
                  </div>
                  <button
                    type="button"
                    disabled={codePreviewBusy || pendingAccessCode.trim().length < 4}
                    onClick={() => void verifyOrgCode(pendingAccessCode)}
                    className="btn-gold-luxury mt-auto min-h-[42px] shrink-0 rounded-xl px-5 text-xs disabled:opacity-60"
                  >
                    {entry.verifyCodeBtn}
                  </button>
                </div>

                {codePreviewError && (
                  <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                    {codePreviewError}
                  </p>
                )}

                {codePreview && (
                  <div className="luxury-card-gold rounded-xl p-4 text-xs">
                    <p className="font-bold text-slate-950 dark:text-[#FFFFFF]">
                      {entry.codeVerifiedTitle}: {codePreview.organizationName}
                    </p>
                    <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-[#8B6D1B] dark:text-[#FFE26A]">
                      <span>
                        {entry.assignedRoleLabel}:{' '}
                        <strong>{ext.roles[codePreview.assignedRole] ?? codePreview.assignedRole}</strong>
                      </span>
                      {codePreview.structureName && (
                        <span>
                          {entry.assignedTeamLabel}: <strong>{codePreview.structureName}</strong>
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {codePreview && (
                  <form onSubmit={handleCodeRegisterSubmit} className="space-y-3.5">
                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-[#E8D59A]">
                          {ext.auth.displayNameLabel}
                        </label>
                        <input
                          type="text"
                          required
                          minLength={2}
                          value={codeUserName}
                          onChange={(e) => setCodeUserName(e.target.value)}
                          placeholder={ext.auth.displayNamePlaceholder}
                          className="mt-1 min-h-[42px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3.5 text-sm text-slate-950 outline-none focus:border-[#D4AF37] dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-[#E8D59A]">
                          {entry.workEmailLabel}
                        </label>
                        <input
                          type="email"
                          dir="ltr"
                          required
                          value={codeUserEmail}
                          onChange={(e) => setCodeUserEmail(e.target.value)}
                          placeholder={entry.workEmailPlaceholder}
                          className="mt-1 min-h-[42px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3.5 text-sm text-slate-950 outline-none focus:border-[#D4AF37] dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-[#E8D59A]">
                          {ext.auth.passwordLabel}
                        </label>
                        <input
                          type="password"
                          required
                          minLength={8}
                          autoComplete="new-password"
                          value={codeUserPassword}
                          onChange={(e) => setCodeUserPassword(e.target.value)}
                          placeholder={ext.auth.passwordMinPlaceholder}
                          className="mt-1 min-h-[42px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3.5 text-sm text-slate-950 outline-none focus:border-[#D4AF37] dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-[#E8D59A]">
                          {entry.phoneLabel}
                        </label>
                        <input
                          type="tel"
                          dir="ltr"
                          value={codeUserPhone}
                          onChange={(e) => setCodeUserPhone(e.target.value)}
                          placeholder={entry.phonePlaceholder}
                          className="mt-1 min-h-[42px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3.5 text-sm text-slate-950 outline-none focus:border-[#D4AF37] dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                        />
                      </div>
                    </div>
                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={busy}
                        className="btn-gold-luxury min-h-[44px] rounded-xl px-6 text-sm disabled:opacity-60"
                      >
                        {entry.joinCompanyBtn}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}

            {/* Platform Business Invite (BIZ-XXXX or invite token) */}
            {effectiveTab === 'business_invite' && (
              <div className="mt-5 space-y-4">
                <div className="flex flex-col gap-2 sm:flex-row">
                  <div className="flex-1">
                    <label className="block text-xs font-semibold text-slate-700 dark:text-[#E8D59A]">
                      {entry.bizInviteCodeLabel}
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={pendingBusinessInviteCode}
                      onChange={(e) => {
                        setPendingBusinessInviteCode(e.target.value);
                        setBizInvitePreview(null);
                      }}
                      placeholder={entry.bizInvitePlaceholder}
                      className="mt-1 min-h-[42px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3.5 font-mono text-xs text-slate-950 outline-none focus:border-[#D4AF37] dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                    />
                  </div>
                  <button
                    type="button"
                    disabled={bizInvitePreviewBusy || pendingBusinessInviteCode.trim().length < 6}
                    onClick={() => void verifyBusinessInvite(pendingBusinessInviteCode)}
                    className="btn-gold-luxury mt-auto min-h-[42px] shrink-0 rounded-xl px-5 text-xs disabled:opacity-60"
                  >
                    {entry.verifyBizInviteBtn}
                  </button>
                </div>

                {bizInvitePreviewError && (
                  <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                    {bizInvitePreviewError}
                  </p>
                )}

                {bizInvitePreview && (
                  <div className="luxury-card-gold rounded-xl p-4 text-xs">
                    <p className="font-bold text-slate-950 dark:text-[#FFFFFF]">
                      {bizInvitePreview.intendedCompanyName || 'FOCUS Enterprise Workspace'} (
                      {bizInvitePreview.codePreview})
                    </p>
                    <p className="mt-1 text-[#8B6D1B] dark:text-[#FFE26A]">
                      {bizInvitePreview.planTier ? `Plan: ${bizInvitePreview.planTier.toUpperCase()} · ` : ''}
                      {bizInvitePreview.seatLimit ? `${bizInvitePreview.seatLimit} seats · ` : ''}
                      {entry.assignedRoleLabel}: {ext.roles['work:owner']}
                    </p>
                  </div>
                )}

                {bizInvitePreview && (
                  <form onSubmit={handleBizInviteSubmit} className="space-y-3.5">
                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-[#E8D59A]">
                          {entry.businessNameLabel}
                        </label>
                        <input
                          type="text"
                          required
                          minLength={2}
                          value={bizInviteName}
                          onChange={(e) => setBizInviteName(e.target.value)}
                          placeholder={entry.businessNamePlaceholder}
                          className="mt-1 min-h-[42px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3.5 text-sm text-slate-950 outline-none focus:border-[#D4AF37] dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-[#E8D59A]">
                          {entry.ownerNameLabel}
                        </label>
                        <input
                          type="text"
                          required
                          minLength={2}
                          value={bizInviteOwnerName}
                          onChange={(e) => setBizInviteOwnerName(e.target.value)}
                          placeholder={entry.ownerNamePlaceholder}
                          className="mt-1 min-h-[42px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3.5 text-sm text-slate-950 outline-none focus:border-[#D4AF37] dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-[#E8D59A]">
                          {entry.workEmailLabel}
                        </label>
                        <input
                          type="email"
                          dir="ltr"
                          required
                          value={bizInviteEmail}
                          onChange={(e) => setBizInviteEmail(e.target.value)}
                          placeholder={entry.workEmailPlaceholder}
                          className="mt-1 min-h-[42px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3.5 text-sm text-slate-950 outline-none focus:border-[#D4AF37] dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-[#E8D59A]">
                          {ext.auth.passwordLabel}
                        </label>
                        <input
                          type="password"
                          required
                          minLength={8}
                          autoComplete="new-password"
                          value={bizInvitePassword}
                          onChange={(e) => setBizInvitePassword(e.target.value)}
                          placeholder={ext.auth.passwordMinPlaceholder}
                          className="mt-1 min-h-[42px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3.5 text-sm text-slate-950 outline-none focus:border-[#D4AF37] dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-[#E8D59A]">
                          {entry.phoneLabel}
                        </label>
                        <input
                          type="tel"
                          dir="ltr"
                          value={bizInvitePhone}
                          onChange={(e) => setBizInvitePhone(e.target.value)}
                          placeholder={entry.phonePlaceholder}
                          className="mt-1 min-h-[42px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3.5 text-sm text-slate-950 outline-none focus:border-[#D4AF37] dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-3 text-xs">
                      {bizInvitePreview.trialEnabled && (
                        <label className="flex items-center gap-2 font-semibold text-slate-800 dark:text-[#FFFFFF]">
                          <input
                            type="radio"
                            name="bizInviteBillingMode"
                            checked={bizInviteStartTrial}
                            onChange={() => setBizInviteStartTrial(true)}
                            className="accent-[#F5C518]"
                          />
                          <span>{entry.bizInviteActivateTrial}</span>
                        </label>
                      )}
                      <label className="flex items-center gap-2 font-semibold text-slate-800 dark:text-[#FFFFFF]">
                        <input
                          type="radio"
                          name="bizInviteBillingMode"
                          checked={!bizInviteStartTrial}
                          onChange={() => setBizInviteStartTrial(false)}
                          className="accent-[#F5C518]"
                        />
                        <span>{entry.bizInviteActivatePaid}</span>
                      </label>
                    </div>

                    {!bizInviteStartTrial && (
                      <label className="flex items-center gap-2.5 rounded-xl border border-[#F5C518]/35 bg-[#D4AF37]/10 px-4 py-2.5 text-xs font-semibold text-[#8B6D1B] dark:text-[#FFE26A]">
                        <input
                          type="checkbox"
                          required
                          checked={bizInvitePaymentConfirmed}
                          onChange={(e) => setBizInvitePaymentConfirmed(e.target.checked)}
                          className="h-4 w-4 accent-[#F5C518]"
                        />
                        <span>{entry.paymentConfirmLabel}</span>
                      </label>
                    )}

                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={busy || (!bizInviteStartTrial && !bizInvitePaymentConfirmed)}
                        className="btn-gold-luxury min-h-[44px] rounded-xl px-6 text-sm disabled:opacity-60"
                      >
                        {entry.completeBizInviteBtn}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}

            {/* One-Time Personal Email Invite */}
            {effectiveTab === 'invite' && (
              <form onSubmit={handleAcceptInviteSubmit} className="mt-5 space-y-4">
                <p className="text-xs leading-relaxed text-slate-600 dark:text-[#A3A3A3]">
                  {ext.auth.inviteSubtitle}
                </p>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-[#E8D59A]">
                    {ext.auth.inviteTokenLabel}
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    required
                    value={pendingInviteToken}
                    onChange={(e) => setPendingInviteToken(e.target.value)}
                    placeholder={ext.auth.inviteTokenPlaceholder}
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3.5 font-mono text-xs text-slate-950 outline-none focus:border-[#D4AF37] dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                  />
                </div>

                {invitePreview && (
                  <div className="luxury-card-gold rounded-xl p-3.5 text-xs">
                    <p className="font-semibold text-slate-950 dark:text-[#FFFFFF]">
                      {invitePreview.displayName} ({invitePreview.email})
                    </p>
                    <p className="mt-0.5 text-[#8B6D1B] dark:text-[#FFE26A]">
                      {invitePreview.organizationName} · {ext.roles[invitePreview.role] ?? invitePreview.role}
                    </p>
                  </div>
                )}

                {invitePreviewError && (
                  <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                    {invitePreviewError}
                  </p>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-[#E8D59A]">
                    {ext.auth.newPasswordLabel}
                  </label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={invitePassword}
                    onChange={(e) => setInvitePassword(e.target.value)}
                    placeholder={ext.auth.passwordMinPlaceholder}
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3.5 text-sm text-slate-950 outline-none focus:border-[#D4AF37] dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={busy}
                    className="btn-gold-luxury inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 py-2.5 text-sm disabled:opacity-60"
                  >
                    <MailCheck className="h-4 w-4" aria-hidden="true" />
                    <span>{ext.auth.inviteActivateBtn}</span>
                  </button>
                </div>
              </form>
            )}

            {/* Forgot Password */}
            {effectiveTab === 'forgot' && (
              <div className="mt-5 space-y-5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs text-slate-600 dark:text-[#A3A3A3]">
                    {ext.auth.recoveryEmailHint}
                  </p>
                  <button
                    type="button"
                    onClick={() => openAuthModal('signin')}
                    className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[#8B6D1B] hover:underline dark:text-[#FFE26A]"
                  >
                    <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
                    <span>{ext.auth.signInTab}</span>
                  </button>
                </div>
                <form onSubmit={handleSendResetCode} className="flex flex-col gap-3 sm:flex-row">
                  <input
                    type="email"
                    required
                    dir="ltr"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder={ext.auth.emailLabel}
                    className="min-h-[44px] flex-1 rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3.5 text-sm text-slate-950 outline-none focus:border-[#D4AF37] dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                  />
                  <button
                    type="submit"
                    disabled={localBusy}
                    className="btn-gold-luxury inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs disabled:opacity-60"
                  >
                    <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{ext.auth.sendRecoveryCode}</span>
                  </button>
                </form>

                {forgotStatus && (
                  <div className="rounded-xl border border-[#F5C518]/35 bg-[#D4AF37]/10 px-4 py-3 text-xs text-[#8B6D1B] dark:border-[#F5C518]/30 dark:bg-[#171307]/85 dark:text-[#FFE26A]">
                    <p>{forgotStatus}</p>
                  </div>
                )}

                <form onSubmit={handleResetPasswordSubmit} className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <input
                    type="text"
                    required
                    dir="ltr"
                    value={enteredResetCode}
                    onChange={(e) => setEnteredResetCode(e.target.value)}
                    placeholder={ext.auth.recoveryCodeLabel}
                    className="min-h-[44px] rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3.5 font-mono text-sm text-slate-950 outline-none dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                  />
                  <input
                    type="password"
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder={ext.auth.newPasswordLabel}
                    className="min-h-[44px] rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3.5 text-sm text-slate-950 outline-none dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                  />
                  <button
                    type="submit"
                    disabled={localBusy}
                    className="btn-gold-luxury min-h-[44px] rounded-xl px-4 text-xs disabled:opacity-60"
                  >
                    {ext.auth.resetPasswordBtn}
                  </button>
                </form>
              </div>
            )}

            {/* First-Run Setup */}
            {effectiveTab === 'setup' && setupRequired && (
              <form onSubmit={handleSetupSubmit} className="mt-5 space-y-4">
                <p className="text-xs leading-relaxed text-slate-600 dark:text-[#A3A3A3]">
                  {ext.auth.setupSubtitle}
                </p>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-[#E8D59A]">
                      {ext.auth.displayNameLabel}
                    </label>
                    <input
                      type="text"
                      required
                      minLength={2}
                      value={setupName}
                      onChange={(e) => setSetupName(e.target.value)}
                      placeholder={ext.auth.displayNamePlaceholder}
                      className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3.5 text-sm text-slate-950 outline-none focus:border-[#D4AF37] dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-[#E8D59A]">
                      {ext.auth.emailLabel}
                    </label>
                    <input
                      type="email"
                      dir="ltr"
                      required
                      value={setupEmail}
                      onChange={(e) => setSetupEmail(e.target.value)}
                      placeholder="owner@company.com"
                      className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3.5 text-sm text-slate-950 outline-none focus:border-[#D4AF37] dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-[#E8D59A]">
                      {ext.auth.orgNameLabel}
                    </label>
                    <input
                      type="text"
                      value={setupOrgName}
                      onChange={(e) => setSetupOrgName(e.target.value)}
                      placeholder={ext.auth.setupOrgPlaceholder}
                      className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3.5 text-sm text-slate-950 outline-none focus:border-[#D4AF37] dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-[#E8D59A]">
                      {ext.auth.passwordLabel}
                    </label>
                    <input
                      type="password"
                      required
                      minLength={8}
                      value={setupPassword}
                      onChange={(e) => setSetupPassword(e.target.value)}
                      placeholder={ext.auth.passwordMinPlaceholder}
                      className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3.5 text-sm text-slate-950 outline-none focus:border-[#D4AF37] dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                    />
                  </div>
                </div>
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={busy}
                    className="btn-gold-luxury inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 py-2.5 text-sm disabled:opacity-60"
                  >
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                    <span>{ext.auth.setupSubmitBtn}</span>
                  </button>
                </div>
              </form>
            )}

            {/* Dev-Only Role Preview Switcher (hidden unless demoAuthEnabled === true) */}
            {effectiveTab === 'roles' && demoAuthEnabled && (
              <div className="mt-5">
                <p className="text-xs leading-relaxed text-slate-600 dark:text-[#A3A3A3]">
                  {ext.auth.rolePickerSubtitle}
                </p>
                <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {businessAccounts.map((acc) => {
                    const active = workspace?.currentUser.id === acc.id;
                    const Icon = acc.domain === 'work' ? Building2 : ShieldCheck;
                    return (
                      <button
                        key={acc.id}
                        type="button"
                        disabled={busy}
                        onClick={async () => {
                          const ok = await switchRole(acc.role);
                          if (ok) {
                            closeAuthModal();
                            navigateForRole(acc.role);
                          }
                        }}
                        className={`flex items-start justify-between gap-3 rounded-xl p-3.5 text-start transition-all ${
                          active
                            ? 'luxury-card-gold ring-1 ring-[#F5C518]/60'
                            : 'border border-[#E2DED5] bg-white hover:border-[#F5C518]/45 hover:bg-[#F7F6F2] dark:border-white/[0.08] dark:bg-[#0A0A0A] dark:hover:border-[#F5C518]/45 dark:hover:bg-white/[0.04]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <Icon className="h-4 w-4 shrink-0 text-[#8B6D1B] dark:text-[#FFE26A]" />
                            <span className="truncate text-sm font-semibold text-slate-950 dark:text-[#FFFFFF]">
                              {acc.displayName}
                            </span>
                          </div>
                          <p className="mt-1 text-xs font-medium text-[#8B6D1B] dark:text-[#FFE26A]">
                            {ext.roles[acc.role] ?? acc.role}
                          </p>
                          <p className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-[#A3A3A3]">
                            {localizeBootstrapOrgName(acc.organizationName, locale)} · {acc.email}
                          </p>
                        </div>
                        {active && (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#8B6D1B] dark:text-[#FFE26A]" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}

      {onboardingOpen && workspace && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={closeOnboarding}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#050505]/85 p-4 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="luxury-card-gold w-full max-w-lg rounded-2xl p-7 text-center shadow-2xl"
          >
            <div className="orb-gold-luxury mx-auto flex h-14 w-14 items-center justify-center rounded-2xl">
              <Building2 className="h-7 w-7" aria-hidden="true" />
            </div>
            <h2 className="font-display mt-4 text-2xl font-bold text-slate-950 dark:text-[#FFFFFF]">
              {ext.auth.onboardingTitle}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-[#A3A3A3]">
              {ext.auth.onboardingSubtitle}
            </p>
            <div className="mt-5 rounded-xl border border-[#E2DED5] bg-[#F7F6F2] p-4 dark:border-[#F5C518]/25 dark:bg-[#0A0A0A]">
              <p className="text-xs font-medium text-slate-500 dark:text-[#A3A3A3]">
                {localizeOrganization(workspace.organization, locale).name} ·{' '}
                {ext.roles[workspace.currentUser.role]}
              </p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#8B6D1B] dark:text-[#FFE26A]">
                +{workspace.currentUser.coinsBalance} FocusCoins
              </p>
            </div>
            <button
              type="button"
              onClick={closeOnboarding}
              className="btn-gold-luxury mt-6 min-h-[46px] w-full rounded-xl px-6 py-3 text-sm"
            >
              {ext.auth.onboardingStartBtn}
            </button>
          </motion.div>
        </div>
      )}
    </>
  );
}
