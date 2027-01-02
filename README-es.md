# dsh-pdf-table

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Local text-layer extraction only, no network calls, no model calls
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **3,350** (2026-11-02 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-11-02:2026-12-21/dsh-pdf-table); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

![dsh-pdf-table tool result card screenshot](docs/assets/dsh-pdf-table-tool-card-2026-12-13.png)

## Descripción general

`dsh-pdf-table` es un complemento local de extracción de tablas de capa de texto PDF para DeepSeek Harness. Impulsado por `pdfjs-dist`, inspecciona archivos PDF en busca de capas de texto seleccionables, reconstruye filas y columnas tabulares mediante agrupación por coordenadas y exporta archivos CSV con escape RFC 4180, neutralización de fórmulas de Excel y recibos SHA-256.

## Inicio rápido

1. Instala el complemento:

```sh
dsh plugin --profile web add dsh-pdf-table
```

2. Configuración mínima (`cordis.patch.yml`, no se requieren claves a nivel de complemento):

```yaml
- insert:
    - id: dsh-pdf-table
      name: dsh-pdf-table
```

3. Verifica con la muestra incluida:

```sh
node samples/quickstart/run.mjs --check
```

Desinstala con `dsh plugin --profile web remove dsh-pdf-table`.

## Capacidades principales

- **Inspección de capa de texto**: `pdf_inspect` informa el número de páginas, caracteres por página y páginas sin texto; los PDF escaneados fallan de inmediato con `E_PDF_NO_TEXT_LAYER`.
- **Agrupación de tablas basada en coordenadas**: `pdf_tables` agrupa elementos dentro de `y ≤ 3pt` en filas, divide celdas en huecos `x > 6pt`, agrupa inicios de columna dentro de `18pt`, rellena filas cortas y omite líneas de cuerpo de un solo bloque.
- **Exportación segura a CSV RFC 4180**: `pdf_to_csv` escapa comas, comillas y saltos de línea, neutraliza celdas con prefijo de fórmula, escribe en `$DSH_HOME/dsh-pdf-table/exports/` y devuelve `sha256`, recuento de filas y tamaño en bytes.
- **Seguridad de rutas y errores accionables**: Exige nombres de archivo `[A-Za-z0-9._-]{1,120}` con comprobaciones de contención `realpath` y 12 códigos de error `E_PDF_*` estables.

## Cómo funciona

![dsh-pdf-table workflow diagram](docs/assets/dsh-pdf-table-flow-v5-light.svg)

`pdf_inspect` valida la ruta de entrada y la capa de texto; `pdf_tables` agrupa las páginas seleccionadas en cuadrículas 2D de cadenas; `pdf_to_csv` aplica el escape RFC 4180 y las comprobaciones de `safeExportPath` antes de escribir en `exports/` con un recibo SHA-256.

![dsh-pdf-table quickstart terminal output](docs/assets/quickstart.png)

## Comandos, herramientas e interfaz

Este es un complemento de herramientas solo para el host, sin comandos de barra diagonal, rutas web ni ranuras de UI de cliente. Registra 3 herramientas:

| Herramienta | Nivel de riesgo | Descripción |
|---|---|---|
| `pdf_inspect` | R0 solo lectura | Informa el recuento de páginas, caracteres por página y presencia de capa de texto |
| `pdf_tables` | R0 solo lectura | Extrae tablas agrupadas por coordenadas por página como `{ page, rows }` |
| `pdf_to_csv` | R1 escritura local | Exporta CSV RFC 4180 a `$DSH_HOME/dsh-pdf-table/exports/` con `sha256` |

Consulta [docs/configuration.md](docs/configuration.md) para parámetros, umbrales y los 12 códigos de error.

## Configuración

No se requieren claves de configuración de Schemastery. Usa `DSH_PDF_TABLE_HOME`, `DSH_PDF_TABLE_INPUT_ROOTS` y `DSH_PDF_TABLE_MAX_PAGES` (por defecto `1000`) para configurar directorios y límites de páginas. Consulta [docs/configuration.md](docs/configuration.md) para ver todos los detalles.

## Límites de seguridad, permisos y limitaciones conocidas

- **Solo local y aislamiento de rutas**: Los PDF de origen son de solo lectura con cero llamadas de red o de LLM. Las lecturas de entrada se limitan por defecto al directorio de trabajo actual (`DSH_PDF_TABLE_INPUT_ROOTS` para ampliar); las escrituras permanecen dentro de `$DSH_HOME/dsh-pdf-table/exports/` con verificación `realpath`.
- **Alcance de capa de texto y diseño**: No realiza OCR (los escaneos solo de imagen devuelven `E_PDF_NO_TEXT_LAYER`). La agrupación heurística puede desalinear celdas combinadas, filas multilínea, páginas rotadas, texto vertical o varias tablas distintas en una misma página.
- **Sin validación de dominio**: No restaura fuentes, bordes ni fórmulas, y no verifica importes monetarios ni unidades.

## Compatibilidad

| Dimensión | Requisito |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` |
| Node.js | `>=24.9.0 <25 || >=26.13.1` |
| Dependencias de ejecución | `pdfjs-dist 5.4.394` |
| Plataforma | Cualquier entorno que ejecute DSH (ESM puro) |

## Extensiones y uso avanzado

- **Extracción selectiva de páginas**: Ejecuta primero `pdf_inspect` en informes grandes y luego pasa `pages: [2, 3]` a `pdf_tables` o `pdf_to_csv` para procesar solo las páginas objetivo.
- **Acceso de entrada multirraíz**: Configura `DSH_PDF_TABLE_INPUT_ROOTS` al leer PDF desde varios directorios aprobados.

## Preguntas frecuentes

**¿Puede extraer tablas de PDF escaneados o fotografiados?**  
No. Ejecuta OCR primero para producir un PDF con capa de texto y luego verifica `total_chars > 0` con `pdf_inspect`.

**¿Se manejan de forma segura las comas, comillas y fórmulas de Excel en la salida CSV?**  
Sí. La salida sigue el entrecomillado RFC 4180 y antepone `'` a las celdas que empiezan por `=`, `+`, `-`, `@` o caracteres de control, dejando intactos los números simples.

**¿Qué hago si la alineación de columnas parece incorrecta en una página compleja?**  
Inspecciona el arreglo sin procesar `rows` de `pdf_tables` página por página mediante `pages`; las páginas que contienen varias tablas con diseños de columnas distintos pueden requerir división/limpieza manual.

## Ecosistema e interoperabilidad

- Usa el espacio de nombres de herramientas `pdf_*` e inyecta solo `tools` del host. Se combina con [dsh-ghg](https://github.com/PerryLink/dsh-ghg), [dsh-table-ingest](https://github.com/PerryLink/dsh-table-ingest) y complementos posteriores de auditoría CSV.
- Consulta [docs/family.md](docs/family.md) para ver el catálogo completo de 99 complementos PerryLink DSH.

## Desarrollo y licencia

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run build
node samples/quickstart/run.mjs --check
```

`pnpm run check` ejecuta `lint`, `typecheck`, `test` y `gate`. Licenciado bajo [Apache License 2.0](LICENSE) (consulta también `NOTICE` y `THIRD-PARTY-NOTICES`). Complemento comunitario, no afiliado a DeepSeek.

<!-- automd:footer -->
<!-- /automd:footer -->
