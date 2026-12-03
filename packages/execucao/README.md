# @leakd/execucao

Roda uma análise de ponta a ponta e grava o resultado. É usado pelo site (botão "Começar a verificação") e pelo vigia semanal, para os dois seguirem exatamente as mesmas regras.

- **`recheckOwnership`:** confere de novo a prova de dono antes de analisar. Se o código sumiu, a prova é apagada.
- **`runAndRecord`:** roda o motor com limite de tempo e grava o resultado. Nunca deixa a análise presa em "rodando".
- **`createInternetClients`:** os clientes de internet da `@leakd/sonda`, novos a cada análise.
