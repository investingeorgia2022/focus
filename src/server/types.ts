export type AppDomain = 'school' | 'work' | 'platform';

export type AppRole =
  | 'school:student'
  | 'school:teacher'
  | 'school:branch_admin'
  | 'school:admin'
  | 'work:employee'
  | 'work:customer'
  | 'work:manager'
  | 'work:branch_admin'
  | 'work:owner'
  | 'work:admin'
  | 'platform:platform_admin';

export type AdminPermissionKey =
  | 'manage_users'
  | 'manage_teams'
  | 'manage_rewards'
  | 'manage_redemptions'
  | 'manage_settings'
  | 'view_analytics'
  | 'view_audit'
  | 'manage_tasks';

export const ALL_BUSINESS_ADMIN_PERMISSIONS: readonly AdminPermissionKey[] = [
  'manage_users',
  'manage_teams',
  'manage_rewards',
  'manage_redemptions',
  'manage_settings',
  'view_analytics',
  'view_audit',
  'manage_tasks',
];

export const DEFAULT_BUSINESS_ADMIN_PERMISSIONS: readonly AdminPermissionKey[] = [
  'manage_users',
  'manage_teams',
  'manage_rewards',
  'manage_redemptions',
  'view_analytics',
  'manage_tasks',
];

export type GranularPermissionCategory =
  | 'user_management'
  | 'focus_management'
  | 'rewards_management'
  | 'analytics'
  | 'organization_management';

export type GranularPermissionKey =
  | 'users:view'
  | 'users:invite'
  | 'users:create'
  | 'users:edit'
  | 'users:suspend'
  | 'users:assign_roles'
  | 'users:manage_teams'
  | 'focus:view_sessions'
  | 'focus:view_team_activity'
  | 'focus:manage_team_sessions'
  | 'focus:view_attendance'
  | 'rewards:view'
  | 'rewards:create'
  | 'rewards:edit'
  | 'rewards:delete'
  | 'rewards:manage_inventory'
  | 'rewards:approve_redemptions'
  | 'rewards:manage_points'
  | 'analytics:view_personal'
  | 'analytics:view_team'
  | 'analytics:view_org'
  | 'analytics:export_reports'
  | 'analytics:view_financial'
  | 'org:view_settings'
  | 'org:edit_settings'
  | 'org:manage_teams'
  | 'org:view_audit'
  | 'org:manage_billing';

export interface GranularPermissionDef {
  readonly key: GranularPermissionKey;
  readonly category: GranularPermissionCategory;
}

export const GRANULAR_PERMISSION_DEFS: readonly GranularPermissionDef[] = [
  // User Management
  { key: 'users:view', category: 'user_management' },
  { key: 'users:invite', category: 'user_management' },
  { key: 'users:create', category: 'user_management' },
  { key: 'users:edit', category: 'user_management' },
  { key: 'users:suspend', category: 'user_management' },
  { key: 'users:assign_roles', category: 'user_management' },
  { key: 'users:manage_teams', category: 'user_management' },
  // Focus Management
  { key: 'focus:view_sessions', category: 'focus_management' },
  { key: 'focus:view_team_activity', category: 'focus_management' },
  { key: 'focus:manage_team_sessions', category: 'focus_management' },
  { key: 'focus:view_attendance', category: 'focus_management' },
  // Rewards Management
  { key: 'rewards:view', category: 'rewards_management' },
  { key: 'rewards:create', category: 'rewards_management' },
  { key: 'rewards:edit', category: 'rewards_management' },
  { key: 'rewards:delete', category: 'rewards_management' },
  { key: 'rewards:manage_inventory', category: 'rewards_management' },
  { key: 'rewards:approve_redemptions', category: 'rewards_management' },
  { key: 'rewards:manage_points', category: 'rewards_management' },
  // Analytics
  { key: 'analytics:view_personal', category: 'analytics' },
  { key: 'analytics:view_team', category: 'analytics' },
  { key: 'analytics:view_org', category: 'analytics' },
  { key: 'analytics:export_reports', category: 'analytics' },
  { key: 'analytics:view_financial', category: 'analytics' },
  // Organization Management
  { key: 'org:view_settings', category: 'organization_management' },
  { key: 'org:edit_settings', category: 'organization_management' },
  { key: 'org:manage_teams', category: 'organization_management' },
  { key: 'org:view_audit', category: 'organization_management' },
  { key: 'org:manage_billing', category: 'organization_management' },
];

export const ALL_GRANULAR_PERMISSIONS: readonly GranularPermissionKey[] =
  GRANULAR_PERMISSION_DEFS.map((d) => d.key);

export interface ManagerDelegationFlags {
  canInviteEmployees?: boolean;
  canGenerateEmployeeCodes?: boolean;
  canPromoteToManager?: boolean;
  canAssignPermissions?: boolean;
}

export interface UserCustomPermissions {
  granted: GranularPermissionKey[];
  restricted: GranularPermissionKey[];
  templateId?: string;
  teamScopedOnly?: boolean;
  delegation?: ManagerDelegationFlags;
  updatedAt?: string;
  updatedById?: string;
}

export interface EffectivePermissionResolution {
  inherited: GranularPermissionKey[];
  granted: GranularPermissionKey[];
  restricted: GranularPermissionKey[];
  effective: GranularPermissionKey[];
  templateId?: string;
  teamScopedOnly: boolean;
  delegation: ManagerDelegationFlags;
}

