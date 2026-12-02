import React, { useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  Check,
  CheckCircle2,
  ChevronDown,
  Lock,
  ShieldCheck,
  Sparkles,
  Timer,
  Users,
} from 'lucide-react';
import { BUSINESS_PLAN_CATALOG, useFocusApp } from '../../context/FocusAppContext';
import { useI18n } from '../../i18n/I18nContext';
import type { PlatformSection } from '../../types/navigation';
import { FocusCoinMark } from '../focus-ui/FocusCoinBadge';

interface LandingOverviewProps {
  onSelectProduct: (section: PlatformSection) => void;
}

const HERO_IMAGE = '/src/assets/images/hero_gold_enterprise_focus_1796058575872.jpg';
const WORK_IMAGE = '/src/assets/images/work_gold_executive_suite_1796058576158.jpg';

const PERK_SHOWCASE = [
  {
    id: 'cafe',
    src: '/src/assets/images/store_espresso_voucher_1795647459822.jpg',
    enCategory: 'Coffee & Dining',
    heCategory: 'קפה ומסעדות',
    enTitle: 'Artisan Coffee & Lunch Stipend',
    heTitle: 'שובר קפה וארוחת צהריים',
    coins: 220,
  },
  {
    id: 'audio',
    src: '/src/assets/images/store_headphones_focus_1795647459467.jpg',
    enCategory: 'Workspace Gear',
    heCategory: 'ציוד לסביבת עבודה',
    enTitle: 'Acoustic ANC Work Headphones',
    heTitle: 'אוזניות סינון רעשים לעבודה',
    coins: 2400,
  },
  {
    id: 'ergo',
    src: '/src/assets/images/store_ergonomic_lamp_1795647461038.jpg',
    enCategory: 'Ergonomics',
    heCategory: 'ארגונומיה',
    enTitle: 'Architectural Task Desk Lamp',
    heTitle: 'מנורת שולחן ארגונומית',
    coins: 1150,
  },
  {
    id: 'wellness',
    src: '/src/assets/images/store_wellness_kit_1795647460616.jpg',
    enCategory: 'Employee Wellness',
    heCategory: 'רווחת עובדים',
    enTitle: 'Workday Recovery & Wellness Pass',
    heTitle: 'חבילת רווחה והתאוששות',
    coins: 680,
  },
] as const;

