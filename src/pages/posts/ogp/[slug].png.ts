import type { APIRoute, GetStaticPaths } from 'astro';
import { iconDataUrl } from '../../../lib/icons';
import { renderOgpImage } from '../../../lib/ogp';
import { getPosts, type Post, postTags } from '../../../lib/posts';
import { siteOrigin } from '../../../lib/site';

export const getStaticPaths = (async () =>
  (await getPosts()).map((post) => ({
    params: { slug: post.id },
    props: { post },
  }))) satisfies GetStaticPaths;

export const GET: APIRoute<{ post: Post }> = async ({ props: { post }, site }) => {
  const siteHost = new URL(siteOrigin(site)).host;
  const image = await renderOgpImage({
    title: post.data.title,
    tags: postTags(post).map((tag) => tag.label),
    iconDataUrl: iconDataUrl(post.data.icon_url),
    siteHost,
  });
  return new Response(image as Uint8Array<ArrayBuffer>, {
    headers: { 'Content-Type': 'image/png' },
  });
};
