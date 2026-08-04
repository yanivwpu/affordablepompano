-- Business listing intake submissions
CREATE TABLE IF NOT EXISTS business_intakes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  status TEXT NOT NULL DEFAULT 'received'
    CHECK (status IN (
      'received',
      'reviewing',
      'needs-information',
      'ready-to-publish',
      'published'
    )),
  package TEXT NOT NULL,
  package_label TEXT NOT NULL DEFAULT 'Not specified',
  stripe_payment_email TEXT,
  stripe_payment_reference TEXT,
  contact JSONB NOT NULL DEFAULT '{}'::jsonb,
  business JSONB NOT NULL DEFAULT '{}'::jsonb,
  category JSONB NOT NULL DEFAULT '{}'::jsonb,
  content JSONB NOT NULL DEFAULT '{}'::jsonb,
  cta JSONB NOT NULL DEFAULT '{}'::jsonb,
  social JSONB NOT NULL DEFAULT '{}'::jsonb,
  hours JSONB NOT NULL DEFAULT '{}'::jsonb,
  media JSONB NOT NULL DEFAULT '{}'::jsonb,
  realtor JSONB NOT NULL DEFAULT '{}'::jsonb,
  package_extras JSONB NOT NULL DEFAULT '{}'::jsonb,
  seo_authorization BOOLEAN NOT NULL DEFAULT FALSE,
  confirmation BOOLEAN NOT NULL DEFAULT FALSE,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS business_intakes_status_idx
  ON business_intakes (status);

CREATE INDEX IF NOT EXISTS business_intakes_submitted_at_idx
  ON business_intakes (submitted_at DESC);
