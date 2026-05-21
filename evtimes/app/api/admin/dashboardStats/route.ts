import { NextResponse } from "next/server";
import { connectDB } from "@/server/config/db";
import News from "@/server/model/NewsModel/news.model";
import Comment from "@/server/model/CommentsModel/comment.model";
import User from "@/server/model/UserModel/user.model";

export async function GET() {
  try {
    await connectDB();

    const [
      publishedCount,
      draftCount,
      totalNews,
      totalComments,
      totalUsers,
    ] = await Promise.all([
      News.countDocuments({ status: "published" }),
      News.countDocuments({ status: "draft" }),
      News.countDocuments(),
      Comment.countDocuments(),
      User.countDocuments(),
    ]);

    // Get total views across all published news
    const viewsAgg = await News.aggregate([
      { $match: { status: "published" } },
      { $group: { _id: null, totalViews: { $sum: "$views" } } },
    ]);
    const totalViews = viewsAgg[0]?.totalViews || 0;

    // Recent 5 published articles for activity feed
    const recentNews = await News.find({ status: "published" })
      .select("title slug author publishedAt createdAt category")
      .sort({ publishedAt: -1, createdAt: -1 })
      .limit(5)
      .lean();

    // Recent 5 draft articles for queue
    const pendingNews = await News.find({ status: "draft" })
      .select("title slug author createdAt category")
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();

    return NextResponse.json({
      publishedCount,
      draftCount,
      totalNews,
      totalComments,
      totalUsers,
      totalViews,
      recentNews,
      pendingNews,
    });
  } catch (error) {
    console.error("Dashboard stats error:", error);
    return NextResponse.json(
      { error: "Failed to fetch dashboard stats" },
      { status: 500 }
    );
  }
}
