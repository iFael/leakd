import type { Metadata } from "next";
import type { ReactElement } from "react";

import { signInNotice } from "@/features/sign-in/sign-in-notice";
import { SignInScreen } from "@/features/sign-in/sign-in-screen";

export const metadata: Metadata = { title: "Entrar" };

interface SignInPageProps {
  readonly searchParams: Promise<{
    readonly voltar?: string | string[];
    readonly aviso?: string | string[];
  }>;
}

export default async function SignInPage({ searchParams }: SignInPageProps): Promise<ReactElement> {
  const { voltar, aviso } = await searchParams;
  return (
    <SignInScreen
      requestedPath={typeof voltar === "string" ? voltar : undefined}
      notice={signInNotice(aviso)}
    />
  );
}
