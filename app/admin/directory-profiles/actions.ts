"use server";

import { isAdminAuthenticated } from "@/lib/admin/auth";
import { getSql } from "@/lib/db/neon";
import { getCategoryById, getListingBySlug } from "@/lib/directory";
import { profileFields, type DirectoryProfileContent } from "@/lib/directory/profileFields";
import type { ListingMedia, ProfileSection } from "@/lib/directory/types";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

function httpsUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch {
    return false;
  }
}

function imageSrc(value: string) {
  return /^\/(?:images|logo)\/[\w./-]+$/.test(value) && !value.includes("..") ||
    httpsUrl(value) && /^https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\//.test(value);
}

function media(value: unknown): value is ListingMedia {
  if (!value || typeof value !== "object") return false;
  const image = value as Partial<ListingMedia>;
  return typeof image.src === "string" && imageSrc(image.src) &&
    typeof image.alt === "string" && Boolean(image.alt.trim()) &&
    (image.caption === undefined || typeof image.caption === "string");
}

function section(value: unknown): value is ProfileSection {
  if (!value || typeof value !== "object") return false;
  const block = value as Partial<ProfileSection>;
  return typeof block.title === "string" && Boolean(block.title.trim()) &&
    (block.intro === undefined || typeof block.intro === "string") &&
    Array.isArray(block.items) && block.items.length > 0 &&
    block.items.every((item) => item && typeof item.title === "string" && item.title.trim() &&
      typeof item.description === "string" && (item.image === undefined || media(item.image)));
}

export async function saveDirectoryProfile(_previous: string, data: FormData) {
  if (!(await isAdminAuthenticated())) return "Sign in to save this profile.";

  const read = (name: string) => String(data.get(name) ?? "").trim();
  const slug = read("slug");
  if (slug.length > 100 || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) ||
      getListingBySlug("business", slug) || slug === "categories") {
    return "Choose an unused lowercase URL slug with hyphens between words.";
  }

  const rank = Number(read("rank"));
  if (!read("rank") || !Number.isInteger(rank) || rank < 0 || rank > 2147483647) {
    return "Enter a nonnegative whole number for display order.";
  }

  const content: DirectoryProfileContent = {};
  for (const [field, label] of profileFields) {
    const value = read(field);
    if (value.length > 12000) return `${label} is too long.`;
    if (value) content[field] = value;
  }

  try {
    const gallery: unknown = JSON.parse(read("gallery") || "[]");
    const sections: unknown = JSON.parse(read("sections") || "[]");
    if (!Array.isArray(gallery) || !gallery.every(media)) {
      return "Gallery entries need a supported image path and descriptive alt text.";
    }
    if (!Array.isArray(sections) || !sections.every(section)) {
      return "Profile sections need a heading and items with a title and description.";
    }
    content.gallery = gallery;
    if (data.has("illustrativeImages")) content.illustrativeImages = true;
    content.sections = sections;
  } catch {
    return "Enter valid JSON for gallery images and profile sections.";
  }

  const category = getCategoryById("business", content.categoryId ?? "");
  if (!category) return "Enter a valid business category ID.";
  const specialties = content.specialties?.split(",").map((item) => item.trim()).filter(Boolean);
  if (specialties?.some((id) => !category.specialties?.some((item) => item.id === id))) {
    return "Enter specialty IDs from the selected category.";
  }

  if ([content.websiteUrl, content.estimateUrl].some((url) => url && !httpsUrl(url))) {
    return "Use HTTPS URLs for the website and estimate links.";
  }
  if ([content.image, content.logo].some((src) => src && !imageSrc(src))) {
    return "Use a local /images or /logo path, or an HTTPS Cloudinary image URL.";
  }
  if (content.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(content.email)) {
    return "Enter a valid public email address.";
  }
  if (content.phone && (!/^\+?[\d ().-]+$/.test(content.phone) ||
      !/^\d{10,15}$/.test(content.phone.replace(/\D/g, "")))) {
    return "Enter a valid public phone number with area code.";
  }

  const placement = read("placement");
  if (!["standard", "featured", "complimentary"].includes(placement)) {
    return "Choose a directory placement.";
  }
  const plan = placement === "standard" ? "standard" : "featured";
  const published = data.has("published");
  if (published && (!content.name || !content.category || !content.shortDescription ||
      !content.fullDescription || !content.image || !content.imageAlt ||
      (!content.phone && !content.websiteUrl) || !data.has("approved"))) {
    return "Publication requires business details, an approved cover with alt text, a public contact method, and confirmation of claims and image rights.";
  }

  try {
    const sql = getSql();
    const rows = await sql`
      INSERT INTO directory_profiles (slug, content, published, plan, complimentary_featured, featured_rank)
      VALUES (${slug}, ${JSON.stringify(content)}::jsonb, ${published}, ${plan}, ${placement === "complimentary"}, ${rank})
      ON CONFLICT (slug) DO UPDATE SET
        content = EXCLUDED.content, published = EXCLUDED.published,
        plan = EXCLUDED.plan, complimentary_featured = EXCLUDED.complimentary_featured,
        featured_rank = EXCLUDED.featured_rank, updated_at = NOW()
      WHERE directory_profiles.updated_at::text = ${read("version")}
      RETURNING slug
    `;
    if (!rows.length) return "This profile was updated elsewhere. Reload before saving.";
  } catch (error) {
    console.error("Unable to save directory profile", error);
    return "Unable to save. Check the database connection and directory profiles migration.";
  }

  revalidatePath("/businesses");
  revalidatePath(`/businesses/${slug}`);
  revalidatePath("/businesses/categories/contractors");
  revalidatePath("/sitemap.xml");
  redirect(`/admin/directory-profiles?slug=${slug}&saved=1`);
}
