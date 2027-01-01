import createMiddleware from 'next-intl/middleware';
import { NextResponse, type NextRequest } from 'next/server';
import { defaultLocalePath } from './i18n/default-locale-path';
import { routing } from './i18n/routing';

const handleLocale = createMiddleware(routing);

export default function proxy(request: NextRequest) {
  const target = defaultLocalePath(request.nextUrl.pathname);
  if (!target) return handleLocale(request);
  const url = request.nextUrl.clone();
  url.pathname = target;
  return NextResponse.redirect(url, 308);
}

export const config = {
  // Match all pathnames except for
  // - …/_next (Next.js internals)
  // - …/api (Next.js API routes)
  // - …/*.* (files with an extension, e.g. favicon.ico)
  // - Next.js metadata routes (apple-icon, icon, manifest, robots, sitemap, opengraph-image, twitter-image)
  matcher: ['/((?!api|_next|apple-icon|icon|manifest|robots|sitemap|opengraph-image|twitter-image|share-image|llms\\.txt|.*\\..*).*)'],
};
