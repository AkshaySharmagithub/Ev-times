"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface BannerData {
  title: string;
  image: string;
  link: string;
  type?: string;
  isActive?: boolean;
}

const FALLBACK_TOP: BannerData = {
  title: "VOLTA SCOOTERS",
  image:
    "https://images.unsplash.com/photo-1595079676339-1534801ad6cf?q=80&w=1600&auto=format&fit=crop",
  link: "#",
};

export default function TopBanner() {
  const [banner, setBanner] = useState<BannerData>(FALLBACK_TOP);

  useEffect(() => {
    fetch("/api/banners")
      .then((res) => res.json())
      .then((data) => {
        const all = Array.isArray(data?.banners) ? data.banners : [];
        const topBanner = all.find(
          (b: BannerData) => b.type === "top" && b.isActive !== false
        );
        if (topBanner?.image) setBanner(topBanner);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="w-full border-b border-[var(--brd)] bg-[var(--gry)] py-5">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="group relative flex h-[120px] w-full items-center justify-center overflow-hidden rounded-xl border border-[var(--brd)] bg-white md:h-[220px]">
          <Link
            href={banner.link || "#"}
            target="_blank"
            rel="noopener noreferrer"
            className="relative block h-full w-full"
          >
            <img
              src={banner.image}
              alt={banner.title}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
              onError={(e) => {
                e.currentTarget.src = FALLBACK_TOP.image;
              }}
            />
            <div className="absolute right-3 top-3 rounded bg-black/50 px-2 py-0.5 text-[8px] font-bold uppercase tracking-widest text-white backdrop-blur-sm">
              Advertisement
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
