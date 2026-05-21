import mongoose from "mongoose";
import Banner from "@/server/model/BannerModel/banner.model.js";


// CREATE
export const createBanner = async (data) => {
  return await Banner.create(data);
};

// GET ALL (with filters)
export const getAllBannerswithFilters = async (filter = {}, options = {}) => {
  const page = options.page || 1;
  const limit = options.limit || 10;
    return await Banner.find(filter)
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .lean();
}

export const getAllBanners = async (filter = {}) => {
  return await Banner.find(filter)
    .sort({ createdAt: -1 });
}

// GET BY ID
export const getBannerById = async (id) => {
  return await Banner.findById(id);
};

// UPDATE
export const updateBanner = async (id, data) => {
  return await Banner.findByIdAndUpdate(id, data
    , { new: true });
};

// DELETE
export const deleteBanner = async (id) => {
  return await Banner.findByIdAndDelete(id);
};