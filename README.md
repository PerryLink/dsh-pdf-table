# dsh-pdf-table

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · 仅本地文本层提取、无网络请求、无模型调用
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**3,350**（2026-11-02 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-11-02:2026-12-21/dsh-pdf-table)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

![dsh-pdf-table 工具结果卡片截图](docs/assets/dsh-pdf-table-tool-card-2026-12-13.png)

## 简介

`dsh-pdf-table` 是面向 DeepSeek Harness 的本地 PDF 文本层表格提取插件。它基于 `pdfjs-dist` 离线检查 PDF 是否包含文本层，按文本项坐标聚类还原表格行列，并将结果导出为带 RFC 4180 引号转义、Excel 公式前缀中和与 SHA-256 校验回执的 CSV 文件。

## 快速上手

1. 安装插件：

```sh
dsh plugin --profile web add dsh-pdf-table
```

2. 最小配置（`cordis.patch.yml`，无需配置键）：

```yaml
- insert:
    - id: dsh-pdf-table
      name: dsh-pdf-table
```

3. 运行随包样例验证，或装完后第一句试试（例如：“先用 `pdf_inspect` 检查 `./report.pdf` 是否有文本层，再把第 1 页表格导出为 CSV”）：

```sh
node samples/quickstart/run.mjs --check
```

> **边界提示**：仅处理**包含可复制文本层的 PDF**（纯扫描图片件会直接返回 `E_PDF_NO_TEXT_LAYER` 并提示先做 OCR）；复杂跨行合并单元格建议导出后人工复核。若从 Git 源码或 `.tgz` 离线安装，请先在仓库目录执行 `pnpm install && pnpm build`。

卸载命令：`dsh plugin --profile web remove dsh-pdf-table`。


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **文本层预检**：`pdf_inspect` 统计页数、每页字符数与无文本页；无文本层的扫描件直接返回 `E_PDF_NO_TEXT_LAYER` 并提示先做 OCR。
- **坐标聚类还原行列**：`pdf_tables` 按 `y ≤ 3pt` 聚行、行内 `x > 6pt` 分格、全页列起点 `18pt` 容差聚列，自动补齐短行并跳过仅含单个文本块的正文行。
- **安全可校验 CSV 导出**：`pdf_to_csv` 将表格写成 RFC 4180 CSV（逗号、引号、换行完整转义，并对公式前缀加 `'` 中和），固定落盘至 `$DSH_HOME/dsh-pdf-table/exports/` 并返回 `sha256`、行数与字节数。
- **路径与错误边界清晰**：导出文件名严格受 `[A-Za-z0-9._-]{1,120}` 白名单与 `realpath` 复核保护；提供 12 个稳定 `E_PDF_*` 错误码及下一步指引。

## 工作原理

![dsh-pdf-table 提取流程图](docs/assets/dsh-pdf-table-flow-v5-light.svg)

`pdf_inspect` 先确认输入 PDF 在允许根目录内且包含文本层；`pdf_tables` 按坐标阈值将选定页面聚类为二维字符串数组；`pdf_to_csv` 经 RFC 4180 转义与 `safeExportPath` 校验写入导出目录并输出 SHA-256 回执。

![dsh-pdf-table quickstart 终端输出](docs/assets/quickstart.png)

## 命令、工具与界面

本插件为纯 Host 工具插件，不注册斜杠命令、Web 路由或客户端 UI 面板，共提供 3 个工具：

| 工具 | 风险级别 | 说明 |
|---|---|---|
| `pdf_inspect` | R0 只读 | 检查 PDF 页数、每页字符数与是否存在文本层 |
| `pdf_tables` | R0 只读 | 按 y/x 坐标聚类提取指定页表格，返回每页 `{ page, rows }` |
| `pdf_to_csv` | R1 本地写 | 导出 RFC 4180 转义 CSV 至 `$DSH_HOME/dsh-pdf-table/exports/` 并返回 `sha256` |

完整工具参数、坐标阈值与 12 项错误码见 [docs/configuration.md](docs/configuration.md)。

## 配置

本插件无 Schemastery 配置键；可通过环境变量 `DSH_PDF_TABLE_HOME`、`DSH_PDF_TABLE_INPUT_ROOTS` 与 `DSH_PDF_TABLE_MAX_PAGES`（默认 `1000`）控制读写目录与页数上限。完整说明见 [docs/configuration.md](docs/configuration.md)。

## 安全边界、权限与已知限制

- **纯本地与读写隔离**：原始 PDF 只读不改，无网络与模型调用；输入默认限制在当前工作目录（可经 `DSH_PDF_TABLE_INPUT_ROOTS` 配置），导出固定限制在 `$DSH_HOME/dsh-pdf-table/exports/` 并经 `realpath` 防止符号链接逃逸。
- **文本层与版式限制**：仅读取 PDF 文本层，不做 OCR（扫描件/图片型 PDF 报 `E_PDF_NO_TEXT_LAYER`）；基于坐标启发式，合并单元格、跨行单元格、旋转页、竖排文本或单页多张不同列结构表格可能出现偏差。
- **不校验业务口径**：不还原字体、颜色、边框或公式，也不校验金额与单位，导出结果供后续核对使用。

## 兼容性

| 维度 | 要求 |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| 运行时依赖 | `pdfjs-dist 5.4.394` |
| 平台 | 所有支持 DSH 的桌面与服务器环境（纯 ESM） |

## 扩展与进阶

- **按页切片提取**：对大型 PDF 报表，先调用 `pdf_inspect` 确认页数与文本分布，再在 `pdf_tables` / `pdf_to_csv` 中传入 `pages: [2, 3]` 仅提取目标页。
- **多目录读取**：在多项目工作区中设置 `DSH_PDF_TABLE_INPUT_ROOTS`，即可安全授权多个输入根目录。

## FAQ

**扫描件或拍照 PDF 可以直接提取吗？**  
不可以。本插件仅解析 PDF 文本层，请先使用 OCR 工具生成带文本层的 PDF，再用 `pdf_inspect` 确认 `total_chars > 0`。

**CSV 中包含逗号、双引号或以 `=` 开头的内容会出错吗？**  
不会。导出符合 RFC 4180 转义规范，同时对以 `=`、`+`、`-`、`@` 或控制字符开头的单元格加 `'` 前缀中和 Excel 公式注入（普通数字保持原样）。

**如何排查列数对不上的情况？**  
可先调用 `pdf_tables` 查看单页 `rows` 输出；若单页包含多张列结构不同的表格，建议按页拆分或人工微调导出 CSV。

## 生态与互操作

- 工具统一使用 `pdf_*` 命名空间，仅依赖宿主 `tools` 服务；可与 [dsh-ghg](https://github.com/PerryLink/dsh-ghg)、[dsh-table-ingest](https://github.com/PerryLink/dsh-table-ingest) 及各类 CSV 核对插件衔接。
- 完整 99 个 PerryLink DSH 插件目录见 [docs/family.md](docs/family.md)。

## 开发与许可证

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run build
node samples/quickstart/run.mjs --check
```

`pnpm run check` 依次执行 `lint`、`typecheck`、`test` 与验收门禁 `gate`。本项目采用 [Apache License 2.0](LICENSE) 开源，另见 `NOTICE` 与 `THIRD-PARTY-NOTICES`。社区插件，与 DeepSeek 官方无关。

<!-- automd:footer -->
<!-- /automd:footer -->
