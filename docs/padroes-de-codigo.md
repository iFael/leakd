# Padrões de código

Regras obrigatórias para todo código do Leakd, escrito por pessoas ou por assistentes de IA. O Leakd é um produto de segurança usado por outras pessoas: o nosso próprio código precisa ser exemplo do que cobramos dos apps dos clientes.

Sempre que possível, cada regra é **conferida automaticamente** (tipos, lint, testes, build). O que a máquina não confere, a revisão confere.

---

## 1. Princípios

- **Legível antes de esperto.** Qualquer pessoa da área deve entender o código sem explicação.
- **Uma responsabilidade por peça.** Cada função, componente e módulo faz uma coisa só.
- **Simples primeiro.** Nada de abstração "para o futuro" sem uso real hoje.
- **Sem repetição de regra de negócio.** A mesma regra não pode existir em dois lugares.
- **Falhar de forma segura.** Na dúvida, negar acesso, interromper e avisar. Nunca seguir em silêncio.

## 2. Estrutura do repositório

Um repositório com partes separadas (monorepo), gerenciado com pnpm.

```
leakd/
├── apps/
│   └── web/                  Site e painel (Next.js)
├── packages/
│   ├── motor/                Verificações e cálculo da nota
│   ├── conectores/           Um conector por plataforma
│   ├── interface/            Cores, fontes e componentes do guia de identidade
│   └── config/               Configurações compartilhadas (TypeScript, lint)
└── docs/
```

Mais tarde entram `apps/cli` (`npx leakd`) e `apps/mcp`, reaproveitando o mesmo motor.

### Quem pode usar quem

| Parte                  | Pode usar                       | Não pode usar                                                                               |
| ---------------------- | ------------------------------- | ------------------------------------------------------------------------------------------- |
| `apps/*`               | qualquer pacote                 | outro app                                                                                   |
| `packages/motor`       | só bibliotecas puras            | `interface`, `conectores`, `dados`, `sonda`, `navegador`, `apps`, `node:*`, Next.js, React  |
| `packages/sonda`       | `motor` (só os tipos), `node:*` | `interface`, `conectores`, `dados`, `apps`, Next.js, React                                  |
| `packages/navegador`   | `motor` (só os tipos), `node:*` | `interface`, `conectores`, `dados`, `sonda`, `apps`, Next.js, React                         |
| `packages/laboratorio` | `motor`, `sonda`, `node:*`      | `interface`, `conectores`, `dados`, `apps`, Next.js, React; e ninguém o usa fora dos testes |
| `packages/conectores`  | `motor` (só os tipos)           | `interface`, `dados`, `sonda`, `apps`                                                       |
| `packages/dados`       | `motor` (só os tipos)           | `interface`, `conectores`, `apps`, Next.js, React                                           |
| `packages/execucao`    | `motor`, `sonda`, `dados`       | `interface`, `conectores`, `apps`, Next.js, React                                           |
| `packages/interface`   | React e o guia de identidade    | `motor`, `conectores`, `dados`, regra de negócio                                            |

Essas fronteiras são conferidas pelo lint. Importação proibida quebra o PR. O cliente de laboratório (`@leakd/sonda/testing`), que aceita a própria máquina, e os sites de exemplo (`@leakd/laboratorio`) só podem ser usados nos testes.

### Dentro de cada parte: pastas por funcionalidade

```
apps/web/src/
├── app/                Rotas (só montam a tela, sem regra de negócio)
├── features/           Uma pasta por funcionalidade
│   ├── scan/           Tudo da verificação: componentes, ações, testes
│   └── result/
└── shared/             Só o que é usado por 2 ou mais funcionalidades
```

Os nomes das pastas seguem a regra do código: em inglês (`features` = funcionalidades, `shared` = compartilhado).

Agrupar por funcionalidade, nunca por tipo de arquivo (nada de uma pasta `components/` gigante com tudo misturado).

## 3. TypeScript

