/** The public GitHub repo the app reads its content from. */
export const CONTENT_REPO = { owner: 'leonjovanovic', repo: 'recipes', branch: 'main' } as const;

/** How long one request to GitHub may take before Sync gives up. */
export const REQUEST_TIMEOUT_MS = 15_000;

const API = `https://api.github.com/repos/${CONTENT_REPO.owner}/${CONTENT_REPO.repo}`;
const RAW = `https://raw.githubusercontent.com/${CONTENT_REPO.owner}/${CONTENT_REPO.repo}`;

/** Latest commit of the content branch. */
export const latestCommitUrl = `${API}/commits/${CONTENT_REPO.branch}`;

/** Every file of a commit's tree, with fingerprints. */
export function treeUrl(treeSha: string): string {
  return `${API}/git/trees/${treeSha}?recursive=1`;
}

/** A file exactly as it is in one commit (never a cached older copy). */
export function rawFileUrl(commitSha: string, path: string): string {
  return `${RAW}/${commitSha}/${path.split('/').map(encodeURIComponent).join('/')}`;
}
