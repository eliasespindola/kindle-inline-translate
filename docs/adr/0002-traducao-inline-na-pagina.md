# 0002. Tradução inline na página, sem abrir abas

- **Status:** Aceita
- **Data:** 2026-12-18

## Contexto

O projeto de origem, [motiko/kcr-translate-ext](https://github.com/motiko/kcr-translate-ext),
reconhece o texto selecionado no Kindle Cloud Reader e então chama
`window.open("https://translate.google.com/#auto/en/<texto>")`. Cada tradução abre uma nova
janela/aba, o que tira o leitor do livro, acumula abas e quebra o ritmo de leitura.

## Decisão

Vamos mostrar a tradução **em um popover na própria página do Kindle**, ancorado logo abaixo (ou
acima, se não couber) do trecho selecionado. O popover:

- vive em um **Shadow DOM** (`<kit-translate-popover>`), para que o CSS do Kindle não o afete e o
  nosso não vaze para o Kindle;
- mostra o texto reconhecido (OCR), o estado ("Reconhecendo…", "Traduzindo…"), a tradução ou o
  erro, e o nome do provedor usado;
- fecha com `Esc`, com o botão `×` ou com um clique fora dele;
- insere o texto com `textContent`, nunca `innerHTML`, porque a resposta do provedor é externa.

Para isso a extensão precisa obter a tradução via API (ver [0004](0004-interface-generica-de-provedores.md)
e [0006](0006-traducao-no-service-worker.md)) em vez de abrir a página web do tradutor.

## Consequências

- O leitor nunca sai do livro.
- Passamos a depender de APIs de tradução, não só de páginas web: cada provedor precisa de um
  adaptador e, às vezes, de uma chave.
- Seleções muito longas geram popovers longos; o card tem `max-height: 50vh` com rolagem.
- O modo "Google Translate Extension" do projeto original (que dispara a extensão oficial do
  Google sobre um texto invisível) não foi portado.

## Alternativas consideradas

- **Abrir uma aba/janela (comportamento original)** — é exatamente o problema que motivou o projeto.
- **iframe com translate.google.com embutido** — o Google bloqueia ser embutido (`X-Frame-Options`).
- **Side panel do Chrome (`chrome.sidePanel`)** — não tira o usuário da aba, mas afasta a tradução
  do texto e ocupa largura fixa da tela do livro. Pode virar uma opção futura.
