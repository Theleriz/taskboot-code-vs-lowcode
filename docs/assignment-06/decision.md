# Final engineering decision (task 8)

## Confirmed defects and fixes

| Defect                                                                                           | Where found                         | Fixed?                       | Proof                 |
| ------------------------------------------------------------------------------------------------ | ----------------------------------- | ---------------------------- | --------------------- |
| Baseline gave one generic error for blank, unsafe and malformed addresses                        | common suite on v2.1.0 (T3, T5, T6) | yes — rule-specific messages | T3/T5/T6 pass         |
| Baseline accepted 2049-character URLs, cut 201-character labels silently, and allowed duplicates | common suite (T8–T11)               | yes — R5, R6, R7             | T8–T11 pass           |
| Import / saved data bypassed R5–R7 (F1)                                                          | agentic review                      | yes                          | repro F1              |
| `host:port` without scheme rejected as a "scheme" (F3, pre-existing)                             | agentic review                      | yes                          | repro F3, DAST S4     |
| Credentials / `@` host spoofing accepted and stored (F4)                                         | agentic review                      | yes — R4b                    | repro F4, DAST S3, S5 |
| Missing task reported as invalid address (F7)                                                    | agentic review                      | yes — `no_task`              | repro F7              |
| Duplicate URL rules in two modules (F6)                                                          | agentic review                      | yes — one source of truth    | repro F6              |
| CRLF rewrite of `Links.tsx` (F8)                                                                 | agentic review                      | yes                          | `file` output         |
| Appsmith generated invalid JS for a table column named `#`                                       | low-code debugging                  | worked around (key `n`)      | linter clean, 12/12   |

## Remaining limitations

- F2 (form clears even if the attach fails on stale data) is plausible but was not reproduced.
- R5 counts the percent-encoded address (F5), so non-ASCII paths hit the limit sooner. This is documented.
- Low-code: links are kept only for the page session (simulated persistence). The error does not clear while typing.
  Anonymous page loads on Appsmith Cloud are sometimes slow (the test runner needed retries).

## Residual security risks

- **markdown-it 14.3.2** (runtime dependency of the notes preview) has a known high-severity quadratic-time DoS.
  The fix is 14.3.3, released 2026-10-16, which meets the project's two-week rule. It is not part of this feature, but it ships in the same build.
- No Content-Security-Policy on the static hosting of the web app. A future XSS would not be contained.
- Data, including links and Workspace secrets, is stored in plain text by design (spec 02, 3.1).
- The Appsmith app is publicly viewable until it is turned off after grading. The platform CSP allows `unsafe-eval`.

## Release decision

**Ready with conditions** (for the code-based version, as a beta from a feature branch per CONTRIBUTING.md):

1. CI green on the PR (`npm run check`: 162/162 locally).
2. Bump markdown-it to 14.3.3 in the same release, or in a security PR before it, and rerun `npm audit`.
3. Release notes mention the new link rules: existing duplicate, over-long or credential-bearing links are dropped on load
   by the stricter import (F1 fix), and the user should be warned once.

The low-code version is **not ready** as a product feature: it has no real persistence. It is fit only as a demo.

## Next improvement to prioritize

Make the stricter load path **visible instead of silent**. When `normalizeLinks()` drops a link (duplicate, too long,
credentials), report how many were dropped through the existing one-time load notice, and keep a copy in the export.
This protects user data, which matters more than any of the remaining items.
