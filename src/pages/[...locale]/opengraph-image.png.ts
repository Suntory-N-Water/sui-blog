import type { APIRoute, GetStaticPaths } from 'astro';
import type { Locale } from '../../lib/locale';
import { messagesFor } from '../../lib/messages';
import { renderSiteOgpImage } from '../../lib/ogp';
import { localePaths } from '../../lib/posts';
import { siteOrigin } from '../../lib/site';

export const getStaticPaths = (() => localePaths()) satisfies GetStaticPaths;

export const GET: APIRoute<{ locale: Locale }> = async ({ site, props: { locale } }) => {
  const siteHost = new URL(siteOrigin(site)).host;
  const image = await renderSiteOgpImage({ siteHost, tagline: messagesFor(locale).tagline });
  return new Response(image as Uint8Array<ArrayBuffer>, {
    headers: { 'Content-Type': 'image/png' },
  });
};
