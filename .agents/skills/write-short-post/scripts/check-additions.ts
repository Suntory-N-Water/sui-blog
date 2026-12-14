import { existsSync, readFileSync } from 'node:fs';

const [talksPath, articlePath] = process.argv.slice(2);

if (!talksPath || !articlePath) {
  console.error('usage: node check-additions.ts <talks.md> <article.md>');
  process.exit(2);
}

if (!existsSync(talksPath)) {
  console.error(`原文ファイルが見つかりません: ${talksPath}`);
  process.exit(2);
}

if (!existsSync(articlePath)) {
  console.error(`記事ファイルが見つかりません: ${articlePath}`);
  process.exit(2);
}

const rawTalk = readFileSync(talksPath, 'utf8').trim();

if (!rawTalk) {
  console.error(`原文ファイルが空です: ${talksPath}`);
  process.exit(2);
}

const normalize = (s: string) =>
  s
    .normalize('NFKC')
    .toLowerCase()
    .replace(/(?<=\d),(?=\d{3})/g, '');

function stripYamlQuotes(value: string): string {
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

function extractFrontmatterValues(frontmatter: string, keys: Set<string>): string[] {
  const lines = frontmatter.split('\n');
  const values: string[] = [];
  let activeKey: string | null = null;

  for (const line of lines) {
    const keyMatch = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (keyMatch) {
      const [, key, rest] = keyMatch;
      if (keys.has(key)) {
        if (/^[>|][+-]?$/.test(rest.trim())) {
          activeKey = key;
        } else {
          activeKey = null;
          const cleaned = stripYamlQuotes(rest);
          if (cleaned) values.push(cleaned);
        }
      } else {
        activeKey = null;
      }
      continue;
    }

    if (activeKey && /^\s+/.test(line)) {
      const trimmed = line.trim();
      if (trimmed) values.push(trimmed);
    } else if (line.trim() !== '') {
      activeKey = null;
    }
  }

  return values;
}

function bodyLinesWithoutFenceLangs(body: string): string[] {
  return body.split('\n').filter((line) => !/^\s*```/.test(line));
}

const talk = normalize(rawTalk);

const article = readFileSync(articlePath, 'utf8');
const frontmatterEnd = article.startsWith('---') ? article.indexOf('\n---', 3) : -1;
const frontmatter = frontmatterEnd > 0 ? article.slice(3, frontmatterEnd).trim() : '';
const body =
  frontmatterEnd > 0 ? article.slice(article.indexOf('\n', frontmatterEnd + 1) + 1) : article;

const checkedLines = [
  ...extractFrontmatterValues(frontmatter, new Set(['title', 'description'])),
  ...bodyLinesWithoutFenceLangs(body),
];

const patterns: [string, RegExp][] = [
  ['URL', /https?:\/\/[^\s)>\]"']+/g],
  ['数字', /\d+(?:[.,]\d+)*/g],
  ['英数字の語', /[A-Za-z][A-Za-z0-9._+#-]*[A-Za-z0-9+#]|[A-Za-z]{2,}/g],
];

const missing = new Map<string, { kind: string; lines: Set<string> }>();

for (const line of checkedLines) {
  if (!line.trim()) continue;
  const withoutUrls = line.replace(patterns[0][1], ' ');
  for (const [kind, pattern] of patterns) {
    const target = kind === 'URL' ? line : withoutUrls;
    for (const match of target.normalize('NFKC').matchAll(pattern)) {
      const token = match[0];
      if (talk.includes(normalize(token))) continue;
      const item = missing.get(token) ?? { kind, lines: new Set<string>() };
      item.lines.add(line.trim());
      missing.set(token, item);
    }
  }
}

const bodyChars = body.replace(/```[\s\S]*?```/g, '').replace(/\s/g, '').length;

console.log(`本文の文字数: ${bodyChars} 字(コードブロックと空白を除く)`);

if (missing.size === 0) {
  console.log('本文の URL・数字・英数字の語は、すべて原文ファイルに含まれています。');
  process.exit(0);
}

console.log(`原文ファイルに含まれない語: ${missing.size} 件`);
for (const [token, { kind, lines }] of missing) {
  console.log(`\n[${kind}] ${token}`);
  for (const line of lines) console.log(`  ${line}`);
}
process.exit(1);
