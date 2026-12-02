import React, { useState } from 'react';
import {
  ArrowRight,
  Briefcase,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  Lock,
  LogIn,
  ShieldCheck,
  Timer,
  Users,
} from 'lucide-react';
import { BUSINESS_PLAN_CATALOG, useFocusApp } from '../../context/FocusAppContext';
import { PUBLIC_LANDING_COPY } from '../../i18n/landingCopy';
import { useI18n } from '../../i18n/I18nContext';
import { CORPORATE_REWARD_IMAGES } from '../../shared/rewardMedia';
import type { PlatformSection } from '../../types/navigation';

interface LandingOverviewProps {
  onSelectProduct: (section: PlatformSection) => void;
}

export function LandingOverview({ onSelectProduct }: LandingOverviewProps) {
  const { t, locale, localeConfig } = useI18n();
  const copy = PUBLIC_LANDING_COPY[locale];
  const { openAuthModal, isAuthenticated, publicBootstrap, formatMoney } = useFocusApp();

  const authSignInTab = publicBootstrap?.demoAuthEnabled
    ? 'roles'
    : publicBootstrap?.setupRequired
    ? 'setup'
    : 'signin';
  const authCreateBusinessTab =
    publicBootstrap?.trialEnabled !== false ? 'trial' : 'owner';

  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('annual');
  const [seatCount, setSeatCount] = useState(120);
  const [openFaqIndex, setOpenFaqIndex] = useState<number>(0);

  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactOrg, setContactOrg] = useState('');
  const [contactTeamSize, setContactTeamSize] = useState('50–250');
  const [contactMessage, setContactMessage] = useState('');
  const [contactError, setContactError] = useState<string | null>(null);
  const [contactSuccess, setContactSuccess] = useState(false);

  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});
  const markImgFailed = (key: string) =>
    setImgErrors((prev) => ({ ...prev, [key]: true }));

  const starterPlan = BUSINESS_PLAN_CATALOG[0];
  const growthPlan = BUSINESS_PLAN_CATALOG[1];
  const multiplier = billingCycle === 'annual' ? 0.85 : 1;
  const activeTier =
    seatCount <= starterPlan.includedSeats
      ? starterPlan
      : seatCount <= growthPlan.includedSeats
      ? growthPlan
      : BUSINESS_PLAN_CATALOG[2];
  const extraSeats = Math.max(0, seatCount - activeTier.includedSeats);
  const estimatedMonthlyUsd = Math.round(
    (activeTier.monthlyPriceUsd + extraSeats * activeTier.extraSeatUsd) * multiplier
  );

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactEmail.includes('@') || !contactOrg.trim()) {
      setContactError(t.ui.landingPage.formErrorInvalid);
      setContactSuccess(false);
      return;
    }
    setContactError(null);
    setContactSuccess(true);
  };

  return (
    <div className="luxury-canvas text-slate-900 dark:text-[#FFFFFF]">
      {/* 1. Flagship Luxury Black & Gold Public Hero */}
      <section className="relative overflow-hidden bg-[#050505] text-[#FFFFFF]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(245,197,24,0.16),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(212,175,55,0.08),transparent_55%)]"
        />

        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-stretch gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-20">
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="text-xs font-semibold tracking-wide text-[#FFE26A]">
              FOCUS Rewards · {copy.hero.kicker}
            </p>

            <h1 className="font-display mt-4 text-[clamp(2.35rem,4.4vw,3.75rem)] font-bold leading-[1.06] tracking-tight text-[#FFFFFF] [text-wrap:balance]">
              {copy.hero.headline}
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#C4C4C4] sm:text-lg">
              {copy.hero.supporting}
            </p>

            {/* Primary & Secondary Actions */}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              {isAuthenticated ? (
                <button
                  type="button"
                  onClick={() => onSelectProduct('home')}
                  className="btn-gold-luxury inline-flex min-h-[48px] shrink-0 items-center gap-2 rounded-xl px-6 py-3 text-sm"
                >
                  <Timer className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="whitespace-nowrap">{copy.hero.openWorkspace}</span>
                  <ArrowRight className="h-4 w-4 shrink-0 rtl:rotate-180" aria-hidden="true" />
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => openAuthModal(authCreateBusinessTab)}
                    className="btn-gold-luxury inline-flex min-h-[48px] shrink-0 items-center gap-2 rounded-xl px-6 py-3 text-sm"
                  >
                    <Building2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="whitespace-nowrap">{copy.hero.primaryCreateBusiness}</span>
                    <ArrowRight className="h-4 w-4 shrink-0 rtl:rotate-180" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => openAuthModal(authSignInTab)}
                    className="inline-flex min-h-[48px] shrink-0 items-center gap-2 rounded-xl border border-white/[0.16] bg-[#121212] px-5 py-3 text-sm font-semibold text-[#FFFFFF] transition-colors duration-150 hover:border-[#F5C518]/65 hover:bg-[#191919]"
                  >
                    <LogIn className="h-4 w-4 shrink-0 text-[#FFE26A]" aria-hidden="true" />
                    <span className="whitespace-nowrap">{copy.hero.secondaryLogin}</span>
                  </button>

                  {!publicBootstrap?.demoAuthEnabled && (
                    <button
                      type="button"
                      onClick={() => openAuthModal('owner')}
                      className="inline-flex min-h-[48px] shrink-0 items-center gap-2 rounded-xl px-3 py-3 text-xs font-semibold text-[#FFE26A] transition-colors duration-150 hover:text-[#FFFFFF]"
                    >
                      <span className="whitespace-nowrap">{copy.hero.secondaryOwnerInvite}</span>
                    </button>
                  )}
                </>
              )}
            </div>

            {/* Dual Value Propositions: For Employees & For Businesses */}
            <div className="mt-9 grid grid-cols-1 gap-4 border-t border-white/[0.1] pt-6 sm:grid-cols-2">
              <a
                href="#for-employees"
                className="group rounded-2xl border border-white/[0.1] bg-[#0D0D0D] p-4 transition-colors duration-150 hover:border-[#F5C518]/50"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-sm font-bold text-[#FFE26A]">
                    {copy.hero.valueEmployeesLabel}
                  </span>
                  <ArrowRight
                    className="h-3.5 w-3.5 text-[#A3A3A3] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[#FFE26A] rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
                    aria-hidden="true"
                  />
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#B3B3B3]">
                  {copy.hero.valueEmployeesDesc}
                </p>
              </a>

              <a
                href="#for-businesses"
                className="group rounded-2xl border border-white/[0.1] bg-[#0D0D0D] p-4 transition-colors duration-150 hover:border-[#F5C518]/50"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-sm font-bold text-[#FFE26A]">
                    {copy.hero.valueBusinessesLabel}
                  </span>
                  <ArrowRight
                    className="h-3.5 w-3.5 text-[#A3A3A3] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[#FFE26A] rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
                    aria-hidden="true"
                  />
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#B3B3B3]">
                  {copy.hero.valueBusinessesDesc}
                </p>
              </a>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-[#9A9A9A]">
              <span>{copy.hero.trustPrivacy}</span>
              <span aria-hidden="true">·</span>
              <span>{copy.hero.trustGovernance}</span>
              <span aria-hidden="true">·</span>
              <span>{localeConfig.nativeName}</span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[320px] overflow-hidden rounded-3xl border border-[#F5C518]/25 bg-[#0A0A0A] shadow-[0_28px_60px_-20px_rgba(245,197,24,0.2)]">
              {!imgErrors.hero ? (
                <img
                  src={CORPORATE_REWARD_IMAGES.heroLanding}
                  alt={copy.hero.imageAlt}
                  referrerPolicy="no-referrer"
                  onError={() => markImgFailed('hero')}
                  className="h-full w-full object-cover lg:min-h-[470px]"
                />
              ) : (
                <div className="flex h-full min-h-[420px] items-center justify-center bg-gradient-to-br from-[#16130B] to-[#080808] p-8">
                  <Timer className="h-14 w-14 text-[#F5C518]" aria-hidden="true" />
                </div>
              )}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/25 to-transparent"
              />
              <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.14] pt-3 text-xs text-[#F5F5F5]">
                  <span className="font-semibold text-[#FFE26A]">{copy.hero.captionLeft}</span>
                  <span className="text-[#D4D4D4]">{copy.hero.captionRight}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. For Employees — Value Proposition */}
      <section
        id="for-employees"
        className="scroll-mt-20 mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20"
      >
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
          <div className="flex flex-col justify-between lg:col-span-7">
            <div>
              <p className="text-xs font-semibold tracking-wide text-[#8B6D1B] dark:text-[#FFE26A]">
                {copy.forEmployees.eyebrow}
              </p>
              <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-slate-950 [text-wrap:balance] dark:text-[#FFFFFF] sm:text-4xl">
                {copy.forEmployees.headline}
              </h2>
              <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-[#B3B3B3]">
                {copy.forEmployees.subtitle}
              </p>

              <div className="mt-8 grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2">
                {copy.forEmployees.points.map((point) => (
                  <div
                    key={point.num}
                    className="border-t border-[#E2DED5] pt-4 dark:border-white/[0.1]"
                  >
                    <p className="font-mono text-xs font-bold tabular-nums text-[#8B6D1B] dark:text-[#F5C518]">
                      {point.num}.
                    </p>
                    <h3 className="font-display mt-1.5 text-base font-bold text-slate-950 dark:text-[#FFFFFF]">
                      {point.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-[#A3A3A3]">
                      {point.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 pt-2">
              <button
                type="button"
                onClick={() =>
                  isAuthenticated ? onSelectProduct('home') : openAuthModal(authSignInTab)
                }
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#A88932]/50 bg-[#F5C518]/10 px-5 py-2.5 text-sm font-semibold text-[#8B6D1B] transition-colors duration-150 hover:border-[#F5C518] hover:bg-[#F5C518]/20 dark:border-[#F5C518]/40 dark:bg-[#191408] dark:text-[#FFE26A]"
              >
                <span className="whitespace-nowrap">{copy.forEmployees.ctaLabel}</span>
                <ArrowRight className="h-4 w-4 shrink-0 rtl:rotate-180" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="flex flex-col justify-between overflow-hidden rounded-3xl border border-[#E2DED5] bg-white dark:border-white/[0.1] dark:bg-[#0D0D0D] lg:col-span-5">
            <div className="relative flex-1 min-h-[280px] overflow-hidden bg-[#0A0A0A]">
              {!imgErrors.employees ? (
                <img
                  src={CORPORATE_REWARD_IMAGES.giftCards}
                  alt={copy.forEmployees.sideImageAlt}
                  referrerPolicy="no-referrer"
                  onError={() => markImgFailed('employees')}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full min-h-[280px] items-center justify-center bg-[#101010]">
                  <ShieldCheck className="h-12 w-12 text-[#F5C518]" aria-hidden="true" />
                </div>
              )}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent"
              />
            </div>
            <div className="p-6">
              <h3 className="font-display text-base font-bold text-slate-950 dark:text-[#FFFFFF]">
                {copy.forEmployees.sideCaptionTitle}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-[#A3A3A3]">
                {copy.forEmployees.sideCaptionBody}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. For Businesses — Enterprise Governance & Value Proposition */}
      <section
        id="for-businesses"
        className="scroll-mt-20 border-y border-[#E2DED5] bg-white py-16 dark:border-white/[0.08] dark:bg-[#090909] lg:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
            <div className="flex flex-col justify-between overflow-hidden rounded-3xl border border-[#E2DED5] bg-[#F7F6F2] dark:border-[#F5C518]/20 dark:bg-[#111111] lg:col-span-5">
              <div className="relative flex-1 min-h-[280px] overflow-hidden bg-[#0A0A0A]">
                {!imgErrors.businesses ? (
                  <img
                    src={CORPORATE_REWARD_IMAGES.technologyTabletWorkspace}
                    alt={copy.forBusinesses.sideImageAlt}
                    referrerPolicy="no-referrer"
                    onError={() => markImgFailed('businesses')}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full min-h-[280px] items-center justify-center bg-[#121212]">
                    <Briefcase className="h-12 w-12 text-[#F5C518]" aria-hidden="true" />
                  </div>
                )}
              </div>
              <div className="border-t border-[#E2DED5] p-6 dark:border-white/[0.08]">
                <div className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-600 dark:text-[#B3B3B3]">
                  <ShieldCheck
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#8B6D1B] dark:text-[#F5C518]"
                    aria-hidden="true"
                  />
                  <span>{copy.forBusinesses.governanceNote}</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-between lg:col-span-7">
              <div>
                <p className="text-xs font-semibold tracking-wide text-[#8B6D1B] dark:text-[#FFE26A]">
                  {copy.forBusinesses.eyebrow}
                </p>
                <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-slate-950 [text-wrap:balance] dark:text-[#FFFFFF] sm:text-4xl">
                  {copy.forBusinesses.headline}
                </h2>
                <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-[#B3B3B3]">
                  {copy.forBusinesses.subtitle}
                </p>

                <div className="mt-8 grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2">
                  {copy.forBusinesses.points.map((pt) => (
                    <div key={pt.num} className="flex items-start gap-3">
                      <Check
                        className="mt-1 h-4 w-4 shrink-0 text-[#8B6D1B] dark:text-[#F5C518]"
                        aria-hidden="true"
                      />
                      <div>
                        <h3 className="text-sm font-bold text-slate-950 dark:text-[#FFFFFF]">
                          {pt.title}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-[#A3A3A3]">
                          {pt.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-[#E2DED5] pt-6 dark:border-white/[0.08]">
                <button
                  type="button"
                  onClick={() =>
                    isAuthenticated
                      ? onSelectProduct('admin')
                      : openAuthModal(authCreateBusinessTab)
                  }
                  className="btn-gold-luxury inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 py-2.5 text-sm"
                >
                  <Building2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="whitespace-nowrap">{copy.forBusinesses.primaryCta}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSelectProduct('pricing')}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#E2DED5] bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition-colors duration-150 hover:border-[#F5C518] dark:border-white/[0.12] dark:bg-[#141414] dark:text-[#FFFFFF]"
                >
                  <span className="whitespace-nowrap">{copy.forBusinesses.secondaryCta}</span>
                  <ArrowRight className="h-4 w-4 shrink-0 rtl:rotate-180" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Corporate Benefits & Rewards Visual Catalog (All 8 Required Categories) */}
      <section
        id="corporate-benefits"
        className="scroll-mt-20 mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-[#8B6D1B] dark:text-[#FFE26A]">
              {copy.benefitsGallery.eyebrow}
            </p>
            <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-slate-950 [text-wrap:balance] dark:text-[#FFFFFF] sm:text-4xl">
              {copy.benefitsGallery.headline}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-[#B3B3B3]">
              {copy.benefitsGallery.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              isAuthenticated ? onSelectProduct('rewards') : openAuthModal(authSignInTab)
            }
            className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl border border-[#E2DED5] bg-white px-4 py-2 text-xs font-semibold text-slate-900 transition-colors duration-150 hover:border-[#F5C518] dark:border-white/[0.12] dark:bg-[#141414] dark:text-[#FFFFFF]"
          >
            <span className="whitespace-nowrap">{copy.benefitsGallery.browseCta}</span>
            <ArrowRight className="h-3.5 w-3.5 shrink-0 rtl:rotate-180" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {copy.benefitsGallery.items.map((item) => (
            <article
              key={item.id}
              className="luxury-card group flex flex-col overflow-hidden rounded-2xl transition-colors duration-150 hover:border-[#F5C518]/50"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-[#101010]">
                {!imgErrors[item.id] ? (
                  <img
                    src={item.imageUrl}
                    alt={`${item.category} — ${item.title}`}
                    referrerPolicy="no-referrer"
                    onError={() => markImgFailed(item.id)}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#1B170D] to-[#0B0B0B] p-4 text-center">
                    <span className="text-xs font-semibold text-[#FFE26A]">{item.category}</span>
                  </div>
                )}
              </div>

              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <p className="text-[11px] font-semibold text-[#8B6D1B] dark:text-[#FFE26A]">
                    {item.category}
                  </p>
                  <h3 className="font-display mt-1 text-sm font-bold leading-snug text-slate-950 dark:text-[#FFFFFF]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-[#A3A3A3]">
                    {item.description}
                  </p>
                </div>

                <div className="mt-4 space-y-1.5 border-t border-[#E2DED5] pt-3 text-[11px] dark:border-white/[0.08]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-sm font-extrabold tabular-nums text-[#8B6D1B] dark:text-[#FFE26A]">
                      {item.sampleCoins.toLocaleString()}{' '}
                      <span className="font-sans text-[11px] font-medium text-slate-500 dark:text-[#A3A3A3]">
                        {copy.benefitsGallery.coinsUnit}
                      </span>
                    </span>
                    <span className="truncate text-slate-500 dark:text-[#A3A3A3]">
                      {item.availability}
                    </span>
                  </div>
                  <p className="text-slate-600 dark:text-[#B3B3B3]">
                    <span className="font-semibold text-slate-800 dark:text-[#E5E5E5]">
                      {copy.benefitsGallery.eligibilityLabel}:
                    </span>{' '}
                    {item.eligibility}
                  </p>
                  <p className="text-slate-500 dark:text-[#9A9A9A]">
                    <span className="font-semibold text-slate-700 dark:text-[#D4D4D4]">
                      {copy.benefitsGallery.conditionsLabel}:
                    </span>{' '}
                    {item.redemptionCondition}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>

        <p className="mt-6 text-xs leading-relaxed text-slate-500 dark:text-[#9A9A9A]">
          {copy.benefitsGallery.complianceNote}
        </p>
      </section>

      {/* 5. Transparent B2B Pricing Calculator Preview */}
      <section className="border-y border-[#E2DED5] bg-white py-16 dark:border-white/[0.08] dark:bg-[#090909]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl font-bold tracking-tight text-slate-950 [text-wrap:balance] dark:text-[#FFFFFF] sm:text-3xl">
                {copy.pricingSection.headline}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-[#A3A3A3] sm:text-base">
                {copy.pricingSection.subtitle}
              </p>
            </div>

            <div className="inline-flex rounded-xl border border-[#E2DED5] bg-[#F7F6F2] p-1 dark:border-white/[0.1] dark:bg-[#141414]">
              <button
                type="button"
                onClick={() => setBillingCycle('monthly')}
                className={`min-h-[38px] whitespace-nowrap rounded-lg px-3.5 py-1 text-xs font-semibold transition-colors ${
                  billingCycle === 'monthly'
                    ? 'btn-gold-luxury'
                    : 'text-slate-600 dark:text-[#A3A3A3]'
                }`}
              >
                {t.ui.pricingPage.monthlyLabel}
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle('annual')}
                className={`min-h-[38px] whitespace-nowrap rounded-lg px-3.5 py-1 text-xs font-semibold transition-colors ${
                  billingCycle === 'annual'
                    ? 'btn-gold-luxury'
                    : 'text-slate-600 dark:text-[#A3A3A3]'
                }`}
              >
                {t.ui.pricingPage.annualLabel} (-15%)
              </button>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="luxury-card rounded-3xl p-6 sm:p-8 lg:col-span-7">
              <div className="flex items-center justify-between gap-3">
                <label
                  htmlFor="landing-seats-slider"
                  className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-[#FFFFFF]"
                >
                  <Users
                    className="h-4 w-4 text-[#8B6D1B] dark:text-[#F5C518]"
                    aria-hidden="true"
                  />
                  <span>{copy.pricingSection.seatsLabel}</span>
                </label>
                <span className="font-mono text-2xl font-bold tabular-nums text-slate-950 dark:text-[#FFE26A]">
                  {seatCount}
                </span>
              </div>
              <input
                id="landing-seats-slider"
                type="range"
                min={20}
                max={1000}
                step={10}
                value={seatCount}
                onChange={(e) => setSeatCount(Number(e.target.value))}
                className="mt-4 w-full"
              />
              <div className="mt-1 flex justify-between font-mono text-xs tabular-nums text-slate-500 dark:text-[#A3A3A3]">
                <span>20</span>
                <span>250</span>
                <span>500</span>
                <span>1,000</span>
              </div>

              <div className="mt-6 grid grid-cols-3 gap-4 border-t border-[#E2DED5] pt-5 dark:border-white/[0.08]">
                {BUSINESS_PLAN_CATALOG.map((plan) => (
                  <div key={plan.tier}>
                    <p className="text-xs font-semibold text-[#8B6D1B] dark:text-[#FFE26A]">
                      {plan.name.replace('FOCUS WORK ', '')}
                    </p>
                    <p className="mt-1 font-mono text-base font-bold tabular-nums text-slate-950 dark:text-[#FFFFFF]">
                      {formatMoney(Math.round(plan.monthlyPriceUsd * multiplier))}
                      <span className="font-sans text-xs font-normal text-slate-500 dark:text-[#A3A3A3]">
                        {copy.pricingSection.perMonthShort}
                      </span>
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-[#A3A3A3]">
                      {copy.pricingSection.upToSeatsPrefix} {plan.includedSeats}{' '}
                      {copy.pricingSection.seatsSuffix}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="luxury-gold-glass flex flex-col justify-between rounded-3xl p-6 sm:p-8 lg:col-span-5">
              <div>
                <p className="text-xs font-bold text-[#090909]/80">
                  {activeTier.name} ·{' '}
                  {billingCycle === 'annual'
                    ? t.ui.pricingPage.annualLabel
                    : t.ui.pricingPage.monthlyLabel}
                </p>
                <p className="mt-4 font-mono text-4xl font-extrabold tabular-nums text-[#050505] sm:text-5xl">
                  {formatMoney(estimatedMonthlyUsd)}
                  <span className="font-sans text-sm font-semibold text-[#090909]/75">
                    {' '}
                    {copy.pricingSection.perMonthLong}
                  </span>
                </p>
                <p className="mt-3 text-sm font-medium text-[#090909]/85">
                  {copy.pricingSection.includedSummaryPrefix} {activeTier.includedSeats}{' '}
                  {copy.pricingSection.includedSummarySuffix}
                </p>
              </div>
              <div className="mt-6 border-t border-[#090909]/15 pt-5">
                <button
                  type="button"
                  onClick={() => onSelectProduct('pricing')}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#050505] px-5 py-2.5 text-sm font-semibold text-[#FFE26A] shadow-lg transition-colors hover:bg-[#141414]"
                >
                  <span className="whitespace-nowrap">
                    {copy.pricingSection.viewFullPricingBtn}
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0 rtl:rotate-180" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Enterprise Privacy FAQ & Pilot Request Form */}
      <section
        id="request-demo"
        className="scroll-mt-20 mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
      >
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-[#FFFFFF]">
              {copy.faqSection.headline}
            </h2>
            <div className="luxury-card mt-6 divide-y divide-[#E2DED5] rounded-2xl dark:divide-white/[0.08]">
              {copy.faqSection.items.map((faq, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div key={faq.question} className="px-5 py-4">
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                      aria-expanded={isOpen}
                      className="flex min-h-[44px] w-full items-center justify-between gap-4 text-start text-sm font-semibold text-slate-950 dark:text-[#FFFFFF]"
                    >
                      <span>{faq.question}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[#8B6D1B] transition-transform duration-150 dark:text-[#F5C518] ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {isOpen && (
                      <p className="mt-2 pb-2 text-sm leading-relaxed text-slate-600 dark:text-[#A3A3A3]">
                        {faq.answer}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="mt-5 flex items-start gap-3 text-xs text-slate-600 dark:text-[#A3A3A3]">
              <Lock
                className="mt-0.5 h-4 w-4 shrink-0 text-[#8B6D1B] dark:text-[#F5C518]"
                aria-hidden="true"
              />
              <span>{t.landing.i18nReadinessBody}</span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="luxury-card rounded-3xl p-6 sm:p-8">
              <h2 className="font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-[#FFFFFF]">
                {copy.faqSection.demoHeading}
              </h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-[#A3A3A3]">
                {copy.faqSection.demoSubtitle}
              </p>

              {contactSuccess ? (
                <div className="mt-6 border-t border-[#E2DED5] pt-5 dark:border-white/[0.08]">
                  <div className="flex items-start gap-3">
                    <CheckCircle2
                      className="mt-0.5 h-5 w-5 shrink-0 text-[#8B6D1B] dark:text-[#F5C518]"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="text-sm font-semibold text-slate-950 dark:text-[#FFFFFF]">
                        {t.ui.landingPage.formSuccessTitle}
                      </p>
                      <p className="mt-1 text-sm text-slate-600 dark:text-[#A3A3A3]">
                        {t.ui.landingPage.formSuccessBody}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="mt-6 space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-[#A3A3A3]">
                        {t.ui.landingPage.formNameLabel}
                      </label>
                      <input
                        type="text"
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3.5 py-2 text-sm text-slate-950 focus:border-[#F5C518] focus:outline-none dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-[#A3A3A3]">
                        {copy.faqSection.workEmailLabel}
                      </label>
                      <input
                        type="email"
                        dir="ltr"
                        value={contactEmail}
                        onChange={(e) => setContactEmail(e.target.value)}
                        className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3.5 py-2 text-sm text-slate-950 focus:border-[#F5C518] focus:outline-none dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-[#A3A3A3]">
                        {copy.faqSection.companyNameLabel}
                      </label>
                      <input
                        type="text"
                        value={contactOrg}
                        onChange={(e) => setContactOrg(e.target.value)}
                        className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3.5 py-2 text-sm text-slate-950 focus:border-[#F5C518] focus:outline-none dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-[#A3A3A3]">
                        {copy.faqSection.companySizeLabel}
                      </label>
                      <select
                        value={contactTeamSize}
                        onChange={(e) => setContactTeamSize(e.target.value)}
                        className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3.5 py-2 text-sm text-slate-950 focus:border-[#F5C518] focus:outline-none dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                      >
                        <option value="20–50">20–50 {copy.faqSection.employeesSuffix}</option>
                        <option value="50–250">50–250 {copy.faqSection.employeesSuffix}</option>
                        <option value="250–1000">250–1,000 {copy.faqSection.employeesSuffix}</option>
                        <option value="1000+">1,000+ {copy.faqSection.employeesSuffix}</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-[#A3A3A3]">
                      {t.ui.landingPage.formMessageLabel}
                    </label>
                    <textarea
                      rows={3}
                      value={contactMessage}
                      onChange={(e) => setContactMessage(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3.5 py-2.5 text-sm text-slate-950 focus:border-[#F5C518] focus:outline-none dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                    />
                  </div>

                  {contactError && (
                    <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                      {contactError}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="btn-gold-luxury inline-flex min-h-[46px] w-full items-center justify-center rounded-xl px-5 py-2.5 text-sm sm:w-auto"
                  >
                    {t.ui.landingPage.formSubmitLabel}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
