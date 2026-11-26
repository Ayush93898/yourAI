import { getModel } from "../config/llmModels.js";
import axios from "axios";
import { uploadToS3 } from "../util/uploadToS3.js";
import { getFromS3 } from "../util/getFromS3.js";
import { checkAgentLimit } from "../config/agentLimit.js";

export const visionAgent = async (state) => {
  try {
    await checkAgentLimit(state.userId, "vision")
    const llm = await getModel("image");

    // Enhance the user's image prompt
    const res = await llm.invoke(`
      You are an elite AI image prompt engineer.

      Convert the user request into a highly detailed image generation prompt.

      Requirements:
      - Cinematic lighting
      - Professional composition
      - Ultra realistic
      - High detail
      - Beautiful color palette
      - Sharp focus
      - 8K quality
      - Photorealistic
      - Depth of field
      - Professional photography
      - Stunning visuals

      Return only the image prompt.

      User Request:
      ${state.prompt}
    `);

    const prompt = res.content.trim();

    // Generate image
    const imageUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}`;

    const imageRes = await axios.get(imageUrl, {
      responseType: "arraybuffer",
    });

    const buffer = Buffer.from(imageRes.data);

    // Upload image to S3
    const filename = `image-${Date.now()}.png`;

    await uploadToS3(filename, buffer, "image/png");

    // Generate signed download URL (24 hours)
    const downloadUrl = await getFromS3(filename, 24 * 60 * 60);

    return {
      ...state,
      aiResponse: `
🖼️ Image Generated Successfully

![Generated Image](${downloadUrl})

📥 [Download Image](${downloadUrl})

⏳ Link expires in 24 hours.
      `,
    };
  } catch (error) {
    if (error?.status === 429) {
      throw error;
    }

    console.error("Vision Agent Error:", error);

    return {
      ...state,
      aiResponse: `
❌ **Image Generation Failed**

Something went wrong while generating your image.

**Error:** ${error.message || "Unknown error"}

Please try again.
      `,
    };
  }
};
