import {
    getAllNewsHandler,
    getPublishedNewsHandler
} from "@/server/controller/news.controller/news.controller";

import {connectDB} from "@/server/config/db"

export async function GET() {
  try {
    await connectDB();

    const publishedNews = await getPublishedNewsHandler();
    const news = publishedNews.length > 0
      ? publishedNews
      : await getAllNewsHandler();

    return Response.json({ news });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 400 });
  }
}