export const ROLE_DEFAULT_GRANULAR_PERMISSIONS: Record<AppRole, readonly GranularPermissionKey[]> = {
  'platform:platform_admin': [...ALL_GRANULAR_PERMISSIONS],
  'work:owner': [...ALL_GRANULAR_PERMISSIONS],
  'school:admin': [...ALL_GRANULAR_PERMISSIONS],
  'work:admin': [
    'users:view',
    'users:invite',
    'users:create',
    'users:edit',
    'users:suspend',
    'users:manage_teams',
    'focus:view_sessions',
    'focus:view_team_activity',
    'focus:manage_team_sessions',
    'rewards:view',
    'rewards:create',
    'rewards:edit',
    'rewards:delete',
    'rewards:manage_inventory',
    'rewards:approve_redemptions',
    'rewards:manage_points',
    'analytics:view_personal',
    'analytics:view_team',
    'analytics:view_org',
    'analytics:export_reports',
    'org:view_settings',
    'org:manage_teams',
  ],
  'work:branch_admin': [
    'users:view',
    'users:invite',
    'focus:view_sessions',
    'focus:view_team_activity',
    'focus:manage_team_sessions',
    'rewards:view',
    'rewards:approve_redemptions',
    'rewards:manage_points',
    'analytics:view_personal',
    'analytics:view_team',
    'analytics:export_reports',
    'org:manage_teams',
  ],
  'work:manager': [
    'users:view',
    'focus:view_sessions',
    'focus:view_team_activity',
    'focus:manage_team_sessions',
    'rewards:view',
    'rewards:approve_redemptions',
    'rewards:manage_points',
    'analytics:view_personal',
    'analytics:view_team',
  ],
  'work:employee': [
    'focus:view_sessions',
    'rewards:view',
    'analytics:view_personal',
  ],
  'work:customer': [
    'focus:view_sessions',
    'rewards:view',
    'analytics:view_personal',
  ],
  'school:branch_admin': [
    'users:view',
    'focus:view_sessions',
    'focus:view_team_activity',
    'focus:view_attendance',
    'rewards:view',
    'rewards:approve_redemptions',
    'analytics:view_personal',
    'analytics:view_team',
  ],
  'school:teacher': [
    'users:view',
    'focus:view_sessions',
    'focus:view_team_activity',
    'focus:view_attendance',
    'rewards:view',
    'rewards:approve_redemptions',
    'rewards:manage_points',
    'analytics:view_personal',
    'analytics:view_team',
  ],
  'school:student': [
    'focus:view_sessions',
    'rewards:view',
    'analytics:view_personal',
  ],
};

export interface PermissionTemplateDef {
  readonly id: string;
  readonly permissions: readonly GranularPermissionKey[];
  readonly teamScopedDefault: boolean;
}

export const PERMISSION_TEMPLATES: readonly PermissionTemplateDef[] = [
  {
    id: 'team_coordinator',
    teamScopedDefault: true,
    permissions: [
      'users:view',
      'users:invite',
      'focus:view_sessions',
      'focus:view_team_activity',
      'focus:manage_team_sessions',
      'rewards:view',
      'rewards:manage_points',
      'analytics:view_personal',
      'analytics:view_team',
    ],
  },
  {
    id: 'rewards_manager',
    teamScopedDefault: false,
    permissions: [
      'rewards:view',
      'rewards:create',
      'rewards:edit',
      'rewards:manage_inventory',
      'rewards:approve_redemptions',
      'rewards:manage_points',
      'analytics:view_personal',
    ],
  },
  {
    id: 'analytics_lead',
    teamScopedDefault: false,
    permissions: [
      'focus:view_sessions',
      'focus:view_team_activity',
      'analytics:view_personal',
      'analytics:view_team',
      'analytics:view_org',
      'analytics:export_reports',
    ],
  },
  {
    id: 'hr_people_ops',
    teamScopedDefault: false,
    permissions: [
      'users:view',
      'users:invite',
      'users:create',
      'users:edit',
      'users:suspend',
      'users:manage_teams',
      'rewards:view',
      'analytics:view_personal',
      'analytics:view_team',
      'analytics:view_org',
      'org:view_settings',
      'org:manage_teams',
    ],
  },
  {
    id: 'readonly_auditor',
    teamScopedDefault: false,
    permissions: [
      'users:view',
      'rewards:view',
      'analytics:view_personal',
      'analytics:view_team',
      'analytics:view_org',
      'org:view_settings',
      'org:view_audit',
    ],
  },
];


export interface WorkScheduleConfig {
  workDays: number[]; // 0=Sun..6=Sat
  startTime: string;  // HH:MM
  endTime: string;    // HH:MM
  enforceSchedule: boolean;
}

export type SupportedCurrency = 'USD' | 'ILS' | 'EUR' | 'GBP' | 'GEL';

export type AgeGroupTier = 'elementary' | 'secondary' | 'university_adult';

export type InterruptionPolicyMode = 'pause_and_register' | 'pause_only' | 'register_only';

export interface OrganizationInterruptionPolicy {
  mode: InterruptionPolicyMode;
  gracePeriodSeconds: number;
  maxInterruptionsPerSession: number;
  autoCloseOnExceeded: boolean;
}

export interface OrganizationFeaturesConfig {
  streaksEnabled: boolean;
  requireTaskApproval: boolean;
  allowGroupTasks: boolean;
}

export type SubscriptionStatus =
  | 'active'
  | 'trialing'
  | 'suspended'
  | 'expired'
  | 'cancelled'
  | 'pending_payment'
  | 'grace_period';

export type SubscriptionPlanTier = 'starter' | 'growth' | 'institutional' | 'enterprise' | 'custom';
export type SubscriptionBillingCycle = 'monthly' | 'quarterly' | 'annual';
export type SubscriptionPaymentStatus = 'paid' | 'pending' | 'overdue' | 'refunded' | 'failed';

