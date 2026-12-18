# 0010. Google como principal, com fallback DeepL → ChatGPT

- **Status:** Aceita, com o ChatGPT trocado pelo DeepSeek em [0011](0011-deepseek-no-lugar-do-chatgpt.md)
- **Data:** 2026-12-18
- **Substitui:** [0009](0009-deepl-padrao-com-fallback.md) (só a ordem e o padrão; o mecanismo de fallback continua)

## Contexto

O [0009](0009-deepl-padrao-com-fallback.md) colocou o DeepL como padrão. Mas o Google é a
integração principal do projeto: funciona para qualquer pessoa logo após instalar, sem cadastro.
O ponto fraco dele é o endpoint público limitar a taxa (HTTP 429) — e é exatamente aí que o
fallback deve entrar.

## Decisão

- O padrão volta a ser o **Google Translate**.
- A ordem do registro `PROVIDERS` (e portanto do fallback) é **Google → DeepL → ChatGPT**.
- Se o Google falhar (429, outro erro HTTP, rede), a extensão tenta o DeepL e depois o ChatGPT,
  **pulando quem estiver sem chave**. O usuário só precisa colar as chaves nas opções.
- O mecanismo do 0009 continua igual: provedor escolhido primeiro, depois os outros configurados
  na ordem do registro; "(reserva)" no popover; erro com o motivo de cada um se todos falharem.

## Consequências

- Sem chave nenhuma, funciona como no início (só Google); com chaves, o 429 do Google deixa de
  interromper a leitura.
- Quem escolher outro principal (ex.: DeepL) tem a ordem DeepL → Google → ChatGPT.
- Com fallback ligado, um trecho pode ir ao DeepL/OpenAI quando o Google falha; quem não quer
  desliga a opção.

## Alternativas consideradas

- **DeepL como padrão (0009)** — melhor tradução, mas exige chave antes do primeiro uso.
