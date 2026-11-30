import { createTestConfig } from "@leakd/config/vitest";
import { mergeConfig } from "vitest/config";

export default mergeConfig(createTestConfig(), { test: { environment: "jsdom" } });
