import type { APIRoute, GetStaticPaths } from 'astro';
import { markdownResponse, postMarkdown } from '../../../lib/agent-markdown';
import { type Post, postPaths } from '../../../lib/posts';
import { siteOrigin } from '../../../lib/site';

export const getStaticPaths = (() => postPaths()) satisfies GetStaticPaths;

export const GET: APIRoute<{ post: Post }> = ({ site, props }) =>
  markdownResponse(postMarkdown(siteOrigin(site), props.post));
