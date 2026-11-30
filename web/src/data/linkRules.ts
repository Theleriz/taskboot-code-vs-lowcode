// Assignment #06 feature contract "Attach a link to a task" (docs/assignment-06/requirements.md).
// Input validation only: pure functions, no React and no app state.

export const MAX_URL_LENGTH = 2048;
export const MAX_LABEL_LENGTH = 200;

export type LinkError =
  'empty' | 'invalid' | 'scheme' | 'credentials' | 'too_long' | 'label_too_long' | 'duplicate';

export type LinkCheck = { ok: true; url: string; label: string } | { ok: false; error: LinkError };

/** R1–R6 (+R4b): checks one address + label on its own (no knowledge of the task). */
export function checkLinkInput(rawUrl: unknown, rawLabel: unknown): LinkCheck {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) return { ok: false, error: 'empty' };
  let s = rawUrl.trim();
  if (/\s/.test(s)) return { ok: false, error: 'invalid' };
  // A scheme is "name:" not followed by a port: "example.com:8080/x" and "localhost:5173" are
  // host:port without a scheme (review finding F3), "javascript:alert(1)" is a scheme.
  const scheme = /^([a-z][a-z0-9+.-]*):(.*)$/is.exec(s);
  if (!scheme || /^\d+(?:[/?#]|$)/.test(scheme[2] ?? '')) s = 'https://' + s;

  let url: URL;
  try {
    url = new URL(s);
  } catch {
    return { ok: false, error: 'invalid' };
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return { ok: false, error: 'scheme' };
  if (!url.hostname || (!url.hostname.includes('.') && url.hostname !== 'localhost')) {
    return { ok: false, error: 'invalid' };
  }
  // R4b (review finding F4): no user:password@ — it leaks secrets and hides the real host.
  if (url.username || url.password) return { ok: false, error: 'credentials' };
  if (url.href.length > MAX_URL_LENGTH) return { ok: false, error: 'too_long' };

  const label = typeof rawLabel === 'string' ? rawLabel.trim() : '';
  if (label.length > MAX_LABEL_LENGTH) return { ok: false, error: 'label_too_long' };
  return { ok: true, url: url.href, label };
}

/** R1–R7: the full contract, including the duplicate check against the task's links. */
export function validateNewLink(
  rawUrl: unknown,
  rawLabel: unknown,
  existing: readonly { url: string }[],
): LinkCheck {
  const check = checkLinkInput(rawUrl, rawLabel);
  if (!check.ok) return check;
  if (existing.some((l) => l.url === check.url)) return { ok: false, error: 'duplicate' };
  return check;
}
