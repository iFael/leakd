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

## Como o Leakd cuida das contas ligadas

Para ler o app por dentro, a pessoa liga ao Leakd a conta onde o código, a hospedagem e o banco moram (veja os [conectores](packages/conectores/README.md)). Por isso:

- **Só leitura.** O Leakd pede às plataformas só permissões de leitura e nunca muda nada na conta da pessoa. O único pedido que não é leitura é o que tira o acesso do próprio Leakd.
- **A conta precisa ser da pessoa.** Na volta de cada autorização, a própria plataforma confirma que a conta é de quem está ligando. No GitHub, só vale a instalação na conta pessoal de quem liga.
- **Acesso curto, e o que fica guardado vai embaralhado.** GitHub e Vercel dão um acesso de 1 hora a cada uso, que nunca é guardado. O acesso de renovação do Supabase fica no banco embaralhado (AES-256-GCM), com a chave fora do banco e amarrado à pessoa e à conta: copiado para outra linha, não abre.
- **Ninguém vê o acesso.** A conta de uma pessoa enxerga o nome das próprias contas ligadas, nunca o acesso, e não escreve nada: ligar e desligar passa pelo servidor. O banco recusa ligar o app de uma pessoa à conta de outra.
