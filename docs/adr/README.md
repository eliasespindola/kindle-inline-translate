# Architecture Decision Records (ADRs)

Cada decisão de arquitetura relevante fica registrada aqui, em um arquivo numerado. Um ADR explica
**por que** o código é como é: o contexto, a decisão e o que ela custa.

| #    | Decisão                                                                  | Status |
| ---- | ------------------------------------------------------------------------ | ------ |
| 0001 | [Registrar decisões com ADRs](0001-registrar-decisoes-com-adrs.md)        | Aceita |
| 0002 | [Tradução inline na página, sem abrir abas](0002-traducao-inline-na-pagina.md) | Aceita |
| 0003 | [OCR com Tesseract em um offscreen document](0003-ocr-com-tesseract-em-offscreen.md) | Aceita |
| 0004 | [Interface genérica de provedores de tradução](0004-interface-generica-de-provedores.md) | Aceita |
| 0005 | [Google Translate como provedor padrão](0005-google-translate-como-provedor-padrao.md) | Aceita |
| 0006 | [Chamadas aos provedores no service worker](0006-traducao-no-service-worker.md) | Aceita |
| 0007 | [Configurações e chaves em `chrome.storage.local`](0007-configuracoes-em-storage-local.md) | Aceita |
| 0008 | [TypeScript + esbuild, sem framework de UI](0008-typescript-esbuild-sem-framework.md) | Aceita |
| 0009 | [DeepL como padrão, com fallback até o Google](0009-deepl-padrao-com-fallback.md) | Substituída por 0010 |
| 0010 | [Google como principal, com fallback DeepL → ChatGPT](0010-google-principal-fallback-deepl-chatgpt.md) | Aceita (ChatGPT → DeepSeek em 0011) |
| 0011 | [DeepSeek no lugar do ChatGPT](0011-deepseek-no-lugar-do-chatgpt.md) | Aceita |

## Como propor um ADR

1. Copie [`template.md`](template.md) para `NNNN-titulo-curto.md` com o próximo número.
2. Preencha com status **Proposta** e abra um PR junto com (ou antes de) o código.
3. Quando o PR for aceito, mude o status para **Aceita** e adicione a linha na tabela acima.

ADRs não são editados depois de aceitos. Para mudar uma decisão, escreva um novo ADR e marque o
antigo como **Substituída por NNNN**.
