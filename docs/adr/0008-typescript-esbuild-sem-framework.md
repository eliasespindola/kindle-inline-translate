# 0008. TypeScript + esbuild, sem framework de UI

- **Status:** Aceita
- **Data:** 2026-12-18

## Contexto

O projeto original usa React, Babel, Webpack e Cypress. A UI desta extensão é pequena (um popover
e uma página de opções), e queremos que um contribuidor consiga ler e mudar tudo rápido.

## Decisão

- **TypeScript** estrito, só com sintaxe "apagável" (`erasableSyntaxOnly`), para que o Node rode os
  testes direto dos `.ts`.
- **esbuild** para empacotar (`scripts/build.mjs`): um bundle IIFE por ponto de entrada.
- **DOM puro** na UI, sem React.
- **`node --test`** para testes, sem framework de testes.

## Consequências

- Dependências: `tesseract.js` em runtime; `esbuild`, `typescript` e tipos em dev.
- Build em menos de um segundo; `npm run watch` para desenvolvimento.
- Requer Node 22.18+ (type stripping nativo).
- Se a UI crescer muito (ex.: histórico, flashcards), reavaliar um framework em um novo ADR.

## Alternativas consideradas

- **Manter a stack do projeto original** — mais peças para manter do que o problema pede.
- **Vite + CRXJS** — bom DX, mas outra camada de configuração para pouco ganho aqui.
