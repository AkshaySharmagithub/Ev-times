"use client";

import { Bookmark, Heart } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

type NewsSnapshot = {
  _id: string;
  title?: string;
  slug?: string;
  description?: string;
  category?: string;
  image?: string;
  publishedAt?: string;
  createdAt?: string;
};

type FavouriteItem = {
  newsId?: {
    _id?: string;
  };
};

type Props = {
  article: NewsSnapshot;
};

export default function NewsEngagementActions({ article }: Props) {
  const router = useRouter();
  const [userId, setUserId] = useState("");
  const [liked, setLiked] = useState(false);
  const [favourited, setFavourited] = useState(false);
  const [busyAction, setBusyAction] = useState<"like" | "favourite" | null>(null);
  const actionLockRef = useRef(false);

  useEffect(() => {
    let ignore = false;

    async function loadStatus() {
      try {
        const authResponse = await fetch("/api/auth/me", {
          cache: "no-store",
          credentials: "include",
        });
        const authData = await authResponse.json();
        const resolvedUserId = authData?.user?.userId || authData?.user?.id || "";

        if (ignore) return;

        setUserId(resolvedUserId);

        if (!resolvedUserId || !article._id) return;

        const [likeResponse, favouriteResponse] = await Promise.all([
          fetch(`/api/engagement/like?newsId=${encodeURIComponent(article._id)}`, {
            cache: "no-store",
            credentials: "include",
          }),
          fetch(`/api/favourite/get/${resolvedUserId}`, {
            cache: "no-store",
          }),
        ]);

        const likeData = likeResponse.ok ? await likeResponse.json() : null;
        const favouriteData = favouriteResponse.ok ? await favouriteResponse.json() : [];
        const favourites = Array.isArray(favouriteData) ? favouriteData : [];

        if (!ignore) {
          setLiked(Boolean(likeData?.liked));
          setFavourited(
            favourites.some((item: FavouriteItem) => item.newsId?._id === article._id)
          );
        }
      } catch {
        if (!ignore) {
          setUserId("");
          setLiked(false);
          setFavourited(false);
        }
      }
    }

    loadStatus();

    return () => {
      ignore = true;
    };
  }, [article._id]);

  const ensureUser = () => {
    if (userId) return true;
    router.push("/login");
    return false;
  };

  const handleLike = async () => {
    if (!ensureUser()) return;
    if (actionLockRef.current) return;

    actionLockRef.current = true;
    setBusyAction("like");
    try {
      const response = await fetch("/api/engagement/like", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ newsId: article._id }),
      });
      const data = await response.json();

      if (!response.ok) throw new Error(data?.error || "Like failed");

      setLiked(Boolean(data?.data?.liked));
    } catch {
      router.push("/login");
    } finally {
      setBusyAction(null);
      actionLockRef.current = false;
    }
  };

  const handleFavourite = async () => {
    if (!ensureUser()) return;
    if (actionLockRef.current) return;

    actionLockRef.current = true;
    setBusyAction("favourite");
    try {
      try {
        const response = await fetch(
          favourited ? "/api/favourite/delete" : "/api/favourite/create",
          {
            method: favourited ? "DELETE" : "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ userId, newsId: article._id }),
          }
        );
        const data = await response.json();

        if (!response.ok) throw new Error(data?.error || "Favourite failed");

        setFavourited((current) => !current);
      } catch {
        setFavourited((current) => current);
      }
    } finally {
      setBusyAction(null);
      actionLockRef.current = false;
    }
  };

  return (
    <div className="mt-6 flex flex-wrap gap-3">
      <button
        type="button"
        onClick={handleLike}
        disabled={busyAction === "like"}
        className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition ${
          liked
            ? "border-[#e66b7a] bg-[#fff1f3] text-[#b4233a]"
            : "border-[#dde6d8] bg-white text-[#4a7030] hover:bg-[#f2f9ec]"
        }`}
      >
        <Heart size={17} fill={liked ? "currentColor" : "none"} />
        {liked ? "Liked" : "Like"}
      </button>

      <button
        type="button"
        onClick={handleFavourite}
        disabled={busyAction === "favourite"}
        className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition ${
          favourited
            ? "border-[#5a9e2f] bg-[#edf8e3] text-[#315f1e]"
            : "border-[#dde6d8] bg-white text-[#4a7030] hover:bg-[#f2f9ec]"
        }`}
      >
        <Bookmark size={17} fill={favourited ? "currentColor" : "none"} />
        {favourited ? "Saved" : "Favourite"}
      </button>
    </div>
  );
}
