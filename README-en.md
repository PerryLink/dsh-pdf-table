# dsh-pdf-table

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Local text-layer extraction only, no network calls, no model calls
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm total downloads: **3,350** (2026-11-02 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-11-02:2026-12-21/dsh-pdf-table); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

![dsh-pdf-table tool result card screenshot](docs/assets/dsh-pdf-table-tool-card-2026-12-13.png)

## Overview

`dsh-pdf-table` is a local PDF text-layer table extraction plugin for DeepSeek Harness. Powered by `pdfjs-dist`, it inspects PDFs for selectable text layers, reconstructs tabular rows and columns via coordinate clustering, and exports RFC 4180 escaped CSV files with Excel formula neutralization and SHA-256 receipts.

## Quick Start

1. Install the plugin:

```sh
dsh plugin --profile web add dsh-pdf-table
```

2. Minimal configuration (`cordis.patch.yml`, no plugin-level keys required):

```yaml
- insert:
    - id: dsh-pdf-table
      name: dsh-pdf-table
```

3. Verify with the bundled sample, or try a first prompt in chat (*"Run `pdf_inspect` on `./report.pdf` to confirm it has a text layer, then export page 1 tables to CSV"*):

```sh
node samples/quickstart/run.mjs --check
```

> **Scope note**: Works only on **PDFs with a selectable text layer** (scanned image-only PDFs fail fast with `E_PDF_NO_TEXT_LAYER` and require OCR first); review complex multi-row merged cells after export. When installing from a Git checkout or tarball, run `pnpm install && pnpm build` first.

Uninstall with `dsh plugin --profile web remove dsh-pdf-table`.

## Core Capabilities

- **Text-Layer Inspection**: `pdf_inspect` reports page count, characters per page, and pages lacking text; scanned PDFs fail fast with `E_PDF_NO_TEXT_LAYER`.
- **Coordinate-Based Table Clustering**: `pdf_tables` groups items within `y ≤ 3pt` into rows, splits cells at `x > 6pt` gaps, clusters column starts within `18pt`, pads short rows, and skips single-block body lines.
- **Safe RFC 4180 CSV Export**: `pdf_to_csv` escapes commas, quotes, and newlines, neutralizes formula-prefixed cells, writes under `$DSH_HOME/dsh-pdf-table/exports/`, and returns `sha256`, row count, and byte size.
- **Path Safety & Actionable Errors**: Enforces `[A-Za-z0-9._-]{1,120}` filenames with `realpath` containment checks and 12 stable `E_PDF_*` error codes.

## How It Works

![dsh-pdf-table workflow diagram](docs/assets/dsh-pdf-table-flow-v5-light.svg)

`pdf_inspect` validates the input path and text layer; `pdf_tables` clusters selected pages into 2D string grids; `pdf_to_csv` applies RFC 4180 escaping and `safeExportPath` checks before writing to `exports/` with a SHA-256 receipt.

![dsh-pdf-table quickstart terminal output](docs/assets/quickstart.png)

## Commands, Tools & UI

This is a host-only tool plugin with no slash commands, web routes, or client UI slots. It registers 3 tools:

| Tool | Risk Level | Description |
|---|---|---|
| `pdf_inspect` | R0 read-only | Reports page count, characters per page, and text-layer presence |
| `pdf_tables` | R0 read-only | Extracts coordinate-clustered tables per page as `{ page, rows }` |
| `pdf_to_csv` | R1 local write | Exports RFC 4180 CSV to `$DSH_HOME/dsh-pdf-table/exports/` with `sha256` |

See [docs/configuration.md](docs/configuration.md) for parameters, thresholds, and all 12 error codes.

## Configuration

No Schemastery configuration keys are required. Use `DSH_PDF_TABLE_HOME`, `DSH_PDF_TABLE_INPUT_ROOTS`, and `DSH_PDF_TABLE_MAX_PAGES` (default `1000`) to configure directories and page limits. See [docs/configuration.md](docs/configuration.md) for full details.

## Security Boundaries, Permissions & Known Limitations

- **Local-Only & Path Isolation**: Source PDFs are read-only with zero network or LLM calls. Input reads default to the current working directory (`DSH_PDF_TABLE_INPUT_ROOTS` to expand); writes stay inside `$DSH_HOME/dsh-pdf-table/exports/` with `realpath` verification.
- **Text-Layer & Layout Scope**: Performs no OCR (image-only scans return `E_PDF_NO_TEXT_LAYER`). Heuristic clustering may misalign merged cells, multi-line rows, rotated pages, vertical text, or multiple dissimilar tables on one page.
- **No Domain Validation**: Does not restore fonts, borders, or formulas, and does not verify monetary figures or units.

## Compatibility

| Dimension | Requirement |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` |
| Node.js | `^24.22.3 || >=26.13.1` |
| Runtime Dependencies | `pdfjs-dist 5.4.394` |
| Platform | Any environment running DSH (pure ESM) |

## Extensions & Advanced Usage

- **Selective Page Extraction**: Run `pdf_inspect` first on large reports, then pass `pages: [2, 3]` to `pdf_tables` or `pdf_to_csv` to process only target pages.
- **Multi-Root Input Access**: Configure `DSH_PDF_TABLE_INPUT_ROOTS` when reading PDFs from multiple approved directories.

## FAQ

**Can it extract tables from scanned or photographed PDFs?**  
No. Run OCR first to produce a text-layer PDF, then verify `total_chars > 0` with `pdf_inspect`.

**Are commas, quotes, and Excel formulas handled safely in CSV output?**  
Yes. Output follows RFC 4180 quoting and prefixes cells starting with `=`, `+`, `-`, `@`, or control characters with `'` while leaving plain numbers intact.

**What if column alignment looks off on a complex page?**  
Inspect the raw `rows` array from `pdf_tables` one page at a time via `pages`; pages containing multiple tables with different column layouts may require manual split/cleanup.

## Ecosystem & Interoperability

- Uses the `pdf_*` tool namespace and injects only host `tools`. Pairs with [dsh-ghg](https://github.com/PerryLink/dsh-ghg), [dsh-table-ingest](https://github.com/PerryLink/dsh-table-ingest), and downstream CSV audit plugins.
- See [docs/family.md](docs/family.md) for the full 99-plugin PerryLink DSH catalog.

## Development & License

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run build
node samples/quickstart/run.mjs --check
```

`pnpm run check` runs `lint`, `typecheck`, `test`, and `gate`. Licensed under [Apache License 2.0](LICENSE) (see also `NOTICE` and `THIRD-PARTY-NOTICES`). Community plugin, not affiliated with DeepSeek.

<!-- automd:footer -->
<!-- /automd:footer -->
