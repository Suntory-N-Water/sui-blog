import type { APIRoute } from 'astro';
import { escapeXml } from '../lib/xml';
import { type Locale, localePath } from '../lib/locale';
import {
  activeLocales,
  getPosts,
  PER_PAGE,
  postPath,
  summarizeTags,
  updatedAt,
} from '../lib/posts';
import { siteOrigin } from '../lib/site';

type SitemapEntry = {
  path: string;
  lastmod?: Date;
  changefreq: string;
  priority: string;
};

async function entriesFor(locale: Locale): Promise<SitemapEntry[]> {
  const posts = await getPosts(locale);
  const newest = posts[0]?.data.date;
  const totalPages = Math.ceil(posts.length / PER_PAGE);

  return [
    { path: localePath(locale, '/'), lastmod: newest, changefreq: 'daily', priority: '1.0' },
    { path: localePath(locale, '/posts'), lastmod: newest, changefreq: 'daily', priority: '0.9' },
    ...Array.from({ length: Math.max(0, totalPages - 1) }, (_, i) => ({
      path: localePath(locale, `/posts/page/${i + 2}`),
      changefreq: 'weekly',
      priority: '0.4',
    })),
    { path: localePath(locale, '/tags'), lastmod: newest, changefreq: 'weekly', priority: '0.6' },
    ...posts.map((post) => ({
      path: postPath(post),
      lastmod: updatedAt(post),
      changefreq: 'monthly',
      priority: '0.8',
    })),
    ...summarizeTags(posts).map((tag) => ({
      path: localePath(locale, `/tags/${tag.slug}`),
      changefreq: 'weekly',
      priority: '0.5',
    })),
  ];
}

export const GET: APIRoute = async ({ site }) => {
  const origin = siteOrigin(site);
  const entries = (await Promise.all((await activeLocales()).map(entriesFor))).flat();

  const urls = entries
    .map(({ path, lastmod, changefreq, priority }) => {
      const loc = escapeXml(`${origin}${encodeURI(path)}`);
      const lastmodTag = lastmod ? `\n    <lastmod>${lastmod.toISOString()}</lastmod>` : '';
      return `  <url>
    <loc>${loc}</loc>${lastmodTag}
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
