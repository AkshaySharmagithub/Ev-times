import { getAllBanners } from "@/server/repository/BannerRespository/banner.repository";

export async function getAllBannersHandler() {
  const banners = await getAllBanners({});
  return JSON.parse(JSON.stringify(banners));
}
