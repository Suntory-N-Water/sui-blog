## 検証時の注意点

- 開発サーバーの検索は `dist/pagefind` を参照するため、記事を変更した後に検索結果を確かめるには `pnpm run build` を実行する。
- `public/_redirects` と `public/_headers` は `pnpm run dev` では適用されないため、`pnpm run preview` で確かめる。

## 記事の運用

- リポジトリに記事の画像を置かない。ユーザーが画像を貼ったら `pnpm run image <画像のパス>` を実行し、出力された URL を `![説明](URL)` で記事に書く。

## コード規約

- コード内にコメントを書かない。

## ブランチ運用

- ブランチを作らず、main にコミットして main へ push する
