import Conversation from "../models/conversation.model.js";
import Message from "../models/message.model.js";

//conversation controllers....

// 1. create conversation
export const createConversation = async (req, res) => {
  // to create the conversation we need userId..
  // how do we get...?
  // gateway me middleware likkha tha na..usme req.user ... user ki id thi
  // jub bhu koi  app.use("/api/chat",proxy(process.env.CHAT_SERVICE)) ye header add karega
  // proxy ki  help se
  /*
   * Login ke baad wali requests mein browser stored cookie Gateway ko bhejta hai. Gateway middleware cookie se sessionId nikaalta hai, Redis mein session validate karta hai, req.user set karta hai, aur phir request ko relevant microservice tak forward karta hai.
   */

  try {
    const userId = req.headers["x-user-id"];
    console.log(userId);

    const conversation = await Conversation.create({
      userId: userId,
    });

    return res.status(201).json(conversation);
  } catch (error) {
    return res.status(500).json({
      message: `create conversation error: ${error}`,
    });
  }
};

// 2. get all conversation
export const getConversations = async (req, res) => {
  try {
    const userId = req.headers["x-user-id"];

    const conversations = await Conversation.find({
      userId: userId,
    }).sort({ updatedAt: -1 });

    return res.status(200).json(conversations);
  } catch (error) {
    return res.status(500).json({
      message: `get conversation error: ${error}`,
    });
  }
};

//3. update conversation --> i mean title
export const updateConversation = async (req, res) => {
  try {
    const userId = req.headers["x-user-id"];
    const { id, title } = req.body;

    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    if (!id || !title?.trim()) {
      return res.status(400).json({
        message: "Conversation ID and title are required",
      });
    }

    const conversation = await Conversation.findOneAndUpdate(
      { _id: id, userId: userId },
      { $set: { title: title.trim() } },
      { new: true, runValidators: true },
    );

    if (!conversation) {
      return res.status(404).json({
        message: "Conversation not found",
      });
    }

    return res.status(200).json(conversation);
  } catch (error) {
    return res.status(500).json({
      message: "Update conversation error",
    });
  }
};

// message controllers..

// 1. save message
export const saveMessage = async (req, res) => {
  try {
    const userId = req.headers["x-user-id"];
    const { conversationId, role, content, images, artifacts } = req.body;

    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    if (!conversationId || !content?.trim()) {
      return res.status(400).json({
        message: "Conversation ID and content are required",
      });
    }

    if (!["user", "assistant"].includes(role)) {
      return res.status(400).json({
        message: "Invalid message role",
      });
    }

    const conversation = await Conversation.findOne({
      _id: conversationId,
      userId,
    });

    if (!conversation) {
      return res.status(404).json({
        message: "Conversation not found",
      });
    }

    const message = await Message.create({
      conversationId,
      role,
      content: content.trim(),
      images,
      artifacts
    });

    return res.status(201).json(message);
  } catch (error) {
    return res.status(500).json({
      message: `save message error: ${error}`,
    });
  }
};

// 2.get all messages
export const getMessages = async (req, res) => {
  try {
    const userId = req.headers["x-user-id"];
    const { conversationId } = req.params;

    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    const conversation = await Conversation.findOne({
      _id: conversationId,
      userId,
    });

    if (!conversation) {
      return res.status(404).json({
        message: "Conversation not found",
      });
    }

    const messages = await Message.find({
      conversationId: conversation._id,
    })

    return res.status(200).json(messages);
  } catch (error) {
    return res.status(500).json({
      message: `get messages error: ${error}`,
    });
  }
};
