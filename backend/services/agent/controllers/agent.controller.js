import axios from "axios";
import { graph } from "../graph/graph.js";
import { addMessage } from "../config/memory.js";


export const agent = async (req, res,next) => {
  try {
    const { prompt, conversationId, agent } = req.body;
    const file = req.file
    console.log(file)
    // toh jo bhi respose aana hai usko save bhi karana hai..... chat me jo db banaya the
    // we can call saveMessage---> api from chat in which we have to give
    // conversationId, role, content

    // redis.del(`messages-${conversationId}`)
    await axios.post(
      `${process.env.CHAT_SERVICE_URL}/save-message`,
      { conversationId, role: "user", content: prompt },
      { headers: { "x-user-id": req.headers["x-user-id"] } },
    );

    // now call to graph
    const result = await graph.invoke({
      prompt,
      conversationId,
      agent,
      userId: req.headers["x-user-id"],
      file
    });
    const response = result.aiResponse;

    let remainingCredits;
    if (!String(response || "").trimStart().startsWith("❌")) {
      const creditResponse = await axios.post(
        `${process.env.AUTH_SERVICE_URL}/deduct-credits`,
        { agent: result.agent },
        {
          headers: {
            cookie: req.headers.cookie || "",
          },
        },
      );
      remainingCredits = creditResponse.data.credits;
    }

    await addMessage(conversationId, "user", prompt);
    await addMessage(conversationId, "assistant", response);
    await axios.post(
      `${process.env.CHAT_SERVICE_URL}/save-message`,
      {
        conversationId,
        role: "assistant",
        content: response,
        images: result?.images,
        artifacts:result?.artifacts
      },
      { headers: { "x-user-id": req.headers["x-user-id"] } },
    );
    return res.status(200).json({
      answer: response,
      images: result?.images,
      artifacts: result?.artifacts,
      credits: remainingCredits,
    });
  } catch (error) {
   next(error)
  }
};