- Modo **estrito** ligado, mais `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes` e `noImplicitOverride`.
- Proibido: `any`, `@ts-ignore`, `@ts-nocheck` e o operador `!` para forçar valor.
- Funções exportadas declaram o tipo de retorno.
- **Todo dado que vem de fora é validado com Zod** antes de ser usado: formulários, URLs, respostas de API, variáveis de ambiente e dados de conectores.
- Tipos compartilhados moram no pacote dono do conceito (ex.: o tipo `Finding` mora no `motor`).

## 4. Nomes

- **Código em inglês**, textos para o usuário em português.
- Nomes completos e claros: `calculateScore`, não `calcScr`. Sem abreviações, exceto as universais (`id`, `url`, `api`).
- `camelCase` para variáveis e funções, `PascalCase` para tipos e componentes, `UPPER_SNAKE_CASE` para constantes fixas, `kebab-case` para nomes de arquivo.
- Booleanos começam com `is`, `has`, `can` ou `should`.
- Função começa com verbo: `fetchRepositories`, `validateUrl`.

## 5. Funções, componentes e arquivos

- Função com mais de **40 linhas** é sinal de que faz coisa demais: dividir.
- No máximo **3 parâmetros**. Mais que isso, recebe um objeto com nomes.
- Arquivo com mais de **300 linhas**: dividir.
- **Retorno antecipado** em vez de `if` dentro de `if`.
- Sem números ou textos mágicos soltos: viram constantes com nome.
- O `motor` usa **funções puras** sempre que possível: mesma entrada, mesma saída, sem efeitos colaterais.
- Componentes de tela não buscam dados nem têm regra de negócio. Recebem dados prontos.
- Comentário explica **por que**, nunca **o que**. Se precisa explicar o que o código faz, o código precisa ser reescrito.

## 6. Erros

- Nunca engolir um erro (`catch` vazio é proibido).
- O `motor` e os `conectores` devolvem resultados tipados (sucesso ou falha com motivo), em vez de lançar erros soltos.
- Mensagem para o usuário: simples, em português e sem detalhes técnicos internos. O detalhe vai para o registro interno.
- Registros (logs) **nunca** contêm senha, token, chave, dado pessoal ou código do cliente.

## 7. Segurança

Baseado no OWASP ASVS e no OWASP Top 10.

**Segredos**

- Nunca no código, em commits ou em PRs. Só em variáveis de ambiente e no cofre da hospedagem.
- Variáveis de ambiente validadas na inicialização. Faltou uma, o app não sobe.
- Só variável com prefixo `NEXT_PUBLIC_` vai para o navegador, e nunca pode ser segredo.
- Código que mexe com segredo fica em módulo só de servidor (`server-only`).

**Entrada e saída**

