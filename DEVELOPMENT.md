# MisStore Development Guide

**MisStore** は Misskey と [NoteDeck](https://github.com/notedeck-dev/notedeck) の拡張を
配布するストア。[store.notedeck.io](https://store.notedeck.io) から拡張を検索・
プレビューし、自分の Misskey インスタンスや NoteDeck にインストールできる。

ここ (DEVELOPMENT.md) はストアの概要と、手元で動かすための手順だけを扱う。
拡張を投稿したい人は先に [CONTRIBUTING.md](CONTRIBUTING.md) を読むと、最短の手順が分かる。

## 文書の地図

| 知りたいこと | 文書 |
|---|---|
| 拡張の投稿手順、掲載条件、レビューの流れ | [CONTRIBUTING.md](CONTRIBUTING.md) |
| ストアの概要、環境の準備、コマンド | この文書 |
| レジストリの構造、種別ごとの書式・カテゴリ・制約 | [docs/registry-format.md](docs/registry-format.md) |
| カラムクエリの原子対応表と、分子クエリの基準 | [docs/query-coverage.md](docs/query-coverage.md) |
| 拡張セット | [docs/design/extension-sets.md](docs/design/extension-sets.md) |
| NoteDeck との契約テスト | [docs/design/contract-check.md](docs/design/contract-check.md) |
| 脆弱性・悪性アイテムの報告 | [SECURITY.md](SECURITY.md) |
| セキュリティ原則 (ロック文書) | [security-principles.md](security-principles.md) |
| セキュリティの詳細仕様 | [docs/design/security.md](docs/design/security.md) |
| セキュリティ仕様へのレッドチーム記録 | [docs/design/redteam-log.md](docs/design/redteam-log.md) |
| デザインシステム | [design.md](design.md) |

## 扱う拡張

配布物はすべて**人間が読めるソースそのもの** (AiScript / JSON5 / Markdown)。
バイナリもビルド工程も無いので、入れる前に「何が入るか」を全文確認できる。

| 種別 | 何をするもの | 形式 |
|------|-------------|------|
| 🎨 **テーマ** | Misskey / NoteDeck の配色 | `theme.json5` |
| 🧩 **プラグイン** | Misskey の AiScript プラグイン (投稿補助・ノート操作など) | `plugin.is` |
| 📊 **ウィジェット** | NoteDeck の AiScript App ウィジェット | `widget.is` |
| 🔎 **クエリ** | NoteDeck のカラムフィルタ式 | `query.is` |
| 🤖 **スキル** | NoteDeck の AI に持たせるシステムプロンプト | `skill.md` |

## 使う流れ

1. [store.notedeck.io](https://store.notedeck.io) を開く。
2. 拡張を探して詳細ページでソースを確認。
3. インストール (Misskey の確認画面 / NoteDeck のカラムから)。

利用状況 (どの拡張を入れているか) は NoteDeck 側の手元で管理される。MisStore は
アカウントもログインも持たず、ユーザーのデータを一切保存しない。

## 投稿の流れ

拡張の配布は **GitHub の Pull Request** で行う (Misskey ログインは不要)。
投稿は GitHub Actions が機械的にチェックし、アカウント全権級の操作を含むものは
人間がレビューする。詳細は [CONTRIBUTING.md](CONTRIBUTING.md)。

## Tech Stack

Vue 3 + TypeScript + Vite / pnpm / Cloudflare Workers (Static Assets)

## コマンド

```bash
pnpm install
pnpm run dev       # 開発サーバー
```

| コマンド | 説明 |
|---------|------|
| `pnpm run dev` | 開発サーバー起動 |
| `pnpm run build` | 型チェック + プロダクションビルド |
| `pnpm run preview` | ビルド結果のプレビュー |
| `pnpm run typecheck` | 型チェックのみ |
| `pnpm run registry:build` | レジストリインデックスの再生成 |
| `pnpm run icons:sync` | lucide-static / simple-icons から各アイテムの `icon.svg` をコピー |
| `pnpm run i18n:lint` | UI 辞書の訳の置き去り (原文だけ更新) を検出 |
| `pnpm run contract:sync` | NoteDeck の正本から契約スナップショットを再生成 ([contract-check.md](docs/design/contract-check.md)) |
| `pnpm run contract:verify` | 配布物を契約スナップショットと照合する契約テスト |
| `pnpm run deploy` | Cloudflare Workers へデプロイ |
