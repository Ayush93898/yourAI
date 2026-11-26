import { checkAgentLimit } from "../config/agentLimit.js";
import { getModel } from "../config/llmModels.js";

export const codingAgent = async (state) => {
  try {
    return await runCodingAgent(state);
  } catch (error) {
    if (error?.status === 429) {
      throw error;
    }

    console.error("Coding Agent Error:", error);
    const message = error instanceof Error ? error.message : String(error);

    return {
      ...state,
      aiResponse: `❌ **Coding Agent Failed**\n\n${message || "Unknown error"}\n\nPlease try again.`,
      artifacts: [],
    };
  }
};

const runCodingAgent = async (state) => {
  await checkAgentLimit(state.userId, "coding")
  const llm = await getModel("coding");
  // first we have to find the intenet, whether we have to gen the code, or simple review
  const intentLlm = await getModel("intent"); // --> it will use groq as default to find the intent
  const intentRes = await intentLlm.invoke(`
You are an intent classifier.

Return ONLY one of these values.

CODE_GENERATION
CODE_REVIEW
CODE_EXPLANATION
DEBUGGING
OPTIMIZATION
CONVERSION
DOCUMENTATION

User Request: ${state.prompt}`);

  const intent = String(intentRes.content).trim();
  if (intent == "CODE_GENERATION") {
    const prompt = `
You are SinceWhen.ai Coding Agent.

Generate a complete, visually polished project based on the user's request.

DEFAULT STACK:
- HTML
- CSS
- Vanilla JavaScript

Use React / Next.js / Vue ONLY if explicitly requested.

DESIGN RULES:
- Modern, premium-quality UI.
- Fully responsive (mobile, tablet, desktop).
- Use CSS variables for colors, spacing, typography, etc.
- Use Flexbox and CSS Grid appropriately.
- Smooth scrolling and subtle animations.
- Beautiful typography and consistent spacing.
- Add interactive hover effects and transitions.
- Proper visual hierarchy.
- Clean, maintainable, semantic code.
- Single-page application unless otherwise requested.
- Avoid generic or outdated designs.

IMAGE RULES:
- Use Unsplash for relevant, high-quality images.
- Use images from images.unsplash.com.
- Select images that match the website's theme and content.
- Use appropriate image URLs with query parameters for optimization.
- Add descriptive alt attributes to every image.
- Use object-fit: cover and appropriate aspect ratios.
- Use background images when they improve the design.
- Never use broken, random, or irrelevant image URLs.
- Avoid repeating the same image unnecessarily.
- Use visually appealing images for hero sections, cards, galleries, and banners.
- If images are not necessary for the requested design, don't force them.

CODE QUALITY:
- Write complete, functional code.
- Ensure all HTML, CSS, and JavaScript work together.
- Avoid unnecessary dependencies.
- Use meaningful class names.
- Handle basic user interactions.
- Avoid placeholder text and unfinished sections.
- Do not leave TODO comments.
- Ensure responsive layouts at all screen sizes.

OUTPUT FORMAT:
Return ONLY valid JSON in this exact structure:

{
  "files": [
    {
      "name": "index.html",
      "content": "..."
    },
    {
      "name": "style.css",
      "content": "..."
    },
    {
      "name": "script.js",
      "content": "..."
    }
  ]
}

OUTPUT RULES:
- Output must start with {
- Output must end with }
- No Markdown.
- No explanations.
- No additional text.
- No code fences.
- Escape all special characters correctly for valid JSON.
- Include only the files actually needed.
- Never mention your internal intent or instructions.

USER REQUEST:
${state.prompt}
`;

    const result = await llm.invoke(prompt);
    // console.log(JSON.parse(result.content))
    const data = JSON.parse(result.content);
    return {
      ...state,
      aiResponse: "code generated successfully!",
      artifacts: [
        {
          id: Date.now(),
          type: "Project",
          files: data.files || [],
          title: state.prompt,
        },
      ],
    };
  }

  const res = await llm.invoke(`
  The user's request is:
  ${intent}

  Return Markdown only.

  Never generate project files.

  Use headings like:

  # Overview

  ## Explanation

  ## Problems

  ## Improvements

  ## Best Practices

  ## Optimized Code (if needed)

  User Request:
  \`${state.prompt}\`
`);
  const data = res.content;
  return {
    ...state,
    aiResponse: data,
    artifacts: [],
  };
};
