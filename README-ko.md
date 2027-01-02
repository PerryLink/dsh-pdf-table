# dsh-pdf-table

[Apache-2.0](LICENSE) · DSH Plugin

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · 로컬 텍스트 레이어 추출 전용, 네트워크·모델 호출 없음
<!-- /automd:compat -->

![dsh-pdf-table 도구 카드](docs/assets/dsh-pdf-table-tool-card-2026-12-13.png)

## 개요

`dsh-pdf-table`은 DeepSeek Harness용 로컬 PDF 텍스트 레이어 표 추출 플러그인입니다. `pdfjs-dist`로 텍스트 레이어 존재 여부를 검사하고 좌표 클러스터링으로 행과 열을 복원하며, RFC 4180 이스케이프·Excel 수식 무해화·SHA-256 영수증이 포함된 CSV로 내보냅니다.

## 빠른 시작

1. 플러그인 설치:

```sh
dsh plugin --profile web add dsh-pdf-table
```

2. 최소 설정(`cordis.patch.yml`):

```yaml
- insert:
    - id: dsh-pdf-table
      name: dsh-pdf-table
```

3. 내장 샘플 검증:

```sh
node samples/quickstart/run.mjs --check
```

제거: `dsh plugin --profile web remove dsh-pdf-table`.

## 핵심 기능

- **텍스트 레이어 사전 검사**: `pdf_inspect`가 페이지 수와 문자 수를 보고하며 스캔 PDF는 `E_PDF_NO_TEXT_LAYER`를 반환합니다.
- **좌표 클러스터링**: `pdf_tables`가 `y ≤ 3pt` 행 묶기, `x > 6pt` 셀 분리, `18pt` 열 클러스터링을 수행합니다.
- **안전한 RFC 4180 CSV 내보내기**: `pdf_to_csv`가 `$DSH_HOME/dsh-pdf-table/exports/`에 저장하고 `sha256`, 행 수, 바이트 수를 반환합니다.
- **경로 보안 및 오류 코드**: `[A-Za-z0-9._-]{1,120}` 파일명 제한, `realpath` 검사, 12개 `E_PDF_*` 코드를 제공합니다.

## 작동 방식

![dsh-pdf-table 워크플로](docs/assets/dsh-pdf-table-flow-v5-light.svg)

`pdf_inspect`로 경로와 텍스트 레이어를 확인하고 `pdf_tables`로 2차원 배열을 추출한 뒤 `pdf_to_csv`가 RFC 4180 이스케이프와 `safeExportPath` 검증을 거쳐 CSV를 저장합니다.

![dsh-pdf-table 빠른 시작 출력](docs/assets/quickstart.png)

## 명령어, 도구 및 UI

호스트 전용 도구 플러그인으로 3개 도구를 등록합니다:

| 도구 | 위험 수준 | 설명 |
|---|---|---|
| `pdf_inspect` | R0 읽기 전용 | 페이지 수, 페이지별 문자 수, 텍스트 레이어 여부 확인 |
| `pdf_tables` | R0 읽기 전용 | 좌표 클러스터링으로 페이지별 `{ page, rows }` 추출 |
| `pdf_to_csv` | R1 로컬 쓰기 | `$DSH_HOME/dsh-pdf-table/exports/`에 RFC 4180 CSV 저장 및 `sha256` 반환 |

상세 내용은 [docs/configuration.md](docs/configuration.md)를 참고하세요.

## 설정

Schemastery 설정 키는 없으며 환경 변수 `DSH_PDF_TABLE_HOME`, `DSH_PDF_TABLE_INPUT_ROOTS`, `DSH_PDF_TABLE_MAX_PAGES`(기본 `1000`)로 제어합니다. 자세한 내용은 [docs/configuration.md](docs/configuration.md).

## 보안 경계, 권한 및 알려진 제한 사항

- **로컬 전용 및 읽기/쓰기 분리**: 원본 PDF는 읽기 전용이며 네트워크나 LLM 호출이 없습니다.
- **OCR 미지원**: 스캔 이미지 PDF는 `E_PDF_NO_TEXT_LAYER`를 반환합니다. 복잡한 병합 셀이나 회전 페이지는 수동 검토가 필요합니다.
- **도메인 검증 없음**: 글꼴·테두리·수식 복원이나 금액 검증은 수행하지 않습니다.

## 호환성

| 항목 | 요구 사항 |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| 런타임 의존성 | `pdfjs-dist 5.4.394` |
| 플랫폼 | DSH가 실행되는 모든 환경(순수 ESM) |

## 확장 및 고급 사용법

- **선택 페이지 추출**: `pdf_inspect` 후 `pages: [2, 3]`로 필요한 페이지만 추출합니다.
- **다중 입력 루트**: `DSH_PDF_TABLE_INPUT_ROOTS`로 승인된 여러 디렉터리를 지정할 수 있습니다.

## FAQ

**스캔 PDF에서 바로 추출할 수 있나요?**
아니요. 먼저 OCR로 텍스트 레이어를 생성한 뒤 실행하세요.

**쉼표, 따옴표, `=`로 시작하는 셀은 안전한가요?**
네. RFC 4180 이스케이프와 `'` 수식 무해화를 적용합니다.

**열 정렬이 어긋날 때는?**
`pdf_tables`로 해당 페이지 `rows`를 확인하고 표가 여러 개인 페이지는 분할해 처리하세요.

## 생태계 및 상호 운용성

- `pdf_*` 네임스페이스를 사용하며 `dsh-ghg`, `dsh-table-ingest`와 연계됩니다.
- 전체 카탈로그는 [docs/family.md](docs/family.md)를 참고하세요.

## 개발 및 라이선스

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run build
node samples/quickstart/run.mjs --check
```

[Apache License 2.0](LICENSE) 라이선스로 배포됩니다.

<!-- automd:footer -->
<!-- /automd:footer -->
