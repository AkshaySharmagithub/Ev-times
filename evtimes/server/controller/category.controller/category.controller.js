// lib/controllers/category.controller.js
import {connectDB} from "@/server/config/db";
import {
  createCategoryRepo,
  getAllCategoriesRepo,
  updateCategoryRepo,
  deleteCategoryRepo,
} from "@/server/repository/CategoryRepository/category.repository";

export const createCategoryController = async (body) => {
  await connectDB();

  const name = body?.name?.trim();
  const description = body?.description?.trim() || "";

  if (!name) {
    const error = new Error("Category name is required");
    error.status = 400;
    throw error;
  }

  // normalize: "web development" and "Web Development" should not both exist
  const normalizedName = name.charAt(0).toUpperCase() + name.slice(1).toLowerCase();

  const icon = typeof body?.icon === "string" ? body.icon.trim() : "";
  const category = await createCategoryRepo({
    name: normalizedName,
    description,
    ...(icon ? { icon } : {}),
  });
  return category;
};

export const getAllCategoriesController = async () => {
  await connectDB();
  return await getAllCategoriesRepo();
};

export const updateCategoryController = async (id, body) => {
  await connectDB();

  if (!id) {
    const error = new Error("Category ID is required");
    error.status = 400;
    throw error;
  }

  const updates = {};

  if (body?.name !== undefined) {
    const name = body.name.trim();
    if (!name) {
      const error = new Error("Category name cannot be empty");
      error.status = 400;
      throw error;
    }
    updates.name = name.charAt(0).toUpperCase() + name.slice(1).toLowerCase();
  }

  if (body?.description !== undefined) {
    updates.description = body.description.trim();
  }

  if (Object.keys(updates).length === 0) {
    const error = new Error("No valid fields provided to update");
    error.status = 400;
    throw error;
  }

  const updated = await updateCategoryRepo(id, updates);

  if (!updated) {
    const error = new Error("Category not found");
    error.status = 404;
    throw error;
  }

  return updated;
};

export const deleteCategoryController = async (id) => {
  await connectDB();

  if (!id) {
    const error = new Error("Category ID is required");
    error.status = 400;
    throw error;
  }

  const deleted = await deleteCategoryRepo(id);

  if (!deleted) {
    const error = new Error("Category not found");
    error.status = 404;
    throw error;
  }

  return deleted;
};