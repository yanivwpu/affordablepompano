import type { DirectoryCategory } from "@/lib/directory/categories";
import type { DirectoryCopy } from "@/lib/directories/copy";

export type { DirectoryCopy, DirectoryCopyVars } from "@/lib/directories/copy";
export { fillDirectoryCopy } from "@/lib/directories/copy";

export type DirectoryPackageOption = {
  id: string;
  label: string;
  /** Short label without price for banners */
  shortLabel: string;
};

export type DirectoryTheme = {
  accent: string;
  accentSoft: string;
  surface: string;
  text: string;
};

export type DirectoryConfig = {
  id: string;
  brandName: string;
  city: string;
  state: string;
  stateCode: string;
  websiteUrl: string;
  contactEmail: string;
  /** Prefix for human-readable refs, e.g. AP */
  submissionReferencePrefix: string;
  logoPath?: string;
  supportedPackages: DirectoryPackageOption[];
  categories: DirectoryCategory[];
  theme: DirectoryTheme;
  copy: DirectoryCopy;
  defaultCity: string;
  defaultStateCode: string;
};

export const DEFAULT_DIRECTORY_ID = "affordable-pompano";
