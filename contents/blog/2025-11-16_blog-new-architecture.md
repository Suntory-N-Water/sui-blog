---
title: ブログ記事のアーキテクチャをMDXからMarkdownへ変更しました
slug: blog-new-architecture
date: 2025-11-16
draft: false
modified_time: 2025-11-16
description: NotionとLINEメッセージングAPIを使った外出先からのブログ更新システムから、ObsidianとMarkdownベースのシンプルな管理方式へ移行した経緯を紹介します。
icon: 📔
icon_url: /icons/notebook_with_decorative_cover_flat.svg
tags:
  - Markdown
  - Notion
  - Obsidian
diagram:
  - type: hero
    date: "2025/11/16"
    title: "ブログ記事のアーキテクチャをMDXからMarkdownへ変更しました"
    subtitle: "NotionとLINEの自動化システムから、ObsidianとMarkdownのシンプル管理へ。執筆環境移行の全貌。"
  - type: problem
    variant: simple
    icon: alertTriangle
    title: "Notion自動化運用の壁"
    introText: "外出先からの更新を目指して構築したシステムでしたが、実際の運用では複数の「ズレ」が生じていました。"
    cards:
      - icon: smartphone
        title: "スマホ更新の形骸化"
        subtitle: "頻度と利便性のミスマッチ"
        description: "そもそも外出先で更新する頻度が低く、PC作業時もLINE経由の手順が足かせになりました。"
        isHighlight: false
      - icon: puzzle
        title: "ツール親和性の欠如"
        subtitle: "AI恩恵の不在"
        description: "Notion AIの使い勝手やAPIの制約に加え、Claude Code等の強力な支援を得られません。"
        isHighlight: true
        accentColor: RED
      - icon: fileText
        title: "構成管理の二度手間"
        subtitle: "エディタ間の往復"
        description: "推敲や校正のために別エディタへコピペする必要があり、Notion単体での完結が困難でした。"
        isHighlight: false
  - type: transition
  - type: core_message
    variant: highlight
    icon: refreshCcw
    title: "執筆環境の再定義"
    mainMessage: "「どこでも書ける」複雑な仕組みから、「質を高めて書ける」シンプルなテキスト管理へ回帰しました。"
    comparisons:
      - icon: bot
        title: "過度な自動化"
        text: "保守コストが高く、ツールの制約に縛られるNotion構成。"
        isGood: false
      - icon: fileCode
        title: "Markdown管理"
        text: "VSCodeや生成AIの支援をフル活用できる柔軟な構成。"
        isGood: true
    coreHighlight:
      title: "学習スタイルの変化"
      text: "Obsidianによる知識管理とGitHub連携を採用し、個人の学習と執筆をシームレスに統合。"
      accentColor: GOLD
  - type: grouped_content
    title: "新環境のメリット"
    introText: "ObsidianとMarkdownファイルを中心とした管理は、多くの恩恵をもたらしました。"
    icon: layout
    sectionBgColor: muted
    groups:
      - title: "テキスト管理の強み"
        description: "ローカルファイルならではの高速な検索・置換と、Gitによる確実なバージョン管理。"
        bgColor: white
        cards:
          - title: "強力な知識リンク"
            text: "双方向リンクやグラフビューで情報の紐付けが容易。"
            isHighlight: false
          - title: "柔軟なデータ連携"
            text: "GitHub Actions等と連携しやすく拡張性が高い。"
            isHighlight: true
            accentColor: GOLD
      - title: "AIとの協働強化"
        description: "記事の本文生成ではなく、構成や体裁の品質向上にAIを活用。"
        bgColor: white
        cards:
          - title: "構成の最適化"
            text: "全体を俯瞰した構成の指摘をAIから受けやすい。"
            isHighlight: false
          - title: "品質担保"
            text: "textlint等のツールを統合し文章品質を向上。"
            isHighlight: false
  - type: action
    title: "運用から学習へ"
    mainText: "執筆環境の整備は、自分自身の学習スタイルを見つめ直す重要なプロセスでした。"
    actionStepsTitle: "これからのアクション"
    actionSteps:
      - title: "AIをパートナーに"
        description: "執筆補助としてAIを使い倒し、記事の品質を高める。"
      - title: "SEOの実践と検証"
        description: "検索流入を意識した記事作成で学習効果を最大化する。"
    pointText: "ツールに使われるのではなく、自分の学習と発信を加速させるためのシンプルな環境を選びましょう。"
    footerText: "発展途上の技術を攻略していこう"
    subFooterText: "sui Tech Blog"
    accentColor: GOLD
---

## 以前の構成と比較して

以前は外出先からでも気軽に記事を更新できるように設計していました。本ブログでも紹介しましたが、このタイミングで実装しています。

