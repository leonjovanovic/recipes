import { contentKindOf, type ContentFileRef } from '@/core/syncPlan';

import { latestCommitUrl, rawFileUrl, REQUEST_TIMEOUT_MS, treeUrl } from './contentSource';

/** GitHub couldn't be reached or answered with an error. */
export class GitHubError extends Error {}

/** The content files of the latest commit on GitHub. */
export type RemoteContent = {
  readonly commitSha: string;
  readonly files: readonly ContentFileRef[];
};

type CommitResponse = { sha: string; commit: { tree: { sha: string } } };
type TreeResponse = { tree: { path: string; type: string; sha: string }[]; truncated: boolean };

/** Lists the recipe and product files on GitHub (2 requests). */
export async function fetchRemoteContent(): Promise<RemoteContent> {
  const commit = await getJson<CommitResponse>(`${latestCommitUrl}?fresh=${Date.now()}`);
  const tree = await getJson<TreeResponse>(treeUrl(commit.commit.tree.sha));
  if (tree.truncated) throw new GitHubError('GitHub sent only part of the file list.');
  const files = tree.tree
    .filter((entry) => entry.type === 'blob' && contentKindOf(entry.path) !== undefined)
    .map((entry) => ({ path: entry.path, sha: entry.sha }));
  return { commitSha: commit.sha, files };
}

/** Downloads one content file from a commit, as text. */
export function fetchContentFile(commitSha: string, path: string): Promise<string> {
  return getText(rawFileUrl(commitSha, path));
}

async function getJson<T>(url: string): Promise<T> {
  return JSON.parse(await getText(url)) as T;
}

async function getText(url: string): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      cache: 'no-store',
      headers: { 'Cache-Control': 'no-cache' },
    });
    if (!response.ok) throw new GitHubError(`GitHub answered ${response.status}.`);
    return await response.text();
  } catch (error) {
    if (error instanceof GitHubError) throw error;
    throw new GitHubError("Couldn't reach GitHub.");
  } finally {
    clearTimeout(timer);
  }
}
