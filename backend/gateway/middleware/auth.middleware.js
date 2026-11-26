import redis from "../../shared/redis/redis.js";

const protect = async (req, res, next) => {
  try {
    // 1. Get session ID from cookies
    const sessionId = req.cookies?.session;

    if (!sessionId) {
      return res.status(401).json({
        message: "UNAUTHORIZED",
      });
    }

    // 2. Fetch session from Redis
    const session = await redis.get(`session-${sessionId}`);

    if (!session) {
      return res.status(401).json({
        message: "SESSION EXPIRED",
      });
    }

    // 3. Attach authenticated user data to request
    req.user = JSON.parse(session);

    // 4. Continue to the next middleware/controller
    return next();
  } catch (error) {
    console.error("Protect middleware error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export default protect;