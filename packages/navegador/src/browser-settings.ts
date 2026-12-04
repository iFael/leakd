/** Os limites de cada página aberta no navegador. */
export interface BrowserLimits {
  /** Tempo máximo para a página abrir e terminar de carregar, contado depois de o navegador abrir. */
  readonly pageTimeLimitMs: number;
  /** Quanto esperar, depois de carregar, pelos redirecionamentos feitos pelo próprio app. */
  readonly settleTimeMs: number;
  /** Quanto do texto da página é guardado, no máximo. */
  readonly maximumTextLength: number;
}

/**
 * Cabe na verificação de área de administração: até 3 rotas e 2 páginas de comparação,
 * uma de cada vez, sem passar do tempo de cada verificação do motor (45 s).
 */
export const DEFAULT_BROWSER_LIMITS: BrowserLimits = {
  pageTimeLimitMs: 8_000,
  settleTimeMs: 800,
  maximumTextLength: 20_000,
};

/**
 * Travas do próprio navegador. Ele não resolve nenhum nome de site e manda qualquer
 * conexão que escape da interceptação (WebSocket, por exemplo) para um endereço morto.
 * Assim, o único caminho para a internet é a sonda, com todas as travas dela.
 */
export const LOCKED_BROWSER_FLAGS: readonly string[] = [
  "--host-resolver-rules=MAP * ~NOTFOUND",
  "--proxy-server=http://127.0.0.1:9",
  "--proxy-bypass-list=<-loopback>",
  "--force-webrtc-ip-handling-policy=disable_non_proxied_udp",
  "--webrtc-ip-handling-policy=disable_non_proxied_udp",
  "--disable-background-networking",
];
