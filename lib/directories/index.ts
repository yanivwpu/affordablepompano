import { affordablePompanoDirectory } from "@/lib/directories/affordable-pompano";
import {
  DEFAULT_DIRECTORY_ID,
  type DirectoryConfig,
  type DirectoryPackageOption,
} from "@/lib/directories/types";

const directories: Record<string, DirectoryConfig> = {
  [affordablePompanoDirectory.id]: affordablePompanoDirectory,
};

export function listDirectories(): DirectoryConfig[] {
  return Object.values(directories);
}

export function getDirectoryConfig(
  directoryId: string | null | undefined,
): DirectoryConfig {
  if (!directoryId?.trim()) return directories[DEFAULT_DIRECTORY_ID]!;
  return directories[directoryId.trim()] ?? directories[DEFAULT_DIRECTORY_ID]!;
}

export function isValidDirectoryId(directoryId: string): boolean {
  return Boolean(directories[directoryId]);
}

export function getDirectoryPackage(
  directory: DirectoryConfig,
  packageId: string,
): DirectoryPackageOption | undefined {
  return directory.supportedPackages.find((p) => p.id === packageId);
}

export function resolveDirectoryPackageId(
  directory: DirectoryConfig,
  raw: string | null | undefined,
): { packageId: string; packageLabel: string; isSpecified: boolean } {
  const notSpecified = directory.copy.packageNotSpecified;
  if (!raw?.trim()) {
    return { packageId: "", packageLabel: notSpecified, isSpecified: false };
  }

  const aliases: Record<string, string> = {
    standard: "business-listing",
    featured: "featured-business",
  };
  const resolved = aliases[raw.trim()] ?? raw.trim();
  const pkg = getDirectoryPackage(directory, resolved);
  if (!pkg) {
    return { packageId: "", packageLabel: notSpecified, isSpecified: false };
  }
  return {
    packageId: pkg.id,
    packageLabel: pkg.label,
    isSpecified: true,
  };
}

export { DEFAULT_DIRECTORY_ID };
export { fillDirectoryCopy } from "@/lib/directories/copy";
export type { DirectoryCopy, DirectoryCopyVars } from "@/lib/directories/copy";
export type {
  DirectoryConfig,
  DirectoryPackageOption,
  DirectoryTheme,
} from "@/lib/directories/types";
