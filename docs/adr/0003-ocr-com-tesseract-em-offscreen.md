# 0003. OCR com Tesseract em um offscreen document

- **Status:** Aceita
- **Data:** 2026-12-18

## Contexto

O Kindle Cloud Reader **não expõe o texto do livro no DOM**: cada página é uma imagem, e sobre ela
existem apenas `<span>`s transparentes (`.kg-client-dictionary`, `.kg-selection`) com a posição
de palavras e da seleção. Para saber o que o usuário selecionou é preciso recortar a imagem da
página e reconhecer o texto (OCR) — o mesmo caminho do projeto original.

Em Manifest V3 o background é um service worker, que não pode criar Web Workers nem manter o
Tesseract carregado; e rodar o Tesseract no content script pesaria a página do Kindle.

## Decisão

Vamos usar o **Tesseract.js** dentro de um **offscreen document** (`chrome.offscreen`, razão
`WORKERS`):

1. o content script recorta a área selecionada da imagem da página em um `<canvas>`, normaliza
   para tons de cinza (invertendo temas escuros) e envia um `dataURL` + as colunas da página;
2. o service worker cria o offscreen document sob demanda e repassa o pedido;
3. o offscreen document mantém um worker do Tesseract por idioma e o encerra após 5 minutos ocioso.

O idioma do OCR vem do próprio livro: `book-lang.ts` roda no *MAIN world*, lê a resposta de
`/renderer/render` do Kindle e grava o idioma em `<html data-kit-book-lang>`. Sem idioma
conhecido, usamos inglês (`eng`).

Os arquivos do worker e do core WASM são empacotados na extensão (`dist/lib/`); por isso o
manifest declara `'wasm-unsafe-eval'` no CSP das páginas da extensão.

## Consequências

- Funciona com qualquer livro, sem depender de texto no DOM.
- A qualidade da tradução depende da qualidade do OCR (fontes incomuns, itálico, notas de rodapé).
- Os modelos de idioma (`*.traineddata`) são baixados do CDN jsdelivr na primeira vez e ficam em
  cache (IndexedDB). Só o modelo é baixado; nenhum texto do livro sai para o CDN.
- Requer Chrome 116+ (`chrome.offscreen` + `chrome.runtime.getContexts`).

## Alternativas consideradas

- **Ler o texto do DOM** — não existe no Kindle Cloud Reader.
- **OCR na nuvem (Google Vision etc.)** — exigiria chave e enviaria imagens das páginas a terceiros.
- **Pedir ao LLM que leia a imagem** — só funcionaria com provedores multimodais e pagos.
