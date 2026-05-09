// lib/repositories/category.repository.js
import Category from "@/server/model/CategoryModel/category.model";

export const createCategoryRepo = async (data) => {
  const category = new Category(data);
  return await category.save();
};

export const getAllCategoriesRepo = async () => {
  return await Category.find().sort({ createdAt: -1 });
};

export const updateCategoryRepo = async (id, data) => {
  return await Category.findByIdAndUpdate(id, data, {
    returnDocument: "after",
    runValidators: true,
  });
};

export const deleteCategoryRepo = async (id) => {
  return await Category.findByIdAndDelete(id);
};