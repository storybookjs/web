/** The schemes a URL in tutorial content may have */
const safeSchemes = new Set(['http:', 'https:', 'mailto:']);

/**
 * Whether a URL in tutorial content is one a reader can safely follow: an
 * `http:`, `https:` or `mailto:` URL, or a URL without a scheme (a
 * root-relative, relative or protocol-relative path, a query or a hash). Any
 * other scheme, such as `javascript:`, `data:` or `vbscript:`, is not. The
 * scheme is read as browsers read it: in any case, after leading whitespace
 * and control characters, and with tabs and line breaks removed.
 */
export function isSafeUrl(url: string): boolean {
  const withoutBreaks = url.replace(/[\t\n\r]/g, '');
  let start = 0;
  while (
    start < withoutBreaks.length &&
    withoutBreaks.charCodeAt(start) <= 0x20
  ) {
    start++;
  }
  const scheme = /^[a-z][a-z\d+.-]*:/i.exec(withoutBreaks.slice(start))?.[0];
  return scheme === undefined || safeSchemes.has(scheme.toLowerCase());
}
