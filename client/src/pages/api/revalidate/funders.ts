import type { NextApiRequest, NextApiResponse } from 'next';

import { fetchFunders } from 'hooks/funders';

import { getSessionFunderId, hasRevalidationSecret, parseResourceId } from '@/lib/revalidation';
import { auth } from '@/pages/api/auth/[...nextauth]';

async function handler(req: NextApiRequest, res: NextApiResponse) {
  const hasSecret = hasRevalidationSecret(req);

  // Revalidate all pages
  if (!req.query.id) {
    if (!hasSecret) {
      return res.status(401).json({ message: 'Invalid token' });
    }

    try {
      // fetch all funders
      const { data } = await fetchFunders({
        disablePagination: true,
      });

      // revalidate each funder
      data.forEach(async (funder) => {
        await res.revalidate(`/funders/${funder.id}`);
      });

      return res.json({ revalidated: true });
    } catch (err) {
      // If there was an error, Next.js will continue
      // to show the last successfully generated page
      console.error(err);
      return res.status(500).send('Error revalidating');
    }
  }

  const id = parseResourceId(req.query.id);
  if (!id) {
    return res.status(400).json({ message: 'Invalid id' });
  }

  if (!hasSecret && getSessionFunderId(await auth(req, res)) !== id) {
    return res.status(401).json({ message: 'Invalid token' });
  }

  try {
    // this should be the actual path not a rewritten path
    // e.g. for "/funders/[slug]" this should be "/funders/post-1"
    await res.revalidate(`${process.env.NEXT_PUBLIC_BASE_PATH}/funders/${id}`);
    return res.json({ revalidated: true });
  } catch (err) {
    // If there was an error, Next.js will continue
    // to show the last successfully generated page
    console.error(err);
    return res.status(500).send('Error revalidating');
  }
}

export default handler;
