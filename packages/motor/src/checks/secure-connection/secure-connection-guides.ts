import type { Finding } from "../../finding/finding";
import type { FixGuide, GuideBook } from "../../guide/fix-guide";
import { askAssistant, findGuide } from "../../guide/fix-guide";
import { SECURE_CONNECTION_PROBLEMS as PROBLEMS } from "./secure-connection-problems";

const HSTS_HEADER = "Strict-Transport-Security: max-age=31536000; includeSubDomains";

const GUIDES: GuideBook = {
  [PROBLEMS.noHttps.id]: {
    explanation:
      "O seu site não abre com conexão segura. Tudo o que as pessoas digitam nele, como e-mail e senha, viaja aberto pela internet e pode ser lido no caminho, por exemplo num Wi-Fi público.",
    aiInstruction: askAssistant(
      "Meu site não tem conexão segura (HTTPS). Me ajude a ativar o HTTPS na hospedagem do meu app, com um certificado gratuito e renovação automática, e a fazer o endereço com http levar sempre para o https.",
    ),
    manualIntroduction:
      "Quase toda hospedagem ativa o HTTPS de graça. Procure no painel da sua hospedagem a opção de certificado (SSL ou HTTPS) e ligue. Se o seu servidor for próprio, o certificado gratuito do Let's Encrypt resolve:",
    manualCode: "sudo certbot --nginx -d meuapp.com.br",
    fixedConfirmation: "O endereço do seu site abre com https e o navegador mostra o cadeado.",
  },
  [PROBLEMS.noHttpsRedirect.id]: {
    explanation:
      "O seu site tem conexão segura, mas também abre sem ela, pelo endereço com http. Quem entrar por esse endereço navega sem proteção e pode ter os dados lidos no caminho.",
    aiInstruction: askAssistant(
      "Meu site abre tanto em http quanto em https. Configure a hospedagem ou o servidor para que todo acesso por http seja levado para o mesmo endereço com https, com redirecionamento permanente (301).",
    ),
    manualIntroduction:
      'Na maioria das hospedagens existe a opção "forçar HTTPS". Em servidor próprio com nginx, por exemplo:',
    manualCode:
      "server {\n  listen 80;\n  server_name meuapp.com.br;\n  return 301 https://$host$request_uri;\n}",
    fixedConfirmation: "Ao abrir o endereço com http, o navegador vai sozinho para o https.",
  },
  [PROBLEMS.invalidCertificate.id]: {
    explanation:
      "O certificado da conexão segura do seu site está vencido, não é do seu endereço ou não foi emitido por uma entidade confiável. O navegador mostra um aviso de perigo e muita gente desiste de entrar. Quem continua fica sem a proteção da conexão segura.",
    aiInstruction: askAssistant(
      "O certificado HTTPS do meu site é recusado pelos navegadores (vencido, autoassinado ou de outro endereço). Me ajude a emitir um certificado válido para o meu domínio, com renovação automática.",
    ),
    manualIntroduction:
      "Peça um certificado novo no painel da sua hospedagem. Em servidor próprio, o Let's Encrypt emite e renova de graça:",
    manualCode: "sudo certbot --nginx -d meuapp.com.br",
    fixedConfirmation: "O site abre com o cadeado, sem aviso de perigo no navegador.",
  },
  [PROBLEMS.certificateExpiring.id]: {
    explanation:
      "O certificado da conexão segura do seu site vence em poucos dias e parece que não está sendo renovado sozinho. Quando vencer, o navegador vai mostrar um aviso de perigo para quem tentar entrar.",
    aiInstruction: askAssistant(
      "O certificado HTTPS do meu site está perto de vencer. Me ajude a renovar agora e a deixar a renovação automática funcionando.",
    ),
    manualIntroduction:
      "Confira no painel da hospedagem se a renovação automática está ligada. Em servidor próprio com Let's Encrypt, teste a renovação assim:",
    manualCode: "sudo certbot renew --dry-run",
    fixedConfirmation:
      "A data de validade do certificado avançou e a renovação automática está ligada.",
  },
  [PROBLEMS.noHsts.id]: {
    explanation:
      "O seu site não avisa o navegador para usar sempre a conexão segura. Sem esse aviso, alguém na mesma rede (como um Wi-Fi público) consegue fazer a pessoa abrir a versão sem proteção.",
    aiInstruction: askAssistant(
      `Adicione o cabeçalho de segurança "${HSTS_HEADER}" em todas as respostas do meu site.`,
    ),
    manualIntroduction:
      "Adicione este cabeçalho nas respostas do site, pela configuração da hospedagem ou do servidor:",
    manualCode: HSTS_HEADER,
    fixedConfirmation: "As respostas do site trazem o cabeçalho Strict-Transport-Security.",
  },
  [PROBLEMS.shortHsts.id]: {
    explanation:
      "O seu site avisa o navegador para usar sempre a conexão segura, mas por pouco tempo. Quando o prazo acaba, a proteção some até a próxima visita.",
    aiInstruction: askAssistant(
      `Troque o cabeçalho Strict-Transport-Security do meu site por "${HSTS_HEADER}", que vale por um ano.`,
    ),
    manualIntroduction: "Aumente o prazo do cabeçalho para um ano (31536000 segundos):",
    manualCode: HSTS_HEADER,
    fixedConfirmation: "O cabeçalho Strict-Transport-Security traz max-age de pelo menos um ano.",
  },
};

export function describeSecureConnectionFix(finding: Finding): FixGuide {
  return findGuide(GUIDES, finding);
}
