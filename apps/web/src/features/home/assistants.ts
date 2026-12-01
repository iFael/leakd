/** Endereço do servidor que conecta os assistentes de IA ao Leakd (chega na Etapa 9). */
export const LEAKD_MCP_ADDRESS = "https://mcp.leakd.com.br";

export const TERMINAL_COMMAND = "npx leakd";

export type AssistantId = "claude" | "cursor" | "chatgpt" | "copilot";

export interface Assistant {
  readonly id: AssistantId;
  readonly name: string;
  readonly firstStep: string;
  /** Comando ou endereço para copiar, quando o assistente precisa de um. */
  readonly textToCopy?: string;
  /** Rótulo do botão de um clique, quando o assistente tem um. */
  readonly oneClickLabel?: string;
}

export const ASSISTANTS: readonly Assistant[] = [
  {
    id: "claude",
    name: "Claude Code",
    firstStep: "No terminal, rode este comando uma vez:",
    textToCopy: `claude mcp add leakd ${LEAKD_MCP_ADDRESS}`,
  },
  {
    id: "cursor",
    name: "Cursor",
    firstStep: "Clique no botão abaixo. O Cursor abre e conecta o Leakd.",
    oneClickLabel: "Adicionar ao Cursor",
  },
  {
    id: "chatgpt",
    name: "ChatGPT",
    firstStep: "Em Configurações, Conectores, adicione o Leakd com este endereço:",
    textToCopy: LEAKD_MCP_ADDRESS,
  },
  {
    id: "copilot",
    name: "GitHub Copilot",
    firstStep: "Clique no botão abaixo. O VS Code abre e conecta o Leakd ao Copilot.",
    oneClickLabel: "Adicionar ao Copilot",
  },
];
