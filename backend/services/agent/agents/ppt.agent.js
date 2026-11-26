import { checkAgentLimit } from "../config/agentLimit.js";
import { getModel } from "../config/llmModels.js";
import { generatePpt } from "../util/generatePpt.js";
import { getFromS3 } from "../util/getFromS3.js";
import { uploadToS3 } from "../util/uploadToS3.js";
export const pptAgent = async (state) => {
  try {
    await checkAgentLimit(state.userId, "ppt")
    const llm = await getModel("ppt");
    const prompt = `You are a professional presentation designer.

Return ONLY valid JSON.

Format:

{
  "title":"",
  "subtitle":"",
  "slides":[
    {
      "title":"",
      "points":[
        "",
        "",
        "",
        ""
      ]
    }
  ]
}

Rules:

- Generate exactly 6 content slides.
- Each slide should have 4-6 concise bullet points.
- No markdown.
- No explanation.
- No code block.
- Return ONLY JSON.

Topic:
\`${state.prompt}\`
`;
    const res = await llm.invoke(prompt);
    const data = JSON.parse(res.content);
    const ppt = await generatePpt(data);

    // convert ppt to buffer as s3 me hume buffer bhjna hota h
    const pptBuffer = await ppt.write({
      outputType: "nodebuffer",
    });
    const filename = `ppt-${Date.now()}.pptx`;
    await uploadToS3(
      filename,
      pptBuffer,
      "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    );

    const downloadUrl = await getFromS3(filename, 24 * 60 * 60, {
      download: true,
    });

    return {
      ...state,
      aiResponse: `
# 📄 PPT Generated Successfully

**${data.title}**

${data.subtitle || ""}

📥 [Download PPT](${downloadUrl})

⏳ Link expires in 24 hours.
      `,
    };
  } catch (error) {
    if (error?.status === 429) {
      throw error;
    }

    console.error("PPT Agent Error:", error);
    return {
      ...state,
      aiResponse: `
❌ **PPT Generation Failed**

Something went wrong while generating your PPT.

**Error:** ${error.message || "Unknown error"}

Please try again.
    `,
    };
  }
};
