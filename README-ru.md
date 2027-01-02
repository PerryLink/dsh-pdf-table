# dsh-pdf-table

[Apache-2.0](LICENSE) · DSH Plugin

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Только локальное извлечение текстового слоя, без сети и вызовов моделей
<!-- /automd:compat -->

![Карточка dsh-pdf-table](docs/assets/dsh-pdf-table-tool-card-2026-12-13.png)

## Обзор

`dsh-pdf-table` — локальный плагин извлечения таблиц из текстового слоя PDF для DeepSeek Harness. На базе `pdfjs-dist` проверяет наличие текстового слоя, восстанавливает строки и столбцы методом кластеризации координат и экспортирует RFC 4180 CSV с нейтрализацией формул Excel и квитанцией SHA-256.

## Быстрый старт

1. Установите плагин:

```sh
dsh plugin --profile web add dsh-pdf-table
```

2. Минимальная конфигурация (`cordis.patch.yml`):

```yaml
- insert:
    - id: dsh-pdf-table
      name: dsh-pdf-table
```

3. Проверьте на встроенном примере:

```sh
node samples/quickstart/run.mjs --check
```

Удаление: `dsh plugin --profile web remove dsh-pdf-table`.

## Основные возможности

- **Проверка текстового слоя**: `pdf_inspect` выводит число страниц и символов; сканы возвращают `E_PDF_NO_TEXT_LAYER`.
- **Кластеризация по координатам**: `pdf_tables` группирует строки (`y ≤ 3pt`), ячейки (`x > 6pt`) и столбцы (`18pt`).
- **Безопасный экспорт RFC 4180 CSV**: `pdf_to_csv` сохраняет файл в `$DSH_HOME/dsh-pdf-table/exports/` и возвращает `sha256`.
- **Безопасность путей и коды ошибок**: Имена `[A-Za-z0-9._-]{1,120}`, проверка `realpath` и 12 кодов `E_PDF_*`.

## Как это работает

![Схема работы dsh-pdf-table](docs/assets/dsh-pdf-table-flow-v5-light.svg)

`pdf_inspect` проверяет путь и текстовый слой, `pdf_tables` формирует 2D-таблицы, `pdf_to_csv` записывает RFC 4180 CSV с квитанцией SHA-256.

![Пример вывода dsh-pdf-table](docs/assets/quickstart.png)

## Команды, инструменты и интерфейс

Регистрирует 3 серверных инструмента:

| Инструмент | Уровень риска | Описание |
|---|---|---|
| `pdf_inspect` | R0 только чтение | Отчёт о числе страниц, символов и наличии текстового слоя |
| `pdf_tables` | R0 только чтение | Извлекает таблицы по страницам `{ page, rows }` |
| `pdf_to_csv` | R1 локальная запись | Экспортирует RFC 4180 CSV в `$DSH_HOME/dsh-pdf-table/exports/` с `sha256` |

Подробнее в [docs/configuration.md](docs/configuration.md).

## Конфигурация

Ключи Schemastery не требуются. Переменные среды: `DSH_PDF_TABLE_HOME`, `DSH_PDF_TABLE_INPUT_ROOTS`, `DSH_PDF_TABLE_MAX_PAGES` (по умолчанию `1000`). См. [docs/configuration.md](docs/configuration.md).

## Границы безопасности, права и известные ограничения

- **Только локально**: Исходные PDF не изменяются, сетевые и LLM-запросы отсутствуют.
- **Без OCR**: Сканы возвращают `E_PDF_NO_TEXT_LAYER`. Сложные объединённые ячейки и повёрнутые страницы проверяйте вручную.
- **Без бизнес-валидации**: Шрифты, границы и суммы не проверяются.

## Совместимость

| Параметр | Требование |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| Runtime-зависимости | `pdfjs-dist 5.4.394` |
| Платформа | Любая среда с DSH (чистый ESM) |

## Расширения и продвинутое использование

- **Выборочное извлечение страниц**: После `pdf_inspect` передайте `pages: [2, 3]`.
- **Несколько каталогов**: Настройте `DSH_PDF_TABLE_INPUT_ROOTS`.

## FAQ

**Можно ли извлекать таблицы из сканов?**
Нет, сначала выполните OCR.

**Безопасны ли запятые, кавычки и формулы Excel?**
Да, применяется RFC 4180 и префикс `'` для формул.

**Что делать при смещении столбцов?**
Проверьте `rows` постранично через `pdf_tables`.

## Экосистема и совместимость

- Использует пространство имён `pdf_*`, работает с `dsh-ghg` и `dsh-table-ingest`.
- Каталог: [docs/family.md](docs/family.md).

## Разработка и лицензия

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run build
node samples/quickstart/run.mjs --check
```

Лицензия [Apache License 2.0](LICENSE).

<!-- automd:footer -->
<!-- /automd:footer -->
