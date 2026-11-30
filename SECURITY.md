# Política de segurança

O Leakd existe para proteger apps. Levamos a segurança do nosso próprio código a sério.

## Como avisar sobre uma falha

**Não abra uma issue pública.** Use o canal privado do GitHub:

1. Vá na aba **Security** deste repositório.
2. Clique em **Report a vulnerability**.
3. Descreva a falha, como reproduzir e o impacto.

Respondemos o quanto antes, combinamos a correção com você e damos o crédito, se você quiser.

## O que fazemos para proteger o código

- `dev` e `main` protegidas: nada entra sem Pull Request aprovado.
- Busca automática de senhas e chaves vazadas em todo Pull Request.
- Bloqueio de envio de segredos conhecidos (proteção de push do GitHub).
- Alertas e atualizações automáticas de dependências com falhas conhecidas.
- Nenhum segredo fica no repositório. Eles ficam em variáveis de ambiente e no cofre de segredos da hospedagem.
