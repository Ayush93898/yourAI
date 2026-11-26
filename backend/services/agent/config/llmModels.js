import { ChatGroq } from "@langchain/groq";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { ChatOpenRouter } from "@langchain/openrouter";

// groq
const groq = new ChatGroq({
  model: "openai/gpt-oss-120b",
  temperature: 0,
  maxTokens: undefined,
  maxRetries: 2
});

// gemini
const gemini = new ChatGoogleGenerativeAI({
  model: "gemini-3.8-flash",
  temperature: 0,
  maxRetries: 2,
});

const geminiFallback = new ChatGoogleGenerativeAI({
  model: "gemini-3.6-flash",
  temperature: 0,
  maxRetries: 2,
});

// deepseek -- for coding
const openrouter = new ChatOpenRouter({
  model: "deepseek/deepseek-chat",
  temperature:0,
  maxTokens:8192
});

// fn -> take type of agent and return req agent
export const getModel = async (agent) => {
  switch (agent) {
    case "chat":
      return groq;
    case "search":
      return groq;
    case "coding":
      return openrouter;
    case "imageAnalyzer":
      return gemini;
    case "imageAnalyzerFallback":
      return geminiFallback;
    default:
      return groq;
  }
};
