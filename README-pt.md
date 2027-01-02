# dsh-pdf-table

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Local text-layer extraction only, no network calls, no model calls
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **3,350** (2026-11-02 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-11-02:2026-12-21/dsh-pdf-table); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

![dsh-pdf-table tool result card screenshot](docs/assets/dsh-pdf-table-tool-card-2026-12-13.png)

## Visão geral

`dsh-pdf-table` é um plugin local de extração de tabelas de camada de texto PDF para DeepSeek Harness. Desenvolvido com `pdfjs-dist`, ele inspeciona PDFs em busca de camadas de texto selecionáveis, reconstrói linhas e colunas tabulares por agrupamento de coordenadas e exporta arquivos CSV escapados segundo a RFC 4180 com neutralização de fórmulas do Excel e recibos SHA-256.

## Início rápido

1. Instale o plugin:

```sh
dsh plugin --profile web add dsh-pdf-table
```

2. Configuração mínima (`cordis.patch.yml`, nenhuma chave de nível de plugin obrigatória):

```yaml
- insert:
    - id: dsh-pdf-table
      name: dsh-pdf-table
```

3. Verifique com a amostra incluída:

```sh
node samples/quickstart/run.mjs --check
```

Desinstale com `dsh plugin --profile web remove dsh-pdf-table`.

## Recursos principais

- **Inspeção de camada de texto**: `pdf_inspect` relata o número de páginas, caracteres por página e páginas sem texto; PDFs digitalizados falham rapidamente com `E_PDF_NO_TEXT_LAYER`.
- **Agrupamento de tabelas baseado em coordenadas**: `pdf_tables` agrupa itens dentro de `y ≤ 3pt` em linhas, divide células em lacunas `x > 6pt`, agrupa inícios de coluna dentro de `18pt`, preenche linhas curtas e ignora linhas de texto corrido de bloco único.
- **Exportação segura em CSV RFC 4180**: `pdf_to_csv` escapa vírgulas, aspas e quebras de linha, neutraliza células iniciadas por fórmula, grava em `$DSH_HOME/dsh-pdf-table/exports/` e retorna `sha256`, contagem de linhas e tamanho em bytes.
- **Segurança de caminhos e erros acionáveis**: Impõe nomes de arquivo `[A-Za-z0-9._-]{1,120}` com verificações de contenção `realpath` e 12 códigos de erro `E_PDF_*` estáveis.

## Como funciona

![dsh-pdf-table workflow diagram](docs/assets/dsh-pdf-table-flow-v5-light.svg)

`pdf_inspect` valida o caminho de entrada e a camada de texto; `pdf_tables` agrupa as páginas selecionadas em grades 2D de strings; `pdf_to_csv` aplica o escape RFC 4180 e verificações de `safeExportPath` antes de gravar em `exports/` com um recibo SHA-256.

![dsh-pdf-table quickstart terminal output](docs/assets/quickstart.png)

## Comandos, ferramentas e interface

Este é um plugin de ferramentas exclusivo do host, sem comandos de barra, rotas web ou slots de UI no cliente. Ele registra 3 ferramentas:

| Ferramenta | Nível de risco | Descrição |
|---|---|---|
| `pdf_inspect` | R0 somente leitura | Relata contagem de páginas, caracteres por página e presença de camada de texto |
| `pdf_tables` | R0 somente leitura | Extrai tabelas agrupadas por coordenadas por página como `{ page, rows }` |
| `pdf_to_csv` | R1 escrita local | Exporta CSV RFC 4180 para `$DSH_HOME/dsh-pdf-table/exports/` com `sha256` |

Consulte [docs/configuration.md](docs/configuration.md) para parâmetros, limiares e todos os 12 códigos de erro.

## Configuração

Nenhuma chave de configuração Schemastery é necessária. Use `DSH_PDF_TABLE_HOME`, `DSH_PDF_TABLE_INPUT_ROOTS` e `DSH_PDF_TABLE_MAX_PAGES` (padrão `1000`) para configurar diretórios e limites de página. Consulte [docs/configuration.md](docs/configuration.md) para todos os detalhes.

## Limites de segurança, permissões e limitações conhecidas

- **Somente local e isolamento de caminhos**: PDFs de origem são somente leitura, com zero chamadas de rede ou LLM. As leituras de entrada usam por padrão o diretório de trabalho atual (`DSH_PDF_TABLE_INPUT_ROOTS` para expandir); as gravações permanecem dentro de `$DSH_HOME/dsh-pdf-table/exports/` com verificação `realpath`.
- **Escopo de camada de texto e layout**: Não realiza OCR (digitalizações somente de imagem retornam `E_PDF_NO_TEXT_LAYER`). O agrupamento heurístico pode desalinhar células mescladas, linhas multilinhas, páginas rotacionadas, texto vertical ou múltiplas tabelas distintas na mesma página.
- **Sem validação de domínio**: Não restaura fontes, bordas ou fórmulas, e não verifica valores monetários ou unidades.

## Compatibilidade

| Dimensão | Requisito |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` |
| Node.js | `>=24.9.0 <25 || >=26.13.1` |
| Dependências de execução | `pdfjs-dist 5.4.394` |
| Plataforma | Qualquer ambiente que execute DSH (ESM puro) |

## Extensões e uso avançado

- **Extração seletiva de páginas**: Execute `pdf_inspect` primeiro em relatórios grandes e depois passe `pages: [2, 3]` para `pdf_tables` ou `pdf_to_csv` para processar apenas as páginas-alvo.
- **Acesso de entrada multirraiz**: Configure `DSH_PDF_TABLE_INPUT_ROOTS` ao ler PDFs de vários diretórios aprovados.

## Perguntas frequentes

**Ele consegue extrair tabelas de PDFs digitalizados ou fotografados?**  
Não. Execute OCR primeiro para gerar um PDF com camada de texto e depois verifique `total_chars > 0` com `pdf_inspect`.

**Vírgulas, aspas e fórmulas do Excel são tratadas com segurança na saída CSV?**  
Sim. A saída segue as aspas da RFC 4180 e adiciona `'` como prefixo às células que começam com `=`, `+`, `-`, `@` ou caracteres de controle, mantendo números simples intactos.

**E se o alinhamento das colunas parecer incorreto em uma página complexa?**  
Inspecione o array bruto `rows` de `pdf_tables` uma página por vez via `pages`; páginas com múltiplas tabelas de layouts de colunas diferentes podem exigir divisão/limpeza manual.

## Ecossistema e interoperabilidade

- Usa o namespace de ferramentas `pdf_*` e injeta apenas `tools` do host. Combina com [dsh-ghg](https://github.com/PerryLink/dsh-ghg), [dsh-table-ingest](https://github.com/PerryLink/dsh-table-ingest) e plugins subsequentes de auditoria CSV.
- Consulte [docs/family.md](docs/family.md) para o catálogo completo de 99 plugins PerryLink DSH.

## Desenvolvimento e licença

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run build
node samples/quickstart/run.mjs --check
```

`pnpm run check` executa `lint`, `typecheck`, `test` e `gate`. Licenciado sob [Apache License 2.0](LICENSE) (veja também `NOTICE` e `THIRD-PARTY-NOTICES`). Plugin comunitário, sem afiliação com a DeepSeek.

<!-- automd:footer -->
<!-- /automd:footer -->
