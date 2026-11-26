import { getModel } from "../config/llmModels.js";

const AVAILABLE_AGENTS = new Set([
  "chat",
  "search",
  "coding",
  "pdf",
  "ppt",
  "vision",
]);

const resolveAgent = (candidate) => {
  const agent = String(candidate ?? "")
    .trim()
    .toLowerCase();
  return AVAILABLE_AGENTS.has(agent) ? agent : "chat";
};

export const router = async (state) => {
  const requestedAgent = String(state.agent ?? "")
    .trim()
    .toLowerCase();
  if (requestedAgent && requestedAgent !== "auto") {
    return {
      ...state,
      agent: resolveAgent(requestedAgent),
    };
  }

  if (state.file?.mimetype === "application/pdf") {
    return {
      ...state,
      agent: "pdfRag",
    };
  }

  if (state.file?.mimetype?.startsWith("image/")) {
    return {
      ...state,
      agent: "imageAnalyzer",
    };
  }

  const llm = await getModel("router");
  // basically llm user ke prompt ko dekh kar judge karega usko kis agent ki jaarurat hai

  const prompt = `
You are an intelligent AI agent router. Select exactly one agent
that best matches the user's primary intent.

Available agents:
- chat
- search
- coding
- pdf
- ppt
- vision

Routing rules:
- chat: General conversation, explanations, learning, and advice.
- search: Current information, news, internet research, and fact-checking.
- coding: Code generation, debugging, code reviews, software architecture, APIs, and programming.
- pdf: PDF generation, document analysis, summarization, and PDF-related questions.
- ppt: PowerPoint generation, slide creation, presentation design, and presentation analysis.
- vision: Image understanding, image analysis, screenshots, visual question answering, image generation, and image editing.

Decision rules:
- Select exactly one agent.
- Consider the full conversation context and the user's primary intent.
- Prefer a specialized agent when the task clearly matches its capabilities.
- For mixed requests, select the agent responsible for the primary task.
- If the intent is unclear, choose the most appropriate agent based on the available context.

Output requirements:
- Return exactly one word.
- Allowed outputs: chat, search, coding, pdf, ppt, vision.
- Return only the lowercase agent name.
- Do not include explanations, punctuation, quotes, Markdown, or JSON.
- Do not answer the user's query; only route it.

User query:
<user_query>
${state.prompt}
</user_query>

Return the selected agent name only.
`;

  const response = await llm.invoke(prompt);

  // as it returns state....to state same rehne do, state ke andar agent key ko update kardo
  return {
    ...state,
    agent: resolveAgent(response.content),
  };
};
