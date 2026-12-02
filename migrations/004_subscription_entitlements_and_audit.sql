-- FOCUS Rewards Migration 004: Centralized Subscription Entitlements, Feature Audit & Enterprise Controls
-- Additive, non-destructive PostgreSQL migration preserving all existing tenant and user records.

ALTER TABLE tenant_subscriptions
  ADD COLUMN IF NOT EXISTS included_seats INTEGER NOT NULL DEFAULT 25,
  ADD COLUMN IF NOT EXISTS additional_purchased_seats INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS scheduled_plan_change JSONB,
  ADD COLUMN IF NOT EXISTS pending_upgrade JSONB,
  ADD COLUMN IF NOT EXISTS last_entitlement_verified_at TIMESTAMPTZ;

CREATE TABLE IF NOT EXISTS platform_plan_configs (
  tier TEXT PRIMARY KEY CHECK (tier IN ('starter', 'growth', 'enterprise')),
  name TEXT NOT NULL,
  monthly_price_usd NUMERIC(10, 2) NOT NULL CHECK (monthly_price_usd >= 0),
  annual_price_usd NUMERIC(10, 2) CHECK (annual_price_usd >= 0),
  included_seats INTEGER NOT NULL CHECK (included_seats >= 1),
  max_teams INTEGER CHECK (max_teams IS NULL OR max_teams >= 1),
  allows_additional_seats BOOLEAN NOT NULL DEFAULT FALSE,
  per_extra_seat_usd NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (per_extra_seat_usd >= 0),
  features JSONB NOT NULL DEFAULT '[]'::jsonb,
  highlights JSONB NOT NULL DEFAULT '[]'::jsonb,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  updated_by_id TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS temporary_entitlement_grants (
  id TEXT PRIMARY KEY,
  organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  organization_name TEXT NOT NULL,
  feature_key TEXT,
  extra_seats INTEGER CHECK (extra_seats IS NULL OR extra_seats >= 1),
  reason TEXT NOT NULL,
  granted_by_id TEXT NOT NULL,
  granted_by_name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL,
  revoked_at TIMESTAMPTZ,
  revoked_by_id TEXT,
  revoked_reason TEXT,
  status TEXT NOT NULL CHECK (status IN ('active', 'expired', 'revoked'))
);

CREATE INDEX IF NOT EXISTS idx_temp_entitlement_grants_org_status
  ON temporary_entitlement_grants (organization_id, status, expires_at);

CREATE TABLE IF NOT EXISTS additional_seat_purchases (
  id TEXT PRIMARY KEY,
  organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  subscription_id TEXT NOT NULL REFERENCES tenant_subscriptions(id) ON DELETE CASCADE,
  seat_delta INTEGER NOT NULL CHECK (seat_delta >= 1),
  unit_price_usd NUMERIC(10, 2) NOT NULL CHECK (unit_price_usd >= 0),
  total_amount_usd NUMERIC(12, 2) NOT NULL CHECK (total_amount_usd >= 0),
  billing_cycle TEXT NOT NULL CHECK (billing_cycle IN ('monthly', 'quarterly', 'annual')),
  payment_status TEXT NOT NULL CHECK (payment_status IN ('pending', 'paid', 'failed', 'cancelled')),
  provider TEXT CHECK (provider IN ('stripe', 'paddle', 'tranzila', 'manual')),
  provider_transaction_id TEXT,
  activated_at TIMESTAMPTZ,
  authorized_by_id TEXT,
  authorized_by_name TEXT,
  reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (provider, provider_transaction_id)
);

CREATE INDEX IF NOT EXISTS idx_additional_seat_purchases_org
  ON additional_seat_purchases (organization_id, payment_status);

CREATE TABLE IF NOT EXISTS entitlement_violations (
  id TEXT PRIMARY KEY,
  organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  organization_name TEXT NOT NULL,
  affected_feature TEXT NOT NULL,
  expected_entitlement TEXT NOT NULL,
  actual_attempt_or_discrepancy TEXT NOT NULL,
  severity TEXT NOT NULL CHECK (severity IN ('warning', 'violation', 'expired')),
  detection_source TEXT NOT NULL CHECK (
    detection_source IN ('api_guard', 'seat_guard', 'team_guard', 'config_audit', 'webhook_reconcile', 'client_mismatch')
  ),
  actor_user_id TEXT,
  actor_role TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resolution_status TEXT NOT NULL DEFAULT 'open' CHECK (resolution_status IN ('open', 'resolved')),
  resolved_by_id TEXT,
  resolved_by_name TEXT,
  resolved_at TIMESTAMPTZ,
  resolution_note TEXT
);

CREATE INDEX IF NOT EXISTS idx_entitlement_violations_org_status
  ON entitlement_violations (organization_id, resolution_status, created_at DESC);

CREATE TABLE IF NOT EXISTS department_budget_allocations (
  id TEXT PRIMARY KEY,
  organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  structure_id TEXT NOT NULL REFERENCES structure_units(id) ON DELETE CASCADE,
  structure_name TEXT NOT NULL,
  monthly_coin_budget INTEGER NOT NULL CHECK (monthly_coin_budget >= 0),
  monthly_cash_budget_usd NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (monthly_cash_budget_usd >= 0),
  alert_threshold_pct INTEGER NOT NULL DEFAULT 80 CHECK (alert_threshold_pct BETWEEN 1 AND 100),
  updated_by_id TEXT NOT NULL,
  updated_by_name TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (organization_id, structure_id)
);

CREATE TABLE IF NOT EXISTS enterprise_sla_configs (
  organization_id TEXT PRIMARY KEY REFERENCES organizations(id) ON DELETE CASCADE,
  response_target_hours INTEGER NOT NULL CHECK (response_target_hours BETWEEN 1 AND 168),
  uptime_commitment_pct NUMERIC(5, 2) NOT NULL CHECK (uptime_commitment_pct BETWEEN 90.00 AND 100.00),
  dedicated_support_channel TEXT NOT NULL,
  escalation_email TEXT NOT NULL,
  escalation_notes TEXT,
  updated_by_id TEXT NOT NULL,
  updated_by_name TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS approval_workflow_configs (
  organization_id TEXT PRIMARY KEY REFERENCES organizations(id) ON DELETE CASCADE,
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  auto_approve_below_coins INTEGER NOT NULL DEFAULT 0 CHECK (auto_approve_below_coins >= 0),
  require_manager_approval BOOLEAN NOT NULL DEFAULT TRUE,
  require_owner_approval_above_coins INTEGER NOT NULL DEFAULT 1000 CHECK (require_owner_approval_above_coins >= 0),
  approver_roles JSONB NOT NULL DEFAULT '["work:owner","work:manager"]'::jsonb,
  updated_by_id TEXT NOT NULL,
  updated_by_name TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row-Level Security for tenant isolation on all new tenant-scoped tables
ALTER TABLE temporary_entitlement_grants ENABLE ROW LEVEL SECURITY;
ALTER TABLE additional_seat_purchases ENABLE ROW LEVEL SECURITY;
ALTER TABLE entitlement_violations ENABLE ROW LEVEL SECURITY;
ALTER TABLE department_budget_allocations ENABLE ROW LEVEL SECURITY;
ALTER TABLE enterprise_sla_configs ENABLE ROW LEVEL SECURITY;
ALTER TABLE approval_workflow_configs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS rls_temp_grants_tenant ON temporary_entitlement_grants;
CREATE POLICY rls_temp_grants_tenant ON temporary_entitlement_grants
  USING (
    current_setting('app.actor_role', true) = 'platform:platform_admin'
    OR organization_id = current_setting('app.organization_id', true)
  );

DROP POLICY IF EXISTS rls_seat_purchases_tenant ON additional_seat_purchases;
CREATE POLICY rls_seat_purchases_tenant ON additional_seat_purchases
  USING (
    current_setting('app.actor_role', true) = 'platform:platform_admin'
    OR organization_id = current_setting('app.organization_id', true)
  );

DROP POLICY IF EXISTS rls_entitlement_violations_tenant ON entitlement_violations;
CREATE POLICY rls_entitlement_violations_tenant ON entitlement_violations
  USING (
    current_setting('app.actor_role', true) = 'platform:platform_admin'
    OR organization_id = current_setting('app.organization_id', true)
  );

-- Operational tenant tables: strictly isolated to the owning tenant (Platform Owner privacy wall preserved)
DROP POLICY IF EXISTS rls_dept_budgets_tenant ON department_budget_allocations;
CREATE POLICY rls_dept_budgets_tenant ON department_budget_allocations
  USING (
    current_setting('app.actor_role', true) <> 'platform:platform_admin'
    AND organization_id = current_setting('app.organization_id', true)
  );

DROP POLICY IF EXISTS rls_enterprise_sla_tenant ON enterprise_sla_configs;
CREATE POLICY rls_enterprise_sla_tenant ON enterprise_sla_configs
  USING (
    current_setting('app.actor_role', true) <> 'platform:platform_admin'
    AND organization_id = current_setting('app.organization_id', true)
  );

DROP POLICY IF EXISTS rls_approval_workflows_tenant ON approval_workflow_configs;
CREATE POLICY rls_approval_workflows_tenant ON approval_workflow_configs
  USING (
    current_setting('app.actor_role', true) <> 'platform:platform_admin'
    AND organization_id = current_setting('app.organization_id', true)
  );
