import type { Analysis } from "./analysis";

/** Análise de exemplo de um app sem nenhum problema grave, só pontos leves para melhorar. */
export const SECURE_EXAMPLE_ANALYSIS: Analysis = {
  id: "loja-da-ana",
  appAddress: "loja-da-ana.com.br",
  checkedAt: "há 3 dias",
  status: "completed",
  findings: [
    {
      id: "protecao-de-janela",
      checkId: "missing-frame-protection",
      problemId: "no-frame-protection",
      severity: "low",
      title: "O site pode ser aberto dentro de outro site",
      source: "site",
      guide: {
        explanation:
          "O seu app não avisa o navegador para impedir que outro site o mostre dentro de uma janela. Um golpista poderia usar isso para enganar quem clica.",
        aiInstruction:
          "Configure o meu app para enviar o cabeçalho Content-Security-Policy com frame-ancestors 'none' em todas as páginas. Não altere nenhuma outra parte do app.",
        manualIntroduction:
          "Na maioria das hospedagens dá para adicionar o cabeçalho num arquivo de configuração. Exemplo para a Vercel (vercel.json):",
        manualCode:
          '{\n  "headers": [\n    {\n      "source": "/(.*)",\n      "headers": [{ "key": "Content-Security-Policy", "value": "frame-ancestors \'none\'" }]\n    }\n  ]\n}',
        fixedConfirmation: "O navegador agora impede que o app apareça dentro de outros sites.",
      },
    },
    {
      id: "formulario-sem-limite",
      checkId: "form-without-rate-limit",
      problemId: "no-rate-limit",
      severity: "low",
      title: "O formulário de contato aceita envios sem limite",
      location: "/contato",
      source: "site",
      guide: {
        explanation:
          "Dá para enviar o formulário de contato centenas de vezes seguidas. Alguém pode lotar a sua caixa de e-mail ou gerar custo com o serviço de envio.",
        aiInstruction:
          "O formulário de contato do meu app aceita envios sem limite. Adicione no servidor um limite de tentativas por visitante, por exemplo 5 envios a cada 10 minutos. Não altere nenhuma outra parte do app.",
        manualIntroduction:
          "A ideia é contar os envios de cada visitante no servidor e recusar quando passar do limite. Exemplo em JavaScript:",
        manualCode:
          'if (enviosRecentes(visitante) >= 5) {\n  return resposta(429, "Muitas tentativas. Tente de novo em alguns minutos.");\n}',
        fixedConfirmation: "O formulário recusa envios em excesso.",
      },
    },
  ],
  passedChecks: [
    "Conexão segura (HTTPS)",
    "Banco de dados com regra de acesso",
    "Nenhuma chave secreta no código do site",
    "Área de administrador pede login",
    "Senhas guardadas com criptografia",
    "Bibliotecas atualizadas",
  ],
};
