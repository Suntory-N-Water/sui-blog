---
title: Cloudflareのcronは一番近いエッジで動くとは限らない
slug: cloudflare-cron-placement
date: 2026-12-30
draft: false
description: Cloudflareのcronで野菜の相場を取得しようとしたら522エラーになりました。cronが全く関係ないエッジで動いていたっぽいので、東京で動くfetchの中で取得するようにした備忘です。
tags:
  - CloudflareWorkers
  - Cloudflare
---

最近、Cloudflareのcronで外部のデータを取得できないことがありました。
どうやらcronが全く関係ないエッジで動いていたのが原因っぽいです。

## 野菜の相場を取得できない

個人で開発しているレシピ検索アプリで野菜の相場を知りたくて、市場の日報を毎朝9時にcronで取得するようにしていました。
ところが、522エラーで取得できないことがありました。

```text
取得に失敗しました: 522 https://www.shijou-nippo.metro.tokyo.lg.jp/SN/202612/20261226/Sei/Sei_K2.csv
```

調べたところ日報を公開しているサーバーは、日本国外からの接続に応答しません。
で、どうやらcronが日本国外のエッジで動いていて、日本国内じゃないIPアドレスから接続していたせいで、522エラーになっていました。

cronが日本国外で動くこと自体は分かっていたんですが、一番近いエッジで動くものだと思っていました。よくわからない全く関係ないエッジで動くとは思ってもいなかったですね…

[公式ドキュメント](https://developers.cloudflare.com/workers/configuration/placement/#scheduled-handlers-cron-triggers)にも、cronはCloudflareのネットワーク内の空いているマシンで動くと書いてあり勉強になりました。

## 東京で動かす

Cloudflareには、`fetch`の処理をどこで動かすか指定できる`placement`という設定があります。ただ、場所を指定できるのは`fetch`の処理だけで、cronの処理は東京を指定しても東京では動きません。

なので、cronから自分自身の`fetch`を呼び出して、相場は`fetch`の中で取得することにしました。

直す前は、cronの処理が日報のサーバーに直接接続していました。

![直す前の図。日本国外で動くcronが日報のサーバーに接続し、応答がないので522エラーになる](https://assets.blog.suise.dev/images/4196246a492a2d5a89b0.webp)

直した後は、cronの処理は`fetch`を呼び出すだけで、日報のサーバーには東京で動く`fetch`が接続します。

![直した後の図。cronがfetchを呼び出し、東京で動くfetchが日報のサーバーに接続して取得する](https://assets.blog.suise.dev/images/4247cd4112b145628201.webp)

Workersの設定ファイルの`wrangler.jsonc`には、東京の指定と、自分自身を呼び出すための`SELF`を書きます。

```jsonc wrangler.jsonc
{
  "name": "my-worker",
  "placement": { "region": "aws:ap-northeast-1" },
  "services": [{ "binding": "SELF", "service": "my-worker" }]
}
```

Workerのコードはこんな感じです。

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

`fetch`は、アプリを開いたときにも呼び出されます。そのたびに相場を取得しないよう、`REFRESH_URL`で呼び出されたときだけ相場を取得します。

![fetchがURLを確認する図。REFRESH_URLなら相場を取得し、それ以外のURLならいつもの画面を表示する](https://assets.blog.suise.dev/images/8a6e97d6118227e4c278.webp)

`REFRESH_URL`は、cronからの呼び出しを判定するために適当に決めたURLです。

これで野菜の相場をちゃんと取得できるようになりました！
