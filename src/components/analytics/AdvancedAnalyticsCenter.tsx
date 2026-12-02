import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Download,
  Filter,
  Info,
  RefreshCw,
  TrendingUp,
} from 'lucide-react';
import { useFocusApp } from '../../context/FocusAppContext';
import { APP_EXTENDED_COPY } from '../../i18n/appCopy';
import {
  localizeRewardTitle,
  localizeStatus,
  localizeStructureName,
} from '../../i18n/entityLocalizer';
import { useI18n } from '../../i18n/I18nContext';
import type {
  AdvancedAnalyticsPayload,
  AnalyticsDateRangePreset,
  AnalyticsFilterParams,
} from '../../server/types';
import {
  AreaLineChart,
  ChartCard,
  DonutBreakdownChart,
  GroupedBarChart,
  HorizontalBarChart,
  WeekdayActivityChart,
} from './InteractiveCharts';

interface AdvancedAnalyticsCenterProps {
  scopedOnly?: boolean;
  initialData?: AdvancedAnalyticsPayload | null;
}

const DATE_PRESETS: readonly AnalyticsDateRangePreset[] = [
  'today',
  'week',
  'month',
  'quarter',
  'year',
  'custom',
];

function shortDateLabel(isoDate: string): string {
  return isoDate.length >= 10 ? isoDate.slice(5, 10) : isoDate;
}

function interpolateTemplate(
  template: string,
  params?: Record<string, string | number>
): string {
  if (!params) return template;
  let out = template;
  for (const [k, v] of Object.entries(params)) {
    out = out.replaceAll(`{${k}}`, String(v));
  }
  return out;
}

