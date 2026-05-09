import mongoose from "mongoose";

const likeSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    news: { type: mongoose.Schema.Types.ObjectId, ref: "News", required: true },
  },
  { timestamps: true }
);


likeSchema.index({ user: 1, news: 1 }, { unique: true });

const Like =
  mongoose.models.Like || mongoose.model("Like", likeSchema);

export default Like;