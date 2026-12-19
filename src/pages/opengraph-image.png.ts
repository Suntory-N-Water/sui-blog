import type { APIRoute } from 'astro';
import { renderSiteOgpImage } from '../lib/ogp';
import { siteOrigin } from '../lib/site';

export const GET: APIRoute = async ({ site }) => {
  const siteHost = new URL(siteOrigin(site)).host;
  const image = await renderSiteOgpImage({ siteHost });
  return new Response(image as Uint8Array<ArrayBuffer>, {
    headers: { 'Content-Type': 'image/png' },
  });
};
