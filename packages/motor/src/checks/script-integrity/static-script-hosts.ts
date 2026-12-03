/**
 * Sites públicos que entregam bibliotecas em arquivos fixos, por versão. Um
 * script vindo daqui pode e deve ter a trava de integridade. Scripts de serviços
 * que mudam sozinhos (como o Google Analytics ou o Stripe) ficam de fora: neles
 * a trava quebraria o serviço, então apontar seria alarme falso.
 */
export const STATIC_SCRIPT_HOSTS: readonly string[] = [
  "cdn.jsdelivr.net",
  "unpkg.com",
  "cdnjs.cloudflare.com",
  "code.jquery.com",
  "ajax.googleapis.com",
  "ajax.aspnetcdn.com",
  "stackpath.bootstrapcdn.com",
  "maxcdn.bootstrapcdn.com",
  "cdn.datatables.net",
  "cdn.skypack.dev",
  "ga.jspm.io",
  "cdn.statically.io",
];
