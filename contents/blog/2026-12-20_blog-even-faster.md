---
title: ブログをさらに爆速にするためにやったこと
slug: blog-even-faster
date: 2026-12-20
draft: false
description: ブログをさらに爆速にするためにやった、フォントの削減、ETagの有効化、ロゴと画像のWebP化、画像の独自ドメインでの配信をまとめました。
tags:
  - ブログ
  - Cloudflare
---

以前ブログをEmDashに移行しましたが、あまりの遅さに絶望して静的ビルドに戻しました。そのうえで、ブログを爆速にするためにいろいろと改良しました。
現状の数値で言うと、Lighthouseのパフォーマンス・ユーザー補助・おすすめの方法・SEOが、モバイルとパソコンの両方ですべて100点になり、とても満足しています。

![Lighthouseのモバイルの結果](https://assets.blog.suise.dev/images/da061afe164e2aaf671c.webp)

高速化のベストプラクティスは、[imozuru](https://github.com/MaryCache/imozuru)というスキルを使って調べました。imozuruは、最近いちばん多用しているスキルで個人的に結構好きです。 ~~ただ「感覚と合っていましたか？」と毎回聞いてくるのがうるさいので、そこはHooksで言うなって指示しています~~

## フォントを減らす

ブログあるあるですが、フォントを読み込むと転送量がめちゃくちゃ増えるので、最初にフォントを軽くしようと思いました。
Noto Sans JPをやめてOSに入っているフォントを使うようにしたところ、記事のHTMLは約330KBから44KBに削減できました。

## ETagを有効にする

フォントのほかに、ETagも有効にしました。ETagを有効にするときに意外と邪魔をしてきたのが、Bot Fight Modeです。

ブログのドメインを`suise.dev`に移管したので、移管先でBot Fight Modeを新しく有効にしていました。ETagを有効にしようとしているのにBot Fight Modeが邪魔をしてくるので、原因の調査に時間がかかって結構大変でした。

さらに面倒だったのは、Bot Fight Mode・JavaScript Detections・Email Obfuscationをoffにしても、ETagが付かなかったことです。最終的には、それまで知らなかった`replace_insecure_js`という設定をoffにしたら、ETagが付きました。Cloudflareはダッシュボードから簡単に設定を変えられますが、変えた設定が予期せぬ不具合の原因になるかもしれません。そこは反省しています。

## ロゴと画像を軽くする

ロゴは113KBのJPEGから984バイトのWebPに替えました。

記事の画像も101枚をWebPに変換し、独自ドメインの`assets.blog.suise.dev`から配信するようにしました。独自ドメインにしたので、画像を1年キャッシュするよう設定できます。野良の`r2.dev`からの配信ではなくなったので、ブログとしての統一感も出てとてもGood!

## 参考

- [Bot Fight Mode](https://developers.cloudflare.com/bots/get-started/bot-fight-mode/)
- [JavaScript Detections](https://developers.cloudflare.com/cloudflare-challenges/challenge-types/javascript-detections/)
- [Using ETag Headers with Cloudflare](https://developers.cloudflare.com/cache/reference/etag-headers/)
- [Public buckets](https://developers.cloudflare.com/r2/buckets/public-buckets/)
- [Using custom fonts](https://docs.astro.build/en/guides/fonts/)
