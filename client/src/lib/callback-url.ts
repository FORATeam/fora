const DEFAULT_CALLBACK_URL = '/auth/projects';

export function getSafeCallbackUrl(callbackUrl: string | null) {
  if (!callbackUrl) return DEFAULT_CALLBACK_URL;

  try {
    const url = new URL(callbackUrl, window.location.origin);
    if (url.origin !== window.location.origin) return DEFAULT_CALLBACK_URL;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return DEFAULT_CALLBACK_URL;
  }
}
