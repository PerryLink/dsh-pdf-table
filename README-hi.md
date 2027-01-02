# dsh-pdf-table

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Local text-layer extraction only, no network calls, no model calls
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **3,350** (2026-11-02 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-11-02:2026-12-21/dsh-pdf-table); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

![dsh-pdf-table tool result card screenshot](docs/assets/dsh-pdf-table-tool-card-2026-12-13.png)

## अवलोकन

`dsh-pdf-table` DeepSeek Harness के लिए एक स्थानीय PDF टेक्स्ट-लेयर तालिका निष्कर्षण प्लगइन है। `pdfjs-dist` द्वारा संचालित, यह चयन योग्य टेक्स्ट लेयर के लिए PDF का निरीक्षण करता है, निर्देशांक क्लस्टरिंग के माध्यम से सारणीबद्ध पंक्तियों और स्तंभों का पुनर्निर्माण करता है, और Excel फ़ॉर्मूला न्यूट्रलाइज़ेशन तथा SHA-256 रसीदों के साथ RFC 4180 एस्केप्ड CSV फ़ाइलें निर्यात करता है।

## त्वरित शुरुआत

1. प्लगइन इंस्टॉल करें:

```sh
dsh plugin --profile web add dsh-pdf-table
```

2. न्यूनतम कॉन्फ़िगरेशन (`cordis.patch.yml`, किसी प्लगइन-स्तरीय कुंजी की आवश्यकता नहीं):

```yaml
- insert:
    - id: dsh-pdf-table
      name: dsh-pdf-table
```

3. बंडल किए गए नमूने के साथ सत्यापित करें:

```sh
node samples/quickstart/run.mjs --check
```

`dsh plugin --profile web remove dsh-pdf-table` से अनइंस्टॉल करें।

## मुख्य क्षमताएँ

- **टेक्स्ट-लेयर निरीक्षण**: `pdf_inspect` पृष्ठ संख्या, प्रति पृष्ठ अक्षर और टेक्स्ट-रहित पृष्ठों की रिपोर्ट करता है; स्कैन किए गए PDF तुरंत `E_PDF_NO_TEXT_LAYER` के साथ विफल हो जाते हैं।
- **निर्देशांक-आधारित तालिका क्लस्टरिंग**: `pdf_tables` `y ≤ 3pt` के भीतर के आइटम को पंक्तियों में समूहित करता है, `x > 6pt` अंतराल पर सेल विभाजित करता है, `18pt` के भीतर स्तंभ प्रारंभ को क्लस्टर करता है, छोटी पंक्तियों को पैड करता है, और एकल-ब्लॉक बॉडी पंक्तियों को छोड़ देता है।
- **सुरक्षित RFC 4180 CSV निर्यात**: `pdf_to_csv` अल्पविराम, उद्धरण चिह्न और नई पंक्तियों को एस्केप करता है, फ़ॉर्मूला-उपसर्ग वाले सेल को न्यूट्रलाइज़ करता है, `$DSH_HOME/dsh-pdf-table/exports/` के अंतर्गत लिखता है, और `sha256`, पंक्ति संख्या और बाइट आकार लौटाता है।
- **पथ सुरक्षा और कार्रवाई योग्य त्रुटियाँ**: `realpath` सीमा जाँच और 12 स्थिर `E_PDF_*` त्रुटि कोड के साथ `[A-Za-z0-9._-]{1,120}` फ़ाइल नाम लागू करता है।

## यह कैसे काम करता है

![dsh-pdf-table workflow diagram](docs/assets/dsh-pdf-table-flow-v5-light.svg)

`pdf_inspect` इनपुट पथ और टेक्स्ट लेयर को मान्य करता है; `pdf_tables` चयनित पृष्ठों को 2D स्ट्रिंग ग्रिड में क्लस्टर करता है; `pdf_to_csv` SHA-256 रसीद के साथ `exports/` में लिखने से पहले RFC 4180 एस्केपिंग और `safeExportPath` जाँच लागू करता है।

![dsh-pdf-table quickstart terminal output](docs/assets/quickstart.png)

## कमांड, टूल और UI

यह केवल होस्ट-स्तरीय टूल प्लगइन है जिसमें कोई स्लैश कमांड, वेब रूट या क्लाइंट UI स्लॉट नहीं है। यह 3 टूल पंजीकृत करता है:

| टूल | जोखिम स्तर | विवरण |
|---|---|---|
| `pdf_inspect` | R0 केवल-पठन | पृष्ठ संख्या, प्रति पृष्ठ अक्षर और टेक्स्ट-लेयर उपस्थिति की रिपोर्ट करता है |
| `pdf_tables` | R0 केवल-पठन | प्रति पृष्ठ निर्देशांक-क्लस्टर की गई तालिकाओं को `{ page, rows }` के रूप में निकालता है |
| `pdf_to_csv` | R1 स्थानीय लेखन | `sha256` के साथ `$DSH_HOME/dsh-pdf-table/exports/` में RFC 4180 CSV निर्यात करता है |

पैरामीटर, सीमा मान और सभी 12 त्रुटि कोड के लिए [docs/configuration.md](docs/configuration.md) देखें।

## कॉन्फ़िगरेशन

