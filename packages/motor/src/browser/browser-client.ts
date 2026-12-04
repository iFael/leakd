import type { Result } from "../result/result";

/** Uma página aberta num navegador de verdade, sem login, depois de o app terminar de carregar. */
export interface BrowserPage {
  /** O endereço final, depois dos redirecionamentos do servidor e do próprio app. */
  readonly url: string;
  readonly status: number;
  /** O texto que aparece para quem abre a página, já cortado num tamanho seguro. */
  readonly text: string;
  /** A página pede senha: é uma tela de entrar. */
  readonly hasPasswordField: boolean;
}

/**
 * A porta do motor para um navegador de verdade. Todo pedido dele passa pelas mesmas
 * travas da porta para a internet, e ele só lê: nada é enviado nem gravado no app.
 */
export interface BrowserClient {
  open(url: string, signal: AbortSignal): Promise<Result<BrowserPage>>;
}

/** Sem navegador disponível, as verificações que dependem dele saem "não deu para verificar". */
export const UNAVAILABLE_BROWSER: BrowserClient = {
  open: () => Promise.resolve({ isSuccess: false, reason: "unavailable" }),
};
