# PDF Table Extraction (dsh-pdf-table)

Local text-layer PDF table extraction plugin for DeepSeek Harness: inspect selectable text with `pdf_inspect`, cluster coordinates into rows and columns with `pdf_tables`, and export RFC 4180 CSV with Excel formula neutralization and SHA-256 receipts via `pdf_to_csv`.

## What It Solves

- **Text-layer preflight**: Image-only scans fail fast with `E_PDF_NO_TEXT_LAYER` instead of producing garbled rows.
- **Coordinate clustering**: Groups rows (`y ≤ 3pt`), splits cells (`x > 6pt`), clusters columns (`18pt`), pads short rows, and skips single-block body lines.
- **Verifiable CSV export**: Writes only under `$DSH_HOME/dsh-pdf-table/exports/` with `realpath` containment and SHA-256 receipts.

## Quick Start

```sh
dsh plugin --profile web add dsh-pdf-table
```

First prompt to try:

> Inspect the bundled PDF sample with `pdf_inspect`, extract its table rows, and export them to CSV.

(Bundled sample: `samples/quickstart/input/table-demo.pdf`)

## Core Tools & Configuration

- Tools: `pdf_inspect` (R0 read-only), `pdf_tables` (R0 read-only), `pdf_to_csv` (R1 local write).
- Environment variables: `DSH_PDF_TABLE_HOME`, `DSH_PDF_TABLE_INPUT_ROOTS`, `DSH_PDF_TABLE_MAX_PAGES` (default `1000`).

## Privacy & Boundaries

- Runs fully offline with zero network or LLM calls; source PDFs remain read-only.
- Text-layer PDFs only (no OCR); review complex merged cells or rotated layouts after export.
