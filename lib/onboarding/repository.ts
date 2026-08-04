import { getSql } from "@/lib/db/neon";
import type {
  OnboardingPayload,
  OnboardingRecord,
  OnboardingStatus,
} from "@/lib/onboarding/types";
import { ONBOARDING_STATUSES } from "@/lib/onboarding/types";

type Row = {
  id: string;
  directory_id: string;
  submission_reference: string;
  status: string;
  package_id: string;
  package_label: string;
  payment_email: string | null;
  payment_reference: string | null;
  contact: OnboardingRecord["contact"];
  business: OnboardingRecord["business"];
  category: OnboardingRecord["category"];
  content: OnboardingRecord["content"];
  services: OnboardingRecord["services"];
  faqs: OnboardingRecord["faqs"];
  cta: OnboardingRecord["cta"];
  social: OnboardingRecord["social"];
  hours: OnboardingRecord["hours"];
  media: OnboardingRecord["media"];
  package_details: OnboardingRecord["packageDetails"];
  seo_authorization: boolean;
  publishing_authorization: boolean;
  client_submit_token: string | null;
  internal_notes: string | null;
  submitted_at: string | null;
  created_at: string;
  updated_at: string;
};

function mapRow(row: Row): OnboardingRecord {
  return {
    id: row.id,
    directoryId: row.directory_id,
    submissionReference: row.submission_reference,
    status: row.status as OnboardingStatus,
    packageId: row.package_id,
    packageLabel: row.package_label,
    paymentEmail: row.payment_email,
    paymentReference: row.payment_reference,
    contact: row.contact ?? { name: "", email: "", phone: "" },
    business: row.business ?? { name: "" },
    category: row.category ?? {
      primaryCategoryId: "",
      primaryCategoryTitle: "",
      specialtyIds: [],
      specialtyTitles: [],
    },
    content: row.content ?? { fullDescription: "" },
    services: Array.isArray(row.services) ? row.services : [],
    faqs: Array.isArray(row.faqs) ? row.faqs : [],
    cta: row.cta ?? {},
    social: row.social ?? {},
    hours: row.hours ?? { byAppointmentOnly: false, schedule: [] },
    media: row.media ?? { gallery: [] },
    packageDetails: row.package_details ?? {},
    seoAuthorization: row.seo_authorization,
    publishingAuthorization: row.publishing_authorization,
    clientSubmitToken: row.client_submit_token,
    internalNotes: row.internal_notes,
    submittedAt: row.submitted_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function nextSubmissionReference(
  directoryId: string,
  prefix: string,
): Promise<string> {
  const sql = getSql();
  const year = new Date().getFullYear();
  const rows = (await sql`
    INSERT INTO business_onboarding_counters (directory_id, year, last_value)
    VALUES (${directoryId}, ${year}, 1)
    ON CONFLICT (directory_id) DO UPDATE
      SET last_value = CASE
        WHEN business_onboarding_counters.year = ${year}
          THEN business_onboarding_counters.last_value + 1
        ELSE 1
      END,
      year = ${year}
    RETURNING last_value, year
  `) as { last_value: number; year: number }[];

  const value = rows[0]?.last_value ?? 1;
  const y = rows[0]?.year ?? year;
  return `${prefix}-${y}-${String(value).padStart(6, "0")}`;
}

function payloadValues(data: OnboardingPayload, packageLabel: string) {
  return {
    directoryId: data.directoryId,
    packageId: data.packageId,
    packageLabel,
    paymentEmail: data.paymentEmail ?? null,
    paymentReference: data.paymentReference ?? null,
    contact: JSON.stringify(data.contact),
    business: JSON.stringify(data.business),
    category: JSON.stringify(data.category),
    content: JSON.stringify(data.content),
    services: JSON.stringify(data.services),
    faqs: JSON.stringify(data.faqs),
    cta: JSON.stringify(data.cta),
    social: JSON.stringify(data.social),
    hours: JSON.stringify(data.hours),
    media: JSON.stringify(data.media),
    packageDetails: JSON.stringify(data.packageDetails),
    seoAuthorization: data.seoAuthorization,
    publishingAuthorization: data.publishingAuthorization,
    clientSubmitToken: data.clientSubmitToken ?? null,
  };
}

export async function createDraftOnboarding(
  data: OnboardingPayload,
  packageLabel: string,
  referencePrefix: string,
): Promise<OnboardingRecord> {
  const sql = getSql();
  const reference = await nextSubmissionReference(
    data.directoryId,
    referencePrefix,
  );
  const v = payloadValues(data, packageLabel);
  const rows = (await sql`
    INSERT INTO business_onboardings (
      directory_id, submission_reference, status, package_id, package_label,
      payment_email, payment_reference, contact, business, category, content,
      services, faqs, cta, social, hours, media, package_details,
      seo_authorization, publishing_authorization, client_submit_token
    ) VALUES (
      ${v.directoryId}, ${reference}, 'draft', ${v.packageId}, ${v.packageLabel},
      ${v.paymentEmail}, ${v.paymentReference},
      ${v.contact}::jsonb, ${v.business}::jsonb, ${v.category}::jsonb,
      ${v.content}::jsonb, ${v.services}::jsonb, ${v.faqs}::jsonb,
      ${v.cta}::jsonb, ${v.social}::jsonb, ${v.hours}::jsonb,
      ${v.media}::jsonb, ${v.packageDetails}::jsonb,
      ${v.seoAuthorization}, ${v.publishingAuthorization}, ${v.clientSubmitToken}
    )
    RETURNING *
  `) as Row[];
  const row = rows[0];
  if (!row) throw new Error("Failed to create draft onboarding");
  return mapRow(row);
}

export async function updateDraftOnboarding(
  id: string,
  data: OnboardingPayload,
  packageLabel: string,
): Promise<OnboardingRecord | null> {
  const sql = getSql();
  const existing = await getOnboardingById(id);
  if (!existing || existing.status !== "draft") return null;
  const v = payloadValues(data, packageLabel);
  const rows = (await sql`
    UPDATE business_onboardings SET
      package_id = ${v.packageId},
      package_label = ${v.packageLabel},
      payment_email = ${v.paymentEmail},
      payment_reference = ${v.paymentReference},
      contact = ${v.contact}::jsonb,
      business = ${v.business}::jsonb,
      category = ${v.category}::jsonb,
      content = ${v.content}::jsonb,
      services = ${v.services}::jsonb,
      faqs = ${v.faqs}::jsonb,
      cta = ${v.cta}::jsonb,
      social = ${v.social}::jsonb,
      hours = ${v.hours}::jsonb,
      media = ${v.media}::jsonb,
      package_details = ${v.packageDetails}::jsonb,
      seo_authorization = ${v.seoAuthorization},
      publishing_authorization = ${v.publishingAuthorization},
      client_submit_token = COALESCE(${v.clientSubmitToken}, client_submit_token),
      updated_at = NOW()
    WHERE id = ${id} AND status = 'draft'
    RETURNING *
  `) as Row[];
  return rows[0] ? mapRow(rows[0]) : null;
}

export async function finalizeOnboarding(
  id: string,
  data: OnboardingPayload,
  packageLabel: string,
): Promise<OnboardingRecord | null> {
  const sql = getSql();
  const existing = await getOnboardingById(id);
  if (!existing) return null;
  if (existing.status !== "draft") {
    // Already finalized — return existing for idempotent double-submit
    return existing;
  }
  if (
    data.clientSubmitToken &&
    existing.clientSubmitToken &&
    data.clientSubmitToken !== existing.clientSubmitToken
  ) {
    throw new Error("Submit token mismatch");
  }

  const v = payloadValues(data, packageLabel);
  const rows = (await sql`
    UPDATE business_onboardings SET
      status = 'received',
      package_id = ${v.packageId},
      package_label = ${v.packageLabel},
      payment_email = ${v.paymentEmail},
      payment_reference = ${v.paymentReference},
      contact = ${v.contact}::jsonb,
      business = ${v.business}::jsonb,
      category = ${v.category}::jsonb,
      content = ${v.content}::jsonb,
      services = ${v.services}::jsonb,
      faqs = ${v.faqs}::jsonb,
      cta = ${v.cta}::jsonb,
      social = ${v.social}::jsonb,
      hours = ${v.hours}::jsonb,
      media = ${v.media}::jsonb,
      package_details = ${v.packageDetails}::jsonb,
      seo_authorization = ${v.seoAuthorization},
      publishing_authorization = ${v.publishingAuthorization},
      client_submit_token = COALESCE(${v.clientSubmitToken}, client_submit_token),
      submitted_at = NOW(),
      updated_at = NOW()
    WHERE id = ${id} AND status = 'draft'
    RETURNING *
  `) as Row[];

  const row = rows[0];
  if (!row) {
    return getOnboardingById(id);
  }

  await sql`
    INSERT INTO business_onboarding_status_history (onboarding_id, from_status, to_status)
    VALUES (${id}, 'draft', 'received')
  `;

  return mapRow(row);
}

export async function createFinalOnboarding(
  data: OnboardingPayload,
  packageLabel: string,
  referencePrefix: string,
): Promise<OnboardingRecord> {
  const sql = getSql();
  if (data.clientSubmitToken) {
    const existing = (await sql`
      SELECT * FROM business_onboardings
      WHERE client_submit_token = ${data.clientSubmitToken}
      LIMIT 1
    `) as Row[];
    if (existing[0]) return mapRow(existing[0]);
  }

  const reference = await nextSubmissionReference(
    data.directoryId,
    referencePrefix,
  );
  const v = payloadValues(data, packageLabel);
  const rows = (await sql`
    INSERT INTO business_onboardings (
      directory_id, submission_reference, status, package_id, package_label,
      payment_email, payment_reference, contact, business, category, content,
      services, faqs, cta, social, hours, media, package_details,
      seo_authorization, publishing_authorization, client_submit_token, submitted_at
    ) VALUES (
      ${v.directoryId}, ${reference}, 'received', ${v.packageId}, ${v.packageLabel},
      ${v.paymentEmail}, ${v.paymentReference},
      ${v.contact}::jsonb, ${v.business}::jsonb, ${v.category}::jsonb,
      ${v.content}::jsonb, ${v.services}::jsonb, ${v.faqs}::jsonb,
      ${v.cta}::jsonb, ${v.social}::jsonb, ${v.hours}::jsonb,
      ${v.media}::jsonb, ${v.packageDetails}::jsonb,
      ${v.seoAuthorization}, ${v.publishingAuthorization}, ${v.clientSubmitToken},
      NOW()
    )
    RETURNING *
  `) as Row[];
  const row = rows[0];
  if (!row) throw new Error("Failed to create onboarding");
  await sql`
    INSERT INTO business_onboarding_status_history (onboarding_id, from_status, to_status)
    VALUES (${row.id}, NULL, 'received')
  `;
  return mapRow(row);
}

export async function getOnboardingById(
  id: string,
): Promise<OnboardingRecord | null> {
  const sql = getSql();
  const rows = (await sql`
    SELECT * FROM business_onboardings WHERE id = ${id} LIMIT 1
  `) as Row[];
  return rows[0] ? mapRow(rows[0]) : null;
}

export async function listOnboardings(options?: {
  directoryId?: string;
  status?: OnboardingStatus;
  limit?: number;
}): Promise<OnboardingRecord[]> {
  const sql = getSql();
  const limit = options?.limit ?? 200;

  if (options?.directoryId && options?.status) {
    const rows = (await sql`
      SELECT * FROM business_onboardings
      WHERE directory_id = ${options.directoryId} AND status = ${options.status}
      ORDER BY COALESCE(submitted_at, created_at) DESC
      LIMIT ${limit}
    `) as Row[];
    return rows.map(mapRow);
  }
  if (options?.directoryId) {
    const rows = (await sql`
      SELECT * FROM business_onboardings
      WHERE directory_id = ${options.directoryId}
        AND status <> 'draft'
      ORDER BY COALESCE(submitted_at, created_at) DESC
      LIMIT ${limit}
    `) as Row[];
    return rows.map(mapRow);
  }
  if (options?.status) {
    const rows = (await sql`
      SELECT * FROM business_onboardings
      WHERE status = ${options.status}
      ORDER BY COALESCE(submitted_at, created_at) DESC
      LIMIT ${limit}
    `) as Row[];
    return rows.map(mapRow);
  }

  const rows = (await sql`
    SELECT * FROM business_onboardings
    WHERE status <> 'draft'
    ORDER BY COALESCE(submitted_at, created_at) DESC
    LIMIT ${limit}
  `) as Row[];
  return rows.map(mapRow);
}

export async function updateOnboardingStatus(
  id: string,
  status: OnboardingStatus,
  note?: string,
): Promise<OnboardingRecord | null> {
  if (!ONBOARDING_STATUSES.includes(status) || status === "draft") {
    throw new Error("Invalid status");
  }
  const sql = getSql();
  const existing = await getOnboardingById(id);
  if (!existing) return null;

  const rows = (await sql`
    UPDATE business_onboardings
    SET status = ${status}, updated_at = NOW()
    WHERE id = ${id}
    RETURNING *
  `) as Row[];
  const row = rows[0];
  if (!row) return null;

  await sql`
    INSERT INTO business_onboarding_status_history
      (onboarding_id, from_status, to_status, note)
    VALUES (${id}, ${existing.status}, ${status}, ${note ?? null})
  `;
  return mapRow(row);
}

export async function updateInternalNotes(
  id: string,
  notes: string,
): Promise<OnboardingRecord | null> {
  const sql = getSql();
  const rows = (await sql`
    UPDATE business_onboardings
    SET internal_notes = ${notes}, updated_at = NOW()
    WHERE id = ${id}
    RETURNING *
  `) as Row[];
  return rows[0] ? mapRow(rows[0]) : null;
}
