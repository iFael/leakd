"use client";

import { Card, Label, Switch } from "@leakd/interface";
import { useId } from "react";
import type { ReactElement } from "react";

import { ALERT_SETTINGS } from "./alert-options";
import type { AlertSetting } from "./alert-options";

/** Os avisos que o Leakd vai mandar. Ficam desligados até a vigilância dos apps existir. */
export function AlertSettings(): ReactElement {
  return (
    <Card title="Avisos">
      <p className="mb-4 text-small text-muted-foreground">
        Em breve: os avisos chegam junto com a vigilância dos seus apps.
      </p>
      <ul className="flex flex-col divide-y divide-border">
        {ALERT_SETTINGS.map((alert) => (
          <li key={alert.id} className="py-3 first:pt-0 last:pb-0">
            <AlertRow alert={alert} />
          </li>
        ))}
      </ul>
    </Card>
  );
}

function AlertRow({ alert }: { readonly alert: AlertSetting }): ReactElement {
  const switchId = useId();
  const hintId = `${switchId}-hint`;

  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex flex-col gap-1">
        <Label htmlFor={switchId} className="text-body">
          {alert.label}
        </Label>
        <span id={hintId} className="text-small text-muted-foreground">
          {alert.hint}
        </span>
      </div>
      <Switch id={switchId} aria-describedby={hintId} disabled checked={false} />
    </div>
  );
}
