// to store these ai memory we use redis
// 進撃gt20130218巨人
// for that we need converation
// /getmessage/:conv id -- from here we get all the message then... and then save in redis

import redis from "../../../shared/redis/redis.js";
import { getMessages } from "../util/getMessages.js";

export const getMemory = async (conversationId, userId) => {
  const key = `message-${conversationId}`;
  const cached = await redis.get(key);
  if (cached) {
    return JSON.parse(cached);
  }

  const messages = await getMessages(conversationId, userId);
  await redis.set(key, JSON.stringify(messages), "EX", 24 * 60 * 60);

  return messages;
};

// for newMessage --> redis me push kar dega
// for more optimiz... redis ka length sirf 20 msg tak hi rakhege

export const addMessage = async (conversationId, role, content) => {
  const key = `message-${conversationId}`;
  const rawMessage = await redis.get(key);
  const messages = rawMessage ? JSON.parse(rawMessage) : [];
  messages.push({ role, content });
  if (messages.length > 20) {
    messages.shift();
  }

  await redis.set(key, JSON.stringify(messages));
};

// to kuch ni... agent controller mai... jo msg user bhjega usko bhi add kardege redis me
//  or jo ai response dega usko bhi
