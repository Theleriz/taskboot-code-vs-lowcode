// The common test suite of assignment #06 (docs/assignment-06/requirements.md, section 4).
// The same cases are run against the code-based app and the Appsmith app.
import type { LinkError } from './linkRules.ts';

export const SAMPLE_LINK = { url: 'https://example.org/course', label: 'Course' };

const URL_2048 = 'https://example.com/' + 'a'.repeat(2028);
const URL_2049 = URL_2048 + 'a';
const LABEL_200 = 'L'.repeat(200);
const LABEL_201 = 'L'.repeat(201);

export interface LinkCase {
  id: string;
  title: string;
  /** Submitted one after another; the task starts with SAMPLE_LINK. */
  steps: { url: string; label: string }[];
  /** Error shown after the last step, or null on success. */
  error: LinkError | null;
  /** The task's links after the last step. */
  links: { url: string; label: string }[];
}

export const LINK_CASES: LinkCase[] = [
  {
    id: 'T1',
    title: 'normal: full address, label trimmed',
    steps: [{ url: 'https://kbtu.kz/schedule', label: ' Schedule ' }],
    error: null,
    links: [SAMPLE_LINK, { url: 'https://kbtu.kz/schedule', label: 'Schedule' }],
  },
  {
    id: 'T2',
    title: 'normal: https:// added, no label',
    steps: [{ url: 'example.com/docs', label: '' }],
    error: null,
    links: [SAMPLE_LINK, { url: 'https://example.com/docs', label: '' }],
  },
  {
    id: 'T3',
    title: 'invalid: blank address',
    steps: [{ url: '   ', label: '' }],
    error: 'empty',
    links: [SAMPLE_LINK],
  },
  {
    id: 'T4',
    title: 'invalid: not an address',
    steps: [{ url: 'not a url', label: '' }],
    error: 'invalid',
    links: [SAMPLE_LINK],
  },
  {
    id: 'T5',
    title: 'security: javascript: scheme',
    steps: [{ url: 'javascript:alert(1)', label: 'x' }],
    error: 'scheme',
    links: [SAMPLE_LINK],
  },
  {
    id: 'T6',
    title: 'security: data: scheme',
    steps: [{ url: 'data:text/html,<script>alert(1)</script>', label: '' }],
    error: 'scheme',
    links: [SAMPLE_LINK],
  },
  {
    id: 'T7',
    title: 'boundary: 2048-char address, 200-char label',
    steps: [{ url: URL_2048, label: LABEL_200 }],
    error: null,
    links: [SAMPLE_LINK, { url: URL_2048, label: LABEL_200 }],
  },
  {
    id: 'T8',
    title: 'boundary: 2049-char address',
    steps: [{ url: URL_2049, label: '' }],
    error: 'too_long',
    links: [SAMPLE_LINK],
  },
  {
    id: 'T9',
    title: 'boundary: 201-char label',
    steps: [{ url: 'https://example.com/x', label: LABEL_201 }],
    error: 'label_too_long',
    links: [SAMPLE_LINK],
  },
  {
    id: 'T10',
    title: 'repeated: sample link again, other case, no scheme',
    steps: [{ url: 'EXAMPLE.org/course', label: 'again' }],
    error: 'duplicate',
    links: [SAMPLE_LINK],
  },
  {
    id: 'T11',
    title: 'repeated: the same new link twice',
    steps: [
      { url: 'example.com/docs', label: '' },
      { url: 'example.com/docs', label: '' },
    ],
    error: 'duplicate',
    links: [SAMPLE_LINK, { url: 'https://example.com/docs', label: '' }],
  },
  {
    id: 'T12',
    title: 'error feedback: wrong, then corrected',
    steps: [
      { url: 'not a url', label: '' },
      { url: 'example.net', label: '' },
    ],
    error: null,
    links: [SAMPLE_LINK, { url: 'https://example.net/', label: '' }],
  },
];
