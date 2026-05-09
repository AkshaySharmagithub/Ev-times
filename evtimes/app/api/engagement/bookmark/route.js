import { NextResponse } from "next/server";
import { bookmarkNews } from "@/server/controller/user.controller/user.controller";
import { authMiddleware } from "@/server/middleware/auth.middleware";

export async function POST(req) {
  try {
    await connectDB();
    const body = await req.json();
    const { newsId } = body;

    const userId = getUserId(req);

   
      const result = await bookmarkNews(userId, newsId);
      return NextResponse.json({
        message: result.bookmarked ? "News bookmarked" : "Bookmark removed",
        data: result,
      });
    

   
  } catch (err) {
    const status = err.message === "Login required" ? 401 : 400;
    return NextResponse.json({ error: err.message }, { status });
  }
}
