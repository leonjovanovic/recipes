import type { ContentKind } from './content';

/** A content file and its fingerprint (GitHub's blob sha). */
export type ContentFileRef = { readonly path: string; readonly sha: string };

/** What a sync has to do to make the phone match GitHub. */
export type SyncPlan = {
  readonly download: readonly ContentFileRef[];
  readonly remove: readonly string[];
};

const FOLDERS: Readonly<Record<string, ContentKind>> = {
  'content/recipes/': 'recipe',
  'content/products/': 'product',
};

/** The kind of a content path, or undefined for files the app doesn't read. */
export function contentKindOf(path: string): ContentKind | undefined {
  if (!path.endsWith('.json')) return undefined;
  const folder = Object.keys(FOLDERS).find((prefix) => path.startsWith(prefix));
  if (!folder || path.slice(folder.length).includes('/')) return undefined;
  return FOLDERS[folder];
}

/**
 * Files to download (new or changed) and paths to remove (gone from GitHub). `held` files stay as
 * they are for now: a recipe being cooked must not change under Leon's hands.
 */
export function planSync(
  remote: readonly ContentFileRef[],
  local: readonly ContentFileRef[],
  held: ReadonlySet<string> = new Set(),
): SyncPlan {
  const localSha = new Map(local.map((file) => [file.path, file.sha]));
  const remotePaths = new Set(remote.map((file) => file.path));
  return {
    download: remote.filter((file) => localSha.get(file.path) !== file.sha && !held.has(file.path)),
    remove: local
      .filter((file) => !remotePaths.has(file.path) && !held.has(file.path))
      .map((file) => file.path),
  };
}
