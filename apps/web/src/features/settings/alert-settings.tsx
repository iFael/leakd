"use client";

import type { AlertChoices, AlertId } from "@leakd/dados";
import { Card, Label, Switch } from "@leakd/interface";
import { useId, useOptimistic, useState, useTransition } from "react";
import type { ReactElement } from "react";

import { saveAlert } from "./alert-actions";
import { ALERT_SAVE_ERROR, ALERT_SETTINGS } from "./alert-options";
import type { AlertSetting } from "./alert-options";

interface AlertSettingsProps {
  readonly alerts: AlertChoices;
}

interface AlertChoicesControl {
  readonly shown: AlertChoices;
  readonly change: (alert: AlertId, isOn: boolean) => void;
  readonly errorMessage: string | undefined;
}

/** Mostra a escolha na hora e salva; se falhar, volta como estava e avisa. */
function useAlertChoices(alerts: AlertChoices): AlertChoicesControl {
  const [saved, setSaved] = useState(alerts);
  const [shown, showChoice] = useOptimistic(saved, (current, change: Partial<AlertChoices>) => ({
    ...current,
    ...change,
  }));
  const [, startTransition] = useTransition();
  const [errorMessage, setErrorMessage] = useState<string>();

  function change(alert: AlertId, isOn: boolean): void {
    setErrorMessage(undefined);
    startTransition(async () => {
      showChoice({ [alert]: isOn });
      const isSaved = await saveAlert(alert, isOn);
      if (isSaved) setSaved((current) => ({ ...current, [alert]: isOn }));
      else setErrorMessage(ALERT_SAVE_ERROR);
    });
  }

  return { shown, change, errorMessage };
}

/** Os avisos por e-mail. Cada chave salva na hora. */
export function AlertSettings({ alerts }: AlertSettingsProps): ReactElement {
  const { shown, change, errorMessage } = useAlertChoices(alerts);

  return (
    <Card title="Avisos">
      <p className="mb-4 text-small text-muted-foreground">
        Os avisos chegam no e-mail da sua conta e valem para os apps com a vigilância ligada.
      </p>
      <ul className="flex flex-col divide-y divide-border">
        {ALERT_SETTINGS.map((alert) => (
          <li key={alert.id} className="py-3 first:pt-0 last:pb-0">
            <AlertRow
              alert={alert}
              isOn={shown[alert.id]}
              onChange={(isOn) => {
                change(alert.id, isOn);
              }}
            />
          </li>
        ))}
      </ul>
      {errorMessage !== undefined && (
        <p role="alert" className="mt-3 text-small text-status-danger">
          {errorMessage}
        </p>
      )}
    </Card>
  );
}

interface AlertRowProps {
  readonly alert: AlertSetting;
  readonly isOn: boolean;
  readonly onChange: (isOn: boolean) => void;
}

function AlertRow({ alert, isOn, onChange }: AlertRowProps): ReactElement {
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
      <Switch id={switchId} aria-describedby={hintId} checked={isOn} onCheckedChange={onChange} />
    </div>
  );
}
