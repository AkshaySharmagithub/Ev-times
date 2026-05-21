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
  inline?: boolean;
};

function getStoredUserId() {
  try {
    const raw = window.localStorage.getItem("user");
    if (!raw) return "";
    const user = JSON.parse(raw) as { id?: string; userId?: string };
    return user?.userId || user?.id || "";
  } catch {
    return "";
  }
}

function saveLocalList(key: string, article: NewsSnapshot, add: boolean) {
  try {
    const raw = window.localStorage.getItem(key);
    const list = raw ? (JSON.parse(raw) as NewsSnapshot[]) : [];
    const filtered = list.filter((item) => item._id !== article._id);
    const next = add ? [article, ...filtered] : filtered;
    window.localStorage.setItem(key, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
}

export default function NewsEngagementActions({ article, inline = false }: Props) {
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
        const resolvedUserId =
          authData?.user?.userId || authData?.user?.id || getStoredUserId();

        if (ignore) return;

        setUserId(resolvedUserId);

        if (!resolvedUserId || !article._id) {
          if (!ignore) {
            setLiked(false);
            setFavourited(false);
          }
          return;
        }

        const likeKey = `evtimes-liked-news-${resolvedUserId}`;
        const favKey = `evtimes-favourite-news-${resolvedUserId}`;

        const [likeResponse, favouriteResponse] = await Promise.all([
          fetch(`/api/engagement/like?newsId=${encodeURIComponent(article._id)}`, {
            cache: "no-store",
            credentials: "include",
          }),
          fetch(`/api/favourite/get/${resolvedUserId}`, {
            cache: "no-store",
            credentials: "include",
          }),
        ]);

        let nextLiked = false;
        if (likeResponse.ok) {
          const likeData = await likeResponse.json();
          nextLiked = Boolean(likeData?.liked);
        }

        let nextFavourited = false;
        if (favouriteResponse.ok) {
          const favouriteData = await favouriteResponse.json();
          const favourites = Array.isArray(favouriteData) ? favouriteData : [];
          nextFavourited = favourites.some(
            (item: FavouriteItem) => item.newsId?._id === article._id
          );
        }

        if (!ignore) {
          setLiked(nextLiked);
          setFavourited(nextFavourited);
          saveLocalList(likeKey, article, nextLiked);
          saveLocalList(favKey, article, nextFavourited);
        }
      } catch {
        if (!ignore) {
          setUserId(getStoredUserId());
          setLiked(false);
          setFavourited(false);
        }
      }
    }

    loadStatus();

    return () => {
      ignore = true;
    };
  }, [article._id, article.slug, article.title]);

  const ensureUser = () => {
    if (userId) return true;
    router.push("/login");
    return false;
  };

  const handleLike = async () => {
    if (!article._id) return;
    if (!ensureUser()) return;
    if (actionLockRef.current) return;

    actionLockRef.current = true;
    setBusyAction("like");
    const likeKey = `evtimes-liked-news-${userId}`;

    try {
      const response = await fetch(
        liked ? "/api/engagement/deleteLike" : "/api/engagement/like",
        {
          method: liked ? "DELETE" : "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ newsId: article._id }),
        }
      );
      const data = await response.json();

      if (!response.ok) {
        if (data?.message === "Already liked") {
          setLiked(true);
          saveLocalList(likeKey, article, true);
          return;
        }
        throw new Error(data?.error || "Like failed");
      }

      const nextLiked = Boolean(data?.data?.liked);
      setLiked(nextLiked);
      saveLocalList(likeKey, article, nextLiked);
    } catch {
      router.push("/login");
    } finally {
      setBusyAction(null);
      actionLockRef.current = false;
    }
  };

  const handleFavourite = async () => {
    if (!article._id) return;
    if (!ensureUser()) return;
    if (actionLockRef.current) return;

    actionLockRef.current = true;
    setBusyAction("favourite");
    const favKey = `evtimes-favourite-news-${userId}`;
    const nextFavourited = !favourited;

    try {
      const response = await fetch(
        favourited ? "/api/favourite/delete" : "/api/favourite/create",
        {
          method: favourited ? "DELETE" : "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ userId, newsId: article._id }),
        }
      );
      const data = await response.json();

      if (!response.ok) throw new Error(data?.error || "Favourite failed");

      setFavourited(nextFavourited);
      saveLocalList(favKey, article, nextFavourited);
    } catch {
      router.push("/login");
    } finally {
      setBusyAction(null);
      actionLockRef.current = false;
    }
  };

  return (
    <div className={`flex flex-wrap gap-3 ${inline ? "" : "mt-6"}`}>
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
        {favourited ? "Saved" : "Save"}
      </button>
    </div>
  );
}
