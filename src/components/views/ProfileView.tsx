import React, { useEffect, useState } from 'react';
import {
  Bell,
  Building2,
  CheckCircle2,
  Coins,
  Globe,
  Lock,
  LogOut,
  Moon,
  Smartphone,
  Sun,
  UserCheck,
} from 'lucide-react';
import { useFocusApp } from '../../context/FocusAppContext';
import { useTheme } from '../../context/ThemeContext';
import { usePushPermission } from '../../hooks/usePWA';
import { APP_EXTENDED_COPY } from '../../i18n/appCopy';
import {
  formatLocaleDateTime,
  localizeOrganization,
  localizeStatus,
} from '../../i18n/entityLocalizer';
import { useI18n } from '../../i18n/I18nContext';
import { LanguageSwitcher } from '../../platform/components/LanguageSwitcher';
import type { SupportedCurrency } from '../../server/types';
import type { PlatformSection } from '../../types/navigation';
import { PWAInstallButton } from '../pwa/PWAControls';

export function ProfileView({
  onNavigate,
}: {
  onNavigate: (section: PlatformSection) => void;
}) {
  const { t, locale } = useI18n();
  const ext = APP_EXTENDED_COPY[locale];
  const { isDark, setTheme } = useTheme();
  const { permission, requestPermission } = usePushPermission();
  const {
    workspace,
    publicBootstrap,
    busy,
    error,
    notice,
    effectiveCurrency,
    setCurrencyOverride,
    updatePreferences,
    openAuthModal,
    signOut,
  } = useFocusApp();

  const user = workspace?.currentUser;
  const org = workspace?.organization;

  const [dailyInput, setDailyInput] = useState(
    String(user?.preferences.dailyGoalMinutes ?? 60)
  );
  const [weeklyInput, setWeeklyInput] = useState(
    String(user?.preferences.weeklyGoalMinutes ?? 300)
  );
  const [savedFlag, setSavedFlag] = useState(false);

  useEffect(() => {
    if (!user) return;
    setDailyInput(String(user.preferences.dailyGoalMinutes));
    setWeeklyInput(String(user.preferences.weeklyGoalMinutes));
  }, [user]);

  if (!user || !org) return null;

  const localizedOrg = localizeOrganization(org, locale);

  const handleSaveGoals = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await updatePreferences({
      dailyGoalMinutes: Number(dailyInput),
      weeklyGoalMinutes: Number(weeklyInput),
    });
    if (ok) {
      setSavedFlag(true);
      window.setTimeout(() => setSavedFlag(false), 3000);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-[#E2DED5] pb-5 dark:border-white/[0.08] sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-950 dark:text-[#FFFFFF]">
            {t.ui.profilePage.heading}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-[#A3A3A3]">
            {t.ui.profilePage.subheading}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {publicBootstrap?.demoAuthEnabled && (
            <button
              type="button"
              onClick={() => openAuthModal('roles')}
              className="luxury-card inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-xl px-4 text-xs font-semibold text-slate-800 hover:border-[#F5C518]/50 dark:text-[#FFFFFF]"
            >
              <UserCheck className="h-4 w-4 shrink-0 text-[#8B6D1B] dark:text-[#FFE26A]" aria-hidden="true" />
              <span className="whitespace-nowrap">{t.ui.profilePage.switchPersonaButton}</span>
            </button>
          )}
          <button
            type="button"
            onClick={signOut}
            className="inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 text-xs font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
          >
            <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="whitespace-nowrap">{ext.nav.signOut}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-200">
          {error}
        </div>
      )}
      {notice && (
        <div className="mt-4 rounded-xl border border-[#F5C518]/35 bg-[#F5C518]/10 px-4 py-3 text-xs font-semibold text-[#8B6D1B] dark:text-[#FFE26A]">
          {notice}
        </div>
      )}

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Account & Focus Goals */}
        <div className="space-y-6 lg:col-span-7">
          <section className="luxury-card-gold rounded-2xl p-6">
            <div className="flex items-center gap-3.5 border-b border-[#E2DED5] pb-4 dark:border-white/[0.08]">
              <div
                aria-hidden="true"
                className="orb-gold-luxury flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-display text-sm font-bold"
              >
                {user.displayName
                  .split(/\s+/)
                  .slice(0, 2)
                  .map((p) => p[0] ?? '')
                  .join('')
                  .toUpperCase()}
              </div>
              <div>
                <h2 className="font-display text-base font-bold text-slate-950 dark:text-[#FFFFFF]">
                  {t.ui.profilePage.detailsTitle}
                </h2>
                <p dir="ltr" className="text-xs text-slate-500 dark:text-[#A3A3A3]">
                  {user.email}
                </p>
              </div>
            </div>

            <dl className="mt-4 grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
              <div className="border-b border-[#E2DED5] pb-3 dark:border-white/[0.08]">
                <dt className="text-xs text-slate-500 dark:text-[#A3A3A3]">
                  {t.ui.profilePage.displayNameLabel}
                </dt>
                <dd className="mt-1 font-semibold text-slate-950 dark:text-[#FFFFFF]">
                  {user.displayName}
                </dd>
              </div>
              <div className="border-b border-[#E2DED5] pb-3 dark:border-white/[0.08]">
                <dt className="text-xs text-slate-500 dark:text-[#A3A3A3]">
                  {t.ui.profilePage.orgLabel}
                </dt>
                <dd className="mt-1 flex items-center gap-1.5 font-semibold text-slate-950 dark:text-[#FFFFFF]">
                  <Building2 className="h-3.5 w-3.5 text-[#8B6D1B] dark:text-[#FFE26A]" aria-hidden="true" />
                  <span>{localizedOrg.name}</span>
                </dd>
              </div>
              <div className="border-b border-[#E2DED5] pb-3 sm:border-b-0 sm:pb-0 dark:border-white/[0.08]">
                <dt className="text-xs text-slate-500 dark:text-[#A3A3A3]">
                  {t.ui.profilePage.roleLabel}
                </dt>
                <dd className="mt-1 font-semibold text-[#8B6D1B] dark:text-[#FFE26A]">
                  {ext.roles[user.role] ?? user.role}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500 dark:text-[#A3A3A3]">FocusCoins</dt>
                <dd className="mt-1 flex items-center gap-1.5 font-mono font-bold tabular-nums text-[#8B6D1B] dark:text-[#FFE26A]">
                  <Coins className="h-4 w-4" aria-hidden="true" />
                  {user.coinsBalance.toLocaleString()}
                </dd>
              </div>
            </dl>
          </section>

          <form
            onSubmit={handleSaveGoals}
            className="luxury-card rounded-2xl p-6"
          >
            <h2 className="font-display text-base font-bold text-slate-950 dark:text-[#FFFFFF]">
              {t.ui.profilePage.goalsTitle}
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-[#A3A3A3]">
                  {t.ui.profilePage.dailyGoalInput}
                </label>
                <input
                  type="number"
                  min={10}
                  max={360}
                  value={dailyInput}
                  onChange={(e) => setDailyInput(e.target.value)}
                  className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3 font-mono text-sm font-bold tabular-nums text-slate-950 outline-none focus:border-[#F5C518] dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-[#A3A3A3]">
                  {t.ui.profilePage.weeklyGoalInput}
                </label>
                <input
                  type="number"
                  min={30}
                  max={2000}
                  value={weeklyInput}
                  onChange={(e) => setWeeklyInput(e.target.value)}
                  className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3 font-mono text-sm font-bold tabular-nums text-slate-950 outline-none focus:border-[#F5C518] dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
                />
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between gap-3">
              {savedFlag ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8B6D1B] dark:text-[#FFE26A]">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>{t.ui.profilePage.goalsSavedMessage}</span>
                </span>
              ) : (
                <span />
              )}
              <button
                type="submit"
                disabled={busy}
                className="btn-gold-luxury min-h-[42px] rounded-xl px-5 text-xs disabled:opacity-60"
              >
                {t.ui.profilePage.saveGoalsCta}
              </button>
            </div>
          </form>

          {/* Self-only Session History D-3.08 */}
          <section className="luxury-card rounded-2xl p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold text-slate-950 dark:text-[#FFFFFF]">
                {t.ui.profilePage.historyTitle}
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('activity')}
                className="text-xs font-semibold text-[#8B6D1B] hover:underline dark:text-[#FFE26A]"
              >
                {locale === 'he' ? 'צפה בכל הפעילות' : locale === 'ka' ? 'სრული აქტივობა' : 'View all activity'}
              </button>
            </div>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500 dark:text-[#A3A3A3]">
              <Lock className="h-3.5 w-3.5 text-[#8B6D1B] dark:text-[#FFE26A]" aria-hidden="true" />
              <span>{t.ui.profilePage.historyPrivacyNote}</span>
            </p>
            {workspace.mySessions.length === 0 ? (
              <p className="mt-4 text-xs text-slate-500 dark:text-[#A3A3A3]">
                {t.ui.profilePage.historyEmpty}
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-[#E2DED5] dark:divide-white/[0.08]">
                {workspace.mySessions.slice(0, 6).map((s) => (
                  <li key={s.id} className="flex items-center justify-between py-3 text-xs">
                    <div>
                      <p className="font-semibold tabular-nums text-slate-950 dark:text-[#FFFFFF]">
                        {Math.floor(s.elapsedFocusedSeconds / 60)}
                        {ext.profile.minuteShort} · {localizeStatus(s.status, locale)}
                      </p>
                      <p className="font-mono text-slate-500 dark:text-[#A3A3A3]">
                        {formatLocaleDateTime(s.startedAt, locale)}
                      </p>
                    </div>
                    <span className="font-mono font-bold tabular-nums text-[#8B6D1B] dark:text-[#FFE26A]">
                      +{s.coinsAwarded} {ext.profile.coinsUnit}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* Appearance, Internationalization, Currency, Notifications & PWA */}
        <div className="space-y-6 lg:col-span-5">
          <section className="luxury-card rounded-2xl p-6">
            <h2 className="font-display text-base font-bold text-slate-950 dark:text-[#FFFFFF]">
              {ext.profile.appearanceHeading}
            </h2>

            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setTheme('light')}
                className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl text-xs font-semibold ${
                  !isDark
                    ? 'btn-gold-luxury'
                    : 'border border-[#E2DED5] text-slate-700 dark:border-white/[0.1] dark:text-[#A3A3A3]'
                }`}
              >
                <Sun className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{ext.nav.lightMode}</span>
              </button>
              <button
                type="button"
                onClick={() => setTheme('dark')}
                className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl text-xs font-semibold ${
                  isDark
                    ? 'btn-gold-luxury'
                    : 'border border-[#E2DED5] text-slate-700 dark:border-white/[0.1] dark:text-[#A3A3A3]'
                }`}
              >
                <Moon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{ext.nav.darkMode}</span>
              </button>
            </div>

            <div className="mt-5">
              <LanguageSwitcher variant="expanded" />
            </div>

            <div className="mt-5">
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-[#A3A3A3]">
                <Globe className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {ext.profile.displayCurrencyLabel} ({org.timezone})
                </span>
              </label>
              <select
                value={effectiveCurrency}
                onChange={(e) => setCurrencyOverride(e.target.value as SupportedCurrency)}
                className="min-h-[44px] w-full rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3 text-sm font-semibold text-slate-950 outline-none focus:border-[#F5C518] dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
              >
                <option value="USD">{ext.profile.currencies.USD}</option>
                <option value="ILS">{ext.profile.currencies.ILS}</option>
                <option value="EUR">{ext.profile.currencies.EUR}</option>
                <option value="GBP">{ext.profile.currencies.GBP}</option>
                <option value="GEL">{ext.profile.currencies.GEL}</option>
              </select>
            </div>
          </section>

          <section className="luxury-card rounded-2xl p-6">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-[#8B6D1B] dark:text-[#FFE26A]" aria-hidden="true" />
              <h2 className="font-display text-base font-bold text-slate-950 dark:text-[#FFFFFF]">
                {t.ui.profilePage.notificationsTitle}
              </h2>
            </div>

            <div className="mt-4 divide-y divide-[#E2DED5] border-t border-[#E2DED5] text-xs dark:divide-white/[0.08] dark:border-white/[0.08]">
              {(
                [
                  { key: 'gentleBreakReminder', label: t.ui.profilePage.breakReminderToggle },
                  { key: 'dailyGoalCelebration', label: t.ui.profilePage.celebrationToggle },
                  { key: 'weeklyDigestSummary', label: t.ui.profilePage.weeklyDigestToggle },
                  { key: 'calmVisualDefault', label: t.ui.profilePage.calmDefaultToggle },
                ] as const
              ).map((item) => (
                <label
                  key={item.key}
                  className="flex cursor-pointer items-center justify-between gap-3 py-3"
                >
                  <span className="font-medium text-slate-800 dark:text-[#FFFFFF]">
                    {item.label}
                  </span>
                  <input
                    type="checkbox"
                    checked={user.preferences[item.key]}
                    onChange={(e) =>
                      void updatePreferences({ [item.key]: e.target.checked })
                    }
                    className="h-4 w-4 accent-[#F5C518]"
                  />
                </label>
              ))}
            </div>

            <div className="mt-4 border-t border-[#E2DED5] pt-4 dark:border-white/[0.08]">
              <button
                type="button"
                onClick={() => void requestPermission()}
                className="min-h-[42px] w-full rounded-xl border border-[#F5C518]/35 bg-[#F5C518]/10 px-4 text-xs font-semibold text-[#8B6D1B] hover:bg-[#F5C518]/15 dark:text-[#FFE26A]"
              >
                {permission === 'granted'
                  ? ext.pwa.notificationsEnabled
                  : permission === 'denied'
                  ? ext.pwa.notificationsBlocked
                  : ext.pwa.notificationsEnable}
              </button>
            </div>
          </section>

          <section className="luxury-card rounded-2xl p-6">
            <div className="flex items-center gap-2">
              <Smartphone className="h-4 w-4 text-[#8B6D1B] dark:text-[#FFE26A]" aria-hidden="true" />
              <h2 className="font-display text-base font-bold text-slate-950 dark:text-[#FFFFFF]">
                {ext.pwa.nativeRoadmapTitle}
              </h2>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-[#A3A3A3]">
              {ext.pwa.nativeRoadmapBody}
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              <PWAInstallButton />
              <button
                type="button"
                onClick={() => onNavigate('rewards')}
                className="min-h-[44px] rounded-xl border border-[#E2DED5] px-4 text-xs font-semibold text-slate-700 hover:bg-[#F7F6F2] dark:border-white/[0.1] dark:text-[#FFFFFF] dark:hover:bg-white/[0.06]"
              >
                {ext.nav.store}
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
