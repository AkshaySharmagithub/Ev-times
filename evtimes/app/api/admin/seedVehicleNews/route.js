import { NextResponse } from "next/server";
import { connectDB } from "@/server/config/db";
import Category from "@/server/model/CategoryModel/category.model";
import News from "@/server/model/NewsModel/news.model";

const vehicleNews = [
  {
    title: "Tata Curvv EV demand rises as buyers compare range, price, and charging speed",
    slug: "tata-curvv-ev-demand-range-price-charging-speed",
    description:
      "The latest EV buyer conversation is moving beyond launch hype toward practical ownership checks such as real-world range, fast-charging support, and service access.",
    content:
      "Tata Curvv EV is drawing attention from buyers who want a more practical electric SUV option. The discussion is now focused on usable range, charging convenience, connected features, and long-term support rather than headline specifications alone.\n\nDealers are seeing stronger questions around warranty, service intervals, charger compatibility, and highway usability. This shift shows that EV customers are becoming more informed before booking.",
    tags: ["Vehicles", "Tata", "Electric SUV"],
    image:
      "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=1200&q=80",
  },
  {
    title: "Electric two-wheelers continue to lead India EV adoption in daily commuting",
    slug: "electric-two-wheelers-lead-india-ev-adoption-daily-commuting",
    description:
      "Scooters and commuter-focused electric two-wheelers remain the strongest entry point for EV adoption because the ownership math is easiest to understand.",
    content:
      "Electric two-wheelers continue to dominate India EV volumes as daily riders prioritize lower running costs, home charging, and simpler maintenance. The segment remains especially strong in urban and semi-urban commutes.\n\nBrands are now competing on battery warranty, service reach, practical range, and software reliability. Buyers are also comparing charger availability and after-sales support more closely than before.",
    tags: ["Vehicles", "Two Wheelers", "EV Adoption"],
    image:
      "https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=1200&q=80",
  },
];

export async function GET() {
  try {
    await connectDB();

    const category = await Category.findOneAndUpdate(
      { name: "Vehicles" },
      { $set: { name: "Vehicles", description: "Vehicle news" } },
      { new: true, upsert: true }
    );

    const categorySnapshot = {
      _id: category._id,
      name: category.name,
    };

    await Promise.all(
      vehicleNews.map((item) =>
        News.updateOne(
          { slug: item.slug },
          {
            $set: {
              ...item,
              category: [categorySnapshot],
              author: {
                authorname: "EVTimes Editorial",
              },
              status: "published",
              publishedAt: new Date(),
            },
          },
          { upsert: true }
        )
      )
    );

    const news = await News.find({
      slug: { $in: vehicleNews.map((item) => item.slug) },
    }).sort({ createdAt: -1 });

    return NextResponse.json(
      {
        success: true,
        message: "Vehicle news seeded successfully",
        data: news,
      },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: error.status || 500 }
    );
  }
}
