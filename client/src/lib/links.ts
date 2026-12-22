// Websites come from user-submitted profiles; only http(s) links are rendered.
export function getExternalHref(url?: string | null) {
  if (!url) return undefined;

  try {
    const { protocol } = new URL(url);
    return protocol === 'http:' || protocol === 'https:' ? url : undefined;
  } catch {
    return undefined;
  }
}

export function getMailtoHref(email: string, subject?: string) {
  const to = encodeURIComponent(email).replace(/%40/g, '@');
  return subject ? `mailto:${to}?subject=${encodeURIComponent(subject)}` : `mailto:${to}`;
}
