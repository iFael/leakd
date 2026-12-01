import type { Metadata } from "next";
import type { ReactElement } from "react";

import { ExpiredLinkScreen } from "@/features/sign-in/expired-link-screen";

export const metadata: Metadata = { title: "Link vencido" };

export default function ExpiredLinkPage(): ReactElement {
  return <ExpiredLinkScreen />;
}
