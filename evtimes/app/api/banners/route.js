import { connectDB } from "@/server/config/db";
import { getAllBanners } from "@/server/repository/BannerRespository/banner.repository";

export async function GET() {
  try {
    await connectDB();
    const banners = await getAllBanners({});
    return Response.json({
      banners: JSON.parse(JSON.stringify(banners)),
    });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 400 });
  }
}
