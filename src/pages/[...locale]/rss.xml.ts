import type { APIRoute, GetStaticPaths } from 'astro';
import { DEFAULT_LOCALE, type Locale, localePath } from '../../lib/locale';
import { messagesFor } from '../../lib/messages';
import { getPosts, localePaths, postPath } from '../../lib/posts';
import { SITE_TITLE, siteOrigin } from '../../lib/site';
import { escapeXml } from '../../lib/xml';

const RSS_ITEM_LIMIT = 20;

export const getStaticPaths = (() => localePaths()) satisfies GetStaticPaths;

export const GET: APIRoute<{ locale: Locale }> = async ({ site, props: { locale } }) => {
  const origin = siteOrigin(site);
  const link = locale === DEFAULT_LOCALE ? origin : `${origin}${localePath(locale, '/')}`;
  const posts = (await getPosts(locale)).slice(0, RSS_ITEM_LIMIT);

  const items = posts
    .map((post) => {
      const postUrl = `${origin}${postPath(post)}`;
      return `    <item>
      <title>${escapeXml(post.data.title)}</title>
      <link>${postUrl}</link>
      <guid isPermaLink="true">${postUrl}</guid>
      <pubDate>${post.data.date.toUTCString()}</pubDate>
      <description>${escapeXml(post.data.description)}</description>
    </item>`;
    })
    .join('\n');

  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(SITE_TITLE)}</title>
    <description>${escapeXml(messagesFor(locale).tagline)}</description>
    <link>${link}</link>
    <atom:link href="${origin}${localePath(locale, '/rss.xml')}" rel="self" type="application/rss+xml"/>
    <language>${locale}</language>
    <lastBuildDate>${(posts[0]?.data.date ?? new Date()).toUTCString()}</lastBuildDate>
${items}
  </channel>
</rss>`;

  return new Response(rss, {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
  });
};
