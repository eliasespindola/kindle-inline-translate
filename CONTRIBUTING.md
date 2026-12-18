# Como contribuir

Obrigado pelo interesse! Issues e PRs são bem-vindos.

## Preparando o ambiente

```bash
git clone <url-do-repo> && cd kindle-inline-translate
npm install
npm run watch
```

Carregue `dist/` em `chrome://extensions` (Modo do desenvolvedor → Carregar sem compactação).
Após cada rebuild, clique em recarregar na extensão e recarregue a aba do Kindle.

Leia antes: [arquitetura](docs/architecture.md) e os [ADRs](docs/adr/README.md).

## Antes de abrir um PR

```bash
npm test
npm run typecheck
npm run build
```

- Teste manualmente no Kindle Cloud Reader (tema claro e escuro, seleção e duplo clique).
- Mudou uma decisão de arquitetura (nova dependência, novo contexto da extensão, nova permissão,
  outra forma de guardar dados)? Inclua um ADR novo em `docs/adr/` — veja o
  [template](docs/adr/template.md).
- Novo provedor? Siga [docs/adding-a-provider.md](docs/adding-a-provider.md).

## Convenções

- TypeScript estrito; imports relativos com extensão `.ts`; sem `enum`/`namespace`
  (o Node roda os testes sem compilar).
- Código e comentários em inglês; textos para o usuário e documentação em português.
- Tudo que depende do DOM do Kindle fica em `src/content/kindle.ts`.
- Nunca use `innerHTML` com texto vindo de provedor ou do livro.
- Commits no estilo [Conventional Commits](https://www.conventionalcommits.org/pt-br/)
  (`feat:`, `fix:`, `docs:`...).

## Reportando problemas

Inclua: versão do Chrome, domínio do Kindle (`read.amazon.com`, `ler.amazon.com.br`...), provedor
usado, idioma do livro e, se possível, o erro do console da aba e do service worker. **Não cole
chaves de API.**