export function LandingOverview({ onSelectProduct }: LandingOverviewProps) {
  const { t, locale, localeConfig } = useI18n();
  const isHe = locale === 'he';
  const { openAuthModal, isAuthenticated, publicBootstrap, formatMoney } = useFocusApp();
  const authEntryTab = publicBootstrap?.demoAuthEnabled
    ? 'roles'
    : publicBootstrap?.setupRequired
    ? 'setup'
    : 'signin';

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
  const markImgFailed = (key: string) => setImgErrors((prev) => ({ ...prev, [key]: true }));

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
      {/* 1. Executive Luxury Black & Gold Hero */}
      <section className="relative overflow-hidden bg-[#050505] text-[#FFFFFF]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(245,197,24,0.16),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(212,175,55,0.08),transparent_55%)]"
        />

        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-stretch gap-8 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-20">
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#FFE26A]">
              {isHe
                ? 'פלטפורמת B2B לפוקוס ארגוני, אנליטיקה ותגמולי עובדים'
                : 'Enterprise B2B Workplace Focus & Recognition SaaS'}
            </p>

            <h1 className="font-display mt-4 text-[clamp(2.15rem,4vw,3.45rem)] font-bold leading-[1.08] tracking-tight text-[#FFFFFF] [text-wrap:balance]">
              {isHe
                ? 'הפכו עבודה ממוקדת לביצועים מדידים ולתגמול אמיתי לעובדים.'
                : 'Turn deep workplace focus into measurable team momentum and corporate perks.'}
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#B3B3B3] sm:text-lg">
              {isHe
                ? 'FOCUS Rewards מעניקה לחברות טיימר מיקוד מאומת בשרת, אנליטיקה קבוצתית ששומרת על פרטיות העובד וחנות הטבות ארגונית עם תקציב נשלט.'
                : 'FOCUS Rewards pairs server-validated focus sprints and privacy-safe workforce analytics with an automated FocusCoins perks marketplace built for modern companies.'}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              {isAuthenticated ? (
                <button
                  type="button"
                  onClick={() => onSelectProduct('home')}
                  className="btn-gold-luxury inline-flex min-h-[48px] shrink-0 items-center gap-2 rounded-xl px-6 py-3 text-sm"
                >
                  <Timer className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="whitespace-nowrap">
                    {isHe ? 'פתיחת סביבת העבודה' : 'Open Workspace'}
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0 rtl:rotate-180" aria-hidden="true" />
                </button>
              ) : publicBootstrap?.demoAuthEnabled ? (
                <button
                  type="button"
                  onClick={() => openAuthModal(authEntryTab)}
                  className="btn-gold-luxury inline-flex min-h-[48px] shrink-0 items-center gap-2 rounded-xl px-6 py-3 text-sm"
                >
                  <Timer className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="whitespace-nowrap">
                    {isHe ? 'כניסה והדגמה ארגונית' : 'Explore Live B2B Workspace'}
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0 rtl:rotate-180" aria-hidden="true" />
                </button>
              ) : (
                <>
                  {publicBootstrap?.trialEnabled !== false && (
                    <button
                      type="button"
                      onClick={() => openAuthModal('trial')}
                      className="btn-gold-luxury inline-flex min-h-[48px] shrink-0 items-center gap-2 rounded-xl px-6 py-3 text-sm"
                    >
                      <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span className="whitespace-nowrap">
                        {isHe ? 'נסו את FOCUS Rewards בחינם' : 'Try FOCUS Rewards Free'}
                      </span>
                      <ArrowRight className="h-4 w-4 shrink-0 rtl:rotate-180" aria-hidden="true" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => openAuthModal('owner')}
                    className="inline-flex min-h-[48px] shrink-0 items-center gap-2 rounded-xl border border-[#F5C518]/45 bg-[#171307] px-5 py-3 text-sm font-semibold text-[#FFE26A] transition-colors hover:border-[#F5C518]"
                  >
                    <Briefcase className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="whitespace-nowrap">
                      {isHe ? 'אני בעל עסק' : "I'm a Business Owner"}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openAuthModal(authEntryTab)}
                    className="inline-flex min-h-[48px] shrink-0 items-center rounded-xl border border-white/[0.14] bg-[#121212] px-5 py-3 text-sm font-semibold text-[#FFFFFF] transition-colors hover:border-[#F5C518]/60"
                  >
                    {isHe ? 'כניסה' : 'Sign In'}
                  </button>
                </>
              )}

              <a
                href="#request-demo"
                className="inline-flex min-h-[48px] shrink-0 items-center rounded-xl border border-white/[0.14] bg-[#121212] px-5 py-3 text-sm font-semibold text-[#FFFFFF] transition-colors hover:border-[#F5C518]/60"
              >
                {isHe ? 'תיאום הדגמה לחברה' : 'Book Executive Demo'}
              </a>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-white/[0.1] pt-5 text-xs text-[#A3A3A3]">
              <span className="font-semibold text-[#FFE26A]">FOCUS Rewards</span>
              <span aria-hidden="true">·</span>
              <span>
                {isHe ? 'מדיניות פרטיות D-3.08 (ללא מעקב מסך)' : 'Zero-Surveillance D-3.08'}
              </span>
              <span aria-hidden="true">·</span>
              <span>{localeConfig.nativeName}</span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[300px] overflow-hidden rounded-3xl border border-[#F5C518]/25 bg-[#090909] shadow-[0_28px_60px_-20px_rgba(245,197,24,0.22)]">
              {!imgErrors.hero ? (
                <img
                  src={HERO_IMAGE}
                  alt={t.ui.landingPage.heroVisualAlt}
                  referrerPolicy="no-referrer"
                  onError={() => markImgFailed('hero')}
                  className="h-full w-full object-cover lg:min-h-[420px]"
                />
              ) : (
                <div className="flex h-full min-h-[360px] items-center justify-center bg-[#090909] p-8">
                  <Timer className="h-14 w-14 text-[#F5C518]" aria-hidden="true" />
                </div>
              )}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/25 to-transparent"
              />
              <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
                <div className="luxury-gold-glass flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3 text-xs">
                  <span className="font-mono font-bold tabular-nums text-[#050505]">
                    {isHe
                      ? 'בלוק עבודה מאומת · 25:00 · +25 FOCUSCOINS'
                      : 'VERIFIED SPRINT · 25:00 · +25 FOCUSCOINS'}
                  </span>
                  <span className="font-semibold text-[#090909]/80">
                    {isHe ? 'פרטיות עובדים מלאה' : 'Aggregate Team Insights Only'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. 3-Step Executive Workflow */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#8B6D1B] dark:text-[#FFE26A]">
            {isHe ? 'תהליך עבודה נקי' : 'How FOCUS Rewards Operates'}
          </p>
          <h2 className="font-display mt-2 text-2xl font-bold tracking-tight text-slate-950 [text-wrap:balance] dark:text-[#FFFFFF] sm:text-3xl">
            {isHe
              ? 'הטמעה תוך דקות מצוותים של 20 עובדים ועד אלפי משתמשים'
              : 'Built to scale from 20-person teams to multi-department enterprises'}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-[#A3A3A3]">
            {isHe
              ? 'ללא ניטור פולשני של מסכים או מקלדת: ספרינטים מאומתים בשרת, מדדי עומק קבוצתיים ותגמולי חברה נשלטי תקציב.'
              : 'Every work sprint is validated server-side with automatic away-time exclusion, aggregate manager reporting, and automated corporate perk approvals.'}
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {(
            [
              {
                num: '01',
                title: isHe ? 'בחירת משימה וספרינט מיקוד' : 'Launch Intentional Work Sprints',
                desc: isHe
                  ? 'עובדים מקשרים משימות צוותיות לבלוקי עבודה של 15–90 דקות עם הפסקות מובנות ומצב שקט נטול הסחות.'
                  : 'Employees link quarterly deliverables or daily tasks to 15–90 minute deep-work sprints with restorative break schedules and distraction guard.',
              },
              {
                num: '02',
                title: isHe ? 'אימות שרת ופרטיות D-3.08' : 'Server Validation & D-3.08 Privacy',
                desc: isHe
                  ? 'זמני השהיה או עזיבת חלון מוחרגים אוטומטית מהניקוד, בעוד מנהלים צופים במגמות צוותיות מצרפיות בלבד.'
                  : 'Paused or off-tab intervals are cleanly excluded on the server while managers receive aggregate team velocity—never individual timer logs.',
              },
              {
                num: '03',
                title: isHe ? 'צבירת FocusCoins ומימוש הטבות' : 'Redeem Curated Corporate Perks',
                desc: isHe
                  ? 'דקות ממוקדות מזכות עובדים במטבעות FocusCoins הניתנים למימוש בשוברי קפה, טכנולוגיה ורווחה בתקציב חודשי מבוקר.'
                  : 'Validated focus time mints FocusCoins under your company rate and monthly cap, redeemable for cafe stipends, workspace gear, and wellness benefits.',
              },
            ] as const
          ).map((step) => (
            <div
              key={step.num}
              className="luxury-card flex flex-col justify-between rounded-2xl p-6"
            >
              <div>
                <span className="orb-gold-luxury inline-flex h-9 w-9 items-center justify-center rounded-full font-mono text-xs font-bold tabular-nums">
                  {step.num}
                </span>
                <h3 className="font-display mt-4 text-lg font-bold text-slate-950 dark:text-[#FFFFFF]">
                  {step.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-[#A3A3A3]">
                  {step.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Workforce Capabilities & Visual Split */}
      <section className="border-y border-[#E2DED5] bg-white py-14 dark:border-white/[0.08] dark:bg-[#090909] lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
            <div className="overflow-hidden rounded-3xl border border-[#E2DED5] bg-[#F7F6F2] dark:border-[#F5C518]/20 dark:bg-[#121212] lg:col-span-5">
              {!imgErrors.work ? (
                <img
                  src={WORK_IMAGE}
                  alt={t.ui.landingPage.workVisualAlt}
                  referrerPolicy="no-referrer"
                  onError={() => markImgFailed('work')}
                  className="h-full min-h-[260px] w-full object-cover"
                />
              ) : (
                <div className="flex h-full min-h-[260px] items-center justify-center bg-[#121212]">
                  <Briefcase className="h-12 w-12 text-[#F5C518]" />
                </div>
              )}
            </div>

            <div className="flex flex-col justify-between lg:col-span-7">
              <div>
                <div className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-wider text-[#8B6D1B] dark:text-[#FFE26A]">
                  <BarChart3 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{isHe ? 'לוח ניהול ארגוני' : 'Executive Admin & Workforce Intelligence'}</span>
                </div>
                <h2 className="font-display mt-2 text-2xl font-bold tracking-tight text-slate-950 [text-wrap:balance] dark:text-[#FFFFFF] sm:text-3xl">
                  {isHe
                    ? 'שליטה מלאה למנהלי משאבי אנוש, ראשי צוותים והנהלה'
                    : 'Purpose-built console for HR leaders, team managers, and finance'}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-[#A3A3A3] sm:text-base">
                  {isHe
                    ? 'נהלו צוותים ומחלקות, הגדירו תקציב הטבות חודשי, עקבו אחר מגמות מיקוד ללא חדירה לפרטיות ושלטו בתוכנית המנוי שלכם ישירות מתוך המערכת.'
                    : 'Organize departments, set FocusCoin earning rules and monthly reward budgets, export audit-ready workforce reports, and manage seats & billing in one workspace.'}
                </p>

                <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {(isHe
                    ? [
                        'מבנה מחלקות, סניפים וצוותים עם שיוך ראשי צוותים',
                        'תקציב הטבות חודשי בשקלים/דולר והתראות ניצול תקציב',
                        'בקרת הסחות דעת מדורגת והשהיה בטוחה ב-Web וב-PWA',
                        'ייצוא CSV/JSON ומעקב שינויים מלא (Audit Log)',
                      ]
                    : [
                        'Departments, branches & team leads with role-scoped access',
                        'Monthly USD/ILS reward budget caps & utilization alerts',
                        'Server-backed interruption policy & crash-safe PWA timer',
                        'Instant CSV/JSON reporting & immutable audit log',
                      ]
                  ).map((pt) => (
                    <li
                      key={pt}
                      className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-[#FFFFFF]"
                    >
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#8B6D1B] dark:text-[#F5C518]"
                        aria-hidden="true"
                      />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-[#E2DED5] pt-6 dark:border-white/[0.08]">
                <button
                  type="button"
                  onClick={() => (isAuthenticated ? onSelectProduct('admin') : openAuthModal(authEntryTab))}
                  className="btn-gold-luxury inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 py-2.5 text-sm"
                >
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {publicBootstrap?.demoAuthEnabled
                      ? isHe
                        ? 'צפייה בתפקידי הניהול'
                        : 'Preview Admin & Manager Roles'
                      : isHe
                      ? 'כניסה לפורטל הניהול'
                      : 'Executive Console Access'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onSelectProduct('work')}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#E2DED5] bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:border-[#F5C518] dark:border-white/[0.1] dark:bg-[#141414] dark:text-[#FFFFFF]"
                >
                  <span>{isHe ? 'פורטל הצוותים' : 'Open Teams Workspace'}</span>
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Corporate Perks & FocusCoins Catalog Preview */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#8B6D1B] dark:text-[#FFE26A]">
              <FocusCoinMark className="h-5 w-5" />
              <span>{isHe ? 'חנות הטבות תאגידית' : 'Corporate Perks Marketplace'}</span>
            </div>
            <h2 className="font-display mt-2 text-2xl font-bold tracking-tight text-slate-950 [text-wrap:balance] dark:text-[#FFFFFF] sm:text-3xl">
              {isHe
                ? 'הטבות יומיומיות משמעותיות שעובדים באמת מנצלים'
                : 'Workplace perks that reward consistency without burnout'}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => (isAuthenticated ? onSelectProduct('rewards') : openAuthModal(authEntryTab))}
            className="inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-xl border border-[#E2DED5] bg-white px-4 text-xs font-semibold text-slate-900 transition-colors hover:border-[#F5C518] dark:border-white/[0.12] dark:bg-[#141414] dark:text-[#FFFFFF]"
          >
            <Sparkles className="h-4 w-4 text-[#8B6D1B] dark:text-[#F5C518]" aria-hidden="true" />
            <span>{isHe ? 'עיון בקטלוג ההטבות' : 'Browse Rewards Catalog'}</span>
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PERK_SHOWCASE.map((perk) => (
            <article
              key={perk.id}
              className="luxury-card group overflow-hidden rounded-2xl transition-colors hover:border-[#F5C518]/50"
            >
              <div className="aspect-[4/3] overflow-hidden bg-[#F7F6F2] dark:bg-[#0B0B0B]">
                <img
                  src={perk.src}
                  alt={isHe ? perk.heTitle : perk.enTitle}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="p-4">
                <p className="text-xs font-semibold text-[#8B6D1B] dark:text-[#FFE26A]">
                  {isHe ? perk.heCategory : perk.enCategory}
                </p>
                <h3 className="font-display mt-1 text-sm font-bold text-slate-950 dark:text-[#FFFFFF]">
                  {isHe ? perk.heTitle : perk.enTitle}
                </h3>
                <p className="mt-3 border-t border-[#E2DED5] pt-2.5 font-mono text-xs font-bold tabular-nums text-[#8B6D1B] dark:border-white/[0.08] dark:text-[#F5C518]">
                  {perk.coins} FocusCoins
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 5. Transparent B2B Pricing Calculator Preview */}
      <section className="border-y border-[#E2DED5] bg-white py-14 dark:border-white/[0.08] dark:bg-[#090909] lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-[#FFFFFF] sm:text-3xl">
                {isHe ? 'תמחור B2B שקוף לפי גודל הארגון' : 'Transparent B2B SaaS Licensing'}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-[#A3A3A3] sm:text-base">
                {isHe
                  ? 'תוכניות Starter, Growth ו-Enterprise עם גמישות להרחבת מושבים וחיוב חודשי או שנתי.'
                  : 'Predictable platform tiers with self-service seat scaling and 15% annual savings.'}
              </p>
            </div>

            <div className="inline-flex rounded-xl border border-[#E2DED5] bg-[#F7F6F2] p-1 dark:border-white/[0.1] dark:bg-[#141414]">
              <button
                type="button"
                onClick={() => setBillingCycle('monthly')}
                className={`min-h-[38px] rounded-lg px-3.5 py-1 text-xs font-semibold transition-colors ${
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
                className={`min-h-[38px] rounded-lg px-3.5 py-1 text-xs font-semibold transition-colors ${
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
                  <Users className="h-4 w-4 text-[#8B6D1B] dark:text-[#F5C518]" aria-hidden="true" />
                  <span>{isHe ? 'מספר עובדים פעילים משוער' : 'Active Company Seats'}</span>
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
                      <span className="font-sans text-xs font-normal text-slate-500 dark:text-[#A3A3A3]">/mo</span>
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-[#A3A3A3]">
                      {isHe ? `עד ${plan.includedSeats} מושבים` : `Up to ${plan.includedSeats} seats`}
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
                    {isHe ? '/ חודש' : '/ month'}
                  </span>
                </p>
                <p className="mt-3 text-sm font-medium text-[#090909]/85">
                  {isHe
                    ? `כולל גישה למנהלים, אנליטיקת צוותים, חנות הטבות ארגונית ותמיכת ${activeTier.includedSeats} מושבים.`
                    : `Includes workforce analytics, team challenges, corporate rewards catalog, and ${activeTier.includedSeats} base seats.`}
                </p>
              </div>
              <div className="mt-6 border-t border-[#090909]/15 pt-5">
                <button
                  type="button"
                  onClick={() => onSelectProduct('pricing')}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#050505] px-5 py-2.5 text-sm font-semibold text-[#FFE26A] shadow-lg transition-colors hover:bg-[#141414]"
                >
                  <span>
                    {isHe ? 'פתיחת מחשבון התמחור המלא' : 'View Full Enterprise Pricing'}
                  </span>
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Enterprise FAQ & Demo Form */}
      <section id="request-demo" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-[#FFFFFF]">
              {isHe ? 'שאלות נפוצות לארגונים' : 'Enterprise & Privacy FAQ'}
            </h2>
            <div className="luxury-card mt-6 divide-y divide-[#E2DED5] rounded-2xl dark:divide-white/[0.08]">
              {(isHe
                ? [
                    {
                      question: 'האם המערכת מצלמת מסך או עוקבת אחר הקלדות העובדים?',
                      answer:
                        'לא. FOCUS Rewards אוסרת מעקב פולשני בקוד ובמדיניות. נמדדים אך ורק אירועי מיקוד מכוונים (התחלה, השהיה, עזיבת טאב והשלמה).',
                    },
                    {
                      question: 'מה מנהלים וראשי צוותים יכולים לראות בדוחות?',
                      answer:
                        'מנהלים מקבלים מדדים מצרפיים ברמת הצוות והחברה בלבד (D-3.08). זמני סשנים פרטניים נשמרים לעובד עצמו בלבד.',
                    },
                    {
                      question: 'כיצד נשלט תקציב ההטבות החודשי?',
                      answer:
                        'מנהל הארגון מגדיר תקרת FocusCoins חודשית ותקציב כספי משוער לצד הגבלות מימוש לכל עובד והתראות מלאי.',
                    },
                  ]
                : [
                    {
                      question: 'Does FOCUS Rewards capture screens, keystrokes, or employee webcams?',
                      answer:
                        'No. Surveillance telemetry is prohibited by architecture and policy. Only intentional focus lifecycle events and away-time exclusions are recorded.',
                    },
                    {
                      question: 'What can managers and HR leaders see under privacy rule D-3.08?',
                      answer:
                        'Managers and executives see aggregate team focus hours, participation rates, and reward redemption trends—never an employee’s individual timestamped sessions.',
                    },
                    {
                      question: 'How does corporate FocusCoins budget governance work?',
                      answer:
                        'Company admins configure coin accrual rates, per-user redemption limits, and monthly corporate reward budgets with live utilization tracking.',
                    },
                  ]
              ).map((faq, idx) => {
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
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#8B6D1B] dark:text-[#F5C518]" aria-hidden="true" />
              <span>{t.landing.i18nReadinessBody}</span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="luxury-card rounded-3xl p-6 sm:p-8">
              <h2 className="font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-[#FFFFFF]">
                {isHe ? 'תיאום הדגמה לארגון' : 'Request an Enterprise Pilot'}
              </h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-[#A3A3A3]">
                {isHe
                  ? 'שתפו את פרטי החברה ונציג אונובורדינג יחזור אליכם להגדרת סביבת העבודה.'
                  : 'Share your company profile below to launch a tailored workplace pilot.'}
              </p>

              {contactSuccess ? (
                <div className="mt-6 border-t border-[#E2DED5] pt-5 dark:border-white/[0.08]">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#8B6D1B] dark:text-[#F5C518]" aria-hidden="true" />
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
                        {isHe ? 'אימייל ארגוני' : 'Work Email'}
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
                        {isHe ? 'שם החברה' : 'Company Name'}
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
                        {isHe ? 'גודל הארגון' : 'Company Size'}
                      </label>
                      <select
                        value={contactTeamSize}
                        onChange={(e) => setContactTeamSize(e.target.value)}
                        className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3.5 py-2 text-sm text-slate-950 focus:border-[#F5C518] focus:outline-none dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                      >
                        <option value="20–50">20–50 {isHe ? 'עובדים' : 'employees'}</option>
                        <option value="50–250">50–250 {isHe ? 'עובדים' : 'employees'}</option>
                        <option value="250–1000">250–1,000 {isHe ? 'עובדים' : 'employees'}</option>
                        <option value="1000+">1,000+ {isHe ? 'עובדים' : 'employees'}</option>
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
