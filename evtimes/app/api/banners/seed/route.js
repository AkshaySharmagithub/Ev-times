import { connectDB } from "@/server/config/db";
import Banner from "@/server/model/BannerModel/banner.model";

const banners = [
  {
    title: "Ola S1 Pro",
    description: "Move to the Future",
    image:
      "https://images.unsplash.com/photo-1620939511593-299312d5c642?q=80&w=1200&auto=format&fit=crop",
    link: "https://www.olaelectric.com/s1-pro",
    type: "vertical",
    position: "left",
    isActive: true,
  },
  {
    title: "EV Fast Charging Network",
    description: "VOLT fast charging for your EV",
    image:
      "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?q=80&w=1200&auto=format&fit=crop",
    link: "#",
    type: "vertical",
    position: "right",
    isActive: true,
  },
];

export async function GET() {
  try {
    await connectDB();
    await Banner.deleteMany({});
    await Banner.insertMany(banners);
    return Response.json({
      success: true,
      message: "Banners seeded for morning layout.",
      count: banners.length,
    });
  } catch (err) {
    return Response.json({ success: false, error: err.message }, { status: 400 });
  }
}