किसी Schemastery कॉन्फ़िगरेशन कुंजी की आवश्यकता नहीं है। निर्देशिकाओं और पृष्ठ सीमाओं को कॉन्फ़िगर करने के लिए `DSH_PDF_TABLE_HOME`, `DSH_PDF_TABLE_INPUT_ROOTS`, और `DSH_PDF_TABLE_MAX_PAGES` (डिफ़ॉल्ट `1000`) का उपयोग करें। पूर्ण विवरण के लिए [docs/configuration.md](docs/configuration.md) देखें।

## सुरक्षा सीमाएँ, अनुमतियाँ और ज्ञात सीमाएँ

- **केवल-स्थानीय और पथ अलगाव**: स्रोत PDF शून्य नेटवर्क या LLM कॉल के साथ केवल-पठन रहते हैं। इनपुट पठन डिफ़ॉल्ट रूप से वर्तमान कार्य निर्देशिका तक सीमित है (विस्तार के लिए `DSH_PDF_TABLE_INPUT_ROOTS`); लेखन `realpath` सत्यापन के साथ `$DSH_HOME/dsh-pdf-table/exports/` के भीतर रहता है।
- **टेक्स्ट-लेयर और लेआउट दायरा**: कोई OCR नहीं करता (केवल-छवि स्कैन `E_PDF_NO_TEXT_LAYER` लौटाते हैं)। अनुमानी क्लस्टरिंग मर्ज किए गए सेल, बहु-पंक्ति रो, घुमाए गए पृष्ठ, ऊर्ध्वाधर टेक्स्ट या एक ही पृष्ठ पर कई असमान तालिकाओं को गलत संरेखित कर सकती है।
- **कोई डोमेन सत्यापन नहीं**: फ़ॉन्ट, बॉर्डर या फ़ॉर्मूले पुनर्स्थापित नहीं करता, और मौद्रिक आंकड़ों या इकाइयों का सत्यापन नहीं करता।

## संगतता

| आयाम | आवश्यकता |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` |
| Node.js | `>=24.9.0 <25 || >=26.13.1` |
| रनटाइम निर्भरताएँ | `pdfjs-dist 5.4.394` |
| प्लेटफ़ॉर्म | DSH चलाने वाला कोई भी वातावरण (शुद्ध ESM) |

## एक्सटेंशन और उन्नत उपयोग

- **चयनात्मक पृष्ठ निष्कर्षण**: बड़ी रिपोर्टों पर पहले `pdf_inspect` चलाएँ, फिर केवल लक्षित पृष्ठों को संसाधित करने के लिए `pdf_tables` या `pdf_to_csv` को `pages: [2, 3]` पास करें।
- **मल्टी-रूट इनपुट एक्सेस**: कई स्वीकृत निर्देशिकाओं से PDF पढ़ते समय `DSH_PDF_TABLE_INPUT_ROOTS` कॉन्फ़िगर करें।

## अक्सर पूछे जाने वाले प्रश्न

**क्या यह स्कैन किए गए या फ़ोटो खींचे गए PDF से तालिकाएँ निकाल सकता है?**  
नहीं। टेक्स्ट-लेयर PDF बनाने के लिए पहले OCR चलाएँ, फिर `pdf_inspect` से `total_chars > 0` सत्यापित करें।

**क्या CSV आउटपुट में अल्पविराम, उद्धरण चिह्न और Excel फ़ॉर्मूले सुरक्षित रूप से संभाले जाते हैं?**  
हाँ। आउटपुट RFC 4180 उद्धरण का पालन करता है और `=`, `+`, `-`, `@` या नियंत्रण वर्णों से शुरू होने वाले सेल के आगे `'` जोड़ता है जबकि सादा संख्याओं को यथावत छोड़ता है।

**यदि किसी जटिल पृष्ठ पर स्तंभ संरेखण गड़बड़ लगे तो क्या करें?**  
`pages` के माध्यम से एक बार में एक पृष्ठ पर `pdf_tables` से कच्चे `rows` सरणी का निरीक्षण करें; भिन्न स्तंभ लेआउट वाली एकाधिक तालिकाओं वाले पृष्ठों को मैन्युअल विभाजन/सफाई की आवश्यकता हो सकती है।

## इकोसिस्टम और अंतरसंचालनीयता

- `pdf_*` टूल नेमस्पेस का उपयोग करता है और केवल होस्ट `tools` इंजेक्ट करता है। [dsh-ghg](https://github.com/PerryLink/dsh-ghg), [dsh-table-ingest](https://github.com/PerryLink/dsh-table-ingest), और डाउनस्ट्रीम CSV ऑडिट प्लगइन्स के साथ जुड़ता है।
- पूर्ण 99-प्लगइन PerryLink DSH कैटलॉग के लिए [docs/family.md](docs/family.md) देखें।

## विकास और लाइसेंस

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run build
node samples/quickstart/run.mjs --check
```

`pnpm run check` `lint`, `typecheck`, `test`, और `gate` चलाता है। [Apache License 2.0](LICENSE) के तहत लाइसेंस प्राप्त (`NOTICE` और `THIRD-PARTY-NOTICES` भी देखें)। सामुदायिक प्लगइन, DeepSeek से संबद्ध नहीं।

<!-- automd:footer -->
<!-- /automd:footer -->
