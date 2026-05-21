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

interface DynamicBannerProps {
  type: "top" | "bottom" | "horizontal";
  className?: string;
}

export default function DynamicBanner({ type, className = "" }: DynamicBannerProps) {
  const [banner, setBanner] = useState<BannerData | null>(null);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    fetch("/api/banners")
      .then((res) => res.json())
      .then((data) => {
        if (data.banners) {
          let typeBanners = data.banners.filter((b: BannerData) => 
            b.type === type && b.isActive !== false
          );
          
          // Fallback: If no specific type found, try horizontal for bottom/top slots
          if (typeBanners.length === 0 && (type === "bottom" || type === "top")) {
            typeBanners = data.banners.filter((b: BannerData) => b.type === "horizontal" && b.isActive !== false);
          }

          if (typeBanners.length > 0) {
            setBanner(typeBanners[Math.floor(Math.random() * typeBanners.length)]);
          }
        }
      })
      .catch((err) => console.error(`${type} banner fetch error:`, err));
  }, [type]);

  if (!banner || !isVisible) return null;

  const isStickyBottom = type === "bottom";
  const isTopHeader = type === "top";

  return (
    <div 
      className={`
        ${className} 
        ${isStickyBottom ? "fixed bottom-4 left-1/2 -translate-x-1/2 z-50 w-[95%] max-w-4xl" : "w-full my-4"} 
        transition-all duration-500
      `}
    >
      <div className={`relative overflow-hidden rounded-xl bg-white shadow-lg border border-gray-100 group`}>
        {/* Close Button for Sticky/Top Banners */}

        <Link href={banner.link} target="_blank" className="block">
          <div className={`relative ${isTopHeader ? "h-[60px] sm:h-[90px]" : "aspect-[16/9] sm:aspect-[3/2]"} w-full overflow-hidden rounded-lg bg-gray-50 flex items-center justify-center`}>
            <img
              src={banner.image}
              alt={banner.title}
              className="h-full w-full object-contain transition-transform duration-700 group-hover:scale-105"
            />
            {isTopHeader && (
              <div className="absolute inset-0 bg-black/10"></div>
            )}
          </div>
          
          {/* Title Below Image (News Style) */}
          {!isTopHeader && (
            <div className="mt-3">
              <h3 className="text-gray-900 text-sm sm:text-base font-bold leading-snug group-hover:text-[#5a9e2f] transition-colors line-clamp-2">
                {banner.title}
              </h3>
              <p className="mt-1 text-[11px] text-gray-400 font-medium uppercase tracking-wide">Sponsored</p>
            </div>
          )}
        </Link>
      </div>
    </div>
  );
}
