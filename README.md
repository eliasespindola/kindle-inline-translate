# Kindle Inline Translate

Extensão para Chrome que traduz trechos do **Kindle Cloud Reader** (`read.amazon.com`,
`ler.amazon.com.br`, ...) **direto na página**: selecione um trecho (ou dê duplo clique numa
palavra) e a tradução aparece num balão logo abaixo do texto — sem abrir abas ou janelas.

Baseada em [motiko/kcr-translate-ext](https://github.com/motiko/kcr-translate-ext) (MIT), que abria
o Google Translate numa nova aba a cada tradução.

## Tradutores

| Provedor            | Precisa de chave? | Observação                                         |
| ------------------- | ----------------- | -------------------------------------------------- |
| Google Translate    | Não               | **Padrão.** Endpoint público, sem SLA ([ADR 0005](docs/adr/0005-google-translate-como-provedor-padrao.md)). |
| DeepL               | Sim               | 1ª reserva. Só cole a chave: Free (`...:fx`) e Pro são detectados por ela. |
| DeepSeek            | Sim               | 2ª reserva. Modelo configurável (padrão `deepseek-flash`). |

**Fallback:** `Google → DeepL → DeepSeek`. Se o Google falhar (ex.: HTTP 429 por limite de taxa),
a extensão tenta o DeepL e depois o DeepSeek, pulando quem estiver sem chave. O balão mostra
"(reserva)" quando isso acontece. Dá para desligar nas opções. Detalhes no
[ADR 0010](docs/adr/0010-google-principal-fallback-deepl-chatgpt.md).

Quer outro? Veja [docs/adding-a-provider.md](docs/adding-a-provider.md) — é um arquivo e uma linha.

## Instalação (modo desenvolvedor)

Requer Node 22.18+ e Chrome 116+.

```bash
npm install
npm run build
```

1. Abra `chrome://extensions` e ative o **Modo do desenvolvedor**.
2. Clique em **Carregar sem compactação** e escolha a pasta `dist/`.
3. Abra um livro no Kindle Cloud Reader e selecione um trecho.

Já funciona com o Google, sem configurar nada. Para ter reserva quando o Google limitar, clique no
ícone da extensão e cole as chaves do DeepL (gratuita em [deepl.com/pro-api](https://www.deepl.com/pro-api))
e/ou do DeepSeek ([platform.deepseek.com](https://platform.deepseek.com)).

## Como funciona

O Kindle Cloud Reader desenha cada página como **imagem** — não há texto no DOM. Por isso a extensão
recorta a área selecionada, reconhece o texto com OCR (Tesseract.js) e envia o resultado ao tradutor
escolhido. Detalhes em [docs/architecture.md](docs/architecture.md).

```
seleção no Kindle → recorte da imagem → OCR (offscreen) → provedor (service worker) → popover na página
```

## Privacidade

- O texto reconhecido é enviado **somente** ao tradutor escolhido.
- Chaves de API ficam em `chrome.storage.local` (não sincronizam) e nunca chegam à página do Kindle.
- Na primeira vez em cada idioma, o modelo de OCR é baixado do CDN jsdelivr (nenhum texto do livro é enviado).

## Desenvolvimento

```bash
npm run watch      # rebuild a cada alteração (recarregue a extensão em chrome://extensions)
npm test           # testes unitários (node --test)
npm run typecheck  # tsc --noEmit
npm run zip        # gera kindle-inline-translate.zip para publicar
```

## Documentação

- [Arquitetura](docs/architecture.md)
- [Como adicionar um provedor](docs/adding-a-provider.md)
- [Decisões de arquitetura (ADRs)](docs/adr/README.md)
- [Como contribuir](CONTRIBUTING.md)

## Limitações conhecidas

- A qualidade depende do OCR: fontes decorativas, itálicos e notas de rodapé podem sair com erros.
- Os seletores do Kindle (`.kg-selection`, `.kg-full-page-img`...) não são uma API pública; se a
  Amazon mudar o leitor, ajuste `src/content/kindle.ts`.
- Interface só em português por enquanto.
- Sem ícone próprio ainda (o Chrome mostra a inicial do nome).

## Licença

[MIT](LICENSE). Partes do código (seletores do Kindle, recorte da imagem, detecção do idioma do
livro, tabela de idiomas do OCR) vêm de kcr-translate-ext © 2021 Moti Korets, também MIT.
