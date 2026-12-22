import { NextResponse } from 'next/server';

import { NextRequestWithAuth, withAuth } from 'next-auth/middleware';

import { isApiTokenExpired } from '@/lib/api-token';

const PRIVATE_PAGES = /^(\/auth(?!\/signin|\/signup|\/forgot-password|\/change-password))/;

export const isPrivatePath = (pathname: string) => {
  return PRIVATE_PAGES.test(pathname);
};

export default function middleware(req: NextRequestWithAuth) {
  if (isPrivatePath(req.nextUrl.pathname)) {
    return withAuth(req, {
      pages: {
        signIn: '/auth/signin',
      },
      callbacks: {
        authorized: ({ token }) => !!token && !isApiTokenExpired(token.accessTokenExpires),
      },
    });
  }

  return NextResponse.next();
}

export const config = {
  matcher: '/auth/:path*',
};
