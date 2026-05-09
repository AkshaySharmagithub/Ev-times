import { NextResponse } from "next/server";
import { shareNewsController } from "@/server/controller/news.controller/news.controller";
import {connectDB} from "@/server/config/db";

export async function POST(req, { params }) {
  try {
    await connectDB();
    const { id } = await params;
    const shares = await shareNewsController(id);
    return NextResponse.json({ success: true, shares }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: error.status || 500 }
    );
  }
}