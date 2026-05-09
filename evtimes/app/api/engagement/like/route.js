import { NextResponse } from "next/server";
import {
  fetchLikedNews,
  fetchLikeStatus,
  likeNews,
} from "@/server/controller/user.controller/user.controller";
import { connectDB } from "@/server/config/db";
import { verifyToken } from "@/server/utils/jwt";

function getUserId(req) {
  const token = req.cookies.get("token")?.value;
  if (!token) {
    throw new Error("Login required");
  }

  const user = verifyToken(token);
  return user.userId;
}

export async function GET(req) {
  try {
    await connectDB();
    const userId = getUserId(req);
    const { searchParams } = new URL(req.url);
    const newsId = searchParams.get("newsId");

    if (newsId) {
      const status = await fetchLikeStatus(userId, newsId);
      return NextResponse.json(status, { status: 200 });
    }

    const news = await fetchLikedNews(userId);
    return NextResponse.json({ news }, { status: 200 });
  } catch (err) {
    const status = err.message === "Login required" ? 401 : 400;
    return NextResponse.json({ error: err.message }, { status });
  }
}

export async function POST(req) {
  try {
    await connectDB();
    const body = await req.json();
    const { newsId } = body;

    const userId = getUserId(req);

   
     const result = await likeNews(userId, newsId);
      return NextResponse.json({
        message: result.liked ? "News liked" : "News unliked",
        data: result,
      });
    

   
  } catch (err) {
    const status = err.message === "Login required" ? 401 : 400;
    return NextResponse.json({ error: err.message }, { status });
  }
}
