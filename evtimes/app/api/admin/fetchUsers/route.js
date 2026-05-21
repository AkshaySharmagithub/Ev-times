import { NextResponse } from "next/server";
import { connectDB } from "@/server/config/db";
import User from "@/server/model/UserModel/user.model";

export async function GET() {
  try {
    await connectDB();

    const users = await User.find({})
      .select("_id name email role status createdAt")
      .sort({ createdAt: -1 })
      .lean();

    console.log("USERS FROM DB 👉", users);

    return NextResponse.json({
      message: "Users fetched successfully",
      count: users.length,
      users,
    });
  } catch (err) {
    console.log("FETCH USERS ERROR 👉", err);

    return NextResponse.json(
      { error: err.message || "Failed to fetch users" },
      { status: 500 }
    );
  }
}