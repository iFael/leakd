"use client";

import { Button, Label, Switch } from "@leakd/interface";
import Link from "next/link";
import { useId, useOptimistic, useState, useTransition } from "react";
import type { ReactElement } from "react";

import { useStartAnalysis } from "@/features/run-analysis/use-start-analysis";
import { proveOwnershipPath } from "@/shared/routes/routes";

import type { AppSummary } from "./app-summary";
import { setAppMonitoring } from "./monitoring-actions";

export const MONITORING_ERROR = "Não conseguimos mudar a vigilância agora. Tente de novo.";

/** O que dá para fazer com o app: provar que é seu, começar a primeira análise e vigiar. */
export function AppActions({ app }: { readonly app: AppSummary }): ReactElement {
  if (!app.isProven) {
    return (
      <Button asChild variant="secondary">
        <Link href={proveOwnershipPath(app.id)}>Provar que é seu</Link>
      </Button>
    );
  }
  return (
    <div className="flex items-center gap-4">
      {app.analysisId === null && <StartFirstAnalysis appId={app.id} />}
      <MonitoringSwitch appId={app.id} isMonitored={app.isMonitored} />
    </div>
  );
}

function StartFirstAnalysis({ appId }: { readonly appId: string }): ReactElement {
  const { start, isStarting, errorMessage } = useStartAnalysis(appId);
  return (
    <div className="flex flex-col items-end gap-1">
      <Button variant="secondary" onClick={start} disabled={isStarting}>
        {isStarting ? "Começando…" : "Começar a verificação"}
      </Button>
      {errorMessage !== undefined && (
        <p role="alert" className="text-small text-status-danger">
          {errorMessage}
        </p>
      )}
    </div>
  );
}

interface MonitoringSwitchProps {
  readonly appId: string;
  readonly isMonitored: boolean;
}

function MonitoringSwitch({ appId, isMonitored }: MonitoringSwitchProps): ReactElement {
  const switchId = useId();
  const [isSavedOn, setSavedOn] = useState(isMonitored);
  const [isShownOn, showOn] = useOptimistic(isSavedOn);
  const [, startTransition] = useTransition();
  const [errorMessage, setErrorMessage] = useState<string>();

  function change(isOn: boolean): void {
    setErrorMessage(undefined);
    startTransition(async () => {
      showOn(isOn);
      if (await setAppMonitoring(appId, isOn)) setSavedOn(isOn);
      else setErrorMessage(MONITORING_ERROR);
    });
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex items-center gap-2">
        <Label htmlFor={switchId} className="text-small">
          Vigiar toda semana
        </Label>
        <Switch id={switchId} checked={isShownOn} onCheckedChange={change} />
      </div>
      {errorMessage !== undefined && (
        <p role="alert" className="text-small text-status-danger">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
