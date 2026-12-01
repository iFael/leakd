import type { Metadata } from "next";
import type { ReactElement } from "react";

import { AssistantDemoScreen } from "@/features/assistant-demo/assistant-demo-screen";

export const metadata: Metadata = { title: "No assistente e no terminal" };

export default function AssistantPage(): ReactElement {
  return <AssistantDemoScreen />;
}
