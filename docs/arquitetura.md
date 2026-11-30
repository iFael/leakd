# Arquitetura (planejada)

Documento vivo. Descreve como o sistema será organizado. Muda por Pull Request, como o código.

## Partes do sistema

| Parte                   | O que faz                                                                                       |
| ----------------------- | ----------------------------------------------------------------------------------------------- |
| **App web**             | As telas: entrar, verificar, resultado, resolver, Meus apps, planos e configurações             |
| **Motor de análise**    | Roda as verificações e calcula a nota. Não sabe nada de telas nem de plataformas específicas    |
| **Conectores**          | Um por plataforma (repositórios, bancos de dados, hospedagens). Plataforma nova = conector novo |
| **Executores isolados** | Rodam as análises fora do app, em ambiente separado e descartável                               |
| **Servidor MCP**        | Leva o Leakd para dentro do Claude Code, Cursor, ChatGPT e GitHub Copilot                       |
| **CLI (`npx leakd`)**   | Roda a análise no computador da pessoa e envia só o resultado                                   |

## Três jeitos de verificar (todos chegam ao mesmo painel)

1. Colar o link do app, com prova de que o app é da pessoa.
2. Conectar onde o código está (GitHub, GitLab, Vercel, Supabase e outras), só com permissão de leitura.
3. No assistente de IA (MCP) ou no terminal (CLI).

## Princípios

- Só analisar o que a pessoa provou que é dela.
- Só permissão de leitura. Testes que não alteram nem derrubam o app.
- Código analisado é apagado depois da análise.
- Visual separado da lógica: dá para trocar a interface inteira sem mexer no motor.
