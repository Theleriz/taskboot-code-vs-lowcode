import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from '../../App.tsx';
import { LINK_CASES, SAMPLE_LINK } from '../../data/linkRules.cases.ts';
import { createEnvironment } from '../../platform/platform.ts';
import { hostOf } from '../../ui/format.ts';
import { LINK_ERROR_MESSAGES } from './linkMessages.ts';

beforeEach(() => localStorage.clear());

/** Opens a new task's details and attaches the sample link through the UI. */
async function openTaskWithSample() {
  const user = userEvent.setup();
  render(<App env={createEnvironment(window)} />);
  await user.type(await screen.findByLabelText('Заголовок новой задачи'), 'Assignment 06{Enter}');
  await user.click(screen.getByText('Assignment 06'));
  const dialog = screen.getByRole('dialog', { name: 'Детали задачи' });
  const forms = () => within(dialog).getAllByLabelText('Адрес ссылки');
  const submit = (url: string, label: string) => {
    const urlInput = forms().at(-1)!;
    const form = urlInput.closest('form')!;
    // fireEvent.change: typing a 2049-character address key by key is too slow for jsdom.
    fireEvent.change(urlInput, { target: { value: url } });
    fireEvent.change(within(form).getByLabelText('Подпись ссылки'), { target: { value: label } });
    fireEvent.submit(form);
  };
  submit(SAMPLE_LINK.url, SAMPLE_LINK.label);
  const rows = () =>
    within(dialog)
      .queryAllByRole('link')
      .map((a) => ({
        href: a.getAttribute('href'),
        shown: a.querySelector('.link-label')?.textContent,
      }));
  return { dialog, submit, rows, forms };
}

describe('assignment #06 common suite — code-based UI', () => {
  it.each(LINK_CASES)('$id $title', async (c) => {
    const { dialog, submit, rows, forms } = await openTaskWithSample();
    c.steps.forEach((s) => submit(s.url, s.label));

    const alert = within(dialog).queryByRole('alert');
    if (c.error) {
      expect(alert).toHaveTextContent(LINK_ERROR_MESSAGES[c.error]);
      // The typed address stays in the input for correction.
      expect(forms().at(-1)).toHaveValue(c.steps.at(-1)!.url);
    } else {
      expect(alert).toBeNull();
      expect(forms().at(-1)).toHaveValue('');
    }
    expect(rows()).toEqual(c.links.map((l) => ({ href: l.url, shown: l.label || hostOf(l.url) })));
  });

  it('T12 shows the error first and clears it when the address is edited', async () => {
    const { dialog, submit, forms } = await openTaskWithSample();
    submit('not a url', '');
    expect(within(dialog).getByRole('alert')).toHaveTextContent(LINK_ERROR_MESSAGES.invalid);
    fireEvent.change(forms().at(-1)!, { target: { value: 'example.net' } });
    expect(within(dialog).queryByRole('alert')).toBeNull();
  });

  it('never renders an unsafe href', async () => {
    const { submit, rows } = await openTaskWithSample();
    submit('javascript:alert(1)', 'x');
    submit('JaVaScRiPt:alert(1)', 'x');
    submit('data:text/html,hi', 'x');
    expect(rows().every((r) => /^https?:\/\//.test(r.href ?? ''))).toBe(true);
  });
});
