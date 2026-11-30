# Comparison of the two approaches (task 7)

## Measured time

Times are wall-clock times from a log written at each phase boundary (`timelog/*.txt`, 2026-11-30, +05:00).
The work was AI-assisted in both approaches: an AI coding agent wrote, ran and drove the tools, and I reviewed the
output. The numbers therefore compare the **approaches under the same assistance**, not hand-typing speed.
Where a phase boundary was not logged, the split is marked "≈" (estimate).

| Phase                                     | Code-based (TaskBoot, React + TS)                                                                 | Low-code (Appsmith Cloud)                                                                                                                                          |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Setup                                     | **2 min 13 s** — copy of the baseline, `npm ci` (261 packages, 25 s), baseline tests 123/123      | **≈1 min 30 s** — new app, editor at desktop width (sign-in by the student not counted)                                                                            |
| Implementation                            | **2 min 59 s** — `linkRules.ts`, `linkMessages.ts`, `attachLink()`, form changes, unit + UI tests | **≈7 min 30 s** — JSObject (78 lines) + 6 widgets dropped, then names, labels, bindings, positions; rename; deploy                                                 |
| Publishing                                | — (local dev server)                                                                              | **2 min 27 s** — make public, editor screenshots                                                                                                                   |
| Testing                                   | **3 min 03 s** — 12-case suite on the baseline (5/12) and the new version (12/12)                 | **1 min 43 s** — the same 12 cases: 12/12                                                                                                                          |
| Debugging                                 | **≈0 min 30 s** — one existing test asserted the old `updateLink` return type                     | **3 min 00 s** — linter error in the table: Appsmith generated invalid JS for a column named `#` (`: # })()`) → renamed the key to `n`, redeployed, retested 12/12 |
| Review fixes (F1, F3, F4, F6–F8) + retest | **≈4 min 30 s**                                                                                   | **≈2 min 30 s** to port F3/F4 into the JSObject (the editor ignored programmatic edits until a real click) + **≈3 min** retrying slow anonymous page loads         |
| **Total**                                 | **≈13 min 15 s**                                                                                  | **≈21 min 40 s**                                                                                                                                                   |

## Comparison matrix

| Criterion                 | Code-based                                                                                                                       | Low-code (Appsmith)                                                                                                    | Evidence                                      |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| Common suite pass count   | **12 / 12**                                                                                                                      | **12 / 12**                                                                                                            | `code-ui-check.json`, `lowcode-ui-check.json` |
| Extra automated tests     | 162 Vitest tests (38 for this feature) run in CI on every PR                                                                     | none built in; parity checked outside the platform (`parity.test.mjs`)                                                 | test logs                                     |
| Error clears while typing | yes                                                                                                                              | no (only on the next click)                                                                                            | test-results.md                               |
| Size of the solution      | 63 new production lines + ~40 changed; 318 test lines                                                                            | 78-line JSObject + 7 widgets, 3 bindings, 2 click handlers                                                             | `wc -l`, `widgets.json`                       |
| Customization             | full control of markup, messages, a11y (`role="alert"`, `aria-label`) and behaviour                                              | limited to widget properties; a column key `#` broke the generated code                                                | debugging log                                 |
| Maintainability           | rules in one pure module shared by form + import; typed (`LinkError` union); diff-reviewable                                     | logic split between a JSObject and expressions inside widget properties; the review needed a separate copy of the code | review F1, F6                                 |
| Persistence               | real: IndexedDB / `data.json`, import/export                                                                                     | **simulated**: page-session variable, resets on reload                                                                 | README "Mocked or simulated"                  |
| Security controls         | allow-list, escaping, length limits, credentials rule, import validation; shell re-checks schemes; but no CSP on the static host | same rules; platform CSP present but permissive; public link = anyone can view                                         | security.md                                   |
| Agentic review fit        | the reviewer read the files, cross-checked callers and the baseline diff                                                         | the reviewer cannot see widget bindings unless they are exported first                                                 | agentic-review.md                             |
| Portability / versioning  | plain Git repo, PR + CI, runs offline, ships as web + Windows                                                                    | bound to Appsmith Cloud; JSON export is possible; Git sync was not set up                                              | —                                             |
| Cost                      | €0 (open-source toolchain, GitHub free)                                                                                          | €0 on the free plan (nothing was bought); enterprise features are paid — plan limits were not checked in detail        | —                                             |
| Who can change it         | needs a developer (TS/React)                                                                                                     | a power user could change labels and layout; the rules still need JavaScript                                           | —                                             |

## Recommendation for this feature

**Code-based.** Both versions pass the same 12 cases, so correctness alone does not decide. The deciding evidence is:

1. **The feature belongs to an existing product.** Links must be stored with the task, travel through import and export,
   and be opened through the Windows shell. Only the code version does this for real; the low-code version had to simulate persistence.
2. **"Low-code" still needed 78 lines of JavaScript** for the rules. The visual builder saved no logic work; it only replaced the form markup.
3. **Debugging and change cost were higher in low-code.** It took ≈21.7 vs ≈13.3 minutes in total. That includes one platform defect
   (invalid generated code for a column named `#`) and two review fixes that had to be ported by hand.
4. **Verifiability:** the code version is reviewed as a diff and has 38 feature tests in CI. The low-code version needed an
   external parity script and a slow, sometimes failing public page load to be tested at all.

The low-code approach is still a good fit for a **throw-away prototype or internal admin form**, where a non-developer
needs to adjust the layout and where nothing has to be stored with the main product's data.
