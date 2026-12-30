import { inferRemoteSize } from 'astro/assets/utils/inferRemoteSize.js';
import type { Element, ElementContent, Root } from 'hast';
import { visit } from 'unist-util-visit';
import { fileLocale, type MarkdownFile } from './file-locale';
import { isExternalHref, rewriteInternalHref } from './links';

const FAVICON_SIZE = 16;
const IMAGE_SIZE_TIMEOUT_MS = 8000;

type ImageSize = { width: number; height: number };

const imageSizes = new Map<string, Promise<ImageSize | null>>();

function getImageSize(src: string): Promise<ImageSize | null> {
  let size = imageSizes.get(src);
  if (!size) {
    size = fetchImageSize(src);
    imageSizes.set(src, size);
  }
  return size;
}

async function fetchImageSize(src: string): Promise<ImageSize | null> {
  const timeout = new Promise<null>((resolve) => {
    setTimeout(() => resolve(null), IMAGE_SIZE_TIMEOUT_MS).unref();
  });
  const probe = inferRemoteSize(src)
    .then(({ width, height }) => (width > 0 && height > 0 ? { width, height } : null))
    .catch(() => null);
  return Promise.race([probe, timeout]);
}

async function addImageSize(image: Element): Promise<void> {
  const { src, width, height } = image.properties;
  if (typeof src !== 'string' || !/^https?:\/\//u.test(src) || width != null || height != null) {
    return;
  }
  const size = await getImageSize(src);
  if (size) {
    image.properties.width = size.width;
    image.properties.height = size.height;
  }
}

function faviconOf(href: string): Element {
  const { hostname } = new URL(href);
  return {
    type: 'element',
    tagName: 'img',
    properties: {
      className: ['link-favicon'],
      src: `https://www.google.com/s2/favicons?domain=${encodeURIComponent(hostname)}&sz=${FAVICON_SIZE * 2}`,
      width: FAVICON_SIZE,
      height: FAVICON_SIZE,
      alt: '',
      loading: 'lazy',
      decoding: 'async',
    },
    children: [],
  };
}

function isWhitespace(node: ElementContent): boolean {
  return node.type === 'text' && node.value.trim() === '';
}

function transformLink(node: Element): void {
  const href = node.properties.href;
  if (typeof href !== 'string') {
    return;
  }
  const rewritten = rewriteInternalHref(href);
  node.properties.href = rewritten;
  if (
    isExternalHref(rewritten) &&
    !node.children.some((child) => child.type === 'element' && child.tagName === 'img')
  ) {
    node.children.unshift(faviconOf(rewritten));
  }
}

function transformImageParagraph(node: Element): void {
  const children = node.children.filter((child) => !isWhitespace(child));
  const [image] = children;
  if (children.length !== 1 || image?.type !== 'element' || image.tagName !== 'img') {
    return;
  }
  image.properties.loading = 'lazy';
  image.properties.decoding = 'async';
  const title = image.properties.title;
  const caption: ElementContent[] =
    typeof title === 'string' && title !== ''
      ? [
          {
            type: 'element',
            tagName: 'figcaption',
            properties: {},
            children: [{ type: 'text', value: title }],
          },
        ]
      : [];
  delete image.properties.title;
  node.tagName = 'figure';
  node.properties = { className: ['article-image'] };
  node.children = [image, ...caption];
}

function translateFootnote(node: Element): void {
  const { className, dataFootnoteBackref } = node.properties;
  if (Array.isArray(className) && className.includes('footnotes-heading')) {
    node.children = [{ type: 'text', value: 'Footnotes' }];
  }
  if (dataFootnoteBackref !== undefined) {
    const [reference, repeat] = String(node.properties.ariaLabel).match(/\d+/gu) ?? [];
    node.properties.ariaLabel = `Back to reference ${reference}${repeat ? `-${repeat}` : ''}`;
  }
}

export function rehypeArticle() {
  return async (tree: Root, file: MarkdownFile) => {
    const locale = fileLocale(file);
    const images: Element[] = [];
    visit(tree, 'element', (node, index, parent) => {
      if (locale === 'en') {
        translateFootnote(node);
      }
      if (node.tagName === 'img') {
        images.push(node);
      }
      if (node.tagName === 'a') {
        transformLink(node);
        return;
      }
      if (node.tagName === 'p') {
        transformImageParagraph(node);
        return;
      }
      if (node.tagName === 'img' && parent?.type === 'element' && parent.tagName !== 'figure') {
        node.properties.loading = 'lazy';
        node.properties.decoding = 'async';
        return;
      }
      if (node.tagName === 'table' && parent && typeof index === 'number') {
        parent.children[index] = {
          type: 'element',
          tagName: 'div',
          properties: { className: ['article-table'] },
          children: [node],
        };
        return 'skip';
      }
      return undefined;
    });
    await Promise.all(images.map(addImageSize));
  };
}
