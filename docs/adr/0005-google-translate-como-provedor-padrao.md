# 0005. Google Translate como provedor padrão

- **Status:** Aceita (reafirmada em [0010](0010-google-principal-fallback-deepl-chatgpt.md), que adiciona o fallback)
- **Data:** 2026-12-18

## Contexto

O provedor padrão precisa funcionar logo após instalar, sem cadastro nem chave. DeepL e OpenAI
exigem chave de API; a Cloud Translation API oficial do Google também (e cobrança).

## Decisão

O padrão é o Google Translate pelo endpoint público usado pelos clientes web do Google:
`https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=<lang>&dt=t&q=<texto>`.

## Consequências

- Funciona sem configuração.
- O endpoint **não é documentado nem tem SLA**: pode mudar formato, limitar taxa (HTTP 429) ou ser
  bloqueado. O erro aparece no popover com o status HTTP.
- O texto vai na URL (GET); por isso limitamos o texto a 5000 caracteres (`MAX_TEXT_LENGTH`).
- Se o endpoint deixar de funcionar, o caminho previsto é um campo opcional de chave da Cloud
  Translation API v2 no mesmo provedor.

## Alternativas consideradas

- **Cloud Translation API oficial** — confiável, mas exige conta, chave e faturamento desde o primeiro uso.
- **Abrir translate.google.com** — é o comportamento que queremos eliminar ([0002](0002-traducao-inline-na-pagina.md)).
