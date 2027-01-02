# dsh-pdf-table

[Apache-2.0](LICENSE) · DSH Plugin

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Extraction locale de couche texte uniquement, aucun appel réseau ni LLM
<!-- /automd:compat -->

![Carte dsh-pdf-table](docs/assets/dsh-pdf-table-tool-card-2026-12-13.png)

## Vue d'ensemble

`dsh-pdf-table` est un plugin local d'extraction de tableaux PDF à couche texte pour DeepSeek Harness. Basé sur `pdfjs-dist`, il vérifie la présence d'une couche texte, reconstruit lignes et colonnes par regroupement de coordonnées et exporte un CSV RFC 4180 avec neutralisation des formules Excel et reçu SHA-256.

## Démarrage rapide

1. Installer le plugin :

```sh
dsh plugin --profile web add dsh-pdf-table
```

2. Configuration minimale (`cordis.patch.yml`) :

```yaml
- insert:
    - id: dsh-pdf-table
      name: dsh-pdf-table
```

3. Vérifier avec l'exemple inclus :

```sh
node samples/quickstart/run.mjs --check
```

Désinstallation : `dsh plugin --profile web remove dsh-pdf-table`.

## Capacités principales

- **Inspection de couche texte** : `pdf_inspect` indique le nombre de pages et de caractères ; les scans sans texte renvoient `E_PDF_NO_TEXT_LAYER`.
- **Regroupement par coordonnées** : `pdf_tables` regroupe les lignes (`y ≤ 3pt`), sépare les cellules (`x > 6pt`) et aligne les colonnes (`18pt`).
- **Export CSV RFC 4180 sûr** : `pdf_to_csv` écrit dans `$DSH_HOME/dsh-pdf-table/exports/` avec neutralisation de formules et retourne `sha256`.
- **Sécurité de chemin et codes d'erreur** : Noms `[A-Za-z0-9._-]{1,120}`, vérification `realpath` et 12 codes `E_PDF_*`.

## Fonctionnement

![Flux dsh-pdf-table](docs/assets/dsh-pdf-table-flow-v5-light.svg)

`pdf_inspect` valide le chemin et la couche texte ; `pdf_tables` construit les grilles 2D ; `pdf_to_csv` échappe selon RFC 4180 et écrit dans `exports/` avec un reçu SHA-256.

![Sortie quickstart dsh-pdf-table](docs/assets/quickstart.png)

## Commandes, outils et interface

Plugin d'outils côté hôte uniquement enregistrant 3 outils :

| Outil | Niveau de risque | Description |
|---|---|---|
| `pdf_inspect` | R0 lecture seule | Rapporte le nombre de pages, caractères et présence de couche texte |
| `pdf_tables` | R0 lecture seule | Extrait les tableaux par page `{ page, rows }` |
| `pdf_to_csv` | R1 écriture locale | Exporte un CSV RFC 4180 vers `$DSH_HOME/dsh-pdf-table/exports/` avec `sha256` |

Voir [docs/configuration.md](docs/configuration.md).

## Configuration

Aucune clé Schemastery requise. Utilisez `DSH_PDF_TABLE_HOME`, `DSH_PDF_TABLE_INPUT_ROOTS` et `DSH_PDF_TABLE_MAX_PAGES` (défaut `1000`). Voir [docs/configuration.md](docs/configuration.md).

## Limites de sécurité, permissions et restrictions connues

- **Local et isolé** : Les PDF sources restent en lecture seule, sans appel réseau ni LLM.
- **Pas d'OCR** : Les PDF scannés renvoient `E_PDF_NO_TEXT_LAYER`. Vérifiez manuellement les cellules fusionnées complexes ou pages pivotées.
- **Sans validation métier** : Ne restaure pas les polices ni bordures et ne contrôle pas les montants.

## Compatibilité

| Critère | Exigence |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| Dépendances d'exécution | `pdfjs-dist 5.4.394` |
| Plateforme | Tout environnement DSH (ESM pur) |

## Extensions et usage avancé

- **Extraction ciblée par page** : Utilisez `pdf_inspect` puis passez `pages: [2, 3]` à `pdf_tables` / `pdf_to_csv`.
- **Accès multi-racines** : Définissez `DSH_PDF_TABLE_INPUT_ROOTS` pour autoriser plusieurs répertoires sources.

## FAQ

**Peut-il extraire des PDF scannés ?**
Non. Appliquez d'abord un OCR pour obtenir une couche texte.

**Les virgules, guillemets et formules Excel sont-ils sécurisés ?**
Oui, via l'échappement RFC 4180 et le préfixe `'` sur les formules.

**Que faire si des colonnes sont décalées ?**
Inspectez `rows` page par page via `pdf_tables`.

## Écosystème et interopérabilité

- Espace de noms `pdf_*`, compatible avec `dsh-ghg` et `dsh-table-ingest`.
- Catalogue complet : [docs/family.md](docs/family.md).

## Développement et licence

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run build
node samples/quickstart/run.mjs --check
```

Sous licence [Apache License 2.0](LICENSE).

<!-- automd:footer -->
<!-- /automd:footer -->
