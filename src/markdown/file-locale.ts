import type { Locale } from '../lib/locale';

export type MarkdownFile = { path?: string | undefined };

export function fileLocale(file: MarkdownFile): Locale {
  return /[\\/]contents[\\/]blog[\\/]en[\\/]/u.test(file.path ?? '') ? 'en' : 'ja';
}
