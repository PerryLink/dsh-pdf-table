# Screenshot Storyboard — dsh-pdf-table

1. **Tool Card (`docs/assets/dsh-pdf-table-tool-card-2026-12-13.png`)**: Highlight `pdf_inspect` + `pdf_tables` + `pdf_to_csv` running on `table-demo.pdf` with SHA-256 receipt.
2. **Workflow Diagram (`docs/assets/dsh-pdf-table-flow-v5-light.svg`)**: Show text-layer preflight → coordinate clustering → RFC 4180 CSV export under `$DSH_HOME/dsh-pdf-table/exports/`.
3. **Quickstart Output (`docs/assets/quickstart.png`)**: Show terminal output from `node samples/quickstart/run.mjs --check` with row/column dimensions and checksum.
4. **Error Boundary Example**: Demonstrate `E_PDF_NO_TEXT_LAYER` on a scanned image-only PDF.
