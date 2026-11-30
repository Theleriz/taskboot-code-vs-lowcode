import { describe, expect, it } from 'vitest';
import { attachLink, addTask, updateLink } from '../state/ops.ts';
import { createEmptyData } from './normalize.ts';
import { checkLinkInput, MAX_URL_LENGTH, validateNewLink } from './linkRules.ts';
import { LINK_CASES, SAMPLE_LINK } from './linkRules.cases.ts';

function taskWithSample() {
  const d = createEmptyData();
  addTask(d, 'Assignment 06', 't1', 1);
  d.tasks[0]!.links.push({ id: 's', ...SAMPLE_LINK });
  return d;
}

describe('assignment #06 common suite — core logic', () => {
  it.each(LINK_CASES)('$id $title', (c) => {
    const d = taskWithSample();
    let last: ReturnType<typeof attachLink> | undefined;
    c.steps.forEach((s, i) => {
      last = attachLink(d, 't1', s.url, s.label, `n${i}`);
    });
    expect(last?.ok ? null : last?.error).toBe(c.error);
    expect(d.tasks[0]!.links.map(({ url, label }) => ({ url, label }))).toEqual(c.links);
  });
});

describe('link rules', () => {
  it.each(['ftp://files.example.com', 'file:///C:/secret.txt', 'mailto:a@example.com'])(
    'rejects the scheme of %s',
    (url) => expect(checkLinkInput(url, '')).toEqual({ ok: false, error: 'scheme' }),
  );

  it('accepts localhost and keeps the max length exactly', () => {
    expect(checkLinkInput('http://localhost:5173/', '')).toMatchObject({ ok: true });
    const max = 'https://example.com/' + 'a'.repeat(MAX_URL_LENGTH - 20);
    expect(checkLinkInput(max, '')).toMatchObject({ ok: true, url: max });
  });

  it('treats non-string input as empty', () => {
    expect(checkLinkInput(undefined, '')).toEqual({ ok: false, error: 'empty' });
    expect(checkLinkInput('https://example.com', 42)).toMatchObject({ ok: true, label: '' });
  });

  it('compares duplicates after normalization', () => {
    expect(validateNewLink('HTTPS://Example.ORG/course', '', [SAMPLE_LINK])).toEqual({
      ok: false,
      error: 'duplicate',
    });
  });

  it('lets a link be saved unchanged, but not onto another link', () => {
    const d = taskWithSample();
    attachLink(d, 't1', 'https://example.com/b', '', 'b');
    expect(updateLink(d, 't1', 's', SAMPLE_LINK.url, 'Renamed')).toMatchObject({ ok: true });
    expect(updateLink(d, 't1', 'b', SAMPLE_LINK.url, '')).toEqual({
      ok: false,
      error: 'duplicate',
    });
    expect(d.tasks[0]!.links.map((l) => l.label)).toEqual(['Renamed', '']);
  });

  it('reports a missing task without throwing', () => {
    const d = createEmptyData();
    expect(attachLink(d, 'nope', 'https://example.com', '', 'x')).toEqual({
      ok: false,
      error: 'no_task',
    });
  });
});
