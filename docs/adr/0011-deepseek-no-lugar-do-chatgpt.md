# 0011. DeepSeek no lugar do ChatGPT

- **Status:** Aceita
- **Data:** 2026-12-18
- **Altera:** [0010](0010-google-principal-fallback-deepl-chatgpt.md) (o último provedor da cadeia)

## Contexto

A segunda reserva da cadeia era o ChatGPT (OpenAI). O DeepSeek oferece um modelo rápido e barato,
`deepseek-flash`, com API compatível com a da OpenAI (`POST https://api.deepseek.com/chat/completions`,
`Authorization: Bearer <chave>`, resposta em `choices[0].message.content`).

## Decisão

- Removemos o provedor OpenAI e adicionamos `src/providers/deepseek.ts` (id `deepseek`), com o
  mesmo prompt de tradução e modelo padrão `deepseek-flash` (configurável).
- A cadeia de fallback fica **Google → DeepL → DeepSeek**.
- `host_permissions` troca `https://api.openai.com/*` por `https://api.deepseek.com/*`.

## Consequências

- Quem tinha chave da OpenAI salva perde essa reserva; quem tinha a OpenAI como principal volta
  para o padrão (Google), porque `getProvider` cai no primeiro do registro para ids desconhecidos.
- O modo de raciocínio ("thinking") do DeepSeek fica no padrão da API. Desligá-lo deixaria a
  tradução mais rápida, mas o campo exato não foi confirmado na documentação; está marcado como
  `shortcut:` no código.
- Voltar a ter a OpenAI é só restaurar o arquivo do provedor e o host (o histórico do git tem o
  código).

## Alternativas consideradas

- **Manter OpenAI e DeepSeek** — mais uma chave para gerenciar sem necessidade pedida.
- **Um provedor "compatível com OpenAI" com URL configurável** — flexível, mas exigiria
  permissões de host dinâmicas (`optional_host_permissions`); fica para quando houver demanda.
