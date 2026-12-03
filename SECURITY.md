# Política de segurança

O Leakd existe para proteger apps. Levamos a segurança do nosso próprio código a sério.

## Como avisar sobre uma falha

**Não abra uma issue pública.** Use o canal privado do GitHub:

1. Vá na aba **Security** deste repositório.
2. Clique em **Report a vulnerability**.
3. Descreva a falha, como reproduzir e o impacto.

Respondemos o quanto antes, combinamos a correção com você e damos o crédito, se você quiser.

## O que fazemos para proteger o código

- `dev` protegida: só recebe código por Pull Request, com as verificações automáticas aprovadas. `main` travada até o primeiro lançamento.
- Busca automática de senhas e chaves vazadas em todo Pull Request.
- Bloqueio de envio de segredos conhecidos (proteção de push do GitHub).
- Alertas de dependências com falhas conhecidas. As correções entram por Pull Request, como qualquer mudança.
- Ferramentas das verificações automáticas fixadas em versões exatas, para ninguém trocar o código delas por baixo.
- Nenhum segredo fica no repositório. Eles ficam em variáveis de ambiente e no cofre de segredos da hospedagem.

## Como o Leakd evita ser usado contra outros sites

O motor visita endereços que as pessoas informam, então ele também é alvo. Por isso:

- **Só analisa app provado.** A pessoa prova que o app é dela com um código na página inicial ou no domínio, e a prova é conferida de novo antes de cada análise. Um redirecionamento para outro site não vale como prova.
- **Nunca entra em rede interna.** Toda visita passa pela [sonda](packages/sonda/README.md), que recusa a própria máquina, redes privadas e metadados da nuvem, confere o endereço de cada nome e de cada redirecionamento e só usa as portas da web.
- **Só lê.** Nenhuma verificação altera o app, e cada análise tem limite de tempo, de tamanho e de pedidos.
- **Resultado não se falsifica.** Só o motor, com um acesso próprio e restrito ao banco, grava análises e provas. A conta de uma pessoa só consegue ler o que é dela e mudar o nome e a vigilância dos próprios apps.
- **Limite de análises por hora**, aplicado no próprio banco.
