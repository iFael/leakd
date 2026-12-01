import type { Metadata } from "next";
import type { ReactElement } from "react";

import { SignInScreen } from "@/features/sign-in/sign-in-screen";

export const metadata: Metadata = { title: "Entrar ou criar conta" };

export default function SignInPage(): ReactElement {
  return <SignInScreen />;
}
