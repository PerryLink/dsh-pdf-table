# `dsh-pdf-table` 配置与参考手册

本文档汇总 `dsh-pdf-table` 的环境变量、3 个工具的参数说明、坐标聚类阈值与 12 项错误码表。

## 1. 插件配置与环境变量

本插件无 Schemastery 配置键，在 `cordis.patch.yml` 中仅需插入一行：

```yaml
- insert:
    - id: dsh-pdf-table
      name: dsh-pdf-table
```

| 环境变量 | 默认值 | 说明 |
|---|---|---|
| `DSH_HOME` | 宿主默认 | 本地写根目录的父路径，默认导出到 `$DSH_HOME/dsh-pdf-table/exports/` |
| `DSH_PDF_TABLE_HOME` | `$DSH_HOME/dsh-pdf-table` | 覆盖本地写根目录（测试隔离用） |
| `DSH_PDF_TABLE_INPUT_ROOTS` | 当前工作目录 | 允许读取输入 PDF 的根目录列表（按平台路径分隔符分隔，经 `realpath` 复核） |
| `DSH_PDF_TABLE_MAX_PAGES` | `1000` | 单份 PDF 允许处理的最大页数上限 |

## 2. 工具清单与参数

| 工具 | 风险 | 参数 | 说明 |
|---|---|---|---|
| `pdf_inspect` | R0 只读 | `path`（必填，PDF 绝对路径） | 返回页数、每页字符数、总字符数、是否含文本层及无文本页列表 |
| `pdf_tables` | R0 只读 | `path`（必填）、`pages`（可选，1-based 页码数组） | 按坐标聚类还原表格行列，返回每页 `{ page, rows }` |
| `pdf_to_csv` | R1 本地写 | `path`（必填）、`pages`（可选）、`filename`（可选，匹配 `[A-Za-z0-9._-]{1,120}`） | 将提取结果写成 RFC 4180 转义 CSV（含 Excel 公式前缀中和），默认名 `pdf-tables-<sha256 前 12 位>.csv`，返回路径与 `sha256` |

## 3. 坐标聚类默认阈值（`src/core/pdf.ts`）

- 同一行判定：文本项 `y` 坐标差 `≤ 3pt`。
- 同一单元格判定：行内相邻文本项 `x` 间隔 `> 6pt` 拆为新单元格，否则合并。
- 列边界聚类：全页单元格起点 `x` 按 `18pt` 容差聚合成列，短行补空串。
- 正文过滤：仅含 1 个文本块的行按正文跳过，不计入表格行。

## 4. 错误码速查（12 项）

报错格式统一为 `<一句人话>（E_PDF_XXX）｜下一步：<一个动作>`，完整排查见 [`TROUBLESHOOTING.md`](../TROUBLESHOOTING.md)：

| 错误码 | 触发场景 | 下一步 |
|---|---|---|
| `E_PDF_PATH_INVALID` | 路径为空、是目录、不可读或导出文件名不安全 | 传有效 `.pdf` 绝对路径；导出文件名仅用 `[A-Za-z0-9._-]` |
| `E_PDF_NOT_FOUND` | PDF 文件不存在 | 检查路径拼写与大小写 |
| `E_PDF_EMPTY` | 0 字节文件或 0 页 PDF | 更换非空、未损坏的 PDF |
| `E_PDF_CORRUPT` | 文件截断或非合法 PDF 内容 | 用阅读器打开后另存为新 PDF 重试 |
| `E_PDF_ENCRYPTED` | 加密 PDF 无法读取文本层 | 导出无密码副本后重试 |
| `E_PDF_NO_TEXT_LAYER` | 扫描件或纯图片 PDF 无文本层 | 先经 OCR 生成带文本层的 PDF 再提取 |
| `E_PDF_NO_TABLE` | 选中页面无至少 2 列的表格行 | 用 `pdf_inspect` 确认页码与文本内容 |
| `E_PDF_PAGE_LIMIT` | 页数超过上限（默认 1000） | 拆分文件或调高 `DSH_PDF_TABLE_MAX_PAGES` |
| `E_PDF_INPUT_NOT_ALLOWED` | 输入路径不在允许根目录下 | 移入允许目录或配置 `DSH_PDF_TABLE_INPUT_ROOTS` |
| `E_PDF_PAGE_RANGE` | `pages` 为空、非正整数或越界 | 按 `pdf_inspect` 返回的页数传 1-based 页码 |
| `E_PDF_PATH_NOT_ALLOWED` | 导出路径越过 `exports/` 目录 | 仅传纯文件名，勿包含路径分隔符或符号链接 |
| `E_PDF_EXPORT_FAILED` | 导出目录不可写或磁盘空间不足 | 确认 `$DSH_HOME/dsh-pdf-table` 可写后重试 |
