import express from "express";
import "dotenv/config";
import connectDB from "./config/db.js";
import router from "./routes/agent.route.js";

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 8003;

app.get("/", (req, res) => {
  res.json({ message: "hello from agent-service" });
});

app.use("/", router);

// global error send
app.use((err, req, res, next) => {
  console.log(err);
  if (err.status) {
    return res.status(err.status).json(err.data);
  }

  return res.status(500).json({ message: `agent error: ${err}` });
});

const start = async () => {
  try {
    app.listen(PORT, () => {
      console.log(`agent-Service running on port ${PORT}`);
      connectDB();
    });
  } catch (error) {
    console.error("agent-Service startup failed:", error);
    process.exit(1);
  }
};

start();