export function AdvancedAnalyticsCenter({
  scopedOnly = false,
  initialData = null,
}: AdvancedAnalyticsCenterProps) {
  const { locale } = useI18n();
  const ext = APP_EXTENDED_COPY[locale];
  const { workspace, busy, fetchAdvancedAnalytics, downloadReportExport } = useFocusApp();

  const [preset, setPreset] = useState<AnalyticsDateRangePreset>('month');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [structureId, setStructureId] = useState<string>('');
  const [memberUserId, setMemberUserId] = useState<string>('');
  const [analyticsData, setAnalyticsData] = useState<AdvancedAnalyticsPayload | null>(
    initialData ?? workspace?.advancedAnalytics ?? null
  );
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);

  useEffect(() => {
    setAnalyticsData(initialData ?? workspace?.advancedAnalytics ?? null);
  }, [initialData, workspace?.advancedAnalytics, workspace?.organization.id]);

  const authorizedIds = workspace?.authorizedStructureIds;
  const filterStructures = useMemo(() => {
    const all = workspace?.structures ?? [];
    if (!scopedOnly || !authorizedIds || authorizedIds.length === 0) return all;
    const set = new Set(authorizedIds);
    return all.filter((s) => set.has(s.id));
  }, [workspace?.structures, scopedOnly, authorizedIds]);

  const filterMembers = useMemo(() => {
    const base =
      workspace?.adminUsers && workspace.adminUsers.length > 0
        ? workspace.adminUsers
        : workspace?.teacherRoster ?? [];
    if (!structureId) return base;
    return base.filter((m) => m.structureId === structureId);
  }, [workspace?.adminUsers, workspace?.teacherRoster, structureId]);

  const activeFilters: Omit<AnalyticsFilterParams, 'orgId'> = useMemo(
    () => ({
      preset,
      startDate: preset === 'custom' && startDate ? startDate : undefined,
      endDate: preset === 'custom' && endDate ? endDate : undefined,
      structureId: structureId || undefined,
      memberUserId: memberUserId || undefined,
    }),
    [preset, startDate, endDate, structureId, memberUserId]
  );

  const runFilterQuery = async (override: Partial<Omit<AnalyticsFilterParams, 'orgId'>> = {}) => {
    const nextFilters: Omit<AnalyticsFilterParams, 'orgId'> = {
      preset: override.preset ?? preset,
      startDate:
        (override.preset ?? preset) === 'custom'
          ? override.startDate ?? (startDate || undefined)
          : undefined,
      endDate:
        (override.preset ?? preset) === 'custom'
          ? override.endDate ?? (endDate || undefined)
          : undefined,
      structureId:
        override.structureId !== undefined
          ? override.structureId || undefined
          : structureId || undefined,
      memberUserId:
        override.memberUserId !== undefined
          ? override.memberUserId || undefined
          : memberUserId || undefined,
    };
    setLoadingAnalytics(true);
    try {
      const next = await fetchAdvancedAnalytics(nextFilters);
      if (next) setAnalyticsData(next);
    } finally {
      setLoadingAnalytics(false);
    }
  };

  const presetLabels: Record<AnalyticsDateRangePreset, string> = {
    today: ext.analyticsCenter.presetToday,
    week: ext.analyticsCenter.presetWeek,
    month: ext.analyticsCenter.presetMonth,
    quarter: ext.analyticsCenter.presetQuarter,
    year: ext.analyticsCenter.presetYear,
    custom: ext.analyticsCenter.presetCustom,
  };

  const kpis = analyticsData?.kpis;
  const charts = analyticsData?.charts;
  const hasAnyActivity = Boolean(
    kpis &&
      (kpis.totalFocusMinutes > 0 ||
        kpis.tasksCreatedCount > 0 ||
        kpis.tasksCompletedCount > 0 ||
        kpis.redemptionsTotal > 0 ||
        kpis.coinsEarnedTotal > 0)
  );

  const kpiCards: Array<{ label: string; value: string; sub?: string }> = kpis
    ? [
        { label: ext.analyticsCenter.kpiDau, value: kpis.dauCount.toLocaleString() },
        { label: ext.analyticsCenter.kpiWau, value: kpis.wauCount.toLocaleString() },
        { label: ext.analyticsCenter.kpiMau, value: kpis.mauCount.toLocaleString() },
        {
          label: `${ext.analyticsCenter.kpiActiveMembers} / ${ext.analyticsCenter.kpiInactiveMembers}`,
          value: `${kpis.activeMembersInPeriod} / ${kpis.inactiveMembersInPeriod}`,
        },
        {
          label: ext.analyticsCenter.kpiTotalMinutes,
          value: `${kpis.totalFocusMinutes.toLocaleString()}${ext.dashboard.minuteShort}`,
          sub: `${kpis.totalFocusHours} ${ext.orgAnalytics.hoursUnit}`,
        },
        {
          label: ext.analyticsCenter.kpiCompletedSessions,
          value: kpis.completedSessionsCount.toLocaleString(),
        },
        {
          label: ext.analyticsCenter.kpiInterruptedSessions,
          value: kpis.interruptedOrCancelledSessionsCount.toLocaleString(),
        },
        {
          label: ext.analyticsCenter.kpiAvgSession,
          value: `${kpis.avgSessionMinutes} ${ext.orgAnalytics.minutesUnit}`,
        },
        {
          label: ext.analyticsCenter.kpiTasksCreated,
          value: kpis.tasksCreatedCount.toLocaleString(),
        },
        {
          label: ext.analyticsCenter.kpiTasksCompleted,
          value: kpis.tasksCompletedCount.toLocaleString(),
        },
        {
          label: ext.analyticsCenter.kpiCompletionRate,
          value: `${kpis.taskCompletionRatePct}%`,
        },
        {
          label: ext.analyticsCenter.kpiOverdueTasks,
          value: kpis.overdueTasksCount.toLocaleString(),
        },
        {
          label: ext.analyticsCenter.kpiGoalsAchieved,
          value: `${kpis.goalsAchievedCount} / ${kpis.totalGoalsCount}`,
        },
        {
          label: ext.analyticsCenter.kpiCoinsFlow,
          value: `+${kpis.coinsEarnedTotal.toLocaleString()} / -${kpis.coinsSpentTotal.toLocaleString()}`,
        },
        {
          label: ext.analyticsCenter.kpiRedemptions,
          value: `${kpis.redemptionsFulfilledCount} / ${kpis.redemptionsTotal}`,
        },
        {
          label: ext.analyticsCenter.kpiBreakCompliance,
          value: `${kpis.avgBreakCompliancePct}%`,
        },
      ]
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#8B6D1B] dark:text-[#FFE26A]">
            <BarChart3 className="h-4 w-4" aria-hidden="true" />
            <span>{ext.analyticsCenter.heading}</span>
          </div>
          <p className="mt-1 text-sm text-slate-600 dark:text-[#A3A3A3]">
            {ext.analyticsCenter.subheading}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={busy || loadingAnalytics}
            onClick={() => void downloadReportExport('csv', activeFilters)}
            className="luxury-card inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-[#F7F6F2] dark:text-[#FFFFFF] dark:hover:border-[#F5C518]/30"
          >
            <Download className="h-3.5 w-3.5 text-[#8B6D1B] dark:text-[#FFE26A]" aria-hidden="true" />
            <span>{ext.teacher.exportCsvBtn}</span>
          </button>
          <button
            type="button"
            disabled={busy || loadingAnalytics}
            onClick={() => void downloadReportExport('json', activeFilters)}
            className="luxury-card inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-[#F7F6F2] dark:text-[#FFFFFF] dark:hover:border-[#F5C518]/30"
          >
            <Download className="h-3.5 w-3.5 text-[#8B6D1B] dark:text-[#FFE26A]" aria-hidden="true" />
            <span>{ext.teacher.exportJsonBtn}</span>
          </button>
        </div>
      </div>

      {scopedOnly && (
        <div className="luxury-card-gold rounded-xl px-4 py-3 text-xs font-medium text-slate-900 dark:text-[#FFE26A]">
          {ext.analyticsCenter.scopedNotice}
        </div>
      )}

      {/* Filter Bar */}
      <div className="luxury-card rounded-2xl p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1 rounded-xl border border-[#E2DED5] bg-[#F7F6F2] p-1 dark:border-white/[0.08] dark:bg-[#0A0A0A]">
            {DATE_PRESETS.map((p) => {
              const active = preset === p;
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => {
                    setPreset(p);
                    if (p !== 'custom') {
                      void runFilterQuery({ preset: p });
                    }
                  }}
                  className={`min-h-[34px] whitespace-nowrap rounded-lg px-3 py-1 text-xs font-semibold transition-all ${
                    active
                      ? 'btn-gold-luxury'
                      : 'text-slate-600 hover:text-slate-950 dark:text-[#A3A3A3] dark:hover:text-[#FFFFFF]'
                  }`}
                >
                  {presetLabels[p]}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label={ext.analyticsCenter.allUnitsOption}
              value={structureId}
              onChange={(e) => {
                const nextUnit = e.target.value;
                setStructureId(nextUnit);
                setMemberUserId('');
                void runFilterQuery({ structureId: nextUnit, memberUserId: '' });
              }}
              className="min-h-[40px] rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3 text-xs font-medium text-slate-800 outline-none focus:border-[#F5C518] dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
            >
              <option value="">{ext.analyticsCenter.allUnitsOption}</option>
              {filterStructures.map((unit) => (
                <option key={unit.id} value={unit.id}>
                  {localizeStructureName(unit, locale)}
                </option>
              ))}
            </select>

            <select
              aria-label={ext.analyticsCenter.allMembersOption}
              value={memberUserId}
              onChange={(e) => {
                const nextMember = e.target.value;
                setMemberUserId(nextMember);
                void runFilterQuery({ memberUserId: nextMember });
              }}
              className="min-h-[40px] rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3 text-xs font-medium text-slate-800 outline-none focus:border-[#F5C518] dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
            >
              <option value="">{ext.analyticsCenter.allMembersOption}</option>
              {filterMembers.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.displayName}
                </option>
              ))}
            </select>

            <button
              type="button"
              disabled={loadingAnalytics}
              onClick={() => void runFilterQuery()}
              aria-label={ext.analyticsCenter.heading}
              className="btn-gold-luxury inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loadingAnalytics ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>{ext.admin.saveBtn}</span>
            </button>
          </div>
        </div>

        {preset === 'custom' && (
          <div className="mt-3 flex flex-wrap items-end gap-3 border-t border-[#E2DED5] pt-3 dark:border-white/[0.08]">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-[#A3A3A3]">
                {ext.analyticsCenter.fromDateLabel}
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="mt-1 min-h-[40px] rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3 font-mono text-xs text-slate-900 focus:border-[#F5C518] focus:outline-none dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-[#A3A3A3]">
                {ext.analyticsCenter.toDateLabel}
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="mt-1 min-h-[40px] rounded-xl border border-[#E2DED5] bg-[#F7F6F2] px-3 font-mono text-xs text-slate-900 focus:border-[#F5C518] focus:outline-none dark:border-white/[0.1] dark:bg-[#0A0A0A] dark:text-[#FFFFFF]"
              />
            </div>
            <button
              type="button"
              disabled={loadingAnalytics}
              onClick={() => void runFilterQuery({ preset: 'custom', startDate, endDate })}
              className="btn-gold-luxury inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl px-4 text-xs"
            >
              <Filter className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{ext.analyticsCenter.presetCustom}</span>
            </button>
          </div>
        )}
      </div>

      {/* 16 KPI Grid */}
      {kpis && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-4">
          {kpiCards.map((kpi, idx) => (
            <div
              key={`${kpi.label}-${idx}`}
              className="luxury-card rounded-2xl p-4"
            >
              <p className="truncate text-[11px] font-medium text-slate-500 dark:text-[#A3A3A3]">
                {kpi.label}
              </p>
              <p className="mt-1.5 font-mono text-lg font-bold tabular-nums text-slate-950 dark:text-[#FFFFFF]">
                {kpi.value}
              </p>
              {kpi.sub && (
                <p className="mt-0.5 font-mono text-[11px] tabular-nums text-[#8B6D1B] dark:text-[#FFE26A]">
                  {kpi.sub}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {!hasAnyActivity && analyticsData && (
        <div className="luxury-card rounded-2xl p-6 text-center">
          <p className="font-display text-sm font-bold text-slate-900 dark:text-[#FFFFFF]">
            {ext.analyticsCenter.emptyDataTitle}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-[#A3A3A3]">
            {ext.analyticsCenter.emptyDataBody}
          </p>
        </div>
      )}

      {/* Traceable Deterministic Insights */}
      {analyticsData && (
        <section className="luxury-card rounded-2xl p-5">
          <h3 className="font-display text-sm font-bold text-slate-950 dark:text-[#FFFFFF]">
            {ext.analyticsCenter.insightsHeading}
          </h3>
          {analyticsData.insights.length === 0 ? (
            <p className="mt-2 text-xs text-slate-500 dark:text-[#A3A3A3]">
              {ext.analyticsCenter.noInsightsNote}
            </p>
          ) : (
            <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
              {analyticsData.insights.map((ins) => {
                const title = ext.analyticsCenter.insightTitles[ins.code] ?? ins.code;
                const rawBody = ext.analyticsCenter.insightBodies[ins.code] ?? '';
                const localizedParams = { ...(ins.params ?? {}) };
                if (typeof localizedParams.title === 'string') {
                  localizedParams.title = localizeRewardTitle('', localizedParams.title, locale);
                }
                const body = interpolateTemplate(rawBody, localizedParams);
                const Icon =
                  ins.severity === 'attention'
                    ? AlertTriangle
                    : ins.severity === 'positive'
                    ? TrendingUp
                    : Info;
                const tone =
                  ins.severity === 'attention'
                    ? 'border-[#F5C518]/35 bg-[#D4AF37]/10 text-slate-900 dark:border-[#F5C518]/30 dark:bg-[#171307]/80 dark:text-[#FFE26A]'
                    : ins.severity === 'positive'
                    ? 'border-[#F5C518]/40 bg-[#D4AF37]/10 text-slate-900 dark:border-[#F5C518]/35 dark:bg-[#181408]/90 dark:text-[#FFFFFF]'
                    : 'border-[#E2DED5] bg-[#F7F6F2] text-slate-800 dark:border-white/[0.08] dark:bg-[#0A0A0A] dark:text-[#A3A3A3]';
                return (
                  <div key={ins.id} className={`rounded-xl border p-3.5 ${tone}`}>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold">
                        <Icon className="h-3.5 w-3.5 shrink-0 text-[#8B6D1B] dark:text-[#FFE26A]" aria-hidden="true" />
                        <span>{title}</span>
                      </span>
                      <span className="font-mono text-xs font-bold tabular-nums text-[#8B6D1B] dark:text-[#FFE26A]">
                        {ins.metricValue}
                      </span>
                    </div>
                    <p className="mt-1 text-xs opacity-90">{body}</p>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* 12 Real-Data Charts Grid */}
      {charts && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <ChartCard
            title={ext.analyticsCenter.chartFocusOverTime}
            emptyLabel={ext.analyticsCenter.emptyDataTitle}
            isEmpty={charts.focusMinutesOverTime.every((d) => d.minutes === 0)}
          >
            <AreaLineChart
              data={charts.focusMinutesOverTime.map((d) => ({
                label: shortDateLabel(d.date),
                primary: d.minutes,
                secondary: d.interruptions,
              }))}
              primaryLabel={ext.orgAnalytics.minutesUnit}
              secondaryLabel={ext.personalAnalytics.interruptionsLabel}
              unit={` ${ext.dashboard.minuteShort}`}
            />
          </ChartCard>

          <ChartCard
            title={ext.analyticsCenter.chartActiveUsers}
            emptyLabel={ext.analyticsCenter.emptyDataTitle}
            isEmpty={charts.activeUsersOverTime.every((d) => d.activeUsers === 0)}
          >
            <AreaLineChart
              data={charts.activeUsersOverTime.map((d) => ({
                label: shortDateLabel(d.date),
                primary: d.activeUsers,
              }))}
              primaryLabel={ext.orgAnalytics.activeUsers}
              strokeColor="#E8D59A"
            />
          </ChartCard>

          <ChartCard
            title={ext.analyticsCenter.chartTasksCreatedCompleted}
            emptyLabel={ext.analyticsCenter.emptyDataTitle}
            isEmpty={charts.tasksCreatedVsCompleted.every(
              (d) => d.created === 0 && d.completed === 0
            )}
          >
            <GroupedBarChart
              data={charts.tasksCreatedVsCompleted.map((d) => ({
                label: shortDateLabel(d.date),
                primary: d.created,
                secondary: d.completed,
              }))}
              primaryLabel={ext.analyticsCenter.kpiTasksCreated}
              secondaryLabel={ext.analyticsCenter.kpiTasksCompleted}
            />
          </ChartCard>

          <ChartCard
            title={ext.analyticsCenter.chartTaskStatus}
            emptyLabel={ext.analyticsCenter.emptyDataTitle}
            isEmpty={charts.taskStatusDistribution.every((d) => d.count === 0)}
          >
            <DonutBreakdownChart
              segments={charts.taskStatusDistribution.map((d) => ({
                label: localizeStatus(d.status, locale),
                value: d.count,
              }))}
            />
          </ChartCard>

          <ChartCard
            title={ext.analyticsCenter.chartFocusByGroup}
            emptyLabel={ext.analyticsCenter.emptyDataTitle}
            isEmpty={charts.focusSessionsByGroup.every((d) => d.minutes === 0)}
          >
            <HorizontalBarChart
              items={charts.focusSessionsByGroup.map((g) => ({
                label: g.name,
                value: g.minutes,
                secondaryText: `${g.sessions} ${ext.analyticsCenter.kpiCompletedSessions}`,
              }))}
              unit={` ${ext.dashboard.minuteShort}`}
            />
          </ChartCard>

          <ChartCard
            title={ext.analyticsCenter.chartCompletionByGroup}
            emptyLabel={ext.analyticsCenter.emptyDataTitle}
            isEmpty={charts.taskCompletionByGroup.every((d) => d.total === 0)}
          >
            <HorizontalBarChart
              items={charts.taskCompletionByGroup.map((g) => ({
                label: g.name,
                value: g.ratePct,
                secondaryText: `${g.completed}/${g.total}`,
              }))}
              unit="%"
              barColor="#E8D59A"
            />
          </ChartCard>

          <ChartCard
            title={ext.analyticsCenter.chartCoinsFlow}
            emptyLabel={ext.analyticsCenter.emptyDataTitle}
            isEmpty={charts.coinsEarnedVsSpent.every((d) => d.earned === 0 && d.spent === 0)}
          >
            <GroupedBarChart
              data={charts.coinsEarnedVsSpent.map((d) => ({
                label: shortDateLabel(d.date),
                primary: d.earned,
                secondary: d.spent,
              }))}
              primaryLabel={ext.personalAnalytics.coinsEarnedWeekLabel}
              secondaryLabel={ext.personalAnalytics.coinsSpentWeekLabel}
              primaryColor="#F5C518"
              secondaryColor="#A3A3A3"
            />
          </ChartCard>

          <ChartCard
            title={ext.analyticsCenter.chartPopularRewards}
            emptyLabel={ext.analyticsCenter.emptyDataTitle}
            isEmpty={charts.popularRewards.length === 0}
          >
            <HorizontalBarChart
              items={charts.popularRewards.map((r) => ({
                label: localizeRewardTitle('', r.title, locale),
                value: r.count,
                secondaryText: `${r.coinsSpent} ${ext.store.coinsUnit}`,
              }))}
              barColor="#F5C518"
            />
          </ChartCard>

          <ChartCard
            title={ext.analyticsCenter.chartRedemptionStatus}
            emptyLabel={ext.analyticsCenter.emptyDataTitle}
            isEmpty={charts.redemptionStatusBreakdown.every((s) => s.count === 0)}
          >
            <DonutBreakdownChart
              segments={charts.redemptionStatusBreakdown.map((s) => ({
                label: localizeStatus(s.status, locale),
                value: s.count,
              }))}
            />
          </ChartCard>

          <ChartCard
            title={ext.analyticsCenter.chartDurationDistribution}
            emptyLabel={ext.analyticsCenter.emptyDataTitle}
            isEmpty={charts.focusDurationDistribution.every((b) => b.count === 0)}
          >
            <GroupedBarChart
              data={charts.focusDurationDistribution.map((b) => ({
                label: b.bucket,
                primary: b.count,
              }))}
              primaryLabel={ext.analyticsCenter.kpiCompletedSessions}
              primaryColor="#F5C518"
            />
          </ChartCard>

          <ChartCard
            title={ext.analyticsCenter.chartBreakActivity}
            emptyLabel={ext.analyticsCenter.emptyDataTitle}
            isEmpty={charts.breakActivityOverTime.every(
              (b) => b.breakMinutes === 0 && b.breakSessions === 0
            )}
          >
            <AreaLineChart
              data={charts.breakActivityOverTime.map((b) => ({
                label: shortDateLabel(b.date),
                primary: b.breakMinutes,
                secondary: b.breakSessions,
              }))}
              primaryLabel={ext.orgAnalytics.minutesUnit}
              secondaryLabel={ext.analyticsCenter.kpiCompletedSessions}
              strokeColor="#FFE26A"
              secondaryColor="#C9A227"
            />
          </ChartCard>

          <ChartCard
            title={ext.analyticsCenter.chartWeekdayHeatmap}
            emptyLabel={ext.analyticsCenter.emptyDataTitle}
            isEmpty={charts.weekdayActivityHeatmap.every(
              (d) => d.minutes === 0 && d.tasksCompleted === 0
            )}
          >
            <WeekdayActivityChart
              days={charts.weekdayActivityHeatmap}
              weekdayLabels={ext.analyticsCenter.weekdayShort}
              unit={ext.dashboard.minuteShort}
            />
          </ChartCard>
        </div>
      )}
    </div>
  );
}
