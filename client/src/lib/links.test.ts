import { describe, expect, it } from 'vitest';

import { getExternalHref, getMailtoHref } from './links';

describe('getExternalHref', () => {
  it.each(['https://example.org/about', 'http://example.org'])('keeps %s', (url) => {
    expect(getExternalHref(url)).toBe(url);
  });

  it.each([
    null,
    '',
    'javascript:alert(1)',
    'data:text/html,<script>alert(1)</script>',
    'www.example.org',
  ])('drops %s', (url) => {
    expect(getExternalHref(url)).toBeUndefined();
  });
});

describe('getMailtoHref', () => {
  it('keeps query characters in the address and subject out of the mailto parameters', () => {
    expect(getMailtoHref('a@b.org?bcc=c@d.org', 'Hi A & B')).toBe(
      'mailto:a@b.org%3Fbcc%3Dc@d.org?subject=Hi%20A%20%26%20B',
    );
  });
});
