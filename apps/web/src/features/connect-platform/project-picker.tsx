"use client";

import { Button, TextField, cn } from "@leakd/interface";
import Link from "next/link";
import { useState } from "react";
import type { ReactElement } from "react";

import { analysisPath } from "@/shared/routes/routes";

import { EXAMPLE_PROJECTS, shortProjectName } from "./example-projects";
import type { PlatformProject } from "./example-projects";

/** Enquanto o motor não roda de verdade (Etapa 4), a verificação leva à análise de exemplo. */
const EXAMPLE_ANALYSIS_ID = "exemplo";

const [FIRST_PROJECT] = EXAMPLE_PROJECTS;

const PROJECT_CLASSES = cn(
  "grid cursor-pointer grid-cols-[auto_1fr] items-center gap-x-3 gap-y-1",
  "rounded-md border border-border px-4 py-3",
  "has-checked:border-foreground has-checked:bg-surface",
  "has-focus-visible:ring-3 has-focus-visible:ring-ring",
);

/** Lista os projetos da conta conectada para a pessoa escolher qual verificar. */
export function ProjectPicker(): ReactElement {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(FIRST_PROJECT);
  const normalizedQuery = query.trim().toLowerCase();
  const visibleProjects = EXAMPLE_PROJECTS.filter((project) =>
    project.name.includes(normalizedQuery),
  );

  return (
    <div className="flex flex-col gap-6">
      <p className="text-body-lg">Conectado. Qual projeto você quer verificar?</p>
      <TextField
        label="Buscar projeto"
        type="search"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
        }}
      />
      <ProjectList projects={visibleProjects} selected={selected} onSelect={setSelected} />
      {selected && (
        <div className="flex flex-wrap items-center gap-4">
          <Button asChild>
            <Link href={analysisPath(EXAMPLE_ANALYSIS_ID)}>
              Verificar {shortProjectName(selected)}
            </Link>
          </Button>
          <span className="text-small text-muted-foreground">
            Dá para adicionar outros projetos depois.
          </span>
        </div>
      )}
    </div>
  );
}

interface ProjectListProps {
  readonly projects: readonly PlatformProject[];
  readonly selected: PlatformProject | undefined;
  readonly onSelect: (project: PlatformProject) => void;
}

function ProjectList({ projects, selected, onSelect }: ProjectListProps): ReactElement {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="sr-only">Projetos</legend>
      {projects.map((project) => (
        <label key={project.name} className={PROJECT_CLASSES}>
          <input
            className="row-span-2 accent-primary"
            type="radio"
            name="project"
            checked={project === selected}
            onChange={() => {
              onSelect(project);
            }}
          />
          <span className="font-mono text-code">{project.name}</span>
          <span className="text-small text-muted-foreground">{project.details}</span>
        </label>
      ))}
    </fieldset>
  );
}
