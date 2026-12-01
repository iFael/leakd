"use client";

import { useEffect, useRef } from "react";
import type { ReactElement } from "react";

import { environment } from "@/shared/environment/environment";

import { CAPTCHA_FIELD } from "./captcha-field-name";

const TURNSTILE_SCRIPT_URL =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

interface TurnstileOptions {
  readonly sitekey: string;
  readonly "response-field-name": string;
  readonly theme: "dark";
  readonly language: string;
  readonly size: "flexible";
}

interface Turnstile {
  render(container: HTMLElement, options: TurnstileOptions): string;
  reset(widgetId: string): void;
  remove(widgetId: string): void;
}

declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}

let turnstileLoading: Promise<Turnstile> | null = null;

/** Carrega o script da Cloudflare uma vez só, na primeira tela que precisar. */
function loadTurnstile(): Promise<Turnstile> {
  if (window.turnstile !== undefined) {
    return Promise.resolve(window.turnstile);
  }
  turnstileLoading ??= new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = TURNSTILE_SCRIPT_URL;
    script.async = true;
    script.onload = () => {
      if (window.turnstile === undefined) {
        reject(new Error("Turnstile não carregou."));
        return;
      }
      resolve(window.turnstile);
    };
    script.onerror = () => {
      turnstileLoading = null;
      reject(new Error("Turnstile não carregou."));
    };
    document.head.append(script);
  });
  return turnstileLoading;
}

interface CaptchaFieldProps {
  /** Muda a cada envio do formulário: cada resposta do anti-robô vale uma vez só. */
  readonly resetSignal: unknown;
}

/**
 * Anti-robô da Cloudflare (Turnstile). Quase sempre passa sozinho, sem a pessoa
 * fazer nada; coloca no formulário o campo que o login confere.
 */
export function CaptchaField({ resetSignal }: CaptchaFieldProps): ReactElement {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    loadTurnstile()
      .then((turnstile) => {
        if (!isMounted || containerRef.current === null) {
          return;
        }
        widgetIdRef.current = turnstile.render(containerRef.current, {
          sitekey: environment.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
          "response-field-name": CAPTCHA_FIELD,
          theme: "dark",
          language: "pt-br",
          size: "flexible",
        });
      })
      .catch(() => {
        // Sem o anti-robô o login avisa o erro ao enviar; não há o que fazer aqui.
      });
    return () => {
      isMounted = false;
      if (widgetIdRef.current !== null) {
        window.turnstile?.remove(widgetIdRef.current);
        widgetIdRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (widgetIdRef.current !== null) {
      window.turnstile?.reset(widgetIdRef.current);
    }
  }, [resetSignal]);

  return <div ref={containerRef} className="min-h-[65px] w-full" />;
}
