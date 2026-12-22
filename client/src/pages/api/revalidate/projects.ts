import type { NextApiRequest, NextApiResponse } from 'next';

import { fetchProjects } from 'hooks/projects';

import { hasRevalidationSecret, parseResourceId } from '@/lib/revalidation';
import { auth } from '@/pages/api/auth/[...nextauth]';
import API from '@/services/api';

// The members endpoint only returns projects owned by the signed-in member
async function isProjectOwner(req: NextApiRequest, res: NextApiResponse, id: string) {
  const session = await auth(req, res);
  if (!session?.accessToken) return false;

  try {
    await API.request({
      method: 'GET',
      url: `/members/projects/${encodeURIComponent(id)}`,
      headers: { Authorization: `Bearer ${session.accessToken}` },
    });
    return true;
  } catch {
    return false;
  }
}

async function handler(req: NextApiRequest, res: NextApiResponse) {
  const hasSecret = hasRevalidationSecret(req);

  // Revalidate all pages
  if (!req.query.id) {
    if (!hasSecret) {
      return res.status(401).json({ message: 'Invalid token' });
    }

    try {
      // fetch all projects
      const { data } = await fetchProjects({
        disablePagination: true,
      });

      // revalidate each project
      data.forEach(async (project) => {
        await res.revalidate(`${process.env.NEXT_PUBLIC_BASE_PATH}/projects/${project.id}`);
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

  if (!hasSecret && !(await isProjectOwner(req, res, id))) {
    return res.status(401).json({ message: 'Invalid token' });
  }

  try {
    // this should be the actual path not a rewritten path
    // e.g. for "/projects/[slug]" this should be "/projects/post-1"
    await res.revalidate(`/projects/${id}`);
    return res.json({ revalidated: true });
  } catch (err) {
    // If there was an error, Next.js will continue
    // to show the last successfully generated page
    console.error(err);
    return res.status(500).send('Error revalidating');
  }
}

export default handler;
