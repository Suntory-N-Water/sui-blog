const ja = {
  lightTheme: 'ライトテーマに切り替え',
  darkTheme: 'ダークテーマに切り替え',
  searching: '検索しています',
  noResults: '一致する記事がありません',
  searchFailed: '検索できませんでした',
  codeCopied: 'コピーしました',
  copyCode: 'コードをコピー',
  linkCopied: 'リンクをコピーしました',
  linkCopyFailed: 'コピーできませんでした。アドレスバーから URL をコピーしてください',
} as const;

const en = {
  lightTheme: 'Switch to light theme',
  darkTheme: 'Switch to dark theme',
  searching: 'Searching',
  noResults: 'No matching posts',
  searchFailed: 'Search failed',
  codeCopied: 'Copied',
  copyCode: 'Copy code',
  linkCopied: 'Link copied',
  linkCopyFailed: 'Could not copy. Please copy the URL from the address bar',
} as const satisfies Record<keyof typeof ja, string>;

export const clientMessages = document.documentElement.lang === 'en' ? en : ja;
