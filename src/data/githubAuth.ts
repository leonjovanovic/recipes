import { getBundleOrigin } from 'expo/internal/bundle-origin';
import {
  CryptoDigestAlgorithm,
  CryptoEncoding,
  digestStringAsync,
  getRandomBytes,
} from 'expo-crypto';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';

const CLIENT_ID = process.env.EXPO_PUBLIC_GITHUB_CLIENT_ID ?? '';
const CLIENT_SECRET = process.env.EXPO_PUBLIC_GITHUB_CLIENT_SECRET ?? '';
const AUTHORIZE_URL = 'https://github.com/login/oauth/authorize';
const TOKEN_URL = 'https://github.com/login/oauth/access_token';
const USER_URL = 'https://api.github.com/user';
const APP_RETURN_URL = 'cookbook://oauth';

/** A signed-in GitHub account: its username and the login the app uses for the backup. */
export type GitHubLogin = { login: string; token: string };

/** True for the address GitHub sends the person back to after signing in. */
export function isSignInReturnUrl(url: string): boolean {
  return /(^|\/)oauth(\?|$)/.test(url);
}

/**
 * Opens GitHub's sign-in page inside the app (gist access only) and waits for the person to
 * come back. Returns null when they closed the page or said no. Same flow as the Spanish and workout apps.
 */
export async function signInWithGitHub(): Promise<GitHubLogin | null> {
  const redirectUri = signInReturnUrl();
  const state = randomUrlSafeText(16);
  const verifier = randomUrlSafeText(32);
  const result = await WebBrowser.openAuthSessionAsync(
    buildAuthorizeUrl(redirectUri, state, await codeChallenge(verifier)),
    redirectUri,
  );
  if (result.type !== 'success') return null;
  const params = Linking.parse(result.url).queryParams ?? {};
  if (params.error === 'access_denied') return null;
  if (params.state !== state || typeof params.code !== 'string') {
    throw new Error('GitHub sign-in failed.');
  }
  const token = await exchangeCode(params.code, redirectUri, verifier);
  return { login: await readUsername(token), token };
}

/**
 * Where GitHub sends the person back: the APK's own link, or in dev (Expo Go) the address of the
 * dev server the app was loaded from (`exps://` for the https tunnel). Both are registered on the
 * "Cookbook" OAuth App.
 */
function signInReturnUrl(): string {
  const devServer = __DEV__ ? getBundleOrigin() : null;
  if (!devServer) return APP_RETURN_URL;
  const { protocol, host } = new URL(devServer);
  const expoGoUrl = `${protocol === 'https:' ? 'exps' : 'exp'}://${host}/--/oauth`;
  console.log(`Sign-in return address (register on the OAuth App): ${expoGoUrl}`);
  return expoGoUrl;
}

function buildAuthorizeUrl(redirectUri: string, state: string, challenge: string): string {
  const query = new URLSearchParams({
    client_id: CLIENT_ID,
    redirect_uri: redirectUri,
    scope: 'gist',
    state,
    code_challenge: challenge,
    code_challenge_method: 'S256',
  });
  return `${AUTHORIZE_URL}?${query.toString()}`;
}

async function exchangeCode(code: string, redirectUri: string, verifier: string): Promise<string> {
  const response = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_id: CLIENT_ID,
      client_secret: CLIENT_SECRET,
      code,
      redirect_uri: redirectUri,
      code_verifier: verifier,
    }),
  });
  const body = (await response.json()) as { access_token?: string };
  if (!response.ok || !body.access_token) throw new Error('GitHub sign-in failed.');
  return body.access_token;
}

async function readUsername(token: string): Promise<string> {
  const response = await fetch(USER_URL, {
    headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Error('GitHub sign-in failed.');
  return ((await response.json()) as { login: string }).login;
}

async function codeChallenge(verifier: string): Promise<string> {
  const digest = await digestStringAsync(CryptoDigestAlgorithm.SHA256, verifier, {
    encoding: CryptoEncoding.BASE64,
  });
  return toUrlSafe(digest);
}

function randomUrlSafeText(byteCount: number): string {
  return toUrlSafe(btoa(String.fromCharCode(...getRandomBytes(byteCount))));
}

function toUrlSafe(base64: string): string {
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
