"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";

interface BannerData {
  _id?: string;
  title: string;
  image: string;
  link: string;
  type?: string;
  position?: string;
  isActive?: boolean;
}

interface SideBannerProps {
  position: "left" | "right";
}

const FALLBACK_BANNERS: Record<"left" | "right", BannerData> = {
  left: {
    title: "Ola S1 Pro",
    image:
      "https://images.unsplash.com/photo-1620939511593-299312d5c642?q=80&w=600&auto=format&fit=crop",
    link: "https://www.olaelectric.com/s1-pro",
  },
  right: {
    title: "EV Fast Charging Network",
    image:
      "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?q=80&w=600&auto=format&fit=crop",
    link: "#",
  },
};

function pickBannerForSide(all: BannerData[], position: "left" | "right") {
  const active = all.filter((b) => b.isActive !== false && b.image);

  const byPosition = active.find((b) => {
    const p = (b.position || "").toLowerCase();
    return p === position || p === "both";
  });
  if (byPosition) return byPosition;

  const vertical = active.filter((b) => b.type === "vertical" || !b.type);
  if (vertical.length > 0) {
    return vertical[position === "left" ? 0 : 1] || vertical[0];
  }

  return active[position === "left" ? 0 : 1] || active[0];
}

export default function SideBanner({ position }: SideBannerProps) {
  const [banner, setBanner] = useState<BannerData>(FALLBACK_BANNERS[position]);
  const [dismissed, setDismissed] = useState(false);
  const [imgSrc, setImgSrc] = useState(FALLBACK_BANNERS[position].image);

  useEffect(() => {
    setBanner(FALLBACK_BANNERS[position]);
    setImgSrc(FALLBACK_BANNERS[position].image);

    fetch("/api/banners")
      .then((res) => res.json())
      .then((data) => {
        const all: BannerData[] = Array.isArray(data?.banners) ? data.banners : [];
        if (all.length === 0) return;

        const picked = pickBannerForSide(all, position);
        if (picked) {
          setBanner(picked);
          setImgSrc(picked.image);
        }
      })
      .catch(() => {});
  }, [position]);

  if (dismissed) return null;

  const side =
    position === "left"
      ? "left-2 xl:left-4 2xl:left-[calc(50%-700px)]"
      : "right-2 xl:right-4 2xl:right-[calc(50%-700px)]";

  return (
    <div
      className={`fixed top-24 z-30 hidden lg:block ${side} w-[175px] select-none`}
      aria-label={`${position} advertisement`}
    >
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-[0_8px_32px_rgba(0,0,0,0.18)]">
        <div className="flex items-center justify-between bg-[#111] px-2.5 py-1.5">
          <span className="text-[8px] font-semibold uppercase tracking-[0.14em] text-gray-400">
            Advertisement
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-label="Ad info"
              className="flex h-4 w-4 items-center justify-center rounded-full border border-gray-600 text-[8px] text-gray-400"
            >
              i
            </button>
            <button
              type="button"
              aria-label="Close banner"
              onClick={() => setDismissed(true)}
              className="flex h-4 w-4 items-center justify-center rounded-full border border-gray-600 text-[9px] text-gray-400 hover:border-gray-300 hover:text-gray-200"
            >
              ✕
            </button>
          </div>
        </div>

        <Link href={banner.link || "#"} target="_blank" rel="noopener noreferrer">
          <div className="relative h-[220px] w-full bg-[#111]">
            <Image
              src={imgSrc}
              alt={banner.title}
              fill
              sizes="175px"
              className="object-cover"
              unoptimized
              onError={() => setImgSrc(FALLBACK_BANNERS[position].image)}
            />
          </div>
        </Link>

        <div className="bg-[#111] px-3 pb-3 pt-2.5">
          <p className="text-[13px] font-bold leading-snug text-white">{banner.title}</p>
          <Link
            href={banner.link || "#"}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2.5 block w-full rounded-md bg-red-600 py-2 text-center text-[9px] font-bold uppercase tracking-[0.14em] text-white transition hover:bg-red-700"
          >
            Explore Now
          </Link>
        </div>

        <div className="flex items-center gap-2 border-t border-gray-100 bg-white px-3 py-2">
          <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#2d7a1f]">
            <span className="text-[8px] font-bold text-white">E</span>
          </div>
          <span className="text-[10px] font-semibold text-gray-600">EcoPlug</span>
        </div>
      </div>
    </div>
  );
}
