import { NextResponse } from "next/server";
import { connectDB } from "@/server/config/db";
import Category from "@/server/model/CategoryModel/category.model";

const seedCategories = [
  {
    name: "Vehicles",
    description: "Vehicle news",
    icon: "https://images.unsplash.com/photo-1617788138017-80ad42243c2d?auto=format&fit=crop&w=80&q=80",
  },
  {
    name: "Charging",
    description: "Charging infrastructure news",
    icon: "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=80&q=80",
  },
  {
    name: "Policy",
    description: "EV policy news",
    icon: "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=80&q=80",
  },
  {
    name: "Battery Tech",
    description: "Battery technology news",
    icon: "https://images.unsplash.com/photo-1581092921461-eab62e97a780?auto=format&fit=crop&w=80&q=80",
  },
  {
    name: "Startups",
    description: "EV startup news",
    icon: "https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=80&q=80",
  },
  {
    name: "Market",
    description: "EV market news",
    icon: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=80&q=80",
  },
];

export async function GET() {
  try {
    await connectDB();

    const operations = seedCategories.map((category) =>
      Category.updateOne({ name: category.name }, { $set: category }, { upsert: true })
    );

    await Promise.all(operations);

    const categories = await Category.find({
      name: { $in: seedCategories.map((category) => category.name) },
    }).sort({ createdAt: 1 });

    return NextResponse.json(
      {
        success: true,
        message: "Categories seeded successfully",
        data: categories,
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
