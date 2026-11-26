import { getModel } from "../config/llmModels.js";
import { SystemMessage, HumanMessage } from "@langchain/core/messages";
import fs from "fs";
import { checkAgentLimit } from "../config/agentLimit.js";

export const imageAnalyzer = async (state) => {
  try {
    await checkAgentLimit(state.userId, "vision")
    const llm = await getModel("imageAnalyzer");

    // Read uploaded image
    const imageBuffer = await fs.promises.readFile(state.file.path);
    const base64Image = imageBuffer.toString("base64");

    const messages = [
      new SystemMessage(`
        You are SinceWhen.Ai Image Analyzer Agent.

        Rules:
        - Analyze only the uploaded image.
        - Answer the user's question accurately.
        - If text exists in the image, extract it.
        - If charts or tables exist, explain them.
        - If something is unclear, say so.
        - Use Markdown when helpful.
        - Do not hallucinate.
      `),

      new HumanMessage({
        content: [
          {
            type: "text",
            text: state.prompt || "Analyze the image.",
          },
          {
            type: "image_url",
            image_url: {
              url: `data:${state.file.mimetype};base64,${base64Image}`,
            },
          },
        ],
      }),
    ];

    let response;
    try {
      response = await llm.invoke(messages);
    } catch (error) {
      if (error?.status !== 503) {
        throw error;
      }

      console.warn("Gemini 3.8 Flash is unavailable; retrying with Gemini 3.6 Flash.");
      const fallback = await getModel("imageAnalyzerFallback");
      response = await fallback.invoke(messages);
    }

    return {
      ...state,
      aiResponse: response.content,
    };
  } catch (error) {
    if (error?.status === 429) {
      throw error;
    }

    console.error("Image Analyzer Error:", error);
    const message = error instanceof Error ? error.message : String(error);

    return {
      ...state,
      aiResponse: `❌ Image analysis failed: ${message || "Unknown error"}`,
    };
  } finally {
    // Delete temporary uploaded file
    if (state.file?.path) {
      try {
        await fs.promises.unlink(state.file.path);
      } catch (error) {
        console.error("Failed to delete temporary file:", error);
      }
    }
  }
};
