import { getAuth } from "firebase-admin/auth";
import crypto from "crypto";
import app from "../config/firebase.js";
import User from "../models/user.models.js";
import redis from "../../../shared/redis/redis.js";

const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60; // 7 days

const cookieOptions = {
  httpOnly: true,
  secure: true,
  sameSite: "none",
  path: "/",
};

export const login = async (req, res) => {
  try {
    const { token } = req.body;
    if (!token) {
      return res
        .status(400)
        .json({ success: false, message: "Token is required" });
    }

    // 1. Verify token
    let decoded;
    try {
      decoded = await getAuth(app).verifyIdToken(token);
    } catch (authError) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired Firebase token",
      });
    }

    // 2. Find or create user atomically
    const user = await User.findOneAndUpdate(
      { firebaseUid: decoded.uid },
      {
        $setOnInsert: {
          firebaseUid: decoded.uid,
          name: decoded.name || "",
          email: decoded.email || "",
          avatar: decoded.picture || "",
        },
      },
      { new: true, upsert: true },
    );

    // 3. Store session in Redis
    const sessionId = crypto.randomUUID();
    await redis.set(
      `session-${sessionId}`,
      JSON.stringify({
        userId: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        plan: user.plan,
        credits: user.credits,
        totalCredits: user.totalCredits,
        planExpiresAt: user.planExpiresAt,
      }),
      "EX",
      SESSION_TTL_SECONDS,
    );

    // 4. Set session cookie
    res.cookie("session", sessionId, {
      ...cookieOptions,
      maxAge: SESSION_TTL_SECONDS * 1000,
    });

    return res.status(200).json({
      success: true,
      message: "Login successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        plan: user.plan,
        credits: user.credits,
        totalCredits: user.totalCredits,
        planExpiresAt: user.planExpiresAt,
      },
    });
  } catch (error) {
    console.error("Login Server Error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const logout = async (req, res) => {
  try {
    const sessionId = req.cookies?.session;

    if (!sessionId) {
      return res.status(401).json({
        success: false,
        message: "No active session",
      });
    }

    await redis.del(`session-${sessionId}`);

    res.clearCookie("session", cookieOptions);

    return res.status(200).json({
      success: true,
      message: "Logout successful",
    });
  } catch (error) {
    console.error("Logout error:", error);
    return res.status(500).json({
      success: false,
      message: "Could not log out",
    });
  }
};

export const updateUserPayment = async (req, res) => {
  try {
    const { plan, credits, userId } = req.body;
    const sessionId = req.cookies?.session;
    const sessionData = sessionId
      ? await redis.get(`session-${sessionId}`)
      : null;

    if (!sessionData) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized session",
      });
    }

    const session = JSON.parse(sessionData);
    if (String(session.userId) !== String(userId)) {
      return res.status(403).json({
        success: false,
        message: "Session does not belong to this user",
      });
    }

    if (
      typeof plan !== "string" ||
      !plan ||
      !Number.isSafeInteger(credits) ||
      credits < 0 ||
      !userId
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment update",
      });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    user.plan = plan;
    user.credits = (user.credits || 0) + credits;
    user.totalCredits = (user.totalCredits || 0) + credits;
    user.planExpiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    await user.save();

    await redis.set(
      `session-${sessionId}`,
      JSON.stringify({
        userId: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        plan: user.plan,
        credits: user.credits,
        totalCredits: user.totalCredits,
        planExpiresAt: user.planExpiresAt,
      }),
      "EX",
      SESSION_TTL_SECONDS,
    );

    return res.status(200).json({
      message: "Success",
    });
  } catch (error) {
    console.error("update user payment error :", error);
    return res.status(500).json({
      success: false,
      message: "user payment error",
    });
  }
};

export const deductCredits = async (req, res) => {
  try {
    const { agent } = req.body;
    const costs = {
      chat: 1,
      search: 5,
      coding: 10,
      pdf: 10,
      ppt: 10,
      vision: 10,
      pdfRag: 10,
      imageAnalyzer:10
    };

    if (
      typeof agent !== "string" ||
      !Object.prototype.hasOwnProperty.call(costs, agent)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid agent",
      });
    }
    const requiredCredits = costs[agent];

    const sessionId = req.cookies?.session;
    const sessionData = sessionId
      ? await redis.get(`session-${sessionId}`)
      : null;

    if (!sessionData) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized session",
      });
    }

    const session = JSON.parse(sessionData);
    if (!session.userId) {
      return res.status(401).json({
        success: false,
        message: "Invalid session",
      });
    }

    const user = await User.findOneAndUpdate(
      {
        _id: session.userId,
        credits: { $gte: requiredCredits },
      },
      {
        $inc: { credits: -requiredCredits },
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!user) {
      const userExists = await User.exists({ _id: session.userId });
      return res.status(userExists ? 402 : 404).json({
        success: false,
        message: userExists ? "Not enough credits" : "User not found",
      });
    }

    await redis.set(
      `session-${sessionId}`,
      JSON.stringify({
        ...session,
        userId: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        plan: user.plan,
        credits: user.credits,
        totalCredits: user.totalCredits,
        planExpiresAt: user.planExpiresAt,
      }),
      "EX",
      SESSION_TTL_SECONDS,
    );

    return res.status(200).json({
      success: true,
      deductedCredits: requiredCredits,
      credits: user.credits,
      totalCredits: user.totalCredits,
    });
  } catch (error) {
    console.error("Deduct credits error:", error);
    return res.status(500).json({
      success: false,
      message: "Could not deduct credits",
    });
  }
};
