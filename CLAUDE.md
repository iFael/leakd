# Regras para assistentes de IA neste repositório

Leia e siga também o [CONTRIBUTING.md](CONTRIBUTING.md). Em caso de dúvida, pergunte antes de agir.

## Git

1. Nunca envie nada direto para as branches `dev` e `main` remotas: nada de push, force push ou reset nelas. Elas só mudam por Pull Request.
2. Mantenha `dev` e `main` locais sincronizadas com `git fetch` e `git pull --ff-only`. Se o `pull --ff-only` falhar, pare e avise.
3. Nunca faça commit direto na `dev` ou na `main` locais.
4. Todo trabalho começa numa branch nova criada a partir de `origin/dev`, com nome em minúsculo no formato `tipo/descricao-curta` (veja o CONTRIBUTING).
5. A entrega é sempre um Pull Request para a `dev`, com o nome da branch como título. Nunca abra PR para a `main`.
6. Nunca escreva descrição no PR nem na branch. O PR vai só com o título (nome da branch) e o corpo vazio.
7. No merge, a mensagem do commit é só o nome da branch, sem descrição estendida.
8. A liberação é por fase: o dono do projeto aprova o plano da fase e, dentro dela, cada PR entra quando todas as verificações passarem. No fim da fase, tudo é testado na prática e entregue para ele revisar. PRs que mudam o banco de produção (`supabase/migrations`) continuam esperando a liberação dele, PR a PR.
9. Todo commit sai com o perfil do Git do dono do projeto. Nunca com o perfil do assistente e sem linhas de coautoria (`Co-Authored-By`).

## Segurança

- Nunca escreva senhas, chaves, tokens ou dados pessoais no código, nos commits ou nos PRs. O repositório é público.
- Material do desenvolvimento que o código não precisa (planos das etapas, anotações, rascunhos) fica só na máquina, em pasta ignorada pelo Git (`planos/`). Nunca suba esse material para o repositório.
- Nunca desative uma verificação automática, um teste ou uma regra de proteção para fazer algo passar.

## Código

Siga sempre os [padrões de código](docs/padroes-de-codigo.md). Resumo:

- Código limpo e legível por qualquer pessoa. Organização por funcionalidade, funções pequenas e nomes claros. TypeScript estrito.
- O motor de análise é separado da interface. Cada plataforma (banco, hospedagem, repositório) é um conector independente. O Leakd não pode depender de nenhuma plataforma específica.
- Interface só com os tokens e componentes do guia de identidade. Estilo só com classes do Tailwind (sem `.module.css`). Componente novo segue o padrão do shadcn/ui, com o Radix por baixo.
- Textos para o usuário em português simples, para quem não é técnico. Nunca prometa "100% seguro".
