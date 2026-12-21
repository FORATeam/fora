// @vitest-environment node
import type { NextApiRequest, NextApiResponse } from 'next';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { auth } from '@/pages/api/auth/[...nextauth]';
import handler from '@/pages/api/revalidate/funders';

vi.mock('@/pages/api/auth/[...nextauth]', () => ({ auth: vi.fn() }));
vi.mock('hooks/funders', () => ({ fetchFunders: vi.fn() }));

const FUNDER_ID = '3f1c2a8e-5b7d-4c9e-a1f0-2d6b8e4c7a19';

const createRes = () => {
  const res = {
    status: vi.fn(() => res),
    json: vi.fn(() => res),
    send: vi.fn(() => res),
    revalidate: vi.fn(),
  };
  return res;
};

const call = async (query: NextApiRequest['query']) => {
  const res = createRes();
  await handler({ query } as NextApiRequest, res as unknown as NextApiResponse);
  return res;
};

describe('revalidate funders', () => {
  beforeEach(() => {
    vi.stubEnv('SECRET_TOKEN', 'test-secret');
  });

  it('rejects an anonymous request for a single funder', async () => {
    vi.mocked(auth).mockResolvedValue(null);

    const res = await call({ id: FUNDER_ID });

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.revalidate).not.toHaveBeenCalled();
  });

  it('lets a member revalidate their own funder page', async () => {
    vi.mocked(auth).mockResolvedValue({ user: { id: FUNDER_ID } } as never);

    const res = await call({ id: FUNDER_ID });

    expect(res.revalidate).toHaveBeenCalledWith(expect.stringMatching(`/funders/${FUNDER_ID}$`));
  });
});
