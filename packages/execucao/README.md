# @leakd/execucao

Roda uma análise de ponta a ponta e grava o resultado. É usado pelo site (botão "Começar a verificação") e pelo vigia semanal, para os dois seguirem exatamente as mesmas regras.

- **`recheckOwnership`:** confere de novo a prova de dono antes de analisar. Se o código sumiu, a prova é apagada.
- **`runAndRecord`:** roda o motor com limite de tempo e grava o resultado. Nunca deixa a análise presa em "rodando".
- **`createInternetClients`:** os clientes de internet da `@leakd/sonda` e o navegador do `@leakd/navegador` (preso à sonda, com uma conta de pedidos só dele), novos a cada análise.
- **`createInsideReader`:** lê o app por dentro, pelos conectores das plataformas ligadas a ele (código, hospedagem e banco), dentro do tempo da análise. Quando a plataforma troca o acesso a cada uso, o novo é guardado no cofre antes da leitura. O que não deu para ler fica marcado (`unreadable`), e as verificações dele saem como "não deu para verificar", nunca como "passou".
