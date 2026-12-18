# 0009. DeepL como padrão, com fallback até o Google

- **Status:** Substituída por [0010](0010-google-principal-fallback-deepl-chatgpt.md) (padrão e ordem; o mecanismo de fallback continua valendo)
- **Data:** 2026-12-18
- **Substitui:** a escolha do provedor padrão do [ADR 0005](0005-google-translate-como-provedor-padrao.md)

## Contexto

O DeepL traduz melhor trechos de livro, mas precisa de chave de API. O endpoint público do Google
funciona sem chave, mas não tem SLA ([0005](0005-google-translate-como-provedor-padrao.md)) e pode
responder 429. Uma tradução que falha no meio da leitura é pior que uma tradução um pouco pior.

Queremos que o usuário só precise **colar a chave do DeepL** — sem escolher endpoint, plano ou
formato — e que a extensão funcione mesmo sem chave nenhuma.

## Decisão

- O provedor padrão passa a ser o **DeepL**. O plano (Free/Pro) é deduzido da chave (`:fx`).
- Nova configuração `fallback` (ligada por padrão): se o provedor escolhido falhar (erro HTTP,
  rede, cota), a extensão tenta os **outros provedores configurados**, na ordem do registro
  `PROVIDERS` (`deepl → openai → google`). Provedores sem chave são pulados.
- O último do registro não precisa de chave (Google), então sempre há para onde cair.
- O popover mostra quem traduziu; se não foi o principal, o nome vem com "(reserva)".
- Se todos falharem, o erro mostra o motivo de cada um.
- A página de opções mostra os campos de chave de **todos** os provedores, para que qualquer um
  possa servir de reserva.

A lógica fica em `translateWithFallback` (`src/providers/index.ts`), sem dependência de `chrome.*`,
e é testada em Node.

## Consequências

- Sem chave, a extensão funciona igual a antes (Google), mas com "(reserva)" no popover, o que
  avisa que dá para melhorar colando a chave do DeepL.
- Com fallback ligado, um texto pode ser enviado a mais de um provedor quando o primeiro falha.
  Quem não quer isso desliga a opção.
- A ordem do array `PROVIDERS` agora tem significado: novos provedores com chave entram antes do Google.
- Instalações que já tinham `providerId` salvo mantêm o provedor escolhido.

## Alternativas consideradas

- **Manter o Google como padrão** — funciona sem chave, mas o usuário que tem chave do DeepL
  precisaria descobrir onde trocar.
- **Ordem de fallback configurável pelo usuário** — mais flexível, mas mais UI para um caso raro.
  Pode ser adicionado depois (`providerOrder: string[]`).
- **Embutir uma chave do projeto** — exporia a chave a qualquer um no repositório e no pacote da extensão.
