// Fronteiras entre as partes, conforme a tabela "Quem pode usar quem"
// dos padrões de código. Importação proibida quebra o lint.

const UI_LIBRARIES = ["react", "react-dom", "react/*", "next", "next/*"];

function forbidPackages(names, message) {
  return names.map((name) => ({ group: [name, `${name}/*`], message }));
}

const motorRules = {
  files: ["packages/motor/**"],
  rules: {
    "no-restricted-imports": [
      "error",
      {
        patterns: [
          ...forbidPackages(
            [
              "@leakd/interface",
              "@leakd/conectores",
              "@leakd/dados",
              "@leakd/sonda",
              "@leakd/navegador",
            ],
            "O motor não depende de outras partes.",
          ),
          { group: UI_LIBRARIES, message: "O motor não usa React nem Next.js." },
          {
            group: ["node:*"],
            message: "O motor é puro: a internet só chega por um WebClient recebido de fora.",
          },
        ],
      },
    ],
  },
};

const sondaRules = {
  files: ["packages/sonda/**"],
  rules: {
    "no-restricted-imports": [
      "error",
      {
        patterns: [
          ...forbidPackages(
            ["@leakd/interface", "@leakd/conectores", "@leakd/dados"],
            "A sonda só conhece o motor.",
          ),
          { group: UI_LIBRARIES, message: "A sonda não usa React nem Next.js." },
        ],
      },
    ],
  },
};

const navegadorRules = {
  files: ["packages/navegador/**"],
  rules: {
    "no-restricted-imports": [
      "error",
      {
        paths: [
          {
            name: "@leakd/motor",
            allowTypeImports: true,
            message: "O navegador usa só os tipos do motor.",
          },
        ],
        patterns: [
          ...forbidPackages(
            ["@leakd/interface", "@leakd/conectores", "@leakd/dados", "@leakd/sonda"],
            "O navegador recebe a sonda pronta, por um WebClient, e não conhece outras partes.",
          ),
          { group: UI_LIBRARIES, message: "O navegador não usa React nem Next.js." },
        ],
      },
    ],
  },
};

const laboratorioRules = {
  files: ["packages/laboratorio/**"],
  rules: {
    "no-restricted-imports": [
      "error",
      {
        patterns: [
          ...forbidPackages(
            ["@leakd/interface", "@leakd/conectores", "@leakd/dados"],
            "O laboratório só junta o motor e a sonda.",
          ),
          { group: UI_LIBRARIES, message: "O laboratório não usa React nem Next.js." },
        ],
      },
    ],
  },
};

// O laboratório e o cliente dele enxergam a própria máquina: só podem existir nos testes.
const labClientRules = {
  files: ["**/*.{ts,tsx}"],
  ignores: ["**/*.test.{ts,tsx}", "**/*.test-helper.{ts,tsx}", "packages/sonda/src/testing/**"],
  rules: {
    // Regra separada da de fronteiras, para uma não apagar a outra.
    "@typescript-eslint/no-restricted-imports": [
      "error",
      {
        paths: [
          {
            name: "@leakd/sonda/testing",
            message: "O cliente do laboratório só pode ser usado nos testes.",
          },
          {
            name: "@leakd/laboratorio",
            message: "Os sites de exemplo do laboratório só podem ser usados nos testes.",
          },
        ],
      },
    ],
  },
};

const connectorRules = {
  files: ["packages/conectores/**"],
  rules: {
    "no-restricted-imports": [
      "error",
      {
        paths: [
          {
            name: "@leakd/motor",
            allowTypeImports: true,
            message: "Conectores usam só os tipos do motor.",
          },
        ],
        patterns: [
          ...forbidPackages(
            ["@leakd/interface", "@leakd/dados", "@leakd/sonda"],
            "Conectores não usam a interface nem a camada de dados.",
          ),
          { group: UI_LIBRARIES, message: "Conectores não usam React nem Next.js." },
        ],
      },
    ],
  },
};

const dataRules = {
  files: ["packages/dados/**"],
  rules: {
    "no-restricted-imports": [
      "error",
      {
        paths: [
          {
            name: "@leakd/motor",
            allowTypeImports: true,
            message: "A camada de dados usa só os tipos do motor.",
          },
        ],
        patterns: [
          ...forbidPackages(
            ["@leakd/interface", "@leakd/conectores"],
            "A camada de dados não usa a interface nem os conectores.",
          ),
          { group: UI_LIBRARIES, message: "A camada de dados não usa React nem Next.js." },
        ],
      },
    ],
  },
};

const executionRules = {
  files: ["packages/execucao/**"],
  rules: {
    "no-restricted-imports": [
      "error",
      {
        patterns: [
          ...forbidPackages(
            ["@leakd/interface"],
            "A execução junta o motor, a sonda, os conectores e os dados, sem interface.",
          ),
          { group: UI_LIBRARIES, message: "A execução não usa React nem Next.js." },
        ],
      },
    ],
  },
};

const monitorRules = {
  files: ["apps/vigia/**"],
  rules: {
    "no-restricted-imports": [
      "error",
      {
        patterns: [
          ...forbidPackages(
            ["@leakd/interface", "@leakd/conectores", "@leakd/sonda"],
            "O vigia roda a análise pela execução, sem interface, conectores nem sonda direto.",
          ),
          { group: UI_LIBRARIES, message: "O vigia não usa React nem Next.js." },
        ],
      },
    ],
  },
};

const interfaceRules = {
  files: ["packages/interface/**"],
  rules: {
    "no-restricted-imports": [
      "error",
      {
        patterns: forbidPackages(
          ["@leakd/motor", "@leakd/conectores", "@leakd/dados"],
          "A interface não tem regra de negócio nem acesso a plataformas.",
        ),
      },
    ],
  },
};

const appRules = {
  files: ["apps/**"],
  rules: {
    "no-restricted-imports": [
      "error",
      {
        patterns: [{ group: ["**/apps/*", "../../apps/*"], message: "Um app não usa outro app." }],
      },
    ],
  },
};

export const boundaryRules = [
  motorRules,
  sondaRules,
  navegadorRules,
  laboratorioRules,
  connectorRules,
  dataRules,
  executionRules,
  monitorRules,
  interfaceRules,
  appRules,
  labClientRules,
];
