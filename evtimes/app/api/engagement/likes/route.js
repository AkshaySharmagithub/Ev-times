import { NextResponse } from "next/server";
import { getLikedNewsByUser } from "@/server/repository/UserRepository/user.repository";
import { authMiddleware } from "@/server/middleware/auth.middleware";
import { compose } from "@/server/middleware/compose";
import { connectDB } from "@/server/config/db";

export const GET = compose(
  [authMiddleware],
  async (req, context) => {
    try {
      await connectDB();
      const userId = context.user.userId;

      if (!userId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }

      const likes = await getLikedNewsByUser(userId);
      return NextResponse.json(likes);
    } catch (err) {
      return NextResponse.json(
        { error: err.message },
        { status: 400 }
      );
    }
  }
);
