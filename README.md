# Leakd

Verificador de segurança para qualquer app, feito com IA ou não. O Leakd olha o app de fora, como um invasor olharia, encontra o que está exposto e mostra como corrigir, passo a passo.

> **AQUI, NÃO.**
> Você cria o app. Nós ajudamos a proteger.

## Status

Em construção. Neste momento o repositório tem só a estrutura, as regras e a governança. O código do produto entra depois, sempre por Pull Request para a `dev`.

## Como o repositório funciona

| Branch | Para que serve | Quem mexe |
|---|---|---|
| `dev` | Homologação e testes. É a branch padrão e a base de todo trabalho. | Só via Pull Request aprovado |
| `main` | Produção. Fica parada até o primeiro lançamento. | Ninguém, por enquanto |

Todo trabalho nasce da `dev`, numa branch própria, e volta para a `dev` por Pull Request. As regras completas estão em [CONTRIBUTING.md](CONTRIBUTING.md).

## Documentos

- [CONTRIBUTING.md](CONTRIBUTING.md): fluxo de branches, nomes, commits e Pull Requests
- [SECURITY.md](SECURITY.md): como avisar sobre uma falha de segurança
- [CLAUDE.md](CLAUDE.md): regras para assistentes de IA que trabalham neste código
- [docs/arquitetura.md](docs/arquitetura.md): como o sistema será organizado

## Licença

Código-fonte público para consulta. **Todos os direitos reservados.** Não há licença de uso, cópia ou redistribuição sem autorização por escrito.
