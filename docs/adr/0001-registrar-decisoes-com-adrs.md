# 0001. Registrar decisões com ADRs

- **Status:** Aceita
- **Data:** 2026-12-18

## Contexto

O projeto é open source e vai receber contribuições de pessoas que não participaram das decisões
iniciais. Várias escolhas aqui não são óbvias lendo o código (por que OCR? por que um offscreen
document? por que as chaves não sincronizam?) e, sem registro, acabam sendo refeitas ou
desfeitas por engano.

## Decisão

Vamos registrar cada decisão de arquitetura em um ADR curto em `docs/adr/`, no formato de
[`template.md`](template.md) (inspirado no formato de Michael Nygard / MADR), em português.

## Consequências

- Quem chega entende o "porquê" sem precisar perguntar.
- PRs que mudam uma decisão precisam de um novo ADR, o que deixa a mudança explícita na revisão.
- Custo pequeno: um arquivo markdown por decisão.