- Toda entrada validada no servidor, mesmo que já tenha sido validada na tela.
- Proibido `dangerouslySetInnerHTML`, `eval` e `new Function`.
- Cabeçalhos de segurança em todas as respostas: CSP, HSTS, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` e proteção contra o site ser aberto dentro de outro (frame).

**Análise de apps de terceiros** (vale a partir da Etapa 4)

- O motor nunca acessa endereços internos ou privados (proteção contra SSRF).
- Só analisa o que a pessoa provou que é dela.
- Só leitura, com limite de tempo e de volume em cada verificação.

**Dependências**

- Arquivo de versões travadas (`pnpm-lock.yaml`) sempre no repositório. Instalação no CI com versões congeladas.
- Toda dependência nova precisa de motivo no PR: é mantida, é popular, não tem falha conhecida, e não dava para resolver sem ela.
- Auditoria de dependências roda em todo PR. Falha grave ou crítica bloqueia.
- Ferramentas do CI fixadas por versão exata (já em vigor).

**Princípio do menor privilégio**

- Cada parte só tem o acesso que precisa. Conectores pedem só permissão de leitura.

## 8. Interface

- Só cores, fontes, espaçamentos e componentes do pacote `interface`, que segue o guia de identidade. Proibido cor ou tamanho escrito direto na tela.

**Estilo: Tailwind com os tokens do guia**

- Todo o visual é feito com **classes do Tailwind** direto no componente. Não existe arquivo de CSS por tela (`.module.css`) nem `style` com cor ou tamanho.
- As classes só usam os **tokens do guia**, definidos em `packages/interface/src/tokens/tokens.css`. As cores e tamanhos padrão do Tailwind estão desligados: `bg-primary`, `text-muted-foreground`, `text-h1` e `rounded-lg` existem; `bg-blue-500` e `text-2xl` não.
- Valor fora da régua (`max-w-[720px]`, `tracking-[-0.02em]`) só para medidas de layout que não são cor nem tipografia.
- Juntar classes condicionais sempre com a função `cn` do pacote `interface`, que também resolve conflitos (a última classe ganha).
- Componente com variações (tamanho, tipo) usa `cva`, como no `Button`.
- Conjunto longo de classes vira uma constante com nome no mesmo arquivo (`const FINDING_CLASSES = cn(...)`), para o JSX continuar legível.
- Foco visível sempre com `FOCUS_RING`, do pacote `interface`.
- A ordem das classes é arrumada automaticamente pelo Prettier (`prettier-plugin-tailwindcss`). Não ordenar à mão.

**Componentes**

- Componente novo de interface (botão, campo, menu, janela, barra de andamento...) segue o padrão do **shadcn/ui**: o código do componente fica no pacote `interface`, adaptado aos tokens do guia, com o **Radix** por baixo cuidando da acessibilidade (teclado, foco, leitores de tela).
- Antes de criar um componente do zero, conferir se o shadcn/ui já tem um. Se tiver, partir dele.
- Peça repetida em 2 ou mais telas vira componente: no pacote `interface` quando é do guia (botão, campo), em `apps/web/src/shared` quando é do app (link de voltar, caixa de comando).
- Para um link com cara de botão, usar `<Button asChild>` em volta do `Link`, nunca copiar as classes do botão.
- Acessibilidade nível **WCAG AA**: contraste, navegação por teclado, textos alternativos e rótulos em campos.
- Foco atual: **app web no computador**. A versão para celular fica para depois; até lá, o layout não pode quebrar em telas menores, mas não é otimizado para elas.
- Textos simples, para quem não é técnico. Nunca prometer "100% seguro".

## 9. Testes

- Ferramenta: Vitest.
- **Motor: no mínimo 90% de cobertura.** Toda verificação tem teste do caso que passa e do caso que falha.
- Conectores: testados com respostas simuladas, nunca contra contas reais.
- Todo erro corrigido ganha um teste que garante que ele não volta.
- Estrutura de cada teste: preparar, executar, conferir. Um comportamento por teste, com nome que diz o que é esperado.

## 10. Verificações automáticas em todo PR

Nenhum PR entra na `dev` sem passar em todas:

| Verificação    | O que confere                                                                                  |
| -------------- | ---------------------------------------------------------------------------------------------- |
| `regras-do-pr` | Destino, nome da branch e título (já existe)                                                   |
| `segredos`     | Senhas e chaves vazadas (já existe)                                                            |
| `qualidade`    | Tipos, lint, formatação, testes, cobertura mínima, build e auditoria de dependências (Etapa 1) |

## 11. Revisão

Antes de pedir o merge, quem escreveu confere:

- [ ] Faz só o que o nome da branch diz.
- [ ] Respeita as fronteiras entre as partes.
- [ ] Nenhum segredo, dado pessoal ou `console.log` esquecido.
- [ ] Entrada de fora validada.
- [ ] Testes novos para o que mudou.
- [ ] Textos para o usuário em português simples.

E ao fim de cada etapa, uma **revisão completa** de tudo o que a etapa entregou, em busca de falhas, vulnerabilidades e erros, antes de a etapa ser fechada.

## 12. Documentação

- Cada pacote tem um README curto: para que serve, como usar e como testar.
- Decisões técnicas importantes ficam registradas na pasta local `planos/decisoes/` (fora do repositório), uma por arquivo: o que foi decidido, por quê e quais alternativas foram descartadas.
- Mudou o comportamento, atualiza a documentação no mesmo PR.
