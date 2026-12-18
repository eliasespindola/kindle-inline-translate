# 0007. Configurações e chaves em `chrome.storage.local`

- **Status:** Aceita
- **Data:** 2026-12-18

## Contexto

As configurações incluem chaves de API (DeepL, OpenAI). O projeto original usava
`chrome.storage.sync`, que replica os dados pela conta Google do usuário em todos os navegadores.

## Decisão

Tudo fica em **`chrome.storage.local`** (`src/shared/settings.ts`), no formato:

```ts
{ enabled, providerId, targetLang, providerConfig: { [providerId]: { [campo]: valor } } }
```

## Consequências

- Chaves não saem do dispositivo via Chrome Sync.
- O usuário precisa configurar a extensão em cada navegador.
- `chrome.storage.local` não é criptografado em disco; quem tem acesso ao perfil do Chrome tem
  acesso às chaves. Isso é documentado na página de opções e no README.

## Alternativas consideradas

- **`storage.sync`** — conveniente, mas replica segredos.
- **Separar preferências (sync) de chaves (local)** — possível no futuro se a conveniência for pedida.
