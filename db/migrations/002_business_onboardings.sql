-- Affordable Local business onboarding (multi-directory ready)
CREATE TABLE IF NOT EXISTS business_onboarding_counters (
  directory_id TEXT PRIMARY KEY,
  year INTEGER NOT NULL,
  last_value INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS business_onboardings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  directory_id TEXT NOT NULL,
  submission_reference TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'draft'
    CHECK (status IN (
      'draft',
      'received',
      'reviewing',
      'needs-information',
      'ready-to-publish',
      'published',
      'archived'
    )),
  package_id TEXT NOT NULL DEFAULT '',
  package_label TEXT NOT NULL DEFAULT 'Package not specified',
  payment_email TEXT,
  payment_reference TEXT,
  contact JSONB NOT NULL DEFAULT '{}'::jsonb,
  business JSONB NOT NULL DEFAULT '{}'::jsonb,
  category JSONB NOT NULL DEFAULT '{}'::jsonb,
  content JSONB NOT NULL DEFAULT '{}'::jsonb,
  services JSONB NOT NULL DEFAULT '[]'::jsonb,
  faqs JSONB NOT NULL DEFAULT '[]'::jsonb,
  cta JSONB NOT NULL DEFAULT '{}'::jsonb,
  social JSONB NOT NULL DEFAULT '{}'::jsonb,
  hours JSONB NOT NULL DEFAULT '{}'::jsonb,
  media JSONB NOT NULL DEFAULT '{}'::jsonb,
  package_details JSONB NOT NULL DEFAULT '{}'::jsonb,
  seo_authorization BOOLEAN NOT NULL DEFAULT FALSE,
  publishing_authorization BOOLEAN NOT NULL DEFAULT FALSE,
  client_submit_token TEXT,
  internal_notes TEXT,
  submitted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS business_onboardings_directory_idx
  ON business_onboardings (directory_id);

CREATE INDEX IF NOT EXISTS business_onboardings_status_idx
  ON business_onboardings (status);

CREATE INDEX IF NOT EXISTS business_onboardings_submitted_at_idx
  ON business_onboardings (submitted_at DESC NULLS LAST);

CREATE INDEX IF NOT EXISTS business_onboardings_client_token_idx
  ON business_onboardings (client_submit_token)
  WHERE client_submit_token IS NOT NULL;

CREATE TABLE IF NOT EXISTS business_onboarding_status_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  onboarding_id UUID NOT NULL REFERENCES business_onboardings(id) ON DELETE CASCADE,
  from_status TEXT,
  to_status TEXT NOT NULL,
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS business_onboarding_status_history_onboarding_idx
  ON business_onboarding_status_history (onboarding_id, created_at DESC);
