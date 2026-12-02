# Etapa 3. Contas

**Objetivo:** cada pessoa ter a própria conta, com login, e as telas mostrarem os dados dela. As análises continuam de exemplo até a Etapa 4 (motor de análise).

## Regra de custo

Tudo roda em planos gratuitos, de forma definitiva. Só passamos para um plano pago se o número de usuários exigir, e o alarme de limite avisa com antecedência.

| Peça               | Serviço                                | Plano    |
| ------------------ | -------------------------------------- | -------- |
| Banco e login      | Supabase, servidor em São Paulo        | Gratuito |
| E-mail do login    | Serviço de envio próprio (ex.: Resend) | Gratuito |
| Cópia de segurança | Cópia diária própria, criptografada    | Gratuito |
| Banco de testes    | Banco na própria máquina de testes     | Gratuito |

## Fases

A etapa é dividida em fases. Antes de cada fase, o que vai ser feito é explicado ao dono do projeto. Uma fase só começa quando a anterior está pronta.

### Fase 1. Banco de dados

| #   | Entrega                       | Pronto quando                                                                 |
| --- | ----------------------------- | ----------------------------------------------------------------------------- |
| 1   | Projeto no Supabase           | Projeto `leakd` criado no plano gratuito, em São Paulo                        |
| 2   | Tabelas com a trava de acesso | Contas, apps e análises criadas; cada pessoa só enxerga o que é dela          |
| 3   | Mudanças registradas no repo  | O banco pode ser recriado do zero só com os arquivos de `supabase/`           |
| 4   | Testes da trava               | A cada PR, testes tentam ler e mudar dados de outra pessoa, e precisam falhar |
| 5   | Camada de acesso ao banco     | O resto do código usa um contrato próprio, sem depender do Supabase direto    |

### Fase 2. Login

| #   | Entrega                    | Pronto quando                                                |
| --- | -------------------------- | ------------------------------------------------------------ |
| 6   | Entrar por e-mail          | A pessoa recebe um botão no e-mail e entra, sem senha        |
| 7   | Entrar com Google e GitHub | Os dois funcionam e criam a conta na primeira vez            |
| 8   | Telas protegidas           | Quem não entrou vai para `/entrar`; "Sair da conta" funciona |

Fase 2 concluída em 01/12/2026, testada na prática na prévia. Também entraram: o anti-robô da Cloudflare (Turnstile) no envio do e-mail de entrar, e quem já entrou não vê mais a tela de entrar.

### Fase 3. Dados de verdade nas telas

| #   | Entrega                   | Pronto quando                               |
| --- | ------------------------- | ------------------------------------------- |
| 9   | Meus apps e Configurações | Mostram os dados reais da pessoa            |
| 10  | Boas-vindas               | Aparece só no primeiro acesso               |
| 11  | Excluir conta e dados     | Apaga a conta e tudo que é da pessoa (LGPD) |

Fase 3 concluída em 01/12/2026, testada na prática na prévia. Também entrou: os e-mails de login ficaram mais compactos (aparecem inteiros ao abrir, sem rolar, e o Gmail não esconde o conteúdo em conversas repetidas). Ajuste no plano: os alertas e as conexões em Configurações ficam visíveis, mas desligados com o aviso "Em breve", porque dependem da vigilância (Etapa 4) e dos conectores (Etapa 5).

### Fase 4. Proteção e fechamento

| #   | Entrega                | Pronto quando                                                                               |
| --- | ---------------------- | ------------------------------------------------------------------------------------------- |
| 12  | Limite de tentativas   | Muitas tentativas de login seguidas são barradas por um tempo                               |
| 13  | Banco sempre acordado  | Uma tarefa diária acessa o banco e avisa se ele não responder                               |
| 14  | Cópia de segurança     | Cópia diária criptografada fora do Supabase, guardada por 30 dias, com teste de restauração |
| 15  | Alarme de limite       | Aviso quando qualquer limite gratuito passar de 80%                                         |
| 16  | Documentação e revisão | Docs atualizadas e revisão completa da etapa feita e corrigida                              |

## O que não entra

- Análises de verdade (Etapa 4).
- Conectores e prova de propriedade de verdade (Etapa 5).
- Pagamento, termos e política de privacidade completos (Etapa 6).

## Pontos para resolver antes de cobrar

- O plano gratuito da Vercel não permite uso comercial. Antes da Etapa 6, a hospedagem do site passa para um plano gratuito que permita (ex.: Cloudflare) ou para um plano pago.

## Como saber que a etapa terminou

- Todas as fases prontas.
- Verificação `qualidade` verde na `dev`.
- Revisão completa feita e corrigida.
- Confirmação do dono do projeto.
