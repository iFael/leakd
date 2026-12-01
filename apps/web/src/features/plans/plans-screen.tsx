"use client";

import { useState } from "react";
import type { ReactElement } from "react";

import { PaymentStep } from "./payment-step";
import { PlanCard } from "./plan-card";
import { PLANS } from "./plans";
import type { Plan } from "./plans";

/** Planos: escolher um plano pago e pagar. O pagamento de verdade chega na Etapa 6. */
export function PlansScreen(): ReactElement {
  const [chosenPlan, setChosenPlan] = useState<Plan>();

  if (chosenPlan) {
    return (
      <PaymentStep
        plan={chosenPlan}
        onChangePlan={() => {
          setChosenPlan(undefined);
        }}
      />
    );
  }
  return (
    <div className="flex w-full max-w-[1040px] flex-col gap-6">
      <header className="max-w-[640px]">
        <h1 className="text-h1 font-extrabold tracking-[-0.02em]">Mantenha seu app vigiado</h1>
        <p className="mt-3 text-body-lg text-muted-foreground">
          Seu app muda toda semana. A cada atualização, a gente testa de novo e avisa se abrir algum
          problema.
        </p>
      </header>
      <ul className="grid grid-cols-3 gap-4">
        {PLANS.map((plan) => (
          <li key={plan.id}>
            <PlanCard plan={plan} onChoose={setChosenPlan} />
          </li>
        ))}
      </ul>
      <p className="text-small text-muted-foreground">
        Valores em definição. Pagamento por Pix ou cartão. Cancele quando quiser.
      </p>
    </div>
  );
}
