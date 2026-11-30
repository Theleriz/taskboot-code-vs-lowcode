# Assignment #06 — "Attach a link to a task": code-based vs low-code

## Links

| What                                     | URL                                                                                                             |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Source code (this repository)            | https://github.com/Theleriz/taskboot-code-vs-lowcode                                                            |
| Starting version                         | tag [`baseline-2.1.0`](https://github.com/Theleriz/taskboot-code-vs-lowcode/tree/baseline-2.1.0) (first commit) |
| Code-based app, live (Vercel)            | https://taskboot-code-vs-lowcode.vercel.app/                                                                    |
| Low-code app, live (Appsmith, view-only) | https://app.appsmith.com/app/taskboot-attach-link-lowcode/page1-6b0d709490278fc74c68d86e                        |

To try the feature: add a task, click its card, and use the «Ссылки» (Links) section of the details panel.

| Document                               | Contents                                                                                                    |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| [requirements.md](requirements.md)     | Feature contract: user, problem, scope, inputs/outputs, rules R1–R7, acceptance criteria, the 12-case suite |
| [test-results.md](test-results.md)     | The common suite run on the baseline, the code-based and the low-code versions                              |
| [agentic-review.md](agentic-review.md) | AI code review log: 8 candidate findings, verification evidence, fixes                                      |
| [security.md](security.md)             | Threat model, SAST / DAST / SCA, agent and tool security, checklist                                         |
| [comparison.md](comparison.md)         | Measured comparison matrix and the recommended approach                                                     |
| [decision.md](decision.md)             | Confirmed defects, fixes, limitations, residual risks, release decision, next improvement                   |

## Architecture and workflow

```
             ┌──────────────── code-based (TaskBoot web, React + TS) ────────────────┐
user input → │ Links.tsx (output)  →  linkRules.ts (validation R1–R7)                │
 url, label  │      │ ok                                                           │
             │      └→ apply(ops.attachLink)  →  AppData (IndexedDB / data.json)    │
             │      error → LINK_ERROR_MESSAGES (linkMessages.ts) under the inputs  │
             │ import / load → normalize.ts → the same validateNewLink()            │
             └───────────────────────────────────────────────────────────────────────┘
             ┌──────────────── low-code (Appsmith Cloud, free plan) ─────────────────┐
user input → │ UrlInput, LabelInput (Input widgets) → AddButton.onClick              │
             │   {{LinkRules.attach()}} → LinkRules.check() (same rules, JSObject)   │
             │   ok → LinkRules.links (page-session state) → LinksTable.tableData    │
             │   error → ErrorText.text = {{LinkRules.messages[LinkRules.error]}}    │
             └───────────────────────────────────────────────────────────────────────┘
```

Separation in the code-based version (task 2):

| Layer              | File                                                    | Responsibility                                                    |
| ------------------ | ------------------------------------------------------- | ----------------------------------------------------------------- |
| Input validation   | `web/src/data/linkRules.ts`                             | pure `checkLinkInput()` / `validateNewLink()`, no React, no state |
| Core logic         | `web/src/state/ops.ts` → `attachLink()`                 | appends the normalized link; task unchanged on error              |
| User-facing output | `web/src/features/details/Links.tsx`, `linkMessages.ts` | form, error message, link rows (label or host)                    |

## Build and run

```bash
cd web
npm ci
npm run dev          # http://localhost:5173 — create a task, click it, use the "Ссылки" section
npm run check        # type check, lint, format check, 162 tests
npx vitest run src/data/linkRules.test.ts src/features/details/Links.test.tsx   # the feature's tests
```

The low-code app: Appsmith Cloud, app "TaskBoot Attach Link Lowcode" (public, view-only):
https://app.appsmith.com/app/taskboot-attach-link-lowcode/page1-6b0d709490278fc74c68d86e.
Its logic (JSObject `LinkRules`) and the widget bindings are listed in [comparison.md](comparison.md).

## Mocked or simulated parts (labelled as required)

- **Low-code persistence is session-only.** The Appsmith app keeps the task's links in a JSObject variable
  (`LinkRules.links`) — they reset on reload. There is no database: the free plan would need a datasource,
  and the feature contract is about validation and attaching, not storage. The sample task is fixed.
- No test result in this folder is simulated: every Pass is an observed run in a real browser (Playwright +
  Chrome) or in Vitest.