export type SubscriptionHistoryAction =
  | 'created'
  | 'activated'
  | 'suspended'
  | 'access_blocked'
  | 'access_unblocked'
  | 'cancelled'
  | 'scheduled_cancellation'
  | 'auto_renew_disabled'
  | 'auto_renew_enabled'
  | 'contract_ended'
  | 'renewed'
  | 'plan_changed'
  | 'price_changed'
  | 'contract_extended'
  | 'grace_period_granted'
  | 'reactivated'
  | 'auto_expired'
  | 'payment_recorded'
  | 'payment_marked_unpaid'
  | 'expiration_notice_sent'
  | 'permanently_deleted';

export interface TenantSubscriptionRecord {
  id: string;
  organizationId: string;
  organizationName: string;
  domain: 'school' | 'work';
  adminUserId?: string;
  adminName: string;
  contactEmail: string;
  contactPhone: string;
  planName: string;
  planTier: SubscriptionPlanTier;
  billingCycle: SubscriptionBillingCycle;
  monthlyPriceUsd: number;
  contractPriceUsd: number;
  currency: SupportedCurrency;
  seatLimit: number;
  originalStartDate: string;
  startDate: string;
  endDate: string;
  status: SubscriptionStatus;
  accessBlocked: boolean;
  paymentStatus: 'paid' | 'pending' | 'overdue';
  outstandingBalanceUsd: number;
  blockWhenUnpaid: boolean;
  autoRenew: boolean;
  manualRenewalRequired: boolean;
  scheduledCancellationDate?: string;
  gracePeriodDays: number;
  gracePeriodEndsAt?: string;
  expirationNotificationsEnabled: boolean;
  notifiedThresholdsDays: number[];
  lastPaymentDate?: string;
  nextBillingDate?: string;
  suspensionReason?: string;
  cancellationReason?: string;
  notes?: string;
  isTrial?: boolean;
  trialStartedAt?: string;
  trialEndsAt?: string;
  invitedByPlatformCodeId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SubscriptionPaymentRecord {
  id: string;
  subscriptionId: string;
  organizationId: string;
  amountUsd: number;
  currency: SupportedCurrency;
  status: SubscriptionPaymentStatus;
  billingPeriodStart: string;
  billingPeriodEnd: string;
  dueDate: string;
  paidAt?: string;
  method: 'card' | 'wire_transfer' | 'invoice_net30' | 'manual_entry';
  invoiceNumber: string;
  notes?: string;
  recordedById: string;
  recordedByName: string;
  createdAt: string;
}

export interface SubscriptionContractRecord {
  id: string;
  subscriptionId: string;
  organizationId: string;
  version: number;
  planName: string;
  billingCycle: SubscriptionBillingCycle;
  priceMonthlyUsd: number;
  contractTotalUsd: number;
  seatLimit: number;
  startDate: string;
  endDate: string;
  autoRenew: boolean;
  manualRenewalRequired: boolean;
  gracePeriodDays: number;
  status: 'active' | 'renewed' | 'extended' | 'expired' | 'cancelled' | 'superseded';
  termsSummary: string;
  createdById: string;
  createdByName: string;
  createdAt: string;
}

export interface SubscriptionHistoryRecord {
  id: string;
  subscriptionId: string;
  organizationId: string;
  organizationName: string;
  action: SubscriptionHistoryAction;
  actorId: string;
  actorName: string;
  actorRole: AppRole;
  reason: string;
  previousValues?: Record<string, string | number | boolean | null>;
  newValues?: Record<string, string | number | boolean | null>;
  createdAt: string;
}

export interface SubscriptionReportMetrics {
  period: 'monthly' | 'quarterly' | 'yearly';
  kpis: {
    totalBusinesses: number;
    activeBusinesses: number;
    suspendedSubscriptions: number;
    expiredSubscriptions: number;
    cancelledSubscriptions: number;
    pendingPaymentCount: number;
    gracePeriodCount: number;
    endingSoonCount: number;
    newSubscriptionsInPeriod: number;
    renewalRatePct: number;
    cancellationRatePct: number;
    monthlyRevenueUsd: number;
    annualRevenueUsd: number;
    mrrUsd: number;
    arrUsd: number;
    outstandingPaymentsUsd: number;
  };
  charts: {
    customerGrowthOverTime: Array<{
      label: string;
      activeBusinesses: number;
      newSubscriptions: number;
      cancelledOrSuspended: number;
    }>;
    revenueOverTime: Array<{
      label: string;
      collectedRevenueUsd: number;
      mrrUsd: number;
    }>;
    statusBreakdown: Array<{
      status: string;
      count: number;
    }>;
  };
}

export interface EnrichedSubscriptionItem {
  subscription: TenantSubscriptionRecord;
  organization: OrganizationRecord;
  activeUserCount: number;
  totalUserCount: number;
  daysUntilExpiration: number;
  endingSoon: boolean;
  payments: SubscriptionPaymentRecord[];
  contracts: SubscriptionContractRecord[];
  history: SubscriptionHistoryRecord[];
}

export interface SubscriptionDashboardBundle {
  items: EnrichedSubscriptionItem[];
  analytics: SubscriptionReportMetrics;
  globalHistory: SubscriptionHistoryRecord[];
}

export interface BusinessPlanOption {
  id: SubscriptionPlanTier;
  name: string;
  monthlyPriceUsd: number;
  includedSeats: number;
  perExtraSeatUsd: number;
  highlights: string[];
}

export interface BusinessSubscriptionBundle {
  item: EnrichedSubscriptionItem;
  availablePlans: BusinessPlanOption[];
  monthlyPlanEstimateUsd: number;
}

export type DayOfWeekIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export type TimetableSlotType = 'lesson' | 'break' | 'free_period' | 'special_activity';

export interface TimetableSlotRecord {
  id: string;
  dayOfWeek: DayOfWeekIndex;
  startTime: string; // HH:MM (24h, local school timezone)
  endTime: string;   // HH:MM (24h, local school timezone)
  slotType: TimetableSlotType;
  subject: string;
  teacherUserId?: string;
  teacherName?: string;
  room?: string;
  pointsEligible: boolean;
}

export interface TimetableOverrideRecord {
  id: string;
  date: string; // YYYY-MM-DD (local school timezone)
  mode: 'replace_day' | 'cancel_lessons' | 'add_special_lesson';
  note?: string;
  slots: TimetableSlotRecord[];
}

export interface ClassTimetableRecord {
  id: string;
  organizationId: string;
  classStructureId: string;
  className: string;
  gradeLabel: string;
  sectionLabel: string;
  name: string;
  active: boolean;
  academicTerm?: string;
  slots: TimetableSlotRecord[];
  temporaryOverrides: TimetableOverrideRecord[];
  updatedById: string;
  updatedByName: string;
  createdAt: string;
  updatedAt: string;
}

export interface SchoolGeofenceConfig {
  enabled: boolean;
  enforceLessonSchedule: boolean;
  requireTeacherAuthorization: boolean;
  campusName: string;
  addressText?: string;
  latitude: number;
  longitude: number;
  radiusMeters: number;
  accuracyToleranceMeters: number;
  staleLocationTimeoutSeconds: number;
  retentionHours: number;
  parentalConsentRequired: boolean;
  consentNoticeText?: string;
  updatedAt: string;
  updatedBy?: string;
}

export type SchoolGpsEventType =
  | 'verified_checkin'
  | 'left_radius_disconnected'
  | 'permission_denied'
  | 'gps_unavailable'
  | 'suspicious_inconsistency'
  | 'unauthorized_attempt_break'
  | 'unauthorized_attempt_outside_schedule'
  | 'unauthorized_attempt_outside_radius'
  | 'unauthorized_attempt_teacher_auth'
  | 'teacher_stopped_lesson'
  | 'teacher_suspicious_report';

export interface SchoolGpsEventRecord {
  id: string;
  organizationId: string;
  userId: string;
  userName: string;
  classStructureId?: string;
  className?: string;
  sessionId?: string;
  liveLessonId?: string;
  eventType: SchoolGpsEventType;
  reason: string;
  distanceMeters?: number;
  accuracyMeters?: number;
  approvedRadiusMeters?: number;
  occurredAt: string;
}

export interface LessonAttendanceEntry {
  studentId: string;
  studentName: string;
  status: 'present' | 'absent' | 'excused';
  verifiedAt: string;
  verifiedByName: string;
}

export interface LiveLessonSessionRecord {
  id: string;
  organizationId: string;
  classStructureId: string;
  className: string;
  timetableId: string;
  slotId?: string;
  subject: string;
  teacherUserId: string;
  teacherName: string;
  dateKey: string;
  scheduledStartTime: string;
  scheduledEndTime: string;
  status: 'active' | 'ended' | 'cancelled';
  startedAt: string;
  endedAt?: string;
  attendance: LessonAttendanceEntry[];
  suspiciousNotes: Array<{
    id: string;
    studentId?: string;
    studentName?: string;
    reason: string;
    createdAt: string;
    createdByName: string;
  }>;
}

export interface StudentSchoolScheduleContext {
  assignedClass?: StructureUnitRecord | null;
  assignedTimetable?: ClassTimetableRecord | null;
  schoolDateKey: string;
  schoolDayOfWeek: DayOfWeekIndex;
  schoolTimeHHMM: string;
  todaySlots: TimetableSlotRecord[];
  currentSlot: TimetableSlotRecord | null;
  activeLiveLesson: LiveLessonSessionRecord | null;
  myAttendanceStatus?: 'present' | 'absent' | 'excused' | 'unverified';
  eligibleToEarnNow: boolean;
  eligibilityBlockReasonCode?: string;
  geofence: SchoolGeofenceConfig | null;
  lastGpsVerification?: {
    status: 'inside' | 'outside' | 'permission_denied' | 'unavailable';
    distanceMeters?: number;
    accuracyMeters?: number;
    checkedAt: string;
  };
  parentalConsentConfirmed: boolean;
  // Available to staff/admins inside workspace
  timetables?: ClassTimetableRecord[];
  liveLessons?: LiveLessonSessionRecord[];
  recentGpsEvents?: SchoolGpsEventRecord[];
}

export interface SchoolMonitoringReportBundle {
  period: 'daily' | 'weekly';
  schoolDateKey: string;
  geofence: SchoolGeofenceConfig;
  kpis: {
    activeSessionsCount: number;
    verifiedInsideCount: number;
    leftRadiusStudentsCount: number;
    autoDisconnectedCount: number;
    unauthorizedAttemptsCount: number;
    gpsFailuresCount: number;
    totalVerifiedMinutes: number;
    totalPointsAwarded: number;
    attendanceVerifiedCount: number;
  };
  activeSessions: Array<{
    sessionId: string;
    studentId: string;
    studentName: string;
    classId?: string;
    className?: string;
    lessonSubject?: string;
    gpsStatus: string;
    distanceMeters?: number;
    elapsedMinutes: number;
    startedAt: string;
    lastGpsVerifiedAt?: string;
  }>;
  verifiedLocations: Array<{
    studentId: string;
    studentName: string;
    classId?: string;
    className?: string;
    status: 'inside' | 'outside' | 'permission_denied' | 'unavailable';
    distanceMeters?: number;
    accuracyMeters?: number;
    checkedAt: string;
    // Normalized relative offset in meters from campus center for interactive map plot
    offsetNorthMeters?: number;
    offsetEastMeters?: number;
  }>;
  classStats: Array<{
    classId: string;
    className: string;
    gradeLabel: string;
    studentCount: number;
    verifiedMinutes: number;
    pointsAwarded: number;
    disconnectedCount: number;
    unauthorizedCount: number;
  }>;
  attendanceRecords: Array<{
    lessonId: string;
    dateKey: string;
    className: string;
    subject: string;
    teacherName: string;
    status: string;
    presentCount: number;
    totalStudents: number;
    attendance: LessonAttendanceEntry[];
  }>;
  gpsEvents: SchoolGpsEventRecord[];
}

export interface OrganizationFeaturesConfig {
  streaksEnabled: boolean;
  requireTaskApproval: boolean;
  allowGroupTasks: boolean;
}

export interface OrganizationRewardBudgetConfig {
  monthlyCoinBudget: number;
  monthlyCashBudgetUsd: number;
  alertThresholdPct: number;
}

export interface OrganizationRecord {
  id: string;
  domain: 'school' | 'work';
  ageGroupTier: AgeGroupTier;
  name: string;
  tagline: string;
  logoUrl?: string;
  customSubdomain?: string;
  countryCode: string;
  currency: SupportedCurrency;
  timezone: string;
  brandAccent: string;
  subscriptionPlan: string;
  subscriptionStatus: SubscriptionStatus;
  accessBlocked?: boolean;
  adminName?: string;
  adminEmail?: string;
  contactPhone?: string;
  monthlyPriceEstimate: number;
  seatLimit: number;
  pointsConfig: {
    pointsPerMinute: number;
    dailyGoalBonus: number;
    welcomeBonus: number;
    requireReasonOnDeduct: boolean;
  };
  rewardBudget?: OrganizationRewardBudgetConfig;
  securityConfig: {
    allowSelfRegistration: boolean;
    sessionLockEnforced: boolean;
    strictPrivacyD308: boolean;
  };
  workSchedule?: WorkScheduleConfig;
  featuresConfig?: OrganizationFeaturesConfig;
  interruptionPolicy: OrganizationInterruptionPolicy;
  geofenceConfig?: SchoolGeofenceConfig;
  createdAt: string;
}

export interface UserPreferencesRecord {
  dailyGoalMinutes: number;
  weeklyGoalMinutes: number;
  gentleBreakReminder: boolean;
  dailyGoalCelebration: boolean;
  weeklyDigestSummary: boolean;
  calmVisualDefault: boolean;
  ageGroupTierOverride?: AgeGroupTier;
}

export interface UserAccountRecord {
  id: string;
  email: string;
  passwordHash: string;
  displayName: string;
  domain: AppDomain;
  organizationId: string;
  role: AppRole;
  isRootSuperAdmin?: boolean;
  adminPermissions?: AdminPermissionKey[];
  customPermissions?: UserCustomPermissions;
  phoneNumber?: string;
  structureId?: string;
  status: 'active' | 'invited' | 'suspended';
  mustSetPassword?: boolean;
  invitedAt?: string;
  coinsBalance: number;
  lifetimeCoinsEarned: number;
  streakDays: number;
  todayFocusedMinutes: number;
  weeklyFocusedMinutes: number;
  monthlyFocusedMinutes: number;
  xpPoints: number;
  level: number;
  loyaltyTier?: 'Silver' | 'Gold' | 'Platinum';
  parentalConsentConfirmed?: boolean;
  lastGpsVerification?: {
    status: 'inside' | 'outside' | 'permission_denied' | 'unavailable';
    distanceMeters?: number;
    accuracyMeters?: number;
    offsetNorthMeters?: number;
    offsetEastMeters?: number;
    checkedAt: string;
  };
  preferences: UserPreferencesRecord;
  createdAt: string;
}

export interface StructureUnitRecord {
  id: string;
  organizationId: string;
  domain: 'school' | 'work';
  structureType: 'branch' | 'classroom' | 'grade' | 'department' | 'team' | 'storefront';
  parentBranchId?: string;
  name: string;
  gradeLabel?: string;
  sectionLabel?: string;
  leadUserId?: string;
  active: boolean;
  participantCount: number;
  weeklyAggregateMinutes: number;
  goalParticipationRate: number;
  healthyBreakRate: number;
  createdAt: string;
}

export type FocusSessionStatus = 'active' | 'paused' | 'completed' | 'cancelled';

export type FocusSessionMode = 'focus' | 'short_break' | 'long_break';

export type FocusInterruptionReason =
  | 'visibility_hidden'
  | 'page_hidden'
  | 'window_blur'
  | 'offline_disconnect'
  | 'gps_left_radius'
  | 'gps_permission_denied'
  | 'gps_unavailable'
  | 'gps_suspicious_location'
  | 'lesson_ended'
  | 'teacher_stopped_lesson';

export interface FocusInterruptionRecord {
  id: string;
  occurredAt: string;
  returnedAt?: string;
  durationSeconds: number;
  reason: FocusInterruptionReason;
  sourcePlatform: 'web_pwa';
  withinGracePeriod: boolean;
  actionTaken:
    | 'paused_and_registered'
    | 'paused_only'
    | 'registered_only'
    | 'grace_ignored'
    | 'auto_closed';
}

export interface FocusSessionRecord {
  id: string;
  organizationId: string;
  domain: 'school' | 'work';
  userId: string;
  structureId?: string;
  sessionMode?: FocusSessionMode;
  taskId?: string;
  goalId?: string;
  lessonSlotId?: string;
  lessonSubject?: string;
  liveLessonId?: string;
  gpsVerifiedAtStart?: boolean;
  gpsStatus?:
    | 'verified_inside'
    | 'paused_unverified'
    | 'disconnected_left_radius'
    | 'disconnected_permission'
    | 'not_required';
  lastGpsVerifiedAt?: string;
  lastDistanceMeters?: number;
  gpsOutOfBoundsStrikes?: number;
  geofenceDisconnectReason?: string;
  status: FocusSessionStatus;
  targetDurationSeconds: number;
  elapsedFocusedSeconds: number;
  startedAt: string;
  lastResumedAt?: string;
  lastInterruptedAt?: string;
  endedAt?: string;
  validatedAt?: string;
  coinsAwarded: number;
  interruptionCount: number;
  totalInterruptionSeconds: number;
  unverifiedSecondsExcluded: number;
  lastSyncedAt?: string;
  rewardLedgerApplied?: boolean;
  interruptions: FocusInterruptionRecord[];
}

export type FocusEventType =
  | 'session_started'
  | 'session_paused'
  | 'session_resumed'
  | 'session_interrupted'
  | 'session_interruption_recovered'
  | 'break_taken'
  | 'session_completed'
  | 'session_cancelled';

export interface FocusEventRecord {
  id: string;
  sessionId: string;
  userId: string;
  organizationId: string;
  eventType: FocusEventType;
  occurredAt: string;
  note?: string;
}

export type TaskScope = 'individual' | 'group';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';
export type TaskStatus = 'todo' | 'in_progress' | 'pending_approval' | 'completed' | 'cancelled';

export interface TaskRecord {
  id: string;
  organizationId: string;
  domain: 'school' | 'work';
  title: string;
  description: string;
  scope: TaskScope;
  assignedToUserId?: string;
  assignedToUserName?: string;
  structureId?: string;
  goalId?: string;
  createdById: string;
  createdByName: string;
  status: TaskStatus;
  priority: TaskPriority;
  progressPct: number;
  dueAt?: string;
  requiresApproval: boolean;
  approvedById?: string;
  approvedByName?: string;
  approvedAt?: string;
  coinReward: number;
  coinRewardApplied: boolean;
  linkedFocusMinutes: number;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export type GoalStatus = 'active' | 'completed' | 'archived';

export interface GoalRecord {
  id: string;
  organizationId: string;
  domain: 'school' | 'work';
  title: string;
  description: string;
  scope: 'personal' | 'group' | 'organization';
  ownerUserId?: string;
  structureId?: string;
  targetValue: number;
  currentValue: number;
  unit: 'minutes' | 'tasks' | 'sessions';
  dueAt?: string;
  status: GoalStatus;
  createdById: string;
  createdByName: string;
  createdAt: string;
  updatedAt: string;
}

export type RewardProviderType = 'organization' | 'external_partner' | 'demo_preview';

export interface RewardStoreItemRecord {
  id: string;
  organizationId: string;
  domain: 'school' | 'work';
  title: string;
  description: string;
  category: string;
  coinCost: number;
  imageUrl: string;
  featured: boolean;
  popular: boolean;
  isNew: boolean;
  limitedTimeLabel?: string;
  stock: number;
  active: boolean;
  archived?: boolean;
  availableFrom?: string;
  perUserLimit?: number;
  targetAudience: 'all' | 'students' | 'employees' | 'customers';
  allowedStructureIds?: string[];
  fulfillmentType?: 'live' | 'preview';
  providerType?: RewardProviderType;
  exclusive?: boolean;
  redemptionTerms?: string;
  expiresAt?: string;
  customEdited?: boolean;
  replacedFromId?: string;
  replacedById?: string;
  updatedAt?: string;
  updatedBy?: string;
  createdAt: string;
}

export type RedemptionStatus =
  | 'requested'
  | 'approved'
  | 'ready'
  | 'fulfilled'
  | 'rejected'
  | 'cancelled';

export interface RedemptionRecord {
  id: string;
  organizationId: string;
  domain: 'school' | 'work';
  userId: string;
  userName: string;
  rewardId: string;
  rewardTitle: string;
  rewardImageUrl: string;
  coinCost: number;
  status: RedemptionStatus;
  redemptionCode: string;
  idempotencyKey?: string;
  requestedAt: string;
  resolvedAt?: string;
  resolvedBy?: string;
}

export interface CoinLedgerRecord {
  id: string;
  organizationId: string;
  domain: 'school' | 'work';
  userId: string;
  userName: string;
  entryType: 'credit' | 'debit';
  source:
    | 'focus_session'
    | 'task_completion'
    | 'teacher_award'
    | 'teacher_deduct'
    | 'challenge_bonus'
    | 'reward_redemption'
    | 'redemption_refund'
    | 'welcome_bonus'
    | 'customer_visit';
  amount: number;
  reason: string;
  actorId: string;
  actorName: string;
  createdAt: string;
}

export interface ChallengeRecord {
  id: string;
  organizationId: string;
  domain: 'school' | 'work';
  title: string;
  description: string;
  cadence: 'daily' | 'weekly' | 'special';
  targetMinutesOrCount: number;
  unit: 'minutes' | 'sessions' | 'breaks';
  coinReward: number;
  createdBy: string;
  active: boolean;
  createdAt: string;
}

export interface NotificationRecord {
  id: string;
  userId: string;
  organizationId: string;
  title: string;
  message: string;
  kind: 'points' | 'achievement' | 'reward' | 'challenge' | 'task' | 'system';
  read: boolean;
  createdAt: string;
}

export interface AuditLogRecord {
  id: string;
  organizationId: string;
  domain: AppDomain;
  actorId: string;
  actorEmail?: string;
  actorRole: AppRole;
  action: string;
  resourceType?: string;
  targetId?: string;
  summary: string;
  securityContext?: Record<string, string | number | boolean>;
  sequence?: number;
  prevHash?: string;
  entryHash?: string;
  createdAt: string;
}

export interface PasswordResetRecord {
  id: string;
  codeHash: string;
  userId: string;
  email: string;
  createdAt: number;
  expiresAt: number;
  attempts: number;
  maxAttempts: number;
  used: boolean;
}

export interface ServerSessionRecord {
  id: string;
  userId: string;
  organizationId: string;
  domain: AppDomain;
  role: AppRole;
  createdAt: string;
  expiresAt: string;
  lastSeenAt?: string;
  stepUpVerifiedUntil?: string;
  revokedAt?: string;
  revokedReason?: string;
}

export interface InvitationRecord {
  id: string;
  tokenHash: string;
  userId: string;
  organizationId: string;
  email: string;
  role: AppRole;
  structureId?: string;
  adminPermissions?: AdminPermissionKey[];
  status?: 'pending' | 'accepted' | 'revoked';
  createdById: string;
  createdAt: string;
  expiresAt: string;
  usedAt?: string;
  revokedAt?: string;
  revokedById?: string;
}

export interface PlatformPlanConfigRecord {
  tier: SubscriptionPlanTier;
  name: string;
  monthlyPriceUsd: number;
  includedSeats: number;
  perExtraSeatUsd: number;
  active: boolean;
  highlights: string[];
}

export interface PlatformSettingsRecord {
  schemaVersion: number;
  rootSuperAdminUserId?: string;
  platformName: string;
  supportEmail: string;
  allowAdditionalSuperAdmins: boolean;
  requireStepUpForSensitiveActions: boolean;
  defaultSeatLimit: number;
  sessionTtlDays: number;
  trialEnabled?: boolean;
  defaultTrialDays?: number;
  trialDefaultPlanTier?: SubscriptionPlanTier;
  trialSeatLimit?: number;
  allowManagerToAdminPromotion?: boolean;
  lastMigratedAt?: string;
}

export interface BusinessOnboardingInviteRedeemedEntry {
  organizationId: string;
  organizationName: string;
  ownerUserId: string;
  ownerName: string;
  ownerEmail: string;
  redeemedAt: string;
}

export interface BusinessOnboardingInviteRecord {
  id: string;
  codeHash: string;
  tokenHash: string;
  codeEncrypted?: string;
  tokenEncrypted?: string;
  codePreview: string;
  intendedCompanyName?: string;
  intendedEmail?: string;
  planTier?: SubscriptionPlanTier;
  seatLimit?: number;
  maxUses: number;
  usedCount: number;
  redeemedRegistrations: BusinessOnboardingInviteRedeemedEntry[];
  status: 'pending' | 'accepted' | 'expired' | 'revoked';
  expiresAt: string;
  createdById: string;
  createdByName: string;
  createdAt: string;
  revokedAt?: string;
  revokedById?: string;
  notes?: string;
}

export interface BusinessOnboardingInviteSummary {
  id: string;
  codePreview: string;
  code?: string;
  token?: string;
  intendedCompanyName?: string;
  intendedEmail?: string;
  planTier?: SubscriptionPlanTier;
  seatLimit?: number;
  maxUses: number;
  usedCount: number;
  redeemedRegistrations: BusinessOnboardingInviteRedeemedEntry[];
  status: 'pending' | 'accepted' | 'expired' | 'revoked';
  expiresAt: string;
  createdById: string;
  createdByName: string;
  createdAt: string;
  revokedAt?: string;
  notes?: string;
}

export interface OrgAccessCodeJoinedUserEntry {
  userId: string;
  displayName: string;
  email: string;
  joinedAt: string;
}

export interface OrgAccessCodeRecord {
  id: string;
  organizationId: string;
  codeType: 'manager' | 'employee';
  codeHash: string;
  codeEncrypted?: string;
  codePreview: string;
  label: string;
  assignedRole: 'work:manager' | 'work:employee';
  structureId?: string;
  presetPermissions: GranularPermissionKey[];
  delegation?: ManagerDelegationFlags;
  permissionTemplateId?: string;
  maxUses: number;
  usedCount: number;
  joinedUsers: OrgAccessCodeJoinedUserEntry[];
  status: 'active' | 'revoked' | 'expired';
  expiresAt: string;
  createdById: string;
  createdByName: string;
  createdAt: string;
  revokedAt?: string;
  revokedById?: string;
}

export interface OrgAccessCodeSummary {
  id: string;
  organizationId: string;
  codeType: 'manager' | 'employee';
  codePreview: string;
  code?: string;
  label: string;
  assignedRole: 'work:manager' | 'work:employee';
  structureId?: string;
  structureName?: string;
  presetPermissions: GranularPermissionKey[];
  delegation?: ManagerDelegationFlags;
  permissionTemplateId?: string;
  maxUses: number;
  usedCount: number;
  joinedUsers: OrgAccessCodeJoinedUserEntry[];
  status: 'active' | 'revoked' | 'expired';
  expiresAt: string;
  createdById: string;
  createdByName: string;
  createdAt: string;
  revokedAt?: string;
}

export interface PersonalAnalyticsSummary {
  verifiedMinutesToday: number;
  verifiedMinutesThisWeek: number;
  verifiedMinutesThisMonth: number;
  verifiedMinutesPreviousWeekBaseline: number;
  selfComparisonDeltaPct: number;
  avgSessionMinutes: number;
  completedSessionsThisWeek: number;
  completedSessionsThisMonth: number;
  interruptionsThisWeek: number;
  totalAwaySecondsThisWeek: number;
  dailyGoalCompletionPct: number;
  weeklyGoalCompletionPct: number;
  consistencyScorePct: number;
  recentRedemptionsCount: number;
  tasksCompletedCount: number;
  tasksPendingCount: number;
  tasksOverdueCount: number;
  taskCompletionRatePct: number;
  goalsAchievedCount: number;
  goalsTotalCount: number;
  coinsEarnedThisWeek: number;
  coinsSpentThisWeek: number;
  dailySeries: Array<{
    date: string;
    dayIndex: number;
    focusedMinutes: number;
    goalMinutes: number;
    tasksCompleted: number;
  }>;
  weeklyComparison: {
    currentMinutes: number;
    previousMinutes: number;
    currentTasks: number;
    previousTasks: number;
  };
}

export interface OrgAnalyticsSummary {
  activeUsersCount: number;
  totalMembersCount: number;
  verifiedFocusHoursTotal: number;
  totalSessionsCompleted: number;
  totalInterruptionsCount: number;
  avgInterruptionSeconds: number;
  totalRedemptionsCount: number;
  fulfilledRedemptionsCount: number;
  pendingRedemptionsCount: number;
  participationRatePct: number;
  categoryBreakdown: Array<{ category: string; count: number; coinsSpent: number }>;
  weeklyTrend: Array<{ dayIndex: number; date: string; minutes: number; interruptions: number }>;
}

export type AnalyticsDateRangePreset =
  | 'today'
  | 'week'
  | 'month'
  | 'quarter'
  | 'year'
  | 'custom';

export interface AnalyticsFilterParams {
  orgId?: string;
  preset?: AnalyticsDateRangePreset;
  startDate?: string;
  endDate?: string;
  structureId?: string;
  memberUserId?: string;
}

export interface AnalyticsInsight {
  id: string;
  severity: 'positive' | 'attention' | 'info';
  code:
    | 'overdue_tasks_rise'
    | 'group_focus_growth'
    | 'popular_reward'
    | 'high_completion_group'
    | 'low_engagement_members'
    | 'interruption_spike'
    | 'break_balance';
  metricLabel: string;
  metricValue: string;
  params?: Record<string, string | number>;
}

export interface AdvancedAnalyticsPayload {
  appliedRange: {
    preset: AnalyticsDateRangePreset;
    startIso: string;
    endIso: string;
    daysCount: number;
  };
  kpis: {
    dauCount: number;
    wauCount: number;
    mauCount: number;
    activeMembersInPeriod: number;
    inactiveMembersInPeriod: number;
    totalMembersCount: number;
    totalFocusMinutes: number;
    totalFocusHours: number;
    completedSessionsCount: number;
    interruptedOrCancelledSessionsCount: number;
    avgSessionMinutes: number;
    tasksCreatedCount: number;
    tasksCompletedCount: number;
    taskCompletionRatePct: number;
    overdueTasksCount: number;
    goalsAchievedCount: number;
    totalGoalsCount: number;
    coinsEarnedTotal: number;
    coinsSpentTotal: number;
    redemptionsTotal: number;
    redemptionsFulfilledCount: number;
    redemptionsPendingCount: number;
    redemptionsCancelledCount: number;
    avgBreakCompliancePct: number;
  };
  charts: {
    focusMinutesOverTime: Array<{
      date: string;
      minutes: number;
      sessions: number;
      interruptions: number;
    }>;
    activeUsersOverTime: Array<{ date: string; activeUsers: number }>;
    tasksCreatedVsCompleted: Array<{ date: string; created: number; completed: number }>;
    taskStatusDistribution: Array<{ status: string; count: number }>;
    focusSessionsByGroup: Array<{
      structureId: string;
      name: string;
      minutes: number;
      sessions: number;
    }>;
    taskCompletionByGroup: Array<{
      structureId: string;
      name: string;
      total: number;
      completed: number;
      ratePct: number;
    }>;
    coinsEarnedVsSpent: Array<{ date: string; earned: number; spent: number }>;
    popularRewards: Array<{
      rewardId: string;
      title: string;
      count: number;
      coinsSpent: number;
    }>;
    redemptionStatusBreakdown: Array<{ status: string; count: number }>;
    focusDurationDistribution: Array<{ bucket: string; count: number }>;
    breakActivityOverTime: Array<{
      date: string;
      breakSessions: number;
      breakMinutes: number;
    }>;
    weekdayActivityHeatmap: Array<{
      dayOfWeek: number;
      minutes: number;
      sessions: number;
      tasksCompleted: number;
    }>;
  };
  memberAssistance: Array<{
    userId: string;
    displayName: string;
    role: AppRole;
    structureId?: string;
    overdueTasksCount: number;
    recentFocusMinutes: number;
    completedSessionsCount: number;
  }>;
  insights: AnalyticsInsight[];
}

export interface FocusDatabaseSchema {
  organizations: OrganizationRecord[];
  users: UserAccountRecord[];
  structures: StructureUnitRecord[];
  focusSessions: FocusSessionRecord[];
  focusEvents: FocusEventRecord[];
  tasks: TaskRecord[];
  goals: GoalRecord[];
  storeItems: RewardStoreItemRecord[];
  redemptions: RedemptionRecord[];
  ledger: CoinLedgerRecord[];
  challenges: ChallengeRecord[];
  notifications: NotificationRecord[];
  auditLogs: AuditLogRecord[];
  passwordResets: PasswordResetRecord[];
  sessions?: ServerSessionRecord[];
  invitations?: InvitationRecord[];
  subscriptions?: TenantSubscriptionRecord[];
  subscriptionPayments?: SubscriptionPaymentRecord[];
  subscriptionContracts?: SubscriptionContractRecord[];
  subscriptionHistory?: SubscriptionHistoryRecord[];
  timetables?: ClassTimetableRecord[];
  liveLessonSessions?: LiveLessonSessionRecord[];
  schoolGpsEvents?: SchoolGpsEventRecord[];
  platformSettings?: PlatformSettingsRecord;
  platformPlans?: PlatformPlanConfigRecord[];
  businessOnboardingInvites?: BusinessOnboardingInviteRecord[];
  orgAccessCodes?: OrgAccessCodeRecord[];
}


