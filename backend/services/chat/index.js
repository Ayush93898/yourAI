import express from "express";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import router from "./routes/chat.routes.js";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3002;

app.get("/", (req, res) => {
  // const userId = req.headers["x-user-id"]
  // console.log(userId)
  res.json({ message: "hello from chat-service",
    // userId
   });
});

app.use("/",router)

const start = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`chat-Service running on port ${PORT}`);
    });
  } catch (error) {
    console.error("chat-Service startup failed:", error);
    process.exit(1);
  }
};

start();
