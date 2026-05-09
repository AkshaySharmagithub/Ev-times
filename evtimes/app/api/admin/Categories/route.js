import { NextResponse } from "next/server";
import {
  createCategoryController,
  getAllCategoriesController,
} from "@/server/controller/category.controller/category.controller";
import { authMiddleware } from "@/server/middleware/auth.middleware";
import { adminMiddleware } from "@/server/middleware/admin.middleware";
import { compose } from "@/server/middleware/compose";

export async function GET() {
  try {
    const categories = await getAllCategoriesController();
    return NextResponse.json({ success: true, data: categories }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: error.status || 500 }
    );
  }
}

export const POST = compose(
  [authMiddleware, adminMiddleware],
  async (req, context) => {
    const body = await req.json();
    const category = await createCategoryController(body);
    return NextResponse.json({ success: true, data: category }, { status: 201 });
  }
);