export function getApiTokenExpiry(token: string): number | undefined {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const { exp } = JSON.parse(atob(payload));
    return typeof exp === 'number' ? exp * 1000 : undefined;
  } catch {
    return undefined;
  }
}

export function isApiTokenExpired(expiresAt: number | undefined) {
  return expiresAt !== undefined && Date.now() >= expiresAt;
}
