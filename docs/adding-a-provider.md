# Como adicionar um provedor de tradução

Exemplo: um provedor fictício "Acme Translate". Contexto em
[ADR 0004](adr/0004-interface-generica-de-provedores.md).

## 1. Crie `src/providers/acme.ts`

```ts
import { fetchJson, type TranslationProvider } from "./types.ts";

export const acme: TranslationProvider = {
  id: "acme",                         // nunca renomeie: fica salvo nas configurações
  label: "Acme Translate",
  fields: [
    { key: "apiKey", label: "Chave da API", type: "password", required: true },
  ],
  hosts: ["https://api.acme.example/*"],
  async translate({ text, targetLang }, { apiKey }) {
    const data = await fetchJson<{ result: string }>(this.label, "https://api.acme.example/v1/translate", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ text, to: targetLang }),
    });
    return { text: data.result };
  },
};
```

- `targetLang` é BCP 47 (`pt-BR`, `en`, `zh-CN`...; lista em `src/shared/languages.ts`). Converta
  para o formato da sua API dentro do provedor.
- Use `fetchJson`: ele gera mensagens de erro com o nome do provedor e o status HTTP.
- Lance `Error` com mensagem legível em caso de resposta inesperada; ela aparece no popover.
- Campos `required` são validados antes de `translate` ser chamado.

## 2. Registre em `src/providers/index.ts`

```ts
export const PROVIDERS = [google, deepl, openai, acme];
```

A ordem é a ordem do fallback ([ADR 0010](adr/0010-google-principal-fallback-deepl-chatgpt.md)):
o primeiro é o padrão, os seguintes são tentados quando ele falha.

## 3. Adicione o host em `static/manifest.json`

Inclua cada item de `hosts` em `host_permissions`. O teste
`lists every provider host in the manifest's host_permissions` falha se esquecer.

## 4. Teste

Adicione casos em `src/providers/providers.test.ts` com `fetch` simulado (veja os existentes):
o formato da requisição enviada e o parse da resposta.

```bash
npm test && npm run typecheck
```

Depois teste de verdade: `npm run build`, recarregue a extensão, escolha o provedor nas opções e
traduza um trecho no Kindle.
