# Arquitetura

A extensão é Manifest V3 e tem quatro contextos, cada um num arquivo de entrada em `src/`:

```
┌──────────────── página do Kindle (read.amazon.*) ────────────────┐
│ book-lang.js  (MAIN world)   lê o idioma do livro das respostas   │
│                              do Kindle → <html data-kit-book-lang> │
│ content.js    (isolated)     ouve seleção/duplo clique, recorta a  │
│                              imagem, mostra o popover              │
└──────────────┬───────────────────────────────────────▲────────────┘
               │ {type:"ocr"} / {type:"translate"}      │ resposta
┌──────────────▼───────────────────────────────────────┴────────────┐
│ background.js (service worker)                                     │
│   ocr       → cria o offscreen document e repassa                  │
│   translate → lê settings, escolhe provedor, faz fetch             │
└──────────────┬─────────────────────────────┬──────────────────────┘
               │ {target:"offscreen"}         │ HTTPS
┌──────────────▼──────────────┐   ┌──────────▼────────────────────┐
│ offscreen.js  Tesseract.js  │   │ Google / DeepL / DeepSeek / ..│
└─────────────────────────────┘   └───────────────────────────────┘

options.html/options.js — escolhe provedor, idioma de destino e chaves (chrome.storage.local)
```

## Fluxo de uma tradução

1. `content/index.ts` recebe `mouseup` dentro de `#root` e procura os `.kg-selection` que o Kindle
   desenhou (ou recebe `dblclick` numa palavra `.kg-client-dictionary`).
2. `content/kindle.ts` recorta essas áreas da imagem `.kg-full-page-img img` num canvas,
   normaliza para OCR e devolve `dataUrl` + colunas.
3. O popover abre com "Reconhecendo o texto…".
4. `{type:"ocr"}` → service worker → offscreen document → Tesseract (idioma do livro).
5. O popover mostra o texto reconhecido e "Traduzindo…".
6. `{type:"translate"}` → service worker → `translateWithFallback` → `providers/<id>.ts` → API.
   Se o provedor falhar, tenta o próximo configurado (ADR 0011: Google → DeepL → DeepSeek).
7. O popover mostra a tradução ou o erro.

Cada seleção nova incrementa um `requestId`; respostas de seleções antigas são descartadas.

## Mapa de pastas

| Caminho                 | O que tem                                                     |
| ----------------------- | ------------------------------------------------------------- |
| `src/content/kindle.ts` | **Tudo** que depende do DOM do Kindle (seletores, recorte).    |
| `src/content/popover.ts`| UI do balão (Shadow DOM).                                      |
| `src/content/index.ts`  | Eventos de mouse/teclado e orquestração.                        |
| `src/content/book-lang.ts` | Detecção do idioma do livro (MAIN world).                   |
| `src/background/`       | Service worker: roteamento e chamadas aos provedores.          |
| `src/offscreen/`        | OCR com Tesseract.js.                                          |
| `src/providers/`        | Interface, registro e um arquivo por provedor.                 |
| `src/shared/`           | Mensagens, configurações e tabelas de idioma.                  |
| `src/options/`          | Página de opções.                                              |
| `static/`               | `manifest.json` e HTMLs, copiados para `dist/`.                 |
| `scripts/build.mjs`     | Build com esbuild + cópia dos arquivos do Tesseract.           |

## Depurando

- **Content script:** DevTools da aba do Kindle (os logs aparecem com `[kindle-inline-translate]`).
- **Service worker:** `chrome://extensions` → "service worker" no card da extensão.
- **OCR:** `chrome://extensions` → "offscreen.html" (aparece enquanto o documento existe).
- Depois de recarregar a extensão, recarregue também a aba do Kindle.
