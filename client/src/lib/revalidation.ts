import { timingSafeEqual } from 'crypto';

import type { NextApiRequest } from 'next';
import type { Session } from 'next-auth';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function hasRevalidationSecret(req: NextApiRequest) {
  const expected = process.env.SECRET_TOKEN;
  const provided = req.query.secret;
  if (!expected || typeof provided !== 'string') return false;

  const providedBuffer = Buffer.from(provided);
  const expectedBuffer = Buffer.from(expected);
  return (
    providedBuffer.length === expectedBuffer.length &&
    timingSafeEqual(providedBuffer, expectedBuffer)
  );
}

export function parseResourceId(id: NextApiRequest['query'][string]) {
  return typeof id === 'string' && UUID.test(id) ? id : null;
}

// The session `user` is the member's Funder record (see the nextauth `jwt` callback).
export function getSessionFunderId(session: Session | null) {
  return (session?.user as { id?: string } | undefined)?.id ?? null;
}
