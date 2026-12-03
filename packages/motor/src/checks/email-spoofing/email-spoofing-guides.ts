import type { FixGuide, GuideBook } from "../../guide/fix-guide";
import { askAssistant } from "../../guide/fix-guide";
import { EMAIL_SPOOFING_PROBLEMS as PROBLEMS } from "./email-spoofing-problems";

const SPF_GUIDE: FixGuide = {
  explanation:
    'Sem a regra SPF, qualquer pessoa consegue mandar e-mails que parecem vir do seu domínio (por exemplo, um falso "recupere sua senha" para os seus clientes), e muitos provedores aceitam.',
  aiInstruction: askAssistant(
    "Meu domínio não tem registro SPF (ou tem um que libera qualquer servidor). Monte o registro TXT de SPF certo listando só os serviços que enviam e-mail pelo domínio (ex.: Google Workspace, Resend) e terminando em -all ou ~all, e me diga como criar no painel de DNS.",
  ),
  manualIntroduction:
    "No painel de DNS do domínio (Cloudflare, Registro.br etc.), crie ou corrija um registro TXT no próprio domínio. Troque os include pelos serviços que você usa para enviar e-mail:",
  manualCode: "v=spf1 include:_spf.google.com include:amazonses.com ~all",
  fixedConfirmation:
    "O domínio tem um único registro TXT começando com v=spf1 e terminando em -all ou ~all.",
};

const DMARC_GUIDE: FixGuide = {
  explanation:
    "Sem a regra DMARC em modo de bloqueio, os provedores de e-mail não sabem que devem recusar mensagens falsas em nome do seu domínio. Golpistas usam isso para enganar os seus clientes.",
  aiInstruction: askAssistant(
    "Meu domínio não tem DMARC (ou está com p=none). Monte o registro TXT _dmarc certo, começando com p=quarantine e depois passando para p=reject, com um endereço para receber os relatórios, e me diga como criar no painel de DNS.",
  ),
  manualIntroduction:
    'No painel de DNS do domínio, crie (ou ajuste) um registro TXT com o nome "_dmarc". Comece com quarantine e, depois de algumas semanas sem problema, passe para reject:',
  manualCode: "v=DMARC1; p=quarantine; rua=mailto:dmarc@seudominio.com.br",
  fixedConfirmation: "O registro TXT _dmarc do domínio tem p=quarantine ou p=reject.",
};

export const EMAIL_SPOOFING_GUIDES: GuideBook = {
  [PROBLEMS.noSpf.id]: SPF_GUIDE,
  [PROBLEMS.spfAllowsAnyone.id]: SPF_GUIDE,
  [PROBLEMS.noDmarc.id]: DMARC_GUIDE,
  [PROBLEMS.dmarcNotEnforced.id]: DMARC_GUIDE,
};
