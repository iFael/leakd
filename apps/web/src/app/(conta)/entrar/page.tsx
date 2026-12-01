import type { Metadata } from "next";
import type { ReactElement } from "react";

import { SignInScreen } from "@/features/sign-in/sign-in-screen";

export const metadata: Metadata = { title: "Entrar" };

interface SignInPageProps {
  readonly searchParams: Promise<{ readonly voltar?: string | string[] }>;
}

export default async function SignInPage({ searchParams }: SignInPageProps): Promise<ReactElement> {
  const { voltar } = await searchParams;
  return <SignInScreen requestedPath={typeof voltar === "string" ? voltar : undefined} />;
}
