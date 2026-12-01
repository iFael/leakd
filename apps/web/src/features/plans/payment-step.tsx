"use client";

import { Button } from "@leakd/interface";
import Link from "next/link";
import { useState } from "react";
import type { ReactElement } from "react";

import { useDemoDelay } from "@/shared/demo-delay/use-demo-delay";
import { ROUTES } from "@/shared/routes/routes";
import { SegmentedControl } from "@/shared/segmented-control/segmented-control";

import { isPriceDefined } from "./plans";
import type { Plan } from "./plans";

/** Tempo da confirmação na demonstração. Na Etapa 6 quem confirma é o meio de pagamento. */
export const PAYMENT_CONFIRMATION_IN_MS = 1500;

type PaymentMethod = "pix" | "card";

const PAYMENT_METHODS = [
  { id: "pix", label: "Pix" },
  { id: "card", label: "Cartão" },
] as const;

const METHOD_TEXTS: Readonly<Record<PaymentMethod, string>> = {
  pix: "O código Pix aparece aqui. Abra o app do seu banco e escaneie, ou use o Pix copia e cola.",
  card: "Os dados do cartão são digitados numa página segura do meio de pagamento. O Leakd nunca vê nem guarda o número do seu cartão.",
};

interface PaymentStepProps {
  readonly plan: Plan;
  readonly onChangePlan: () => void;
}

/** Pagar o plano escolhido com Pix ou cartão. Nesta etapa nenhuma cobrança acontece. */
export function PaymentStep({ plan, onChangePlan }: PaymentStepProps): ReactElement {
  const [method, setMethod] = useState<PaymentMethod>("pix");

  return (
    <section className="flex w-full max-w-[560px] flex-col gap-6">
      <Button
        variant="link"
        className="self-start text-body font-normal text-muted-foreground"
        onClick={onChangePlan}
      >
        ← Trocar plano
      </Button>
      <h1 className="text-h1 font-extrabold tracking-[-0.02em]">Plano {plan.name}</h1>
      <p className="text-small text-muted-foreground">
        {isPriceDefined(plan) ? `${plan.price} por mês` : plan.price}
      </p>
      <SegmentedControl
        label="Forma de pagamento"
        options={PAYMENT_METHODS}
        selectedId={method}
        onSelect={setMethod}
      />
      <p className="rounded-lg border border-border bg-surface p-6">{METHOD_TEXTS[method]}</p>
      <PaymentConfirmation />
    </section>
  );
}

function PaymentConfirmation(): ReactElement {
  const payment = useDemoDelay(PAYMENT_CONFIRMATION_IN_MS);

  return (
    <div className="flex flex-wrap items-center justify-between gap-4" aria-live="polite">
      {payment.state === "done" ? (
        <>
          <span className="text-status-secure">Pagamento confirmado. Seu plano já está ativo.</span>
          <Button asChild>
            <Link href={ROUTES.myApps}>Ir para Meus apps</Link>
          </Button>
        </>
      ) : (
        <>
          <span className="text-small text-muted-foreground">
            O plano ativa assim que o pagamento cair.
          </span>
          <Button disabled={payment.state === "waiting"} onClick={payment.start}>
            {payment.state === "waiting" ? "Aguardando…" : "Já paguei"}
          </Button>
        </>
      )}
    </div>
  );
}
