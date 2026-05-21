import { NextResponse } from "next/server";
import {
  fetchLikeStatus,
  likeNews,
} from "@/server/controller/user.controller/user.controller";
import { authMiddleware } from "@/server/middleware/auth.middleware";
import { compose } from "@/server/middleware/compose";

export const GET = compose([authMiddleware], async (req, context) => {
  try {
    const { searchParams } = new URL(req.url);
    const newsId = searchParams.get("newsId");

    if (!newsId) {
      return NextResponse.json({ error: "newsId is required" }, { status: 400 });
    }

    const result = await fetchLikeStatus(context.user.userId, newsId);
    return NextResponse.json({ liked: Boolean(result?.liked) });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
});

// export async function POST(req) {
//   try {
//     const body = await req.json();
//     const {  newsId } = body; //removed tpe from const{ type, newsId } = body;

    
//     const user = authMiddleware(req);
//     const userId = user.userId;
// console.log("User ID:", userId, "News ID:", newsId); // Debug log
   
//      const result = await likeNews(userId, newsId);
//       return NextResponse.json({
//         message: "News liked",
//         data: result,
//       });
    

   
//   } catch (err) {
//     return NextResponse.json(
//       { error: err.message },
//       { status: 400 }
//     );
//   }


// export const POST = authMiddleware(async (req, context) => {
//   try {
//     const body = await req.json();
//     const { newsId } = body; //removed tpe from const{ type, newsId } = body;
//     const userId = context.user.userId;
//     console.log("User ID:", userId, "News ID:", newsId); // Debug log
//     const result = await likeNews(userId, newsId);
//     return NextResponse.json({
//       message: "News liked",
//       data: result,
//     });
//   } catch (err) {
//     return NextResponse.json(
//       { error: err.message },
//       { status: 400 }
//     );
//   }
// });

// export async function POST(req) {
//   try {

//     const context = await authMiddleware(req);

//     const body = await req.json();
//     const { newsId } = body;

//     const userId = context.user.userId;

//     console.log("User ID:", userId, "News ID:", newsId);

//     const result = await likeNews(userId, newsId);

//     return NextResponse.json({
//       success: true,
//       message: "News liked",
//       data: result,
//     });

//   } catch (err) {

//     return NextResponse.json(
//       {
//         success: false,
//         error: err.message,
//       },
//       { status: 400 }
//     );
//   }
// }


export const POST = compose(
  [authMiddleware],
  async (req, context) => {
    try {

      const body = await req.json();
      const { newsId } = body;

      const userId = context.user.userId;

      console.log("User ID:", userId);
      console.log("News ID:", newsId);

      const result = await likeNews(userId, newsId);

      return NextResponse.json({
        success: true,
        message: "News liked",
        data: result,
      });

    } catch (err) {

      console.log(err);

      if (err.code === 11000) {
        return NextResponse.json(
          {
            success: false,
            message: "Already liked",
          },
          { status: 400 }
        );
      }

      return NextResponse.json(
        {
          success: false,
          error: err.message,
        },
        { status: 400 }
      );
    }
  }
);
