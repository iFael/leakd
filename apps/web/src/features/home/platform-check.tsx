"use client";

import { TextField } from "@leakd/interface";
import Link from "next/link";
import { useState } from "react";
import type { ReactElement } from "react";

import { ROUTES } from "@/shared/routes/routes";

import styles from "./home-screen.module.css";
import { FEATURED_PLATFORMS, OTHER_PLATFORMS, filterPlatforms } from "./platforms";

const ALL_PLATFORMS = [...FEATURED_PLATFORMS, ...OTHER_PLATFORMS];

/** Caminho 2: conectar a plataforma onde o código ou o app está. */
export function PlatformCheck(): ReactElement {
  const [isShowingAll, setIsShowingAll] = useState(false);
  const [query, setQuery] = useState("");
  const platforms = isShowingAll ? filterPlatforms(ALL_PLATFORMS, query) : FEATURED_PLATFORMS;

  return (
    <div className={styles.platformCheck}>
      <div className={styles.platformHeader}>
        <h2 className={styles.panelTitle}>Onde está o seu app?</h2>
        <span className={styles.hint}>Só pedimos permissão de leitura.</span>
      </div>
      {isShowingAll && (
        <TextField
          label="Buscar plataforma"
          type="search"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
          }}
        />
      )}
      <PlatformList platforms={platforms} />
      <button
        type="button"
        className={styles.textButton}
        onClick={() => {
          setIsShowingAll(!isShowingAll);
          setQuery("");
        }}
      >
        {isShowingAll ? "Mostrar menos" : "Ver outras plataformas"}
      </button>
    </div>
  );
}

function PlatformList({ platforms }: { readonly platforms: readonly string[] }): ReactElement {
  if (platforms.length === 0) {
    return <p className={styles.hint}>Nenhuma plataforma encontrada com esse nome.</p>;
  }
  return (
    <ul className={styles.platforms}>
      {platforms.map((platform) => (
        <li key={platform}>
          <Link className={styles.platform} href={ROUTES.connectPlatform}>
            <span className={styles.platformInitial} aria-hidden="true">
              {platform.charAt(0)}
            </span>
            {platform}
          </Link>
        </li>
      ))}
    </ul>
  );
}
