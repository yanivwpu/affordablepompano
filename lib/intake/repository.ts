import { getSql } from "@/lib/db/neon";
import type {
  BusinessIntakeInsert,
  BusinessIntakeRecord,
  IntakeStatus,
} from "@/lib/intake/types";
import { INTAKE_STATUSES } from "@/lib/intake/types";

type IntakeRow = {
  id: string;
  status: string;
  package: string;
  package_label: string;
  stripe_payment_email: string | null;
  stripe_payment_reference: string | null;
  contact: BusinessIntakeRecord["contact"];
  business: BusinessIntakeRecord["business"];
  category: BusinessIntakeRecord["category"];
  content: BusinessIntakeRecord["content"];
  cta: BusinessIntakeRecord["cta"];
  social: BusinessIntakeRecord["social"];
  hours: BusinessIntakeRecord["hours"];
  media: BusinessIntakeRecord["media"];
  realtor: BusinessIntakeRecord["realtor"];
  package_extras: BusinessIntakeRecord["packageExtras"];
  seo_authorization: boolean;
  confirmation: boolean;
  submitted_at: string;
  updated_at: string;
};

function mapRow(row: IntakeRow): BusinessIntakeRecord {
  return {
    id: row.id,
    status: row.status as IntakeStatus,
    package: row.package,
    packageLabel: row.package_label,
    stripePaymentEmail: row.stripe_payment_email,
    stripePaymentReference: row.stripe_payment_reference,
    contact: row.contact,
    business: row.business,
    category: row.category,
    content: row.content,
    cta: row.cta,
    social: row.social,
    hours: row.hours,
    media: row.media,
    realtor: row.realtor,
    packageExtras: row.package_extras,
    seoAuthorization: row.seo_authorization,
    confirmation: row.confirmation,
    submittedAt: row.submitted_at,
    updatedAt: row.updated_at,
  };
}

export async function insertBusinessIntake(
  data: BusinessIntakeInsert,
): Promise<BusinessIntakeRecord> {
  const sql = getSql();
  const rows = (await sql`
    INSERT INTO business_intakes (
      package,
      package_label,
      stripe_payment_email,
      stripe_payment_reference,
      contact,
      business,
      category,
      content,
      cta,
      social,
      hours,
      media,
      realtor,
      package_extras,
      seo_authorization,
      confirmation
    ) VALUES (
      ${data.package},
      ${data.packageLabel},
      ${data.stripePaymentEmail ?? null},
      ${data.stripePaymentReference ?? null},
      ${JSON.stringify(data.contact)}::jsonb,
      ${JSON.stringify(data.business)}::jsonb,
      ${JSON.stringify(data.category)}::jsonb,
      ${JSON.stringify(data.content)}::jsonb,
      ${JSON.stringify(data.cta)}::jsonb,
      ${JSON.stringify(data.social)}::jsonb,
      ${JSON.stringify(data.hours)}::jsonb,
      ${JSON.stringify(data.media)}::jsonb,
      ${JSON.stringify(data.realtor)}::jsonb,
      ${JSON.stringify(data.packageExtras)}::jsonb,
      ${data.seoAuthorization},
      ${data.confirmation}
    )
    RETURNING *
  `) as IntakeRow[];

  const row = rows[0];
  if (!row) throw new Error("Failed to insert business intake");
  return mapRow(row);
}

export async function listBusinessIntakes(options?: {
  status?: IntakeStatus;
  limit?: number;
}): Promise<BusinessIntakeRecord[]> {
  const sql = getSql();
  const limit = options?.limit ?? 100;

  if (options?.status) {
    const rows = (await sql`
      SELECT * FROM business_intakes
      WHERE status = ${options.status}
      ORDER BY submitted_at DESC
      LIMIT ${limit}
    `) as IntakeRow[];
    return rows.map(mapRow);
  }

  const rows = (await sql`
    SELECT * FROM business_intakes
    ORDER BY submitted_at DESC
    LIMIT ${limit}
  `) as IntakeRow[];
  return rows.map(mapRow);
}

export async function getBusinessIntakeById(
  id: string,
): Promise<BusinessIntakeRecord | null> {
  const sql = getSql();
  const rows = (await sql`
    SELECT * FROM business_intakes WHERE id = ${id} LIMIT 1
  `) as IntakeRow[];
  const row = rows[0];
  return row ? mapRow(row) : null;
}

export async function updateBusinessIntakeStatus(
  id: string,
  status: IntakeStatus,
): Promise<BusinessIntakeRecord | null> {
  if (!INTAKE_STATUSES.includes(status)) {
    throw new Error("Invalid status");
  }
  const sql = getSql();
  const rows = (await sql`
    UPDATE business_intakes
    SET status = ${status}, updated_at = NOW()
    WHERE id = ${id}
    RETURNING *
  `) as IntakeRow[];
  const row = rows[0];
  return row ? mapRow(row) : null;
}
