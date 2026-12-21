const API_URL = 'https://api.github.com';
const GIST_DESCRIPTION = __DEV__ ? 'Cookbook backup (Expo Go)' : 'Cookbook backup';
const FILE_NAME = 'backup.json';

/** Why a request to GitHub failed: no internet, login no longer valid, or anything else. */
export type CloudFailure = 'offline' | 'signedOut' | 'failed';

/** A failed request to GitHub, with the reason the app reacts to. */
export class CloudRequestError extends Error {
  constructor(
    readonly reason: CloudFailure,
    message: string,
  ) {
    super(message);
  }
}

/** One version of the backup gist; text is null when the gist has no backup file. */
export type GistBackup = { version: string; text: string | null };

/** A saved backup: the gist it lives in and the new version. */
export type SavedGist = { gistId: string; version: string };

type GistFile = { content?: string; truncated?: boolean; raw_url: string };
type Gist = {
  id: string;
  description: string | null;
  updated_at: string;
  files: Record<string, GistFile | undefined>;
  history?: { version: string }[];
};

/** Finds this app's secret backup gist (the newest if there are several), or null. */
export async function findBackupGistId(token: string): Promise<string | null> {
  const gists = (await (await request(token, '/gists?per_page=100')).json()) as Gist[];
  const ours = gists
    .filter((gist) => gist.description === GIST_DESCRIPTION)
    .sort((a, b) => (a.updated_at < b.updated_at ? 1 : -1));
  return ours[0]?.id ?? null;
}

/** The gist's newest version, or null when the gist was deleted. */
export async function readGistVersion(token: string, gistId: string): Promise<string | null> {
  const response = await request(token, `/gists/${gistId}/commits?per_page=1`, {}, true);
  if (response.status === 404) return null;
  const commits = (await response.json()) as { version: string }[];
  return commits[0]?.version ?? null;
}

/** Downloads the backup file (files over 1 MB come cut off, so those are fetched in full). */
export async function downloadGistBackup(token: string, gistId: string): Promise<GistBackup> {
  const gist = (await (await request(token, `/gists/${gistId}`)).json()) as Gist;
  const file = gist.files[FILE_NAME];
  return { version: newestVersion(gist), text: file ? await readFileText(file) : null };
}

/** Saves the backup text, creating the secret gist when there is none yet. */
export async function uploadGistBackup(
  token: string,
  gistId: string | null,
  text: string,
): Promise<SavedGist> {
  const files = { [FILE_NAME]: { content: text } };
  const response = gistId
    ? await request(token, `/gists/${gistId}`, { method: 'PATCH', body: JSON.stringify({ files }) })
    : await request(token, '/gists', {
        method: 'POST',
        body: JSON.stringify({ description: GIST_DESCRIPTION, public: false, files }),
      });
  const gist = (await response.json()) as Gist;
  return { gistId: gist.id, version: newestVersion(gist) };
}

async function readFileText(file: GistFile): Promise<string> {
  if (!file.truncated && file.content !== undefined) return file.content;
  const response = await sendRequest(file.raw_url, {});
  if (!response.ok) throw failure(response.status);
  return response.text();
}

function newestVersion(gist: Gist): string {
  const version = gist.history?.[0]?.version;
  if (!version) throw new CloudRequestError('failed', 'GitHub sent an unexpected answer.');
  return version;
}

async function request(
  token: string,
  path: string,
  init: RequestInit = {},
  allowNotFound = false,
): Promise<Response> {
  const response = await sendRequest(`${API_URL}${path}`, {
    ...init,
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'X-GitHub-Api-Version': '2022-11-28',
    },
  });
  if (response.ok || (allowNotFound && response.status === 404)) return response;
  throw failure(response.status);
}

async function sendRequest(url: string, init: RequestInit): Promise<Response> {
  try {
    return await fetch(url, init);
  } catch {
    throw new CloudRequestError('offline', 'No internet.');
  }
}

function failure(status: number): CloudRequestError {
  if (status === 401) return new CloudRequestError('signedOut', 'GitHub login expired.');
  return new CloudRequestError('failed', `GitHub error (${status}).`);
}
