# Common test suite — results (task 4)

The 12 cases were written in [requirements.md](requirements.md) §4 before either version was compared.
All three runs use the same Playwright script logic (real Chrome, a new browser profile per case):
it creates a task, attaches the sample link `https://example.org/course` ("Course"), submits the case's steps,
then reads the error text, the rendered link rows and the address input.

A case passes only if **all three** match: the exact error message (or none), the exact rows
(URL + shown text), and the input (kept on error, cleared on success). No simulated response is counted.

| #   | Category                    | Expected                                              | Baseline v2.1.0 (observed)                   | Code-based (observed)                                   | Low-code Appsmith (observed)      |
| --- | --------------------------- | ----------------------------------------------------- | -------------------------------------------- | ------------------------------------------------------- | --------------------------------- |
| T1  | normal                      | added, label `Schedule`; 2 links                      | added; 2 — **Pass**                          | added; 2 — **Pass**                                     | added; 2 — **Pass**               |
| T2  | normal, `https://` added    | added `https://example.com/docs`, shown `example.com` | added; 2 — **Pass**                          | added; 2 — **Pass**                                     | added; 2 — **Pass**               |
| T3  | invalid: blank              | `empty` message; 1 link                               | generic "invalid" message — **Fail**         | «Введите адрес ссылки» — **Pass**                       | «Введите адрес ссылки» — **Pass** |
| T4  | invalid: `not a url`        | `invalid` message; 1 link                             | «Введите корректный адрес…» — **Pass**       | same — **Pass**                                         | same — **Pass**                   |
| T5  | unsafe `javascript:`        | `scheme` message; 1 link                              | generic message — **Fail**                   | «Разрешены только адреса http:// и https://» — **Pass** | same — **Pass**                   |
| T6  | unsafe `data:`              | `scheme` message; 1 link                              | generic message — **Fail**                   | same as T5 — **Pass**                                   | same — **Pass**                   |
| T7  | boundary 2048 / 200         | added; 2 links                                        | added — **Pass**                             | added — **Pass**                                        | added — **Pass**                  |
| T8  | boundary 2049               | `too_long`; 1 link                                    | **added** (2 links) — **Fail**               | «Адрес длиннее 2048 символов» — **Pass**                | same — **Pass**                   |
| T9  | label 201                   | `label_too_long`; 1 link                              | input truncated to 200, **added** — **Fail** | «Подпись длиннее 200 символов» — **Pass**               | same — **Pass**                   |
| T10 | repeat (case/scheme differ) | `duplicate`; 1 link                                   | **duplicate added** — **Fail**               | «Эта ссылка уже добавлена к задаче» — **Pass**          | same — **Pass**                   |
| T11 | same link twice             | 2nd `duplicate`; 2 links                              | **3 links** — **Fail**                       | duplicate message; 2 — **Pass**                         | same — **Pass**                   |
| T12 | error then corrected        | added `https://example.net/`; 2 links                 | added — **Pass**                             | added — **Pass**                                        | added — **Pass**                  |
|     | **Total**                   |                                                       | **5 / 12**                                   | **12 / 12**                                             | **12 / 12**                       |

The same suite was also run against the production deployment on Vercel (https://taskboot-code-vs-lowcode.vercel.app/): **12 / 12** (`vercel-ui-check.json`).

Raw data: `baseline-ui-check.json`, `code-ui-check.json`, `lowcode-ui-check.json`; screenshots
`baseline-T*.png`, `code-T*.png`, `lowcode-T*.png` (submission evidence folder).

**Observed difference not covered by a case.** In the code-based form the error disappears as soon as the user
edits an input (asserted in `Links.test.tsx`, "T12 shows the error first and clears it when the address is edited").
In Appsmith the error stays until the next click on "Добавить ссылку", because `LinkRules.error` changes
only in `attach()` / `reset()`. Clearing it on edit would need an `onTextChanged` action on both inputs.

## Automated tests in the code-based version

| Suite                                                                                              | Tests | Result                                    |
| -------------------------------------------------------------------------------------------------- | ----- | ----------------------------------------- |
| Whole web app before the feature (baseline)                                                        | 123   | 123 passed                                |
| Whole web app after the feature and the review fixes                                               | 162   | 162 passed                                |
| `linkRules.test.ts` — the 12 cases through `attachLink()` + rule unit tests                        | 19    | passed                                    |
| `Links.test.tsx` — the 12 cases through the real React UI (jsdom) + T12 detail + unsafe-href check | 14    | passed                                    |
| `review.repro.test.ts` — reproductions of review findings F1, F3, F4, F6, F7                       | 5     | 4 failed before the fixes, 5 passed after |

The low-code logic has its own parity check (`lowcode/appsmith/parity.test.mjs`, Node), which runs the 12 cases and
the F3/F4 rules against the exact JSObject source pasted into Appsmith.
