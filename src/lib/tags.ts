import tagSlugs from '../../contents/tags.json';

const TAG_SLUGS: Record<string, string> = tagSlugs;

const SLUG_FORMAT = /^[a-z0-9]+(?:-[a-z0-9]+)*$/u;

export function tagSlug(name: string): string {
  const slug =
    TAG_SLUGS[name] ??
    name
      .trim()
      .toLowerCase()
      .replace(/\./gu, '')
      .replace(/[\s/_]+/gu, '-')
      .replace(/-+/gu, '-')
      .replace(/^-|-$/gu, '');
  if (!SLUG_FORMAT.test(slug)) {
    throw new Error(
      `タグ「${name}」の URL に使うスラッグ「${slug}」が、小文字英数字とハイフンの形になっていません。contents/tags.json に "${name}": "hoge-fuga" の形で登録してください。`,
    );
  }
  return slug;
}

export type Tag = { slug: string; label: string };

export function toTags(names: string[]): Tag[] {
  return names.map((label) => ({ slug: tagSlug(label), label }));
}

export function assertUniqueTagSlugs(names: Iterable<string>): void {
  const labelBySlug = new Map<string, string>();
  for (const name of names) {
    const slug = tagSlug(name);
    const other = labelBySlug.get(slug);
    if (other !== undefined && other !== name) {
      throw new Error(
        `タグ「${other}」と「${name}」が同じスラッグ「${slug}」になります。どちらかのタグ名に揃えてください。`,
      );
    }
    labelBySlug.set(slug, name);
  }
}
