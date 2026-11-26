import { checkAgentLimit } from "../config/agentLimit.js";
import { getModel } from "../config/llmModels.js";
import { generatePdf } from "../util/generatePdf.js";
import { getFromS3 } from "../util/getFromS3.js";
import { uploadToS3 } from "../util/uploadToS3.js";

export const pdfAgent = async (state) => {
  try {
    await checkAgentLimit(state.userId, "pdf")
    // Initialize LLM
    const llm = await getModel("pdf");

    // Generate structured PDF content
    const prompt = `
You are an expert document writer.

Create professional, well-structured, and informative document content.

Return ONLY valid JSON.

Do NOT return markdown.
Do NOT return explanations.
Do NOT include code fences.

Required JSON structure:

{
  "title": "",
  "subtitle": "",
  "sections": [
    {
      "heading": "",
      "points": []
    }
  ]
}

CONTENT RULES:
- Generate 4-8 sections.
- Each section must contain 3-6 concise bullet points.
- Maintain logical flow between sections.
- Use clear, informative, and professional language.
- Avoid repetitive or irrelevant information.
- Ensure all content is relevant to the given topic.

Topic:
${state.prompt}
`;

    const response = await llm.invoke(prompt);

    // Parse generated JSON
    const data = JSON.parse(response.content);

    // Generate PDF buffer
    const pdfBuffer = await generatePdf(data);

    // Upload PDF to S3
    const filename = `pdf-${Date.now()}.pdf`;

    await uploadToS3(filename, pdfBuffer, "application/pdf");

    // Generate signed download URL (24 hours)
    const downloadUrl = await getFromS3(filename, 24 * 60 * 60, {
      download: true,
    });

    return {
      ...state,
      aiResponse: `
# 📄 PDF Generated Successfully

**${data.title}**

${data.subtitle || ""}

📥 [Download PDF](${downloadUrl})

⏳ Link expires in 24 hours.
      `,
    };
  } catch (error) {
    if (error?.status === 429) {
      throw error;
    }

    console.error("PDF Agent Error:", error);

    return {
      ...state,
      aiResponse: `
❌ **PDF Generation Failed**

Something went wrong while generating your PDF.

**Error:** ${error.message || "Unknown error"}

Please try again.
    `,
    };
  }
};
