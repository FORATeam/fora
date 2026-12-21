import { describe, expect, it } from 'vitest';

import { getSafeCallbackUrl } from './callback-url';

describe('getSafeCallbackUrl', () => {
  it.each([
    ['/auth/investments?page=2', '/auth/investments?page=2'],
    [`${window.location.origin}/auth/details`, '/auth/details'],
  ])('keeps same-origin %s', (input, expected) => {
    expect(getSafeCallbackUrl(input)).toBe(expected);
  });

  it.each([
    null,
    'javascript:alert(document.cookie)',
    'https://evil.example/login',
    '//evil.example/login',
    '/\\evil.example/login',
    `${window.location.origin}//evil.example/login`,
    '/.//evil.example/login',
  ])('falls back to the default for %s', (input) => {
    expect(getSafeCallbackUrl(input)).toBe('/auth/projects');
  });
});
