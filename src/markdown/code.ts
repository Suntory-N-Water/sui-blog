import { renderMermaidSVGAsync } from 'beautiful-mermaid';
import { type BundledLanguage, bundledLanguagesInfo, createHighlighter } from 'shiki';
import type { Locale } from '../lib/locale';
import { escapeHtml } from './html';

const CODE_THEME = 'dark-plus';
const PLAIN_LANGUAGES = new Set(['', 'plaintext', 'plain', 'text', 'txt']);
const SUPPORTED_LANGUAGES = new Set(
  bundledLanguagesInfo.flatMap((info) => [info.id, ...(info.aliases ?? [])]),
);

const COPY_LABELS = { ja: 'コードをコピー', en: 'Copy code' } as const satisfies Record<
  Locale,
  string
>;

const copyButton = (locale: Locale) =>
  `<button type="button" class="code-copy" aria-label="${COPY_LABELS[locale]}"><svg class="code-copy-icon copy" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg><svg class="code-copy-icon done" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg></button>`;

const highlighterPromise = createHighlighter({ themes: [CODE_THEME], langs: [] });

function resolveLanguage(language: string | null | undefined): string {
  const lower = (language ?? '').toLowerCase();
  if (PLAIN_LANGUAGES.has(lower) || !SUPPORTED_LANGUAGES.has(lower)) {
    return 'text';
  }
  return lower;
}

export function isMermaid(language: string | null | undefined): boolean {
  return language?.toLowerCase() === 'mermaid';
}

function parseFilename(meta: string | null | undefined): string | null {
  const trimmed = meta?.trim();
  if (!trimmed) {
    return null;
  }
  const titleMatch: RegExpExecArray | null = /(?:^|\s)title=(?:"([^"]+)"|'([^']+)'|(\S+))/u.exec(
    trimmed,
  );
  if (titleMatch !== null) {
    return titleMatch[1] ?? titleMatch[2] ?? titleMatch[3] ?? null;
  }
  return trimmed;
}

export async function renderCodeBlock(
  code: string,
  language: string | null | undefined,
  filename: string | null | undefined,
  locale: Locale,
): Promise<string> {
  const highlighter = await highlighterPromise;
  const lang = resolveLanguage(language);
  if (lang !== 'text' && !highlighter.getLoadedLanguages().includes(lang)) {
    await highlighter.loadLanguage(lang as BundledLanguage);
  }
  const highlighted = highlighter.codeToHtml(code, { lang, theme: CODE_THEME });
  const parsedFilename = parseFilename(filename);
  const caption = parsedFilename
    ? `<figcaption class="code-block-filename">${escapeHtml(parsedFilename)}</figcaption>`
    : '';
  return `<figure class="code-block">${caption}<div class="code-block-body">${highlighted}${copyButton(locale)}</div></figure>`;
}

const MERMAID_FONT_TOKEN = '__site-font__';

const MERMAID_THEME = {
  bg: 'transparent',
  fg: 'light-dark(#162030, #dde5f0)',
  accent: 'light-dark(#003b89, #8ecfff)',
  muted: 'light-dark(#44536b, #9fadc2)',
  surface: 'light-dark(#f2f6fa, #131c2c)',
  border: 'light-dark(#dbe3ec, #22314b)',
  line: 'light-dark(#dbe3ec, #22314b)',
  font: MERMAID_FONT_TOKEN,
  transparent: true,
  padding: 8,
};

export async function renderMermaid(code: string): Promise<string> {
  try {
    const svg = (await renderMermaidSVGAsync(code, MERMAID_THEME))
      .replace(/[ \t]*@import url\('https:\/\/fonts\.googleapis\.com[^']*'\);\n?/gu, '')
      .replaceAll(`'${MERMAID_FONT_TOKEN}'`, 'var(--font-body)')
      .replaceAll("'JetBrains Mono'", 'var(--font-mono)');
    return `<figure class="mermaid-figure">${svg}</figure>`;
  } catch (error) {
    console.warn('Mermaid の図を SVG にできなかったため、元のコードを表示します。', error);
    return `<figure class="mermaid-figure"><pre class="mermaid-source">${escapeHtml(code)}</pre></figure>`;
  }
}
