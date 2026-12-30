---
title: Cloudflare Cron Jobs Don't Necessarily Run at the Nearest Edge
slug: cloudflare-cron-placement
date: 2026-12-30
draft: false
description: I tried to fetch vegetable prices from a Cloudflare cron job and got a 522 error. The cron job seems to have been running at a completely unrelated edge, so here is a note on how I moved the work into a fetch handler that runs in Tokyo.
tags:
  - CloudflareWorkers
  - Cloudflare
---

Recently, a Cloudflare cron job of mine sometimes failed to fetch external data.
It looks like the cause was that the cron job was running at a completely unrelated edge.

## Failing to fetch vegetable prices

I wanted to know vegetable prices in a recipe search app I develop as a personal project, so I had a cron job fetch a market's daily report every morning at 9:00.
However, it sometimes failed with a 522 error. The message below says "Failed to fetch".

```text
取得に失敗しました: 522 https://www.shijou-nippo.metro.tokyo.lg.jp/SN/202612/20261226/Sei/Sei_K2.csv
```

When I looked into it, I found that the server publishing the daily report doesn't respond to connections from outside Japan.
And apparently the cron job was running at an edge outside Japan and connecting from a non-Japanese IP address, which caused the 522 error.

I did know that cron jobs can run outside Japan, but I assumed they ran at the nearest edge. I never imagined mine would run at some random, completely unrelated edge...

The [official documentation](https://developers.cloudflare.com/workers/configuration/placement/#scheduled-handlers-cron-triggers) also says that cron jobs run on underutilized machines across Cloudflare's network, so I learned something.

## Running it in Tokyo

Cloudflare has a setting called `placement` that lets you specify where your `fetch` handler runs. However, it only applies to the `fetch` handler. Even if you specify Tokyo, the cron handler won't run in Tokyo because of it.

So I decided to have the cron job call the Worker's own `fetch` handler, and to fetch the prices inside `fetch`.

Before the fix, the cron job connected directly to the report server.

![Before the fix: cron runs outside Japan and connects to the report server, which doesn't respond, resulting in a 522 error](https://assets.blog.suise.dev/images/9645697cde8e9206a157.webp)

After the fix, the cron job only calls `fetch`, and `fetch`, running in Tokyo, connects to the report server.

![After the fix: cron calls fetch, and fetch running in Tokyo connects to the report server and gets the data](https://assets.blog.suise.dev/images/a58dd76b75690cf517df.webp)

In `wrangler.jsonc`, the Workers configuration file, I specify Tokyo and add `SELF`, which lets the Worker call itself.

```jsonc wrangler.jsonc
{
  "name": "my-worker",
  "placement": { "region": "aws:ap-northeast-1" },
  "services": [{ "binding": "SELF", "service": "my-worker" }]
}
```

The Worker code looks like this.

```ts
const REFRESH_URL = 'https://cron.internal/refresh-prices';

export default {
  async scheduled(controller, env) {
    await env.SELF.fetch(REFRESH_URL, { method: 'POST' });
  },
  async fetch(request, env, ctx) {
    if (request.url === REFRESH_URL) {
      await refreshPrices(env);
      return new Response(null, { status: 204 });
    }
    return app.fetch(request, env, ctx);
  },
};
```

`fetch` is also called when someone opens the app. To avoid fetching the prices every time, it only does so when called with `REFRESH_URL`.

![fetch checks the URL: for REFRESH_URL it gets the prices, and for other URLs it shows the usual page](https://assets.blog.suise.dev/images/1bdc394a7d1288e4489a.webp)

`REFRESH_URL` is just an arbitrary URL I made up to detect calls from the cron job.

Now I can fetch the vegetable prices properly!
