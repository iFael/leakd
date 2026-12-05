"use client";

import { FOCUS_RING, TextField, cn } from "@leakd/interface";
import Link from "next/link";
import { useState } from "react";
import type { ReactElement } from "react";

import { ALL_PLATFORMS, filterPlatforms } from "@/shared/platforms/platforms";
import { connectPlatformPath } from "@/shared/routes/routes";

const PLATFORM_CATEGORIES: Readonly<Record<string, string>> = {
  GitHub: "Código",
  Vercel: "Hospedagem",
  Supabase: "Banco de dados",
};

const PLATFORM_CLASSES = cn(
  "flex min-w-0 flex-col gap-1 rounded-md border border-border px-4 py-3",
  "hover:bg-surface-raised",
  FOCUS_RING,
);

/** Mostra somente conexões realmente configuradas no servidor. */
export function PlatformCheck({
  availablePlatforms,
}: {
  readonly availablePlatforms: readonly string[];
}): ReactElement {
  const [query, setQuery] = useState("");
  const visible = filterPlatforms(availablePlatforms, query);
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="font-semibold">Onde está o seu app?</h2>
        <span className="text-small text-muted-foreground">Só pedimos permissão de leitura.</span>
      </div>
      <TextField
        label="Buscar plataforma"
        type="search"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
        }}
      />
      <PlatformList platforms={visible} />
      <UnavailablePlatforms availablePlatforms={availablePlatforms} />
    </div>
  );
}

function UnavailablePlatforms({
  availablePlatforms,
}: {
  readonly availablePlatforms: readonly string[];
}): ReactElement | null {
  const unavailable = ALL_PLATFORMS.filter((name) => !availablePlatforms.includes(name));
  if (unavailable.length === 0) return null;
  return (
    <details>
      <summary className={cn("cursor-pointer text-small text-muted-foreground", FOCUS_RING)}>
        Plataformas ainda indisponíveis
      </summary>
      <p className="mt-2 text-small text-muted-foreground">
        {unavailable.join(", ")}. Por enquanto, verifique pelo link.
      </p>
    </details>
  );
}

function PlatformList({ platforms }: { readonly platforms: readonly string[] }): ReactElement {
  if (platforms.length === 0)
    return (
      <p role="status" className="text-small text-muted-foreground">
        Nenhuma plataforma disponível encontrada com esse nome.
      </p>
    );
  return (
    <ul className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {platforms.map((platform) => (
        <li key={platform}>
          <Link className={PLATFORM_CLASSES} href={connectPlatformPath(platform)}>
            <span className="font-semibold">{platform}</span>
            <span className="text-small text-muted-foreground">
              {PLATFORM_CATEGORIES[platform]}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
