"use client";

import { Button, FOCUS_RING, TextField, cn } from "@leakd/interface";
import Link from "next/link";
import { useState } from "react";
import type { ReactElement } from "react";

import { ALL_PLATFORMS, FEATURED_PLATFORMS, filterPlatforms } from "@/shared/platforms/platforms";
import { connectPlatformPath } from "@/shared/routes/routes";

/** Caminho 2: conectar a plataforma onde o código ou o app está. */
export function PlatformCheck(): ReactElement {
  const [isShowingAll, setIsShowingAll] = useState(false);
  const [query, setQuery] = useState("");
  const platforms = isShowingAll ? filterPlatforms(ALL_PLATFORMS, query) : FEATURED_PLATFORMS;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-semibold">Onde está o seu app?</h2>
        <span className="text-small text-muted-foreground">Só pedimos permissão de leitura.</span>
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
      <Button
        variant="link"
        className="self-start text-body font-normal"
        onClick={() => {
          setIsShowingAll(!isShowingAll);
          setQuery("");
        }}
      >
        {isShowingAll ? "Mostrar menos" : "Ver outras plataformas"}
      </Button>
    </div>
  );
}

const PLATFORM_CLASSES = cn(
  "flex items-center gap-3 rounded-md border border-border px-4 py-3",
  "hover:bg-surface-raised",
  FOCUS_RING,
);

function PlatformList({ platforms }: { readonly platforms: readonly string[] }): ReactElement {
  if (platforms.length === 0) {
    return (
      <p className="text-small text-muted-foreground">
        Nenhuma plataforma encontrada com esse nome.
      </p>
    );
  }
  return (
    <ul className="grid grid-cols-4 gap-3">
      {platforms.map((platform) => (
        <li key={platform}>
          <Link className={PLATFORM_CLASSES} href={connectPlatformPath(platform)}>
            <span
              className="flex size-6 items-center justify-center rounded-sm border border-current text-small font-bold"
              aria-hidden="true"
            >
              {platform.charAt(0)}
            </span>
            {platform}
          </Link>
        </li>
      ))}
    </ul>
  );
}
