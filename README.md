<p align="center">
  <strong>LEAKD</strong><br>
  <em>AQUI, NÃO.</em>
</p>

<p align="center">
  Plataforma de verificação de segurança para aplicativos web, feitos com IA ou não.<br>
  Você cria o app. Nós ajudamos a proteger.
</p>

---

## Sumário

- [O que é o Leakd](#o-que-é-o-leakd)
- [Para quem é](#para-quem-é)
- [O que o Leakd verifica](#o-que-o-leakd-verifica)
- [Como funciona](#como-funciona)
- [Três jeitos de verificar](#três-jeitos-de-verificar)
- [Princípios de segurança](#princípios-de-segurança)
- [Arquitetura](#arquitetura)
- [Estrutura do repositório](#estrutura-do-repositório)
- [Fluxo de trabalho](#fluxo-de-trabalho)
- [Status do projeto](#status-do-projeto)
- [Documentação](#documentação)
- [Segurança](#segurança)
- [Licença](#licença)

---

## O que é o Leakd

Hoje qualquer pessoa cria um app em minutos com ferramentas de IA. O que quase ninguém faz é conferir se esse app está deixando escapar dados sensíveis: banco aberto, chave secreta no código, área de administrador sem login.

O Leakd verifica o app como um invasor olharia, encontra o que está exposto e explica, em linguagem simples, **onde está o problema e como resolver**, com o passo a passo e um texto pronto para colar no assistente de IA que a pessoa já usa.

## Para quem é

- Quem cria apps com ferramentas de IA e não é especialista em segurança.
- Freelancers e agências que entregam apps para clientes.
- Pequenos negócios que têm um app no ar e querem saber se ele está seguro.

## O que o Leakd verifica

| Área | Exemplos |
|---|---|
| **Banco de dados** | Tabelas abertas sem regra de acesso, dados de clientes legíveis por qualquer pessoa |
| **Chaves e segredos** | Chaves de API, tokens e senhas expostos no código ou no navegador |
| **Acesso** | Páginas de administração sem login, rotas internas expostas |
| **Configuração** | Cabeçalhos de segurança, HTTPS, arquivos sensíveis publicados por engano |
| **Dependências** | Bibliotecas com falhas conhecidas |

A lista final de verificações da primeira versão ainda está sendo definida.

## Como funciona

1. **Entrada:** a pessoa informa o app (link, conexão com a plataforma ou assistente de IA).
2. **Análise:** o Leakd roda as verificações em ambiente isolado, só com permissão de leitura.
3. **Resultado:** uma nota de 0 a 100 e a lista de problemas, do mais grave ao mais leve.
4. **Correção:** cada problema mostra onde está, o risco em palavras simples e como corrigir.
5. **Nova verificação:** depois de corrigir, a pessoa testa de novo e acompanha a nota subir.

## Três jeitos de verificar

Todos chegam ao mesmo painel de resultado.

| Caminho | Como | Para quem |
|---|---|---|
| **Link ou plataforma** | Colar o endereço do app ou conectar onde ele está (GitHub, GitLab, Vercel, Netlify, Supabase, Firebase e outras) | Quem quer o jeito mais simples |
| **Assistente de IA** | O Leakd dentro do Claude Code, Cursor, ChatGPT e GitHub Copilot, via MCP | Quem constrói o app conversando com a IA |
| **Terminal** | `npx leakd` na pasta do projeto | Desenvolvedores e apps que ainda não estão no ar |

O Leakd não depende de nenhuma plataforma específica. Cada plataforma é um conector, e as citadas acima são exemplos.

## Princípios de segurança

- **Só o que é seu:** o Leakd só analisa apps que a pessoa provou que são dela.
- **Só leitura:** nenhuma verificação altera, apaga ou derruba o app.
- **Nada guardado:** o código analisado é apagado assim que a análise termina.
- **Sem promessas falsas:** o Leakd reduz riscos, mas nenhuma ferramenta garante segurança total.

## Arquitetura

| Parte | Responsabilidade |
|---|---|
| **App web** | Telas: entrar, verificar, resultado, correção, meus apps, planos e configurações |
| **Motor de análise** | Roda as verificações e calcula a nota. Não conhece telas nem plataformas |
| **Conectores** | Um por plataforma. Plataforma nova significa conector novo, sem mexer no motor |
| **Executores isolados** | Rodam as análises em ambiente separado e descartável |
| **Servidor MCP** | Integra o Leakd aos assistentes de IA |
| **CLI** | Roda a análise no computador da pessoa e envia só o resultado |

Detalhes em [docs/arquitetura.md](docs/arquitetura.md).

## Estrutura do repositório

```
leakd/
├── .github/            Automação, regras de PR, modelos de tarefa e Dependabot
├── docs/               Documentação técnica (arquitetura e decisões)
├── CLAUDE.md           Regras para assistentes de IA que trabalham no código
├── CONTRIBUTING.md     Fluxo de branches, nomes, commits e Pull Requests
├── SECURITY.md         Como reportar uma falha de segurança
└── README.md           Este arquivo
```

As pastas do código (app web, motor, conectores, MCP e CLI) entram conforme o desenvolvimento avança.

## Fluxo de trabalho

| Branch | Ambiente | Regra |
|---|---|---|
| `dev` | Homologação | Branch padrão. Base de todo trabalho. Só recebe código por Pull Request aprovado |
| `main` | Produção | Travada até o primeiro lançamento |

- Toda branch nasce da `dev`, com nome em minúsculas no formato `tipo/descricao-curta`.
- Todo Pull Request vai para a `dev`. Nunca para a `main`.
- Cada Pull Request passa por verificação automática de regras e de segredos antes da revisão.

Regras completas em [CONTRIBUTING.md](CONTRIBUTING.md).

## Status do projeto

**Em construção.** Fase atual: estrutura do repositório, regras e governança.

- [x] Identidade visual e protótipo das telas
- [x] Repositório, regras de branch e verificações automáticas
- [ ] Base do app web
- [ ] Motor de análise e primeiras verificações
- [ ] Conectores das plataformas
- [ ] Servidor MCP e CLI
- [ ] Publicação nas lojas oficiais dos assistentes de IA

## Documentação

| Documento | Conteúdo |
|---|---|
| [CONTRIBUTING.md](CONTRIBUTING.md) | Como contribuir: branches, commits e Pull Requests |
| [SECURITY.md](SECURITY.md) | Política de segurança e reporte de falhas |
| [CLAUDE.md](CLAUDE.md) | Regras para assistentes de IA |
| [docs/arquitetura.md](docs/arquitetura.md) | Organização do sistema |

## Segurança

Encontrou uma falha? **Não abra uma issue pública.** Siga as instruções em [SECURITY.md](SECURITY.md).

## Licença

Código-fonte público apenas para consulta. **Todos os direitos reservados.** Não há permissão de uso, cópia, modificação ou redistribuição sem autorização por escrito.
