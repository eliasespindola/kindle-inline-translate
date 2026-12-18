# 0004. Interface genérica de provedores de tradução

- **Status:** Aceita
- **Data:** 2026-12-18

## Contexto

O Google Translate é a integração principal, mas queremos DeepL, ChatGPT e outros sem que cada novo
provedor exija mexer no content script, no service worker ou na página de opções.

## Decisão

Todo provedor implementa `TranslationProvider` (`src/providers/types.ts`):

```ts
interface TranslationProvider {
  id: string;            // estável, salvo nas configurações
  label: string;         // nome exibido
  fields: ProviderField[]; // o que pedir ao usuário (chave, modelo...)
  hosts: string[];       // hosts chamados; precisam estar em host_permissions
  translate(req: { text; targetLang }, config): Promise<{ text; detectedSourceLang? }>;
}
```

e é registrado em uma linha em `src/providers/index.ts` (`PROVIDERS`). A página de opções gera os
campos a partir de `fields`; o service worker valida os campos obrigatórios e chama `translate`.
Os idiomas de destino são códigos BCP 47 (`pt-BR`, `zh-CN`...) e cada provedor converte para o
formato da sua API.

## Consequências

- Adicionar um provedor = um arquivo + uma linha no registro + o host no manifest
  (ver [docs/adding-a-provider.md](../adding-a-provider.md)). Um teste garante que os `hosts` de
  todo provedor estão no manifest.
- Provedores são funções puras sobre `fetch`, testáveis em Node com `fetch` simulado.
- A interface é a mínima para traduzir um trecho; recursos como glossário, formalidade ou streaming
  exigiriam estendê-la (com novo ADR).

## Alternativas consideradas

- **`if/else` por provedor no service worker** — espalha conhecimento de cada API pelo código.
- **Plugins carregados dinamicamente** — MV3 proíbe código remoto; todo provedor precisa estar no bundle.
