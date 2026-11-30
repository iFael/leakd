import type { Finding } from "../finding/finding";
import type { Result } from "../result/result";

/** O que está sendo analisado. Por enquanto, só o endereço público do app, já validado. */
export interface Target {
  readonly url: string;
}

/** Uma verificação de segurança. Cada verificação real entra na Etapa 4. */
export interface Check {
  readonly id: string;
  readonly title: string;
  run(target: Target): Promise<Result<readonly Finding[]>>;
}
