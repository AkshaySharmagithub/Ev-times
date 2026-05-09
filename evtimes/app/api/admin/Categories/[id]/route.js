import { NextResponse } from "next/server";
import {
  updateCategoryController,
  deleteCategoryController,
} from "@/server/controller/category.controller/category.controller";
import { authMiddleware } from "@/server/middleware/auth.middleware";
import { adminMiddleware } from "@/server/middleware/admin.middleware";
import { compose } from "@/server/middleware/compose";

export async function PUT(req, { params }) {
  return compose(
    [authMiddleware, adminMiddleware],
    async (req, context) => {
      const body = await req.json();
      const { id } = await params;  // ✅ await params, destructure id
      const category = await updateCategoryController(id, body);
      return NextResponse.json({ success: true, data: category }, { status: 200 });
    }
  )(req);
}

export async function DELETE(req, { params }) {
  return compose(
    [authMiddleware, adminMiddleware],
    async (req, context) => {
      const { id } = await params;  // ✅ same fix here
      await deleteCategoryController(id);
      return NextResponse.json(
        { success: true, message: "Category deleted successfully" },
        { status: 200 }
      );
    }
  )(req);
}