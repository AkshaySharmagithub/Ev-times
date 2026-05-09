import {connectDB} from "@/server/config/db";
import { editComment } from "@/server/controller/comment.controller/comment.controller";
import { NextResponse } from "next/server";
import { authMiddleware } from "@/server/middleware/auth.middleware";
import { compose } from "@/server/middleware/compose";


export const PUT = compose(
  [authMiddleware],
  async (req, context) => {
    await connectDB();
    try {
      const body = await req.json();
      const { commentId, content } = body;

      const userId = context.user.userId;

      const result = await editComment( commentId, userId, content);

      return NextResponse.json({
        success: true,
        message: "Comment edited",
        data: result,
      });
    } catch (err) {
      console.error(err);
      return NextResponse.json(
        {
          success: false,
          error: err.message,
        },
        { status: 400 }
      );
    }
  }
);
