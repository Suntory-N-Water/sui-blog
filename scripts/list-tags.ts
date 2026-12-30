import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import matter from 'gray-matter';

const BLOG_DIR = join(import.meta.dirname, '..', 'contents', 'blog');

function printTags(dir: string): void {
  const counts = new Map<string, number>();
  for (const file of readdirSync(dir).filter((f) => f.endsWith('.md'))) {
    const { data } = matter(readFileSync(join(dir, file), 'utf8'));
    const tags: string[] = Array.isArray(data.tags) ? data.tags : [];
    for (const tag of tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }

  for (const [tag, count] of [...counts].sort(
    (a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'ja'),
  )) {
    console.log(`${count}\t${tag}`);
  }
}

printTags(BLOG_DIR);
console.log('\n英語の記事');
printTags(join(BLOG_DIR, 'en'));
