# dsh-pdf-table

[Apache-2.0](LICENSE) · DSH Plugin

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · ローカルテキスト層抽出のみ、ネットワーク・LLM 呼び出しなし
<!-- /automd:compat -->

![dsh-pdf-table ツールカード](docs/assets/dsh-pdf-table-tool-card-2026-12-13.png)

## 概要

`dsh-pdf-table` は DeepSeek Harness 向けのローカル PDF テキスト層テーブル抽出プラグインです。`pdfjs-dist` を用いてテキスト層の有無を確認し、座標クラスタリングで行・列を復元し、RFC 4180 エスケープ・Excel 数式無害化・SHA-256 レシート付きの CSV として出力します。

## クイックスタート

1. プラグインをインストールします：

```sh
dsh plugin --profile web add dsh-pdf-table
```

2. 最小構成（`cordis.patch.yml`）：

```yaml
- insert:
    - id: dsh-pdf-table
      name: dsh-pdf-table
```

3. 同梱サンプルで検証します：

```sh
node samples/quickstart/run.mjs --check
```

アンインストール：`dsh plugin --profile web remove dsh-pdf-table`。

## 主な機能

- **テキスト層事前検査**：`pdf_inspect` がページ数・文字数・空ページを報告し、スキャン PDF は `E_PDF_NO_TEXT_LAYER` を返します。
- **座標クラスタリング**：`pdf_tables` が `y ≤ 3pt` で行、`x > 6pt` でセル、`18pt` 許容で列を復元します。
- **安全な RFC 4180 CSV 出力**：`pdf_to_csv` が `$DSH_HOME/dsh-pdf-table/exports/` に書き出し、`sha256`・行数・バイト数を返します。
- **パス検証とエラーコード**：`[A-Za-z0-9._-]{1,120}` と `realpath` 検査、12 個の `E_PDF_*` コードを提供します。

## 動作の仕組み

![dsh-pdf-table ワークフロー図](docs/assets/dsh-pdf-table-flow-v5-light.svg)

`pdf_inspect` でパスとテキスト層を確認し、`pdf_tables` で 2 次元配列へクラスタリング、`pdf_to_csv` が RFC 4180 エスケープと `safeExportPath` 検証後に CSV を保存します。

![dsh-pdf-table クイックスタート出力](docs/assets/quickstart.png)

## コマンド・ツール・UI

ホスト専用ツールプラグインで 3 つのツールを登録します：

| ツール | リスクレベル | 説明 |
|---|---|---|
| `pdf_inspect` | R0 読み取り専用 | ページ数・文字数・テキスト層有無を確認 |
| `pdf_tables` | R0 読み取り専用 | 座標クラスタリングでページ別 `{ page, rows }` を抽出 |
| `pdf_to_csv` | R1 ローカル書き込み | RFC 4180 CSV を `$DSH_HOME/dsh-pdf-table/exports/` へ出力し `sha256` を返す |

詳細は [docs/configuration.md](docs/configuration.md) を参照してください。

## 設定

Schemastery 設定キーはありません。環境変数 `DSH_PDF_TABLE_HOME`、`DSH_PDF_TABLE_INPUT_ROOTS`、`DSH_PDF_TABLE_MAX_PAGES`（既定 `1000`）で入出力ルートとページ上限を制御します。詳細は [docs/configuration.md](docs/configuration.md)。

## セキュリティ境界・権限・既知の制限

- **完全ローカル＆読み書き分離**：元 PDF は読み取り専用、ネットワーク通信・LLM 呼び出しなし。
- **OCR 非対応**：画像のみの PDF は `E_PDF_NO_TEXT_LAYER` を返します。複雑な結合セルや回転ページは人手確認が必要です。
- **業務値検証なし**：フォント・罫線・数式復元や金額検算は行いません。

## 互換性

| 項目 | 要件 |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| ランタイム依存 | `pdfjs-dist 5.4.394` |
| プラットフォーム | DSH が動作する全環境（純粋 ESM） |

## 拡張と応用

- **ページ指定抽出**：大容量 PDF は `pdf_inspect` 後に `pages: [2, 3]` で対象ページのみ抽出できます。
- **複数ルート許可**：`DSH_PDF_TABLE_INPUT_ROOTS` で複数の入力ディレクトリを許可できます。

## FAQ

**スキャン PDF から直接抽出できますか？**
いいえ。先に OCR でテキスト層を付与してから実行してください。

**カンマ・引用符・`=` で始まるセルは安全ですか？**
はい。RFC 4180 準拠のエスケープと `'` による数式無害化を行います。

**列がずれる場合は？**
`pdf_tables` で対象ページの `rows` を確認し、複数表があるページは分割して処理してください。

## エコシステムと相互運用

- `pdf_*` 名前空間を使用し、`dsh-ghg`・`dsh-table-ingest` と連携できます。
- 一覧は [docs/family.md](docs/family.md) を参照してください。

## 開発とライセンス

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run build
node samples/quickstart/run.mjs --check
```

[Apache License 2.0](LICENSE) ライセンスで公開されています。

<!-- automd:footer -->
<!-- /automd:footer -->
