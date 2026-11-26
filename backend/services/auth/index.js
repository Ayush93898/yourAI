import express from "express";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import cookieParser from "cookie-parser";
dotenv.config();

const { default: router } = await import("./routes/auth.route.js");

const app = express();

app.use(express.json())
app.use(cookieParser());


const PORT = process.env.PORT || 3001;

app.get("/", (req, res) => {
  res.json({ message: "hello from auth-service" });
});

// API's
app.use("/",router)

const start = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`auth-Service running on port ${PORT}`);
    });
  } catch (error) {
    console.error("auth-Service startup failed:", error);
    process.exit(1);
  }
};

start();
