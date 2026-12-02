import javascript from "@eslint/js";
import prettier from "eslint-config-prettier";
import unicorn from "eslint-plugin-unicorn";
import globals from "globals";
import typescript from "typescript-eslint";

import { boundaryRules } from "./boundaries.js";
import { reactRules } from "./react.js";

const MAX_FUNCTION_LINES = 40;
const MAX_FILE_LINES = 300;
const MAX_PARAMETERS = 3;

const codeQualityRules = {
  "max-lines-per-function": [
    "error",
    { max: MAX_FUNCTION_LINES, skipBlankLines: true, skipComments: true },
  ],
  "max-lines": ["error", { max: MAX_FILE_LINES, skipBlankLines: true, skipComments: true }],
  "max-params": ["error", MAX_PARAMETERS],
  "no-console": "error",
  "no-eval": "error",
  "no-implied-eval": "error",
  "no-new-func": "error",
  "no-else-return": ["error", { allowElseIf: false }],
  "no-magic-numbers": "off",
  "unicorn/filename-case": ["error", { case: "kebabCase" }],
};

const typescriptRules = {
  "@typescript-eslint/explicit-module-boundary-types": "error",
  "@typescript-eslint/no-explicit-any": "error",
  "@typescript-eslint/no-non-null-assertion": "error",
  "@typescript-eslint/ban-ts-comment": [
    "error",
    { "ts-ignore": true, "ts-nocheck": true, "ts-expect-error": "allow-with-description" },
  ],
  "@typescript-eslint/consistent-type-imports": "error",
  "@typescript-eslint/naming-convention": [
    "error",
    { selector: "typeLike", format: ["PascalCase"] },
    {
      selector: ["variable", "parameter"],
      types: ["boolean"],
      format: ["PascalCase"],
      prefix: ["is", "has", "can", "should"],
    },
  ],
};

export const baseConfig = typescript.config(
  {
    ignores: [
      "**/node_modules/**",
      "**/dist/**",
      "**/.next/**",
      "**/coverage/**",
      "**/.turbo/**",
      "**/playwright-report/**",
      "**/test-results/**",
      "**/next-env.d.ts",
      // Arquivos gerados por ferramentas (ex.: tipos do banco) não são escritos à mão.
      "**/*.generated.ts",
    ],
  },
  javascript.configs.recommended,
  {
    files: ["**/*.{ts,tsx}"],
    extends: [typescript.configs.strictTypeChecked, typescript.configs.stylisticTypeChecked],
    languageOptions: {
      parserOptions: { projectService: true },
    },
    rules: typescriptRules,
  },
  {
    plugins: { unicorn },
    languageOptions: { globals: { ...globals.node } },
    rules: codeQualityRules,
  },
  ...boundaryRules,
  ...reactRules,
  prettier,
);
