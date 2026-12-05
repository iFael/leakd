"use client";

import type { PlatformProject } from "@leakd/conectores";
import { Button, TextField, cn } from "@leakd/interface";
import { useActionState, useState } from "react";
import type { ReactElement } from "react";

import { linkProject } from "./link-project-action";
import { INITIAL_LINK_PROJECT_STATE } from "./link-project-state";
import type { AppChoice } from "./load-platform-projects";

const CHOICE_CLASSES = cn(
  "flex min-w-0 cursor-pointer items-center gap-3 rounded-md border border-border px-4 py-3",
  "has-checked:border-foreground has-checked:bg-surface",
  "has-focus-visible:ring-3 has-focus-visible:ring-ring",
);

interface ProjectPickerProps {
  readonly connectionId: string;
  readonly projects: readonly PlatformProject[];
  readonly apps: readonly AppChoice[];
}

/** A pessoa escolhe qual projeto da conta ligada é de qual app dela. */
export function ProjectPicker({ connectionId, projects, apps }: ProjectPickerProps): ReactElement {
  const [state, formAction, isPending] = useActionState(linkProject, INITIAL_LINK_PROJECT_STATE);
  const [query, setQuery] = useState("");
  const normalizedQuery = query.trim().toLowerCase();
  const visibleProjects = projects.filter((project) =>
    project.label.toLowerCase().includes(normalizedQuery),
  );
  return (
    <form action={formAction} className="flex flex-col gap-6">
      <input type="hidden" name="conexao" value={connectionId} />
      <TextField
        label="Buscar projeto"
        type="search"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
        }}
      />
      <ChoiceList
        legend="Qual projeto?"
        name="projeto"
        choices={visibleProjects.map((project) => ({ id: project.id, label: project.label }))}
        isCode
      />
      <ChoiceList
        legend="É de qual app?"
        name="app"
        choices={apps.map((app) => ({ id: app.id, label: app.name }))}
      />
      <ProjectSubmit
        errorMessage={state.errorMessage}
        isPending={isPending}
        hasChoices={visibleProjects.length > 0 && apps.length > 0}
      />
    </form>
  );
}

interface ProjectSubmitProps {
  readonly errorMessage: string | undefined;
  readonly isPending: boolean;
  readonly hasChoices: boolean;
}

function ProjectSubmit({ errorMessage, isPending, hasChoices }: ProjectSubmitProps): ReactElement {
  return (
    <>
      {errorMessage !== undefined && (
        <p role="alert" className="text-small text-status-danger">
          {errorMessage}
        </p>
      )}
      <Button type="submit" disabled={isPending || !hasChoices} className="self-start">
        {isPending ? "Ligando…" : "Ligar ao app"}
      </Button>
    </>
  );
}

interface ChoiceListProps {
  readonly legend: string;
  readonly name: string;
  readonly choices: readonly { readonly id: string; readonly label: string }[];
  readonly isCode?: boolean;
}

function ChoiceList({ legend, name, choices, isCode = false }: ChoiceListProps): ReactElement {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 font-semibold">{legend}</legend>
      {isCode && choices.length === 0 && (
        <p role="status" className="text-small text-muted-foreground">
          Nenhum projeto encontrado com esse nome.
        </p>
      )}
      {choices.map((choice) => (
        <label key={choice.id} className={CHOICE_CLASSES}>
          <input className="accent-primary" type="radio" name={name} value={choice.id} required />
          <span className={cn("min-w-0 wrap-anywhere", isCode && "font-mono text-code")}>
            {choice.label}
          </span>
        </label>
      ))}
    </fieldset>
  );
}
