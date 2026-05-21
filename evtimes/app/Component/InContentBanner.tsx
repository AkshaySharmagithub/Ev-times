"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface BannerData {
  _id: string;
  title: string;
  image: string;
  link: string;
  type: string;
  isActive: boolean;
}

export default function InContentBanner() {
  const [banner, setBanner] = useState<BannerData | null>(null);

  useEffect(() => {
    fetch("/api/banners")
      .then((res) => res.json())
      .then((data) => {
        if (data.banners) {
          const horizontalBanners = data.banners.filter((b: BannerData) => 
            b.type === "horizontal" && b.isActive !== false
          );
          if (horizontalBanners.length > 0) {
            setBanner(horizontalBanners[Math.floor(Math.random() * horizontalBanners.length)]);
          }
        }
      })
      .catch((err) => console.error("Horizontal banner fetch error:", err));
  }, []);

  if (!banner) return null;

  return (
    <div className="my-10 overflow-hidden rounded-xl border border-gray-100 shadow-sm bg-white">
      <div className="flex items-center justify-between px-4 py-1 bg-gray-50/80 border-b border-gray-100">
        <span className="text-[9px] font-bold uppercase tracking-widest text-gray-400">Sponsored Ad</span>
      </div>
      <Link href={banner.link} target="_blank" className="block group">
        <div className="relative aspect-[21/9] sm:aspect-[4/1] w-full overflow-hidden">
          <img
            src={banner.image}
            alt={banner.title}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-transparent to-transparent flex items-center p-6 sm:p-10">
            <div className="max-w-md">
              <h3 className="text-white text-lg sm:text-2xl font-black leading-tight mb-2 drop-shadow-md">
                {banner.title}
              </h3>
              <div className="inline-flex items-center gap-2 bg-[#5a9e2f] text-white text-[10px] font-bold uppercase px-3 py-1.5 rounded-full shadow-lg transition-transform group-hover:scale-105">
                Explore Details
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
}
