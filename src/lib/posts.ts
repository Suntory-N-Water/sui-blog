import { type CollectionEntry, getCollection } from 'astro:content';
import { DEFAULT_LOCALE, LOCALES, type Locale, localeParam, localePath } from './locale';
import { assertUniqueTagSlugs, type Tag, toTags } from './tags';

export type Post = CollectionEntry<'posts'> | CollectionEntry<'postsEn'>;

export const PER_PAGE = 10;
export const HOME_POST_LIMIT = 8;
const CHARS_PER_MINUTE_JA = 650;
const WORDS_PER_MINUTE_EN = 200;

const postsByLocale = new Map<Locale, Promise<Post[]>>();

async function loadPosts(locale: Locale): Promise<Post[]> {
  const collection = locale === 'en' ? 'postsEn' : 'posts';
  const posts: Post[] = await getCollection(
    collection,
    (post) => import.meta.env.DEV || !post.data.draft,
  );
  assertUniqueTagSlugs(posts.flatMap((post) => post.data.tags));
  return posts.sort(
    (a, b) => b.data.date.getTime() - a.data.date.getTime() || a.id.localeCompare(b.id),
  );
}

export function getPosts(locale: Locale): Promise<Post[]> {
  let posts = postsByLocale.get(locale);
  if (!posts) {
    posts = loadPosts(locale);
    postsByLocale.set(locale, posts);
  }
  return posts;
}

export async function activeLocales(): Promise<Locale[]> {
  const active: Locale[] = [];
  for (const locale of LOCALES) {
    if (locale === DEFAULT_LOCALE || import.meta.env.DEV || (await getPosts(locale)).length > 0) {
      active.push(locale);
    }
  }
  return active;
}

export async function localePaths() {
  return (await activeLocales()).map((locale) => ({
    params: { locale: localeParam(locale) },
    props: { locale },
  }));
}

export async function postPaths() {
  const byLocale = await Promise.all(
    LOCALES.map(async (locale) =>
      (await getPosts(locale)).map((post) => ({
        params: { locale: localeParam(locale), slug: post.id },
        props: { post },
      })),
    ),
  );
  return byLocale.flat();
}

async function localesWhere(matches: (post: Post) => boolean): Promise<Locale[]> {
  const found: Locale[] = [];
  for (const locale of LOCALES) {
    if ((await getPosts(locale)).some(matches)) {
      found.push(locale);
    }
  }
  return found;
}

export function postLocales(id: string): Promise<Locale[]> {
  return localesWhere((post) => post.id === id);
}

export function tagLocales(slug: string): Promise<Locale[]> {
  return localesWhere((post) => postTags(post).some((tag) => tag.slug === slug));
}

export function postLocale(post: Post): Locale {
  return post.collection === 'postsEn' ? 'en' : 'ja';
}

export function postTags(post: Post): Tag[] {
  return toTags(post.data.tags);
}

export function updatedAt(post: Post): Date {
  return post.data.modified_time ?? post.data.date;
}

export function postPath(post: Post): string {
  return localePath(postLocale(post), `/posts/${post.id}`);
}

export type TagSummary = Tag & { count: number };

export function summarizeTags(posts: Post[]): TagSummary[] {
  const summaries = new Map<string, TagSummary>();
  for (const post of posts) {
    for (const tag of postTags(post)) {
      const summary = summaries.get(tag.slug) ?? { ...tag, count: 0 };
      summary.count += 1;
      summaries.set(tag.slug, summary);
    }
  }
  return [...summaries.values()].sort(
    (a, b) => b.count - a.count || a.label.localeCompare(b.label, 'ja'),
  );
}

export function readingMinutes(post: Post): number {
  const readableText = (post.body ?? '')
    .replace(/<details>[\s\S]*?<\/details>/gu, '')
    .replace(/```[\s\S]*?```/gu, '')
    .replace(/`[^`]+`/gu, '')
    .replace(/\[([^\]]*)\]\([^)]+\)/gu, '$1')
    .replace(/<[^>]+>/gu, '')
    .replace(/^\[\^[^\]]+\]:.*$/gmu, '')
    .replace(/\[\^[^\]]+\]/gu, '')
    .replace(/^#+\s*/gmu, '')
    .replace(/\n{2,}/gu, '\n')
    .trim();
  const minutes =
    postLocale(post) === 'en'
      ? readableText.split(/\s+/u).length / WORDS_PER_MINUTE_EN
      : readableText.length / CHARS_PER_MINUTE_JA;
  return Math.max(1, Math.round(minutes));
}

export function relatedPosts(current: Post, posts: Post[], count: number): Post[] {
  const documentFrequency = new Map<string, number>();
  for (const post of posts) {
    for (const tag of new Set(post.data.tags)) {
      documentFrequency.set(tag, (documentFrequency.get(tag) ?? 0) + 1);
    }
  }

  const weightsOf = (tags: string[]) => {
    const weights = new Map<string, number>();
    for (const tag of new Set(tags)) {
      const df = documentFrequency.get(tag) ?? 0;
      weights.set(tag, Math.log((posts.length + 1) / (df + 1)) + 1);
    }
    const norm = Math.hypot(...weights.values());
    if (norm > 0) {
      for (const [tag, weight] of weights) {
        weights.set(tag, weight / norm);
      }
    }
    return weights;
  };

  const currentWeights = weightsOf(current.data.tags);
  return posts
    .filter((post) => post.id !== current.id)
    .map((post) => {
      let similarity = 0;
      for (const [tag, weight] of weightsOf(post.data.tags)) {
        similarity += weight * (currentWeights.get(tag) ?? 0);
      }
      return { post, similarity };
    })
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, count)
    .map(({ post }) => post);
}
