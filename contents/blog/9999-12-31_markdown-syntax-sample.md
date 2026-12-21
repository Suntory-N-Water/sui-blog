---
title: Markdown記法のサンプル
slug: markdown-syntax-sample
date: 9999-12-31
draft: true
description: レイアウトを確かめるための、Markdown記法をひととおり使ったサンプル記事です。この記事は公開しません。
icon: 📝
icon_url: /icons/memo_flat.svg
tags:
  - ブログ
---

この記事は、ブログのレイアウトを変えたときに表示を確かめるためのサンプルです。本文で使う記法をひととおり並べています。

## 見出し

### 見出し3

#### 見出し4

##### 見出し5

###### 見出し6

## 段落と改行

ひとつ目の段落です。日本語の文章がどのくらいの幅で折り返されるか、行間がどう見えるかを確かめるために、少し長めの文章を書いています。英字の Astro や TypeScript が混ざったときの見え方も確かめます。

ふたつ目の段落です。行末に空白を2つ入れると  
段落の中で改行します。

バックスラッシュでも\
改行します。

## 文字の装飾

**太字**、*斜体*、***太字の斜体***、~~打ち消し線~~、`インラインコード` を使います。

文中に [外部リンク](https://astro.build/) と [内部リンク](/posts/blog-even-faster) を置きます。自動リンクは <https://example.com> のように書きます。

<kbd>Ctrl</kbd> + <kbd>C</kbd> のようなキー入力や、<mark>ハイライト</mark>、H<sub>2</sub>O、x<sup>2</sup> も書けます。

## リスト

- 箇条書き1
- 箇条書き2
  - 入れ子の箇条書き
  - 入れ子の箇条書き
    - さらに入れ子の箇条書き
- 箇条書き3

1. 番号付きリスト1
2. 番号付きリスト2
   1. 入れ子の番号付きリスト
   2. 入れ子の番号付きリスト
3. 番号付きリスト3

- [x] 完了したタスク
- [ ] 未完了のタスク

- 段落を含むリストの項目です。

  項目の中に2つ目の段落を書きます。

- 次の項目です。

## 引用

> 通常の引用です。
>
> 2つ目の段落です。
>
> > 入れ子の引用です。

## アラート

> [!NOTE]
> メモのアラートです。

> [!TIP]
> ヒントのアラートです。

> [!IMPORTANT]
> 重要のアラートです。

> [!WARNING]
> 警告のアラートです。

> [!CAUTION]
> 注意のアラートです。

> [!NOTE]
> 複数の段落を含むアラートです。
>
> 2つ目の段落には `インラインコード` と [リンク](https://astro.build/) を入れます。
>
> - リストも
> - 入れます

## コードブロック

```ts
type Post = {
  title: string;
  draft: boolean;
};

export function publishedPosts(posts: Post[]): Post[] {
  return posts.filter((post) => !post.draft);
}
```

```ts title="src/lib/posts.ts"
export const PER_PAGE = 10;
```

```bash
pnpm run build
```

```diff
- const draft = false;
+ const draft = true;
```

```
言語を指定しないコードブロックです。
```

```json
{
  "name": "sui-blog",
  "description": "横に長い行が折り返されるか、スクロールになるかを確かめるための、とても長い行です。とても長い行です。とても長い行です。"
}
```

## Mermaid

```mermaid
flowchart LR
  A[記事を書く] --> B{draft}
  B -->|true| C[開発サーバーだけで表示]
  B -->|false| D[公開]
```

## 表

| 左寄せ | 中央寄せ | 右寄せ |
| :----- | :------: | -----: |
| りんご | 赤 | 100 |
| バナナ | 黄 | 2,000 |
| ぶどう | 紫 | 30,000 |

| 列1 | 列2 | 列3 | 列4 | 列5 | 列6 | 列7 | 列8 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 横に長い表がはみ出したときの見え方を確かめます | `inline code` | **太字** | [リンク](https://astro.build/) | 値 | 値 | 値 | 値 |

## 画像

![Lighthouseのモバイルの結果](https://assets.blog.suise.dev/images/da061afe164e2aaf671c.webp)

![Lighthouseのモバイルの結果](https://assets.blog.suise.dev/images/da061afe164e2aaf671c.webp "タイトル付きの画像はキャプションになります")

文中の画像 ![ロゴ](/logo.webp) です。

## リンクカード

外部サイトのリンクカードです。

https://astro.build/

ブログ内の記事のリンクカードです。

https://blog.suise.dev/posts/blog-even-faster

## 脚注

脚注を付けた文です[^1]。もうひとつ脚注を付けます[^note]。

[^1]: ひとつ目の脚注です。
[^note]: 名前を付けた脚注です。

## 折りたたみ

<details>
<summary>クリックすると開きます</summary>

折りたたみの中の本文です。

```ts
console.log('折りたたみの中のコードブロック');
```

</details>

## 水平線

水平線の前の段落です。

---

水平線の後の段落です。
