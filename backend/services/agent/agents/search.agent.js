import { checkAgentLimit } from "../config/agentLimit.js";
import { searchTool } from "../config/tavily.js";

export const searchAgent = async (state) => {
  try {
    await checkAgentLimit(state.userId, "search")
    const results = await searchTool.invoke({
      query: state.prompt,
    });
    console.log(results);
    return {
      ...state,
      searchResults: results,
      images: results.images,
    };
  } catch (error) {
    if (error?.status === 429) {
      throw error;
    }

    console.error("Search agent failed:", error);
    return {
      ...state,
      searchResults: [],
      images: [],
    };
  }
};
