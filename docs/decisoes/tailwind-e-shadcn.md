# Estilo com Tailwind e componentes no padrão shadcn/ui

**Data:** 01/12/2026 · **Etapa:** 2 (Telas no código)

## O que foi decidido

- O visual das telas é feito com **Tailwind CSS**, usando como tema os tokens do guia de identidade.
- Os componentes de interface seguem o padrão do **shadcn/ui**: o código fica no pacote `interface`, adaptado ao guia, com o **Radix** por baixo para a acessibilidade.
- Os arquivos `.module.css` foram todos removidos.

## Por quê

- As próximas telas pedem componentes mais completos (menus, janelas, abas, avisos). O shadcn/ui e o Radix já resolvem teclado, foco e leitores de tela; feito à mão, cada um seria trabalho e risco de erro de acessibilidade.
- Com o Tailwind, o tema é um lugar só: trocar uma cor do guia muda o app inteiro, e as cores padrão do Tailwind ficam desligadas para ninguém usar cor fora do guia.
- A maioria dos exemplos, modelos e ferramentas para apps web hoje usa esse par, o que facilita a manutenção por outras pessoas.

## Alternativas descartadas

- **Continuar com CSS Modules:** funcionava, mas cada componente mais robusto teria que ser escrito do zero, e o CSS de cada tela crescia separado do componente.
- **Biblioteca de componentes fechada** (Material UI, Chakra e parecidas): o visual delas brigaria com o guia, e o código não fica no projeto para ser ajustado.
