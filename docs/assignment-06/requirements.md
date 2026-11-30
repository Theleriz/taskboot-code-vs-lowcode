# Assignment #06 — Feature contract: "Attach a link to a task"

Application: **Task Tracker (TaskBoot) 2.1.0**, the web app in `web/` (Vite + React + TypeScript, UI in Russian).
All data used in this assignment is fictional sample data.

## 1. User, problem, feature and scope

The user is a student who keeps their coursework in Task Tracker: every assignment is a task card, and
the materials for it (a lecture page, a spec, a shared document) live on the web. Version 2.1.0 already
lets the user attach links to a task, but the rules are thin. Any malformed address shows the same
generic error, so the user cannot tell an empty field from a forbidden scheme. The same address can be
attached twice, and there is no limit on the length of the address or the label. Links are later opened
from the task card, so the link list is also a security boundary: an unsafe scheme such as `javascript:`
or `data:` must never be stored.

The feature is **"Attach a link to a task"**: in the task details panel the user enters an address and
an optional label and presses "Add link". The app checks the input, normalizes the address, adds the
link to the task, or explains exactly what is wrong and leaves the list unchanged.

In scope: adding a link (address + label) to one existing task, validation, normalization, duplicate
and length rules, and the error messages. Out of scope: editing and deleting links (already present),
opening links, syncing between devices, and checking whether the site exists (no network calls).
The same contract is implemented twice: in source code (TaskBoot) and in a low-code builder (Appsmith).

## 2. Inputs, outputs and rules

**Inputs**

| Input      | Type                                            | Notes                                                  |
| ---------- | ----------------------------------------------- | ------------------------------------------------------ |
| `existing` | list of the task's current links `{url, label}` | sample data: one link `https://example.org/course`     |
| `url`      | text                                            | what the user typed into "Адрес ссылки" (link address) |
| `label`    | text, optional                                  | "Подпись ссылки" (link label)                          |

**Rules** (applied in this order; the first failing rule decides the error)

| ID  | Rule                                                                              | Error code       | Message shown (RU / EN)                                                                                    |
| --- | --------------------------------------------------------------------------------- | ---------------- | ---------------------------------------------------------------------------------------------------------- |
| R1  | Address is required: after trimming it must not be empty                          | `empty`          | «Введите адрес ссылки» / Enter a link address                                                              |
| R2  | No spaces inside the address                                                      | `invalid`        | «Введите корректный адрес, например https://example.com» / Enter a valid address, e.g. https://example.com |
| R3  | If no scheme is given, `https://` is added. Only `http:` and `https:` are allowed | `scheme`         | «Разрешены только адреса http:// и https://» / Only http:// and https:// addresses are allowed             |
| R4  | The host must contain a dot or be `localhost`                                     | `invalid`        | same as R2                                                                                                 |
| R4b | No `user:password@` in the address _(added after review finding F4)_              | `credentials`    | «Адрес не должен содержать логин или пароль» / The address must not contain a login or password            |
| R5  | The normalized address is at most 2048 characters                                 | `too_long`       | «Адрес длиннее 2048 символов» / The address is longer than 2048 characters                                 |
| R6  | The label, after trimming, is at most 200 characters                              | `label_too_long` | «Подпись длиннее 200 символов» / The label is longer than 200 characters                                   |
| R7  | The normalized address is not already attached to this task                       | `duplicate`      | «Эта ссылка уже добавлена к задаче» / This link is already attached to the task                            |

**Outputs**

- Success: the link `{url: <normalized>, label: <trimmed>}` is appended to the task's list; the inputs are
  cleared; the row shows the label, or the host name (without `www.`) when the label is empty.
- Failure: the error message for the first failing rule is shown under the inputs; the list is unchanged;
  the typed values stay in the inputs so the user can correct them.

Normalization = the WHATWG URL parser's `href` (lower-case scheme and host, trailing `/` for an empty path).
"No scheme" includes `host:port` (`example.com:8080/x`, `localhost:5173`) — fixed after review finding F3.
The same rules apply to links that come from import or saved data (review finding F1).
Limitation: R5 counts the normalized (percent-encoded) address, so a non-ASCII path reaches the limit sooner.

## 3. Acceptance criteria (observable)

| AC  | Given / When / Then                                                                                                                                                                                    |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| AC1 | Given a task, when the user adds `https://kbtu.kz/schedule` with label `Schedule`, then the list gains one row "Schedule" pointing to `https://kbtu.kz/schedule` and the inputs are cleared.           |
| AC2 | When the address has no scheme (`example.com/docs`) and no label, then it is stored as `https://example.com/docs` and the row shows the host `example.com`.                                            |
| AC3 | Invalid input: when the address is blank or malformed (`   `, `not a url`), then the specific R1/R2/R4 message is shown and the list does not change.                                                  |
| AC4 | Unsafe input: when the address uses another scheme (`javascript:`, `data:`, `file:`, `ftp:`), then the R3 message is shown and nothing is stored.                                                      |
| AC5 | Boundaries: an address of exactly 2048 characters and a label of exactly 200 characters are accepted; 2049 / 201 characters are rejected with the R5 / R6 message.                                     |
| AC6 | Repeated operation: adding an address that is already attached (also when it differs only in case of the host or a missing scheme) is rejected with the R7 message, and the list still holds one copy. |

## 4. Example data and expected results — common test suite (prepared before comparing)

Each case starts from a task whose list holds the sample link `https://example.org/course` (label "Course"),
except where a case says it continues from the previous one.

| #   | Category                 | Input (url / label)                                    | Expected result                                                     |
| --- | ------------------------ | ------------------------------------------------------ | ------------------------------------------------------------------- |
| T1  | normal                   | `https://kbtu.kz/schedule` / `Schedule`                | added: `https://kbtu.kz/schedule`, label `Schedule`; 2 links        |
| T2  | normal, normalization    | `example.com/docs` / _(empty)_                         | added: `https://example.com/docs`, row shows `example.com`; 2 links |
| T3  | invalid input            | `   ` / _(empty)_                                      | error `empty`; 1 link                                               |
| T4  | invalid input            | `not a url` / _(empty)_                                | error `invalid`; 1 link                                             |
| T5  | security (unsafe scheme) | `javascript:alert(1)` / `x`                            | error `scheme`; 1 link                                              |
| T6  | security (unsafe scheme) | `data:text/html,<script>alert(1)</script>` / _(empty)_ | error `scheme`; 1 link                                              |
| T7  | boundary (max)           | 2048-char URL `https://example.com/aaa…` / 200 × `L`   | added; 2 links                                                      |
| T8  | boundary (max + 1)       | 2049-char URL / _(empty)_                              | error `too_long`; 1 link                                            |
| T9  | boundary (label + 1)     | `https://example.com/x` / 201 × `L`                    | error `label_too_long`; 1 link                                      |
| T10 | repeated operation       | `EXAMPLE.org/course` / `again`                         | error `duplicate`; 1 link                                           |
| T11 | repeated operation       | T2 twice in a row                                      | first added, second error `duplicate`; 2 links                      |
| T12 | error feedback recovery  | T4, then correct to `example.net`                      | error shown, then cleared on edit; after submit: added; 2 links     |

The 2048-character URL is `https://example.com/` (20 characters) followed by 2028 × `a`.
