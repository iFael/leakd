"use client";

import { TextField } from "@leakd/interface";
import Link from "next/link";
import { useState } from "react";
import type { ReactElement } from "react";

import { analysisPath } from "@/shared/routes/routes";

import styles from "./connect-platform-screen.module.css";
import { EXAMPLE_PROJECTS, shortProjectName } from "./example-projects";
import type { PlatformProject } from "./example-projects";

/** Enquanto o motor não roda de verdade (Etapa 4), a verificação leva à análise de exemplo. */
const EXAMPLE_ANALYSIS_ID = "exemplo";

const [FIRST_PROJECT] = EXAMPLE_PROJECTS;

/** Lista os projetos da conta conectada para a pessoa escolher qual verificar. */
export function ProjectPicker(): ReactElement {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(FIRST_PROJECT);
  const normalizedQuery = query.trim().toLowerCase();
  const visibleProjects = EXAMPLE_PROJECTS.filter((project) =>
    project.name.includes(normalizedQuery),
  );

  return (
    <div className={styles.picker}>
      <p className={styles.lead}>Conectado. Qual projeto você quer verificar?</p>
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
        <div className={styles.actions}>
          <Link className={styles.primaryLink} href={analysisPath(EXAMPLE_ANALYSIS_ID)}>
            Verificar {shortProjectName(selected)}
          </Link>
          <span className={styles.muted}>Dá para adicionar outros projetos depois.</span>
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
    <fieldset className={styles.projects}>
      <legend className={styles.visuallyHidden}>Projetos</legend>
      {projects.map((project) => (
        <label key={project.name} className={styles.project}>
          <input
            type="radio"
            name="project"
            checked={project === selected}
            onChange={() => {
              onSelect(project);
            }}
          />
          <span className={styles.projectName}>{project.name}</span>
          <span className={styles.muted}>{project.details}</span>
        </label>
      ))}
    </fieldset>
  );
}
