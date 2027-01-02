# dsh-pdf-table

[Apache-2.0](LICENSE) · DSH Plugin

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Nur lokale Textschicht-Extraktion, keine Netzwerk- oder Modellaufrufe
<!-- /automd:compat -->

![dsh-pdf-table Tool-Karte](docs/assets/dsh-pdf-table-tool-card-2026-12-13.png)

## Überblick

`dsh-pdf-table` ist ein lokales Plugin zur Tabellenextraktion aus PDF-Textschichten für DeepSeek Harness. Mit `pdfjs-dist` prüft es auf auswählbaren Text, rekonstruiert Zeilen und Spalten per Koordinaten-Clustering und exportiert RFC-4180-CSV mit Excel-Formel-Neutralisierung und SHA-256-Beleg.

## Schnellstart

1. Plugin installieren:

```sh
dsh plugin --profile web add dsh-pdf-table
```

2. Minimalkonfiguration (`cordis.patch.yml`):

```yaml
- insert:
    - id: dsh-pdf-table
      name: dsh-pdf-table
```

3. Mit dem Beispiel prüfen:

```sh
node samples/quickstart/run.mjs --check
```

Deinstallation: `dsh plugin --profile web remove dsh-pdf-table`.

## Kernfunktionen

- **Textschicht-Vorprüfung**: `pdf_inspect` meldet Seitenzahl und Zeichen je Seite; Scans liefern `E_PDF_NO_TEXT_LAYER`.
- **Koordinaten-Clustering**: `pdf_tables` gruppiert Zeilen (`y ≤ 3pt`), trennt Zellen (`x > 6pt`) und Spalten (`18pt`).
- **Sicherer RFC-4180-CSV-Export**: `pdf_to_csv` schreibt nach `$DSH_HOME/dsh-pdf-table/exports/` und gibt `sha256` zurück.
- **Pfadsicherheit & Fehlercodes**: Dateinamen `[A-Za-z0-9._-]{1,120}`, `realpath`-Prüfung und 12 `E_PDF_*`-Fehlercodes.

## Funktionsweise

![dsh-pdf-table Ablaufdiagramm](docs/assets/dsh-pdf-table-flow-v5-light.svg)

`pdf_inspect` prüft Pfad und Textschicht, `pdf_tables` erzeugt 2D-Tabellen und `pdf_to_csv` exportiert RFC-4180-CSV mit SHA-256-Nachweis.

![dsh-pdf-table Schnellstart-Ausgabe](docs/assets/quickstart.png)

## Befehle, Tools und UI

Host-Tool-Plugin mit 3 registrierten Tools:

| Tool | Risikostufe | Beschreibung |
|---|---|---|
| `pdf_inspect` | R0 schreibgeschützt | Prüft Seitenzahl, Zeichenzahl und Textschicht |
| `pdf_tables` | R0 schreibgeschützt | Extrahiert Tabellen pro Seite als `{ page, rows }` |
| `pdf_to_csv` | R1 lokales Schreiben | Exportiert RFC-4180-CSV nach `$DSH_HOME/dsh-pdf-table/exports/` samt `sha256` |

Details siehe [docs/configuration.md](docs/configuration.md).

## Konfiguration

Keine Schemastery-Schlüssel erforderlich. Steuerung über `DSH_PDF_TABLE_HOME`, `DSH_PDF_TABLE_INPUT_ROOTS` und `DSH_PDF_TABLE_MAX_PAGES` (Standard `1000`). Siehe [docs/configuration.md](docs/configuration.md).

## Sicherheitsgrenzen, Berechtigungen und bekannte Einschränkungen

- **Lokal & isoliert**: Quell-PDFs bleiben unverändert, keine Netzwerk- oder LLM-Aufrufe.
- **Kein OCR**: Bild-PDFs melden `E_PDF_NO_TEXT_LAYER`. Verbundene Zellen oder gedrehte Seiten nach Export prüfen.
- **Keine Fachprüfung**: Keine Wiederherstellung von Rahmen/Schriften und keine Betragsprüfung.

## Kompatibilität

| Bereich | Anforderung |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| Laufzeitabhängigkeiten | `pdfjs-dist 5.4.394` |
| Plattform | Jede DSH-Umgebung (reines ESM) |

## Erweiterungen und fortgeschrittene Nutzung

- **Seitenweise Extraktion**: Nach `pdf_inspect` gezielt `pages: [2, 3]` übergeben.
- **Mehrere Eingabeverzeichnisse**: Über `DSH_PDF_TABLE_INPUT_ROOTS` freigeben.

## FAQ

**Werden gescannte PDFs unterstützt?**
Nein. Bitte zuerst per OCR eine Textschicht erzeugen.

**Sind Kommas, Anführungszeichen und Excel-Formeln sicher?**
Ja, durch RFC-4180-Escaping und `'`-Neutralisierung.

**Was tun bei verschobenen Spalten?**
Mit `pdf_tables` einzelne Seiten prüfen.

## Ökosystem und Interoperabilität

- Nutzt den Namespace `pdf_*` und passt zu `dsh-ghg` und `dsh-table-ingest`.
- Katalog: [docs/family.md](docs/family.md).

## Entwicklung und Lizenz

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run build
node samples/quickstart/run.mjs --check
```

Lizenziert unter [Apache License 2.0](LICENSE).

<!-- automd:footer -->
<!-- /automd:footer -->
