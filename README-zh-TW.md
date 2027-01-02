# dsh-pdf-table

[Apache-2.0](LICENSE) · DSH Plugin

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · 僅本地文字層提取、無網路請求、無模型呼叫
<!-- /automd:compat -->

![dsh-pdf-table 工具結果卡片](docs/assets/dsh-pdf-table-tool-card-2026-12-13.png)

## 簡介

`dsh-pdf-table` 是面向 DeepSeek Harness 的本地 PDF 文字層表格提取外掛。它基於 `pdfjs-dist` 離線檢查 PDF 是否包含文字層，按文字項目座標聚類還原表格行列，並將結果匯出為帶 RFC 4180 引號跳脫、Excel 公式中和與 SHA-256 校驗回執的 CSV 檔案。

## 快速上手

1. 安裝外掛：

```sh
dsh plugin --profile web add dsh-pdf-table
```

2. 最小設定（`cordis.patch.yml`，無需設定鍵）：

```yaml
- insert:
    - id: dsh-pdf-table
      name: dsh-pdf-table
```

3. 使用隨附範例驗證：

```sh
node samples/quickstart/run.mjs --check
```

移除指令：`dsh plugin --profile web remove dsh-pdf-table`。

## 核心能力

- **文字層預檢**：`pdf_inspect` 統計頁數、每頁字元數與無文字頁；純掃描件直接回傳 `E_PDF_NO_TEXT_LAYER`。
- **座標聚類還原行列**：`pdf_tables` 按 `y ≤ 3pt` 聚列、`x > 6pt` 分格、`18pt` 容差聚欄，自動補齊短列並略過單塊正文列。
- **安全可驗證 CSV 匯出**：`pdf_to_csv` 輸出 RFC 4180 CSV（含公式中和）至 `$DSH_HOME/dsh-pdf-table/exports/` 並回傳 `sha256`、列數與位元組數。
- **路徑與錯誤邊界清晰**：檔名受 `[A-Za-z0-9._-]{1,120}` 白名單與 `realpath` 保護，提供 12 個穩定 `E_PDF_*` 錯誤碼。

## 工作原理

![dsh-pdf-table 提取流程圖](docs/assets/dsh-pdf-table-flow-v5-light.svg)

`pdf_inspect` 先確認輸入 PDF 位於允許根目錄並具文字層；`pdf_tables` 按座標聚類出二維陣列；`pdf_to_csv` 經 RFC 4180 跳脫與 `safeExportPath` 寫入匯出目錄並產生 SHA-256 回執。

![dsh-pdf-table quickstart 輸出](docs/assets/quickstart.png)

## 命令、工具與介面

本外掛僅註冊主機端工具，無斜線命令或 Web UI，共 3 個工具：

| 工具 | 風險等級 | 說明 |
|---|---|---|
| `pdf_inspect` | R0 唯讀 | 檢查 PDF 頁數、每頁字元數與文字層是否存在 |
| `pdf_tables` | R0 唯讀 | 按 y/x 座標聚類提取指定頁表格，回傳 `{ page, rows }` |
| `pdf_to_csv` | R1 本地寫入 | 匯出 RFC 4180 CSV 至 `$DSH_HOME/dsh-pdf-table/exports/` 並回傳 `sha256` |

詳見 [docs/configuration.md](docs/configuration.md)。

## 設定

無 Schemastery 設定鍵；可透過環境變數 `DSH_PDF_TABLE_HOME`、`DSH_PDF_TABLE_INPUT_ROOTS` 與 `DSH_PDF_TABLE_MAX_PAGES`（預設 `1000`）控制路徑與頁數上限。詳見 [docs/configuration.md](docs/configuration.md)。

## 安全邊界、權限與已知限制

- **純本地與讀寫隔離**：原 PDF 唯讀不改，零網路與模型呼叫；匯出固定受限於 `$DSH_HOME/dsh-pdf-table/exports/`。
- **文字層限制**：不做 OCR（掃描件回傳 `E_PDF_NO_TEXT_LAYER`）；複雜合併儲存格、跨列或旋轉頁建議人工覆核。
- **不校驗業務口徑**：不還原字型、邊框或公式，亦不驗證金額與單位。

## 相容性

| 維度 | 需求 |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| 執行期相依 | `pdfjs-dist 5.4.394` |
| 平台 | 所有支援 DSH 的環境（純 ESM） |

## 擴充與進階

- **按頁切片提取**：先以 `pdf_inspect` 確認文字分布，再傳入 `pages: [2, 3]` 提取目標頁。
- **多目錄讀取**：設定 `DSH_PDF_TABLE_INPUT_ROOTS` 授權多個輸入根目錄。

## FAQ

**掃描件或拍照 PDF 可以直接提取嗎？**
不可以。請先經 OCR 產生文字層 PDF，再用 `pdf_inspect` 確認 `total_chars > 0`。

**CSV 含逗號、雙引號或 `=` 開頭的內容會出錯嗎？**
不會。遵循 RFC 4180 跳脫並對公式前綴加 `'` 中和。

**欄數對不上如何排查？**
先呼叫 `pdf_tables` 檢視單頁 `rows`，單頁多表時建議拆頁處理。

## 生態與互通

- 使用 `pdf_*` 命名空間，可與 `dsh-ghg`、`dsh-table-ingest` 及各類 CSV 對帳外掛串接。
- 完整目錄見 [docs/family.md](docs/family.md)。

## 開發與授權條款

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run build
node samples/quickstart/run.mjs --check
```

採用 [Apache License 2.0](LICENSE) 授權條款。

<!-- automd:footer -->
<!-- /automd:footer -->