https://blog.suise.dev/posts/notion-images-put-cloudflare

たとえば、Notion でブログ記事の情報をデータベースとして管理し、LINE Messaging API に Notion のリンクを送信すると、サーバ側で MDX ファイルを自動生成してPull Requestを作成するしくみです。
これにより、スマートフォンからでもブログ記事を投稿できる環境を実現していましたが、活用するにつれて課題が見えてきます。

### そもそもスマートフォンからブログ記事を更新することがあまりない

本末転倒という言葉がありますが、そもそも高い頻度で記事を更新できていない状況で、スマートフォンから記事を書いたり文章を構成したりすることは難しい問題でした。
これは鶏が先か卵が先かのような状況です。
この実装を開始してから 1 週間後くらいには「あれ、頻度少ないし、PCからやるときに LINE からじゃないとPull Requestを発行しづらいし」で、結局あまり記事は書けませんでした。

実装当初は電車内で思いついたことをメモできたりして結構良かったのです。
しかし、自力でブログのレイアウト(リンクカードなど)を考えるときに無駄な実装をすることもあったため、ここはあまり意味がないのかなと思いました。
今後の拡張性も自分でいろいろと作る必要があるので、マークダウンで既存のシステムに乗っかった方が多分保守的に楽だなと。

### Notionと生成AIの親和性が良くなく、文章構成などで別のエディタを使うことが多い

これは随所で指摘されていますが、Notion には Notion AI という独自の AI はあるものの、なんとなく使いごこちが悪いです。
おまけに API のエンドポイントで返ってくる URL やプロパティなどの値が結構扱いづらく、感情的な違和感があったのも理由の 1 つです。
あとはシンプルに Claude Code の恩恵を得られないのが 1 番きつい。約半年弱、毎日 Claude Code と遊んでいる身からするとこれを得られないのが一番苦しい。

文章構成でも、textlint などを Notion の画面から実行することはおそらくできません。
そのため、毎回 Notion の内容を他のマークダウンファイルにコピー&ペーストするのも手間だったので、やめる決断をしました。

### 結局、VSCodeやClaude Codeのようなエディタの補助を得られる環境で執筆することが多かった

なんだかんだで元のマークダウンファイルっていうのは、やはり偉大だなでしょう。
ただのテキストファイルですからいろいろなことが簡単にできたりするんですよね。たとえば置換や検索が容易です。
Notion に対して厳しい意見になりますが、検索機能が微妙なのもあるし、何か追加するときにもいちいちプロパティを設定するのが手間だなといったところです。

## 学習スタイルの変化とObsidian

最近の私の学習形態や情報の集め方として、Obsidian を使ってマークダウンファイルベースで管理するスタイルに変化していきました。
Obsidian は、ローカルのマークダウンファイルをベースに、双方向リンクやグラフビューなど強力な知識管理機能を提供してくれます。

https://note.com/shotovim/n/n5833578984bf

正直なところを言うとまだちゃんと活用できている気がしません。
しかし知識の保管庫という観点では、テキストファイルでいろいろな情報を簡単に紐付けられる体験は結構好きなので今後も使っていきたいでしょう。
少し内容とは脱線しますが、マークダウンファイルということで GitHub で他の情報を管理しています。
GitHub Actions などのいろいろなツールとも連携がしやすいので、そこも今後は開拓していきたいなというところです。

あとは、個人だからどうにかなっているけれども、Notion には API キーの管理やセキュリティ面での懸念があるのであまり使いたくはなかったというのもあります。

生成 AI を使ったブログの作成については賛否があるでしょうが、私は記事の内容本文を全部書かせるということ以外についてはおおむね賛成です。
やはり人間が文章の体裁を整えることや全体を見て構成を指摘するといったことは、機械的にやらせた方が記事の品質が高まります。
今回のマークダウン移行に際しては、とある人のブログ構成を大いに参考にさせていただいています。

## まとめ

今回の移行は、「スマートフォンから更新できる」という当初の目的から、「生成 AI に執筆を補助してもらえる」ようにするための技術変更でした。
実際の運用を通じて、自分の執筆スタイルや学習方法を見つめ直す良い機会になりました。

スマートフォンからやるよりも、結局PCからやったほうがよいってことになった時点で、最初から設計や概念的な部分をちゃんと実装できていなかったことは反省です。

あとはシンプルに、個人のブログで SEO を実際に学んでみて検索に引っかかるようにする方が、個人の学習としては質が良いと思い、この方式を採用しています。
まずはちょっとでも困った内容を、少しずつこのシステムを使って更新できたらよいかなといったところです！

今回は以上になります。

## 参考資料

https://github.com/azukiazusa1/sapper-blog-app

https://azukiazusa.dev/

