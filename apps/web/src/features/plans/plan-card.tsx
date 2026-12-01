import { Button, cn } from "@leakd/interface";
import type { ReactElement } from "react";

import { CURRENT_PLAN_ID, isPriceDefined } from "./plans";
import type { Plan } from "./plans";

interface PlanCardProps {
  readonly plan: Plan;
  readonly onChoose: (plan: Plan) => void;
}

export function PlanCard({ plan, onChoose }: PlanCardProps): ReactElement {
  const isCurrent = plan.id === CURRENT_PLAN_ID;

  return (
    <article
      className={cn(
        "flex h-full flex-col gap-4 rounded-lg border border-border p-6",
        plan.isHighlighted && "border-foreground",
      )}
    >
      <PlanHeader plan={plan} />
      <p className="text-h2 font-extrabold">
        {plan.price}
        {!isCurrent && isPriceDefined(plan) && (
          <span className="text-small font-normal text-muted-foreground"> por mês</span>
        )}
      </p>
      <p className="text-small text-muted-foreground">{plan.description}</p>
      <ul className="flex list-disc flex-col gap-2 pl-4 text-small">
        {plan.features.map((feature) => (
          <li key={feature}>{feature}</li>
        ))}
      </ul>
      <Button
        className="mt-auto"
        variant={plan.isHighlighted ? "primary" : "secondary"}
        disabled={isCurrent}
        onClick={() => {
          onChoose(plan);
        }}
      >
        {isCurrent ? "Plano atual" : `Escolher ${plan.name}`}
      </Button>
    </article>
  );
}

function PlanHeader({ plan }: { readonly plan: Plan }): ReactElement {
  return (
    <div className="flex items-center justify-between gap-2">
      <h2 className="text-h3 font-bold">{plan.name}</h2>
      {plan.isHighlighted && (
        <span className="rounded-full bg-surface-raised px-2 py-1 text-label font-bold text-primary">
          Mais usado
        </span>
      )}
    </div>
  );
}
