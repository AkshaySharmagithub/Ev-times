import {connectDB} from "@/server/config/db";
import { unlikeNews } from "@/server/controller/user.controller/user.controller";
import { authMiddleware } from "@/server/middleware/auth.middleware";
import { NextResponse } from "next/server";
import { compose } from "@/server/middleware/compose";

export const DELETE = compose(
  [authMiddleware],
  async (req, context) => {
    try {

      const body = await req.json();
      const { newsId } = body;

      const userId = context.user.userId;

      console.log("User ID:", userId);
      console.log("News ID:", newsId);

      const result = await unlikeNews(userId, newsId);

      return NextResponse.json({
        success: true,
        message: "News unliked",
        data: result,
      });

    } catch (err) {

      console.log(err);

      if (err.code === 11000) {
        return NextResponse.json(
          {
            success: false,
            message: "Already unliked",
          },
          { status: 400 }
        );
      }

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

