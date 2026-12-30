---
title: Markdown Syntax Sample
slug: markdown-syntax-sample
date: 9999-12-31
draft: true
description: A sample post that uses all of the Markdown syntax, for checking the layout. This post is not published.
icon: 📝
icon_url: /icons/memo_flat.svg
tags:
  - Blog
---

This post is a sample for checking how things look after changing the blog layout. It goes through all of the syntax used in posts.

## Headings

### Heading 3

#### Heading 4

##### Heading 5

###### Heading 6

## Paragraphs and line breaks

This is the first paragraph. It is a little long so that you can check how wide English text runs before it wraps and how the line spacing looks. It also shows how a Japanese word such as 日本語 looks when mixed in.

This is the second paragraph. Two spaces at the end of a line  
break the line within a paragraph.

A backslash\
also breaks the line.

## Text styles

This uses **bold**, *italic*, ***bold italic***, ~~strikethrough~~, and `inline code`.

Here are an [external link](https://astro.build/) and an [internal link](/en/posts/best-trips-of-2026) in a sentence. Autolinks are written like <https://example.com>.

You can also write key input such as <kbd>Ctrl</kbd> + <kbd>C</kbd>, <mark>highlights</mark>, H<sub>2</sub>O, and x<sup>2</sup>.

## Lists

- Bullet 1
- Bullet 2
  - Nested bullet
  - Nested bullet
    - Further nested bullet
- Bullet 3

1. Numbered item 1
2. Numbered item 2
   1. Nested numbered item
   2. Nested numbered item
3. Numbered item 3

- [x] Completed task
- [ ] Incomplete task

- A list item that contains paragraphs.

  A second paragraph inside the item.

- The next item.

## Blockquotes

> A regular blockquote.
>
> The second paragraph.
>
> > A nested blockquote.

## Alerts

> [!NOTE]
> A note alert.

> [!TIP]
> A tip alert.

> [!IMPORTANT]
> An important alert.

> [!WARNING]
> A warning alert.

> [!CAUTION]
> A caution alert.

> [!NOTE]
> An alert that contains several paragraphs.
>
> The second paragraph has `inline code` and a [link](https://astro.build/).
>
> - It also has
> - a list

## Code blocks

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
A code block with no language specified.
```

```json
{
  "name": "sui-blog",
  "description": "A very long line for checking whether long lines wrap or scroll. It is a very long line. It is a very long line. It is a very long line."
}
```

## Mermaid

```mermaid
flowchart LR
  A[Write a post] --> B{draft}
  B -->|true| C[Show only on the dev server]
  B -->|false| D[Publish]
```

## Tables

| Left | Center | Right |
| :--- | :----: | ----: |
| Apple | Red | 100 |
| Banana | Yellow | 2,000 |
| Grape | Purple | 30,000 |

| Col 1 | Col 2 | Col 3 | Col 4 | Col 5 | Col 6 | Col 7 | Col 8 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Checks how a wide table looks when it overflows | `inline code` | **Bold** | [Link](https://astro.build/) | Value | Value | Value | Value |

## Images

![Lighthouse results for mobile](https://assets.blog.suise.dev/images/da061afe164e2aaf671c.webp)

![Lighthouse results for mobile](https://assets.blog.suise.dev/images/da061afe164e2aaf671c.webp "An image with a title gets a caption")

An image ![logo](/logo.webp) in a sentence.

## Link cards

A link card for an external site.

https://astro.build/

A link card for a post on this blog.

https://blog.suise.dev/en/posts/best-trips-of-2026

## Footnotes

A sentence with a footnote[^1]. And another footnote[^note].

[^1]: The first footnote.
[^note]: A named footnote.

## Collapsible sections

<details>
<summary>Click to open</summary>

The text inside the collapsible section.

```ts
console.log('A code block inside a collapsible section');
```

</details>

## Horizontal rule

The paragraph before the horizontal rule.

---

The paragraph after the horizontal rule.
