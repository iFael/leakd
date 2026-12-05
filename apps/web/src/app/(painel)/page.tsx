import type { ReactElement } from "react";

import { getConnectors } from "@/shared/motor/connectors";

import { HomeScreen } from "@/features/home/home-screen";

export default function HomePage(): ReactElement {
  return (
    <HomeScreen availablePlatforms={getConnectors().map((connector) => connector.displayName)} />
  );
}
