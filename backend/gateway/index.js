import express from "express";
import proxy from "express-http-proxy";
import cookieParser from "cookie-parser";
import cors from "cors";
import { getCurrentUser } from "./controllers/user.controller.js";
import dotenv from "dotenv";
import morgan from "morgan";
dotenv.config();

const [{ default: protect }, { proxyWithHeader }] = await Promise.all([
  import("./middleware/auth.middleware.js"),
  import("./util/proxyWithHeader.js"),
]);

const app = express();
app.use(morgan("dev"))
const PORT = process.env.PORT || 3000;
app.use(
  cors({
    origin: process.env.FRONTEND_URL,
    credentials: true,
  }),
);

app.use(cookieParser());

// redirect from the gateway
app.use("/api/auth", proxy(process.env.AUTH_SERVICE));
app.use("/api/chat", protect, proxyWithHeader(process.env.CHAT_SERVICE)); // sending userId in headers
app.use(
  "/api/agent",
  protect,
  proxyWithHeader(process.env.AGENT_SERVICE, { limit: "22mb" }),
);
app.use("/api/billing", protect, proxyWithHeader(process.env.BILLING_SERVICE));
app.use("/api/me", protect, getCurrentUser);

app.get("/", (req, res) => {
  res.json({ message: "hello from gateway v5" });
});

app.listen(PORT, () => {
  console.log(
    `[${process.env.NODE_ENV || "development"}] Gateway running on port ${PORT}`,
  );
});
