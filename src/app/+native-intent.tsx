import { isSignInReturnUrl } from '@/data/githubAuth';

/** Leaves GitHub's sign-in return to the sign-in page handler instead of opening a screen. */
export function redirectSystemPath({ path }: { path: string; initial: boolean }): string | null {
  return isSignInReturnUrl(path) ? null : path;
}
