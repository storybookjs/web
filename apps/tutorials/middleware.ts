import { type NextRequest, NextResponse } from 'next/server';
import {
  markdownRoute,
  prefersMarkdown,
  publicMarkdownPath,
} from './lib/markdown/negotiation';

/**
 * The URL of a path of this app, on the request's origin. Built by hand
 * because `nextUrl` would add a trailing slash to a file name such as
 * `get-started.md`.
 */
function target(request: NextRequest, pathname: string): URL {
  return new URL(`${request.nextUrl.basePath}${pathname}`, request.url);
}

/**
 * Answers a page URL with the page's Markdown when the request asks for
 * Markdown and not HTML, as the docs do in `apps/frontpage/middleware.ts`.
 *
 * This is middleware, not a rewrite in `next.config.mjs`, because of where
 * each runs on Netlify: middleware runs at the edge, before the CDN looks in
 * its cache, while the config's rewrites run in the server behind it. A
 * rewrite by `Accept` in the config is skipped whenever the cache already
 * holds the page's HTML, and the Markdown request is answered with HTML.
 *
 * A negotiated answer is not stored by the CDN, so it can never be served to
 * a browser asking for the same URL. The `.md` URLs, which the config
 * rewrites to the same routes, are cached as usual.
 */
export function middleware(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl;

  // The routes under /markdown are internal: send direct requests to the
  // public .md URL they serve
  const publicPath = publicMarkdownPath(pathname);
  if (publicPath) {
    return NextResponse.redirect(target(request, publicPath), 308);
  }

  if (!prefersMarkdown(request.headers.get('accept'))) {
    return NextResponse.next();
  }
  const route = markdownRoute(pathname);
  if (!route) return NextResponse.next();

  const response = NextResponse.rewrite(target(request, route));
  response.headers.set('CDN-Cache-Control', 'no-store');
  response.headers.set('Netlify-CDN-Cache-Control', 'no-store');
  response.headers.set('Vary', 'Accept');
  return response;
}

export const config = {
  // Page paths only: nothing under _next, and no path with a file extension
  matcher: ['/', '/((?!_next/|.*\\..*).*)'],
};
