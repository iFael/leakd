# Como contribuir com o Leakd

Estas regras valem para todas as pessoas e para assistentes de IA. Várias delas são **bloqueadas automaticamente** pelo GitHub: se você quebrar uma, o Pull Request não passa.

## 1. Branches

- **`dev`** é a base de tudo. Toda branch nova nasce dela.
- **`main`** é produção. Ninguém cria branch a partir dela e ninguém abre Pull Request para ela.
- Ninguém envia commits direto para `dev` ou `main`. As duas só mudam por Pull Request.

### Criando uma branch

```bash
git checkout dev
git pull --ff-only
git checkout -b feat/tela-de-login
```

### Nome da branch

Tudo em **minúsculo**, sem acento e sem espaço, no formato `tipo/descricao-curta`. O nome já é a descrição do que a branch faz.

| Tipo        | Quando usar                                | Exemplo                        |
| ----------- | ------------------------------------------ | ------------------------------ |
| `feat/`     | Funcionalidade nova                        | `feat/tela-de-login`           |
| `fix/`      | Correção de erro                           | `fix/nota-errada-no-resultado` |
| `refactor/` | Melhoria de código sem mudar comportamento | `refactor/separar-conectores`  |
| `docs/`     | Documentação                               | `docs/regras-de-branch`        |
| `test/`     | Testes                                     | `test/motor-de-analise`        |
| `chore/`    | Configuração, dependências, manutenção     | `chore/atualizar-dependencias` |

Regra exata, conferida automaticamente: `^(feat|fix|refactor|docs|test|chore)/[a-z0-9]+(-[a-z0-9]+)*$`

## 2. Pull Requests

- **Sempre para a `dev`.** Um PR para a `main` é recusado automaticamente.
- O título do PR é o próprio nome da branch, por exemplo `feat/tela-de-login`.
- **PR sem descrição.** O campo de descrição fica vazio; o nome da branch já diz o que foi feito.
- O PR só entra depois de:
  - passar em todas as verificações automáticas (nome da branch, destino do PR, busca de segredos e, quando existirem, testes e lint);
  - estar dentro de uma fase cujo plano o dono do projeto aprovou (PRs que mudam o banco de produção, em `supabase/migrations`, esperam a liberação dele, PR a PR);
  - ter todas as conversas resolvidas.
- **No merge, a mensagem do commit é só o nome da branch** e a descrição estendida fica vazia. O GitHub já preenche assim.
- PRs pequenos e com um assunto só. Fica mais fácil revisar.

### Antes de abrir o PR

Rode na raiz, na ordem:

```bash
pnpm format
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

É o mesmo que a verificação `qualidade` faz. Se passar no seu computador, passa no PR.

### Quando a `dev` andar

Se a `dev` recebeu coisas novas depois que você criou a branch, traga a sua branch para cima dela com **rebase**:

```bash
git fetch origin
git rebase origin/dev
git push --force-with-lease
```

**Nunca use o botão "Update branch" do GitHub.** Ele cria commits "Merge branch 'dev' into …", que sujam o histórico. O `--force-with-lease` só pode ser usado na sua própria branch, nunca na `dev` ou na `main`.

## 3. Commits

Mensagens em português, no formato `tipo: o que mudou`:

```
feat: adiciona tela de login com dados de exemplo
fix: corrige cálculo da nota quando não há problemas
```

## 4. Segurança

- **Nunca** envie senha, chave de API, token ou arquivo `.env` para o repositório. O repositório é público. Uma busca automática de segredos roda em todo PR e o GitHub bloqueia envios com segredos conhecidos.
- Se um segredo vazar por engano, **troque o segredo na hora** (apagar o commit não basta) e avise o responsável.
- Falhas de segurança no próprio Leakd: veja [SECURITY.md](SECURITY.md).

## 5. Código

- Código limpo, organizado e fácil de ler por qualquer pessoa.
- TypeScript em modo estrito.
- Nomes que explicam o que a coisa faz e funções pequenas.
- Comentários só onde o porquê não é óbvio.
- Organização por funcionalidade. O motor de análise fica separado das telas, e cada plataforma é um conector independente.
- Visual só pelos tokens e componentes do guia de identidade, com classes do Tailwind. Nada de cor solta no código nem arquivo de CSS por tela.
- Detalhes em [docs/arquitetura.md](docs/arquitetura.md).
