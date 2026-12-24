---
title: Cloudflare WAFに来たスキャンの実態と最近の傾向
slug: cloudflare-waf-scan-patterns
date: 2026-12-22
draft: false
description: 自分のサイトに1か月間で来たスキャンリクエストの実態と、生成AI関連の探索が増えている世の中の傾向を整理しました。よくあるスキャンのパターンを知っておくと、400系エラーの切り分けもしやすくなります。
tags:
  - Cloudflare
  - セキュリティ
---

スキャン系のリクエストは対策を入れる前にまず実態を知っておくことが大切だと考えています。
クローズドな環境でサービスを運営していると、攻撃を目にする機会がほとんどありません。そのため、スキャン系のリクエストについて知らない人も意外と多いと感じます。
いざスキャン系のリクエストが来たときに慌てず正しく理解できるよう、[先日公開したCloudflare関連の記事](/posts/cloudflare-waf-scan-survey)の続きとして、自分のサイトに来たスキャンの実態と世の中の傾向を一覧で整理しました。

## 自分のサイトに来たスキャンの実態

Cloudflare WAFで1か月分のログを確認したところ、ブロックしたログは7,128件ありました。そのうち7,010件は`.php`、`/wp-admin`、`/wp-login`を対象にしたカスタムルールによるもので、具体的には`/index.php`、`/xmlrpc.php`、`/wp-admin/install.php`、`/wp-config.php.bak`のようなPHP関連のリクエストが多発していました。Cloudflareマネージドルールによるブロックは114件で、そのうちReactのRCE(`CVE-2025-55182`)が94件を占めていました。

一方で、WAFを通過して404になったリクエストは約39,710件ありました。
正常系の2,780件を対象外としたとき、次のようなリクエストが多かったです。

| 種類 | 推定件数(パス種類数) | 主なパス |
| --- | ---: | --- |
| 認証情報・環境変数 | 約14,970件(393種類) | `/.env`、`/.env.backup`、`/.env.yaml`、`/.env.development`、`/.env.local`、`/wp/.env`、`/.env.production.local`、`/.env.docker`、`/.config/anthropic/credentials/default.json`、`/.env.anthropic`、`/.anthropic/config.json`、`/.pgpass`、`/secrets.json`、`/credentials.json`、`/service-account-key.json`、`/.aws/credentials`、`/.yarnrc`、`/auth.json`、`/.cargo/credentials.toml`、`/.ssh/id_dsa` |
| 設定ファイル | 約6,640件(218種類) | `/config.yaml`、`/.github/workflows/ci.yml`、`/database-config.json`、`/.vscode/settings.json`、`/config/production.json`、`/.flowconfig`、`/settings.py`、`/rollup.config.ts`、`/application.yml`、`/docker-compose.yml`、`/.elasticbeanstalk/config.yml`、`/config/parameters.yml`、`/.idea/dataSources.xml` |
| DBダンプ・バックアップ | 約1,980件(63種類) | `/dump.sql`、`/code.tar.gz`、`/.psql_history`、`/backup.tar.gz`、`/db.sql`、`/site.zip`、`/claude-code-log.com.tgz`、`/mysql.sql`、`/.node_repl_history`、`/db_backup.sql`、`/wwwroot.zip`、`/html.zip`、`/public_html.zip` |
| 管理画面・既知アプリ | 約1,690件(51種類) | `/matomo/`、`/spring`、`/debug/pprof/heap`、`/phpmyadmin4`、`/server-status`、`/private/debug`、`/admin/jobs`、`/admin/comments`、`/actuator/mappings.json`、`/wp-content/debug.log`、`/var/log/debug.log`、`/vendor/composer/installed.json`、`/_debugbar/open` |
| ソース管理 | 約860件(18種類) | `/.git/logs/HEAD`、`/.git/config`、`/.git/HEAD`、`/.git/index`、`/.hg/hgrc`、`/.git/refs/heads/master`、`/.git/refs/heads/staging`、`/.svn/wc.db`、`/.svn/entries` |

## 世の中の傾向と所感

海外のセキュリティ記事などを見ると、世の中でも似た傾向が出ています。WordPress、PHP、`.env`、`.git`、古いCVEを狙う定番のスキャンは変わらず続いており、最近は一般家庭回線を使ったボットネット(レジデンシャルプロキシ)や初見のIPからのアクセスも増えています。

過去の記事でも書きましたが、その中でも意外だったのは、少し前までは`.env`などの認証情報を狙うリクエストが来ていたのに対し、最近は生成AIのトークン情報を狙うリクエストが多い点です。
AIコーディングツールの設定ファイル(`.cursorrules`、`.cursor/rules`、`CLAUDE.md`、`.claude/settings.local.json`、`/.mcp.json`、`AGENTS.md`など)やOllamaの`/api/tags`からAPIキーや認証情報を狙う探索も急増しています。

こうした`.env`や`.git`などのパターンを事前に知っておくと、400系エラーの切り分けもしやすくなると感じました。
WAFでスキャンを事前に403でブロックできれば、オリジン(アプリ側)で404が発生しなくなります。その結果、アプリ側のログや監視に出る404からスキャン由来のノイズが減り、正規の404に気づきやすいです。
WAFを通過してオリジンに404が出た場合でも、よくあるスキャンのパターンを知っていれば、無差別スキャンか正規のエラーかを切り分けやすくなります。WAF側で弾いた分はWAFのログで完結させ、アプリ側の400系ログにスキャンを混ぜない捉え方ができそうです。
