import { type NextRequest, NextResponse } from 'next/server';
import { publicMarkdownPath } from './lib/markdown/internal-routes';

/**
 * The URL of a path of this app, on the request's origin. Built by hand
 * because `nextUrl` would add a trailing slash to a file name such as
 * `get-started.md`.
 */
function target(request: NextRequest, pathname: string): URL {
  return new URL(`${request.nextUrl.basePath}${pathname}`, request.url);
}

/**
 * Sends a direct request for a route under /markdown to the public .md URL
 * it serves. Those routes are internal: the config rewrites the .md URLs to
 * them.
 *
 * This app does not answer a page URL with Markdown by `Accept`. On
 * storybook.js.org that negotiation is done by the frontpage's middleware
 * (`apps/frontpage/middleware.ts`), which sends a Markdown request on to the
 * page's .md URL. This middleware does not run for requests that arrive
 * through that site's proxy, so it could not negotiate for them.
 */
export function middleware(request: NextRequest): NextResponse {
  const publicPath = publicMarkdownPath(request.nextUrl.pathname);
  if (publicPath) {
    return NextResponse.redirect(target(request, publicPath), 308);
  }
  return NextResponse.next();
}

export const config = {
  // The internal Markdown routes only
  matcher: ['/markdown/:path*'],
};
