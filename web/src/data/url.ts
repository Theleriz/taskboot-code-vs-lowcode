import { checkLinkInput } from './linkRules.ts';

// F-89: only http(s) addresses with a host are accepted; https:// is added when the scheme is missing.
// Returns the normalized URL or null. One source of truth with the link rules (review finding F6).
export function normalizeUrl(input: unknown): string | null {
  const check = checkLinkInput(input, '');
  return check.ok ? check.url : null;
}
