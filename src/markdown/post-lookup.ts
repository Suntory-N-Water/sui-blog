import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import matter from 'gray-matter';
import type { Locale } from '../lib/locale';

type PostSummary = { title: string; iconUrl?: string };

const BLOG_DIR = join(process.cwd(), 'contents', 'blog');
const BLOG_DIRS = { ja: BLOG_DIR, en: join(BLOG_DIR, 'en') } as const satisfies Record<
  Locale,
  string
>;

const summariesByLocale = new Map<Locale, Map<string, PostSummary>>();

function loadSummaries(dir: string): Map<string, PostSummary> {
  const found = new Map<string, PostSummary>();
  for (const file of readdirSync(dir)) {
    if (!file.endsWith('.md')) {
      continue;
    }
    const { data } = matter(readFileSync(join(dir, file), 'utf8'));
    if (typeof data.slug === 'string' && typeof data.title === 'string') {
      found.set(data.slug, {
        title: data.title,
        iconUrl: typeof data.icon_url === 'string' ? data.icon_url : undefined,
      });
    }
  }
  return found;
}

export function findPost(locale: Locale, slug: string): PostSummary | undefined {
  let summaries = summariesByLocale.get(locale);
  if (!summaries) {
    summaries = loadSummaries(BLOG_DIRS[locale]);
    summariesByLocale.set(locale, summaries);
  }
  return summaries.get(slug);
}
