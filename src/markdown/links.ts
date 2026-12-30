import { DEFAULT_LOCALE, type Locale, localePath } from '../lib/locale';

const SITE_HOSTS = new Set(['blog.suise.dev', 'suntory-n-water.com', 'www.suntory-n-water.com']);
const POST_PATH = /^(\/en)?\/(?:blog|posts)\/([^/?#]+)\/?([?#].*)?$/u;

type PostLink = { locale: Locale; slug: string; suffix: string };

function sitePath(href: string): string | null {
  if (!/^https?:\/\//u.test(href)) {
    return href;
  }
  const url = new URL(href);
  if (!SITE_HOSTS.has(url.hostname)) {
    return null;
  }
  return `${url.pathname}${url.search}${url.hash}`;
}

function matchPostPath(path: string): PostLink | null {
  const match: RegExpExecArray | null = POST_PATH.exec(path);
  if (match === null) {
    return null;
  }
  const [, prefix, slug, suffix] = match;
  if (!slug) {
    return null;
  }
  return { locale: prefix ? 'en' : DEFAULT_LOCALE, slug, suffix: suffix ?? '' };
}

export function internalPost(href: string): { locale: Locale; slug: string } | null {
  const path = sitePath(href);
  const post = path === null ? null : matchPostPath(path);
  if (post === null || post.slug === 'page' || post.slug === 'ogp') {
    return null;
  }
  return { locale: post.locale, slug: decodeURIComponent(post.slug) };
}

export function rewriteInternalHref(href: string): string {
  const path = sitePath(href);
  const post = path === null ? null : matchPostPath(path);
  if (post === null) {
    return href;
  }
  return localePath(post.locale, `/posts/${post.slug}${post.suffix}`);
}

export function isExternalHref(href: string): boolean {
  if (!/^https?:\/\//u.test(href)) {
    return false;
  }
  try {
    return !SITE_HOSTS.has(new URL(href).hostname);
  } catch {
    return false;
  }
}
