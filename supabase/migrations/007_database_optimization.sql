-- =============================================================================
-- Migration 007: Database Optimization & Scaling
-- =============================================================================
-- This migration addresses three key areas:
--   1. Indexes for frequently queried/filtered columns
--   2. Connection pooling documentation & advisory settings
--   3. Aggressive auto-vacuum tuning for high-traffic tables
-- =============================================================================


-- =============================================================================
-- PART 1: INDEXES FOR FREQUENTLY QUERIED COLUMNS
-- =============================================================================
-- Analysis of application queries shows these access patterns:
--   • tests.user_id  — filtered in dashboard, studio, claim-test (WHERE user_id = ?)
--   • tests.idol_id  — foreign-key join & lookup in result, card, duo-card endpoints
--   • tests.is_public — filtered in RLS policy "Anyone can read public tests"
--   • tests.created_at — ORDER BY in dashboard & studio (most recent first)
--   • idols.is_featured — filtered on homepage (.eq('is_featured', true))
--   • payments.user_id — filtered in admin & payment webhook
--   • payments.lemon_squeezy_id — unique lookup in payment processing
-- =============================================================================

-- tests table indexes
CREATE INDEX IF NOT EXISTS idx_tests_user_id
  ON tests (user_id);

CREATE INDEX IF NOT EXISTS idx_tests_idol_id
  ON tests (idol_id);

CREATE INDEX IF NOT EXISTS idx_tests_is_public
  ON tests (is_public)
  WHERE is_public = true;

-- Composite index for the most common query pattern:
-- "get user's tests ordered by newest first"
-- Covers: .eq('user_id', user.id).order('created_at', { ascending: false })
CREATE INDEX IF NOT EXISTS idx_tests_user_id_created_at
  ON tests (user_id, created_at DESC);

-- idols table indexes
CREATE INDEX IF NOT EXISTS idx_idols_is_featured
  ON idols (is_featured)
  WHERE is_featured = true;

-- payments table indexes
CREATE INDEX IF NOT EXISTS idx_payments_user_id
  ON payments (user_id);

-- lemon_squeezy_id already has a UNIQUE constraint (from 001_initial.sql)
-- which automatically creates a unique index — no additional index needed.


-- =============================================================================
-- PART 2: CONNECTION POOLING — ADVISORY CONFIGURATION
-- =============================================================================
-- Supabase projects include built-in connection pooling via Supavisor:
--
--   • Transaction mode (port 6543) — best for serverless/edge functions
--     where connections are short-lived. Each query gets a pooled connection
--     that's returned immediately after the transaction completes.
--
--   • Session mode (port 5432) — best for long-lived connections that need
--     session-level features (prepared statements, LISTEN/NOTIFY, etc.)
--
-- For this SvelteKit app deployed on Vercel (serverless), the service-role
-- client should connect via the transaction pooler (port 6543) to prevent
-- connection socket exhaustion under load.
--
-- Implementation: The connection string in .env should use the pooler URL.
-- See the updated .env.example and src/lib/server/supabase.ts for details.
--
-- Recommended .env setting:
--   SUPABASE_DB_POOL_URL=postgresql://postgres.[project-ref]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres
--
-- NOTE: The Supabase JS client (@supabase/supabase-js) communicates via
-- the PostgREST HTTP API, not direct Postgres connections, so it already
-- benefits from Supabase's built-in connection pooling. The pooler URL
-- is primarily relevant if you add direct pg connections (e.g., via `pg`
-- or Prisma) in the future.
-- =============================================================================

-- Store pooling configuration as app_config for observability
INSERT INTO app_config (key, value) VALUES
  ('db_pooling_config', '{
    "mode": "transaction",
    "pooler_port": 6543,
    "max_client_connections": 200,
    "default_pool_size": 15,
    "notes": "Supavisor transaction pooler enabled. JS client uses PostgREST API (already pooled). Direct pg connections should use port 6543."
  }'::jsonb)
ON CONFLICT (key) DO UPDATE SET
  value = EXCLUDED.value,
  updated_at = now();


-- =============================================================================
-- PART 3: AUTO-VACUUM TUNING FOR HIGH-TRAFFIC TABLES
-- =============================================================================
-- Default Postgres auto-vacuum settings are conservative:
--   autovacuum_vacuum_threshold = 50
--   autovacuum_vacuum_scale_factor = 0.2 (20% of table must be dead tuples)
--   autovacuum_analyze_threshold = 50
--   autovacuum_analyze_scale_factor = 0.1
--
-- For high-traffic tables (profiles, tests), we lower these thresholds so
-- vacuum runs more frequently, preventing table bloat and keeping query
-- plans accurate.
--
-- profiles: Updated on every login (updated_at trigger), photo upload,
--           credit changes, plan tier changes → frequent UPDATEs
--
-- tests: High INSERT volume from compatibility test submissions,
--        occasional UPDATEs (claim-test, card_url) → lots of dead tuples
-- =============================================================================

-- profiles: Vacuum when 25 + 5% of rows are dead (instead of 50 + 20%)
ALTER TABLE profiles SET (
  autovacuum_vacuum_threshold = 25,
  autovacuum_vacuum_scale_factor = 0.05,
  autovacuum_analyze_threshold = 25,
  autovacuum_analyze_scale_factor = 0.05,
  autovacuum_vacuum_cost_delay = 10
);

-- tests: Vacuum when 50 + 2% of rows are dead (very aggressive for high-insert table)
ALTER TABLE tests SET (
  autovacuum_vacuum_threshold = 50,
  autovacuum_vacuum_scale_factor = 0.02,
  autovacuum_analyze_threshold = 50,
  autovacuum_analyze_scale_factor = 0.02,
  autovacuum_vacuum_cost_delay = 10
);

-- payments: Moderate tuning (less frequent writes, but still worth optimizing)
ALTER TABLE payments SET (
  autovacuum_vacuum_threshold = 25,
  autovacuum_vacuum_scale_factor = 0.1,
  autovacuum_analyze_threshold = 25,
  autovacuum_analyze_scale_factor = 0.1
);
