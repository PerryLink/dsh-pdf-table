# PDF 表格提取（dsh-pdf-table）

纯本地 PDF 文本层表格提取插件：先用 `pdf_inspect` 预检文本层，再用 `pdf_tables` 按坐标聚类还原行列，最后通过 `pdf_to_csv` 导出带 RFC 4180 转义、Excel 公式中和与 SHA-256 校验回执的 CSV。

## 解决什么问题

- **文本层预检**：扫描件/纯图片 PDF 快速返回 `E_PDF_NO_TEXT_LAYER` 并提示先做 OCR，不输出乱码。
- **坐标聚类还原行列**：按 `y ≤ 3pt` 聚行、`x > 6pt` 分格、`18pt` 容差聚列，自动补齐短行并过滤单块正文行。
- **安全可校验 CSV 导出**：固定落盘至 `$DSH_HOME/dsh-pdf-table/exports/`，提供 `realpath` 防逃逸与 SHA-256 回执。

## 快速上手

```sh
dsh plugin --profile web add dsh-pdf-table
```

装完后第一句试试：

> 把这个 PDF 里的表格提取成 CSV，保留原来的行列结构。

（自带样例：`samples/quickstart/input/table-demo.pdf`）

## 核心工具与配置

- 工具：`pdf_inspect`（R0 只读）、`pdf_tables`（R0 只读）、`pdf_to_csv`（R1 本地写）。
- 环境变量：`DSH_PDF_TABLE_HOME`、`DSH_PDF_TABLE_INPUT_ROOTS`、`DSH_PDF_TABLE_MAX_PAGES`（默认 `1000`）。

## 隐私与边界

- 纯本地离线执行，不联网、不调用模型、不上传文件；原 PDF 只读不改。
- 仅解析原生文本层，不做 OCR；合并单元格、跨行或旋转页建议导出后人工复核。
