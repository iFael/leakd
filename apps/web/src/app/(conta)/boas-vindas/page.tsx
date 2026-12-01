import type { Metadata } from "next";
import type { ReactElement } from "react";

import { WelcomeScreen } from "@/features/welcome/welcome-screen";
import { afterSignInPath } from "@/shared/session/after-sign-in-path";

export const metadata: Metadata = { title: "Boas-vindas" };

interface WelcomePageProps {
  readonly searchParams: Promise<{ readonly voltar?: string | string[] }>;
}

export default async function WelcomePage({
  searchParams,
}: WelcomePageProps): Promise<ReactElement> {
  const { voltar } = await searchParams;
  return (
    <WelcomeScreen destination={afterSignInPath(typeof voltar === "string" ? voltar : null)} />
  );
}
