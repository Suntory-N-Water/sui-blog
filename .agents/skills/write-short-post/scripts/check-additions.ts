import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

type Block = {
  type: string;
  text?: string;
  content?: unknown;
  name?: string;
  input?: { questions?: { options?: { label?: string }[] }[] };
};

type Entry = {
  type?: string;
  isMeta?: boolean;
  message?: { content?: string | Block[] };
  attachment?: { type?: string; prompt?: unknown };
};

const [mode, sessionId, articlePath] = process.argv.slice(2);

if ((mode !== 'dump' && mode !== 'check') || !sessionId || (mode === 'check' && !articlePath)) {
  console.error('usage: bun check-additions.ts dump <session-id>');
  console.error('       bun check-additions.ts check <session-id> <article.md>');
  process.exit(2);
}

function findTranscriptPath(id: string): string | null {
  const projectsRoot = join(homedir(), '.claude', 'projects');
  const projectDir = process.cwd().replace(/[^A-Za-z0-9]/g, '-');
  const direct = join(projectsRoot, projectDir, `${id}.jsonl`);
  if (existsSync(direct)) return direct;
  if (!existsSync(projectsRoot)) return null;
  for (const dir of readdirSync(projectsRoot, { withFileTypes: true })) {
    if (!dir.isDirectory()) continue;
    const candidate = join(projectsRoot, dir.name, `${id}.jsonl`);
    if (existsSync(candidate)) return candidate;
  }
  return null;
}

const transcriptPath = findTranscriptPath(sessionId);

if (!transcriptPath) {
  console.error(`セッションログが見つかりません: ~/.claude/projects/*/${sessionId}.jsonl`);
  process.exit(2);
}

function textOfToolResult(content: unknown): string {
  if (typeof content === 'string') return content;
  if (Array.isArray(content)) return content.map((b: Block) => b.text ?? '').join('');
  return '';
}

function parseJsonl(filePath: string): Entry[] {
  const entries: Entry[] = [];
  for (const line of readFileSync(filePath, 'utf8').split('\n')) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    try {
      entries.push(JSON.parse(trimmed) as Entry);
    } catch {}
  }
  return entries;
}

const entries = parseJsonl(transcriptPath);

const optionLabels = new Set(
  entries.flatMap((entry) => {
    const content = entry.type === 'assistant' ? entry.message?.content : undefined;
    if (!Array.isArray(content)) return [];
    return content
      .filter((block) => block.type === 'tool_use' && block.name === 'AskUserQuestion')
      .flatMap((block) => block.input?.questions ?? [])
      .flatMap((question) => question.options ?? [])
      .flatMap((option) => (option.label ? [option.label] : []));
  }),
);

function withoutPasted(text: string): string {
  return text.replace(/<pasted_content[^>]*>[\s\S]*?<\/pasted_content[^>]*>/g, '').trim();
}

function answersOf(toolResult: string): string[] {
  if (!/have been answered|The user answered/.test(toolResult)) return [];
  return [...toolResult.matchAll(/"="([\s\S]*?)"(?=, "|\.\s|\.$|$)/g)]
    .map((m) => m[1])
    .filter((answer) => !optionLabels.has(answer));
}

function utterancesOf(entry: Entry): string[] {
  if (entry.type === 'attachment' && entry.attachment?.type === 'queued_command') {
    const prompt = entry.attachment.prompt;
    return typeof prompt === 'string' && !prompt.startsWith('<') ? [withoutPasted(prompt)] : [];
  }
  if (entry.type !== 'user' || entry.isMeta === true) return [];
  const content = entry.message?.content;
  if (typeof content === 'string') {
    const args = content.match(/<command-args>([\s\S]*?)<\/command-args>/);
    if (args) return args[1].trim() ? [withoutPasted(args[1])] : [];
    if (content.startsWith('<') || content.startsWith('[Request interrupted')) return [];
    return [withoutPasted(content)];
  }
  if (!Array.isArray(content)) return [];
  return content.flatMap((block) => {
    if (block.type === 'text' && block.text && !block.text.startsWith('[Request interrupted'))
      return [withoutPasted(block.text)];
    if (block.type === 'tool_result') return answersOf(textOfToolResult(block.content));
    return [];
  });
}

const utterances = entries.flatMap(utterancesOf).filter((u) => u);

if (utterances.length === 0) {
  console.error(
    'セッションログに利用者の発言がありません。ログへの書き込みが遅れている可能性があります。',
  );
  process.exit(2);
}

if (mode === 'dump') {
  console.log(utterances.map((u, i) => `--- 発言 ${i + 1} ---\n${u}`).join('\n\n'));
  process.exit(0);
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

const talk = normalize(utterances.join('\n'));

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
  console.log('本文の URL・数字・英数字の語は、すべて利用者の発言に含まれています。');
  process.exit(0);
}

console.log(`利用者の発言に含まれない語: ${missing.size} 件`);
for (const [token, { kind, lines }] of missing) {
  console.log(`\n[${kind}] ${token}`);
  for (const line of lines) console.log(`  ${line}`);
}
process.exit(1);
