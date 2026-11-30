// Assignment #06, task 5: reproductions of the agentic-review findings (run before and after the fixes).
import { describe, expect, it } from 'vitest';
import { attachLink } from '../state/ops.ts';
import { importData } from './exchange.ts';
import { checkLinkInput } from './linkRules.ts';
import { normalizeUrl } from './url.ts';

describe('review findings', () => {
  it('F1: import keeps only links that pass R1–R7', () => {
    const long = 'https://example.com/' + 'a'.repeat(5000);
    const data = importData(
      JSON.stringify({
        schemaVersion: 1,
        tasks: [
          {
            id: 't',
            title: 'T',
            links: [
              { id: 'a', url: 'https://example.org/course', label: 'Course' },
              { id: 'b', url: 'https://EXAMPLE.org/course', label: 'dup' },
              { id: 'c', url: long, label: '' },
              { id: 'd', url: 'https://example.com/x', label: 'L'.repeat(300) },
            ],
          },
        ],
      }),
    );
    expect(data.tasks[0]!.links.map((l) => l.id)).toEqual(['a']);
  });

  it('F3: host:port without a scheme is an http(s) address', () => {
    expect(checkLinkInput('example.com:8080/docs', '')).toEqual({
      ok: true,
      url: 'https://example.com:8080/docs',
      label: '',
    });
    expect(checkLinkInput('localhost:5173', '')).toMatchObject({ ok: true });
    expect(checkLinkInput('javascript:alert(1)', '')).toEqual({ ok: false, error: 'scheme' });
  });

  it('F4: credentials in the address are rejected', () => {
    expect(checkLinkInput('https://student:Secret123@files.example.com/r', '')).toEqual({
      ok: false,
      error: 'credentials',
    });
    expect(checkLinkInput('https://kbtu.kz@evil.example/', '')).toEqual({
      ok: false,
      error: 'credentials',
    });
  });

  it('F6: normalizeUrl and checkLinkInput agree', () => {
    for (const s of ['example.com:8080', 'https://a:b@example.com', 'example.com/x', 'ftp://x.y']) {
      const c = checkLinkInput(s, '');
      expect(normalizeUrl(s)).toBe(c.ok ? c.url : null);
    }
  });

  it('F7: a missing task is not reported as an invalid address', () => {
    expect(attachLink({ tasks: [] } as never, 'gone', 'https://example.com', '', 'x')).toEqual({
      ok: false,
      error: 'no_task',
    });
  });
});
