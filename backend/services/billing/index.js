import express from "express";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import { fileURLToPath } from "node:url";

dotenv.config({
  path: fileURLToPath(new URL("./.env", import.meta.url)),
});

const { default: router } = await import("./routes/billing.routes.js");

const app = express();
const PORT = process.env.PORT || 3002;
app.use(express.json());


// routes
app.use("/",router)

app.get("/", (req, res) => {
  res.json({ message: "hello from billing-service" });
});

const start = async () => {
  try {
    await connectDB()
    app.listen(PORT, () => {
      console.log(`billing-Service running on port ${PORT}`);
    });
  } catch (error) {
    console.error("billing-Service startup failed:", error);
    process.exit(1);
  }
};

start();
