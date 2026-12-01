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
            ["@leakd/interface", "@leakd/conectores", "@leakd/dados"],
            "O motor não depende de outras partes.",
          ),
          { group: UI_LIBRARIES, message: "O motor não usa React nem Next.js." },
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
            ["@leakd/interface", "@leakd/dados"],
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

export const boundaryRules = [motorRules, connectorRules, dataRules, interfaceRules, appRules];
