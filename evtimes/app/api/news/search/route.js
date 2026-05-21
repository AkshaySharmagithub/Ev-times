import { connectDB } from "@/server/config/db";
import News from "@/server/model/NewsModel/news.model";

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function normalizeNews(item) {
  const category = Array.isArray(item.category)
    ? item.category.map((entry) => entry?.name).filter(Boolean).join(", ")
    : item.category;

  return {
    _id: item._id?.toString(),
    slug: item.slug,
    title: item.title,
    description: item.description,
    summary: item.description,
    category,
    tags: item.tags || [],
    image: item.image || "",
    author: item.author,
    publishedAt: item.publishedAt,
    createdAt: item.createdAt,
  };
}

export async function GET(req) {
  try {
    await connectDB();

    const { searchParams } = new URL(req.url);
    const query = searchParams.get("q")?.trim() || "";
    const limit = Math.min(Number(searchParams.get("limit")) || 20, 50);

    if (query.length < 2) {
      return Response.json({ query, results: [] });
    }

    const regex = new RegExp(escapeRegex(query), "i");
    const filter = {
      status: "published",
      $or: [
        { title: regex },
        { description: regex },
        { content: regex },
        { tags: regex },
        { "category.name": regex },
        { "author.authorname": regex },
      ],
    };

    const results = await News.find(filter)
      .select("title slug description category tags image author publishedAt createdAt")
      .sort({ publishedAt: -1, createdAt: -1 })
      .limit(limit)
      .lean();

    return Response.json({
      query,
      count: results.length,
      results: results.map(normalizeNews),
    });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 400 });
  }
}
