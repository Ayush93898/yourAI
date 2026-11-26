import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    firebaseUid: {
      type: String,
      unique: true,
    },
    name: String,
    email: String, // nd no need of pass - email direct auth
    avatar: String,
    plan: {
      type: String,
      default: "free",
    },
    credits: {
      type: Number,
      default: 100,
    },
    totalCredits: {
      type: Number,
      default: 100,
    },
    planExpiresAt: Date,
  },
  { timestamps: true },
);

const User = mongoose.model("user", userSchema);
export default User;
