import {authMiddleware} from "@/server/middleware/auth.middleware";
import { updateNewsCoverImageHandler } from "@/server/controller/news.controller/news.controller";
import { NextResponse } from "next/server";
import { connectDB } from "@/server/config/db";


//Read this 
// In halt since imageurl passing directly in create news and upsate news api





// export async function PUT(req, { params }) {
//   try {
//     await connectDB();
//     const resolvedParams = await params;
//     const id = resolvedParams.id;
//     if (!id) {
//       throw new Error("Invalid ID");
//     }
//     const body = await req.json();
//     const token = req.cookies.get("token")?.value;
//     const decoded = verifyToken(token);
//     const updatedNews = await updateNewsHandler(
//       resolvedParams.id,
//       body,
//       decoded
//     );
//     return NextResponse.json({
//       message: "News updated successfully",
//       news: updatedNews,
//     });
//   } catch (err) {
//     return NextResponse.json({ error: err.message }, { status: 400 });
//   } 
// }

export const POST = async (req) => {
  const context = {};

  return authMiddleware(req, context, async () => {
    const { imageUrl, newsId } = await req.json();
    const user = context.user;
    console.log("User in updateCoverImageUrl:", user); // debug
    await updateNewsCoverImageHandler(newsId, imageUrl, user);

    return NextResponse.json({ success: true });
  });
};