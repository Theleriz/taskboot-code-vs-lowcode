import { type LinkError, MAX_LABEL_LENGTH, MAX_URL_LENGTH } from '../../data/linkRules.ts';

/** User-facing output for the link rules R1–R7 (docs/assignment-06/requirements.md). */
export const LINK_ERROR_MESSAGES: Record<LinkError, string> = {
  empty: 'Введите адрес ссылки',
  invalid: 'Введите корректный адрес, например https://example.com',
  scheme: 'Разрешены только адреса http:// и https://',
  credentials: 'Адрес не должен содержать логин или пароль',
  too_long: `Адрес длиннее ${MAX_URL_LENGTH} символов`,
  label_too_long: `Подпись длиннее ${MAX_LABEL_LENGTH} символов`,
  duplicate: 'Эта ссылка уже добавлена к задаче',
};
