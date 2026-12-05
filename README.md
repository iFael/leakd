# Leakd

**Plataforma de segurança para aplicativos web.** O Leakd verifica o seu app, encontra dados sensíveis expostos e mostra, em linguagem simples, onde está cada problema e como corrigir.

Funciona com qualquer app, feito com IA ou não, hospedado em qualquer plataforma.

## Como funciona

1. **Conecte o app:** cole o link ou conecte uma plataforma disponível (GitHub, Vercel ou Supabase).
2. **Receba a análise:** uma nota de 0 a 100 e os problemas, do mais grave ao mais leve.
3. **Corrija:** cada problema vem com o passo a passo e um texto pronto para colar na sua IA.

## Princípios

- Só analisa apps que a pessoa comprova que são dela.
- Só leitura: nenhuma verificação altera ou derruba o app.
- O código analisado é apagado ao fim da análise.

## Status

Em desenvolvimento, com acesso gratuito nesta fase. As integrações com assistentes de IA e terminal ainda são planejadas; o site apresenta apenas demonstrações fictícias.

## Como rodar no seu computador

Você precisa do **Node 26** (a versão exata está em `.nvmrc`) e do **Corepack**, que já vem com o Node e instala a versão certa do pnpm sozinho.

```bash
corepack enable
pnpm install
cp apps/web/.env.example apps/web/.env.local
pnpm --filter @leakd/web dev
```

E abra http://localhost:3000.

### Comandos do dia a dia

Todos rodam na raiz do repositório e valem para todas as partes de uma vez.

| Comando          | O que faz                                                |
| ---------------- | -------------------------------------------------------- |
| `pnpm format`    | Arruma a formatação dos arquivos                         |
| `pnpm lint`      | Confere as regras de código e as fronteiras entre partes |
| `pnpm typecheck` | Confere os tipos do TypeScript                           |
| `pnpm test`      | Roda os testes e mede a cobertura                        |
| `pnpm build`     | Monta tudo como vai para o ar                            |

São os mesmos passos da verificação automática `qualidade`, que roda em todo Pull Request.

## Documentação

- [Padrões de código](docs/padroes-de-codigo.md)
- [Arquitetura](docs/arquitetura.md)
- [Como contribuir](CONTRIBUTING.md)
- [Política de segurança](SECURITY.md)

## Licença

Todos os direitos reservados.
