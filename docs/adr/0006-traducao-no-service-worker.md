# 0006. Chamadas aos provedores no service worker

- **Status:** Aceita
- **Data:** 2026-12-18

## Contexto

Em MV3, `fetch` feito por um content script segue o CORS da página (`read.amazon.com`), então
chamadas a `api.deepl.com` ou `api.openai.com` seriam bloqueadas. Além disso, o content script roda
ao lado de código da Amazon; quanto menos segredo passar por ali, melhor.

## Decisão

O content script só envia mensagens (`{ type: "ocr" }`, `{ type: "translate", text }`). O **service
worker** lê as configurações, escolhe o provedor e faz o `fetch` usando `host_permissions`.
Chaves de API nunca são enviadas ao content script.

## Consequências

- Sem problemas de CORS; as chaves ficam em contextos da extensão.
- Cada host de provedor precisa estar em `host_permissions` (há teste para isso). O usuário vê
  essas permissões ao instalar.
- O service worker não guarda estado entre mensagens (o Chrome o encerra quando ocioso).

## Alternativas consideradas

- **fetch no content script** — bloqueado por CORS na maioria das APIs.
- **`optional_host_permissions` pedidas por provedor** — melhor para privacidade, mas adiciona fluxo
  de permissão na página de opções. Candidata a melhoria futura.
