import { connectDB } from "../server/config/db.js";
import Comment from "../server/model/CommentsModel/comment.model.js";

async function checkComments() {
  try {
    await connectDB();
    const comments = await Comment.find().populate("user", "username");
    console.log("Total comments in DB:", comments.length);
    console.log(JSON.stringify(comments, null, 2));
    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
}

checkComments();
