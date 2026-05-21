"use client";

import { Bookmark, Heart } from "lucide-react";
import { useRef, useState } from "react";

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

type Props = {
  article: NewsSnapshot;
};

export default function NewsEngagementActions({ article }: Props) {
  const [liked, setLiked] = useState(false);
  const [favourited, setFavourited] = useState(false);
  const [busyAction, setBusyAction] = useState<"like" | "favourite" | null>(null);
  const actionLockRef = useRef(false);

  const handleLike = async () => {
    if (actionLockRef.current) return;
    actionLockRef.current = true;
    setBusyAction("like");

    // Optimistic update — seedha toggle
    setLiked((prev) => !prev);

    try {
      await fetch("/api/engagement/like", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ newsId: article._id }),
      });
    } catch {
      // API fail — revert
      setLiked((prev) => !prev);
    } finally {
      setBusyAction(null);
      actionLockRef.current = false;
    }
  };

  const handleFavourite = async () => {
    if (actionLockRef.current) return;
    actionLockRef.current = true;
    setBusyAction("favourite");

    const wasAlreadySaved = favourited;

    // Optimistic update — seedha toggle
    setFavourited((prev) => !prev);

    try {
      await fetch(
        wasAlreadySaved ? "/api/favourite/delete" : "/api/favourite/create",
        {
          method: wasAlreadySaved ? "DELETE" : "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ newsId: article._id }),
        }
      );
    } catch {
      // API fail — revert
      setFavourited((prev) => !prev);
    } finally {
      setBusyAction(null);
      actionLockRef.current = false;
    }
  };

  return (
    <div className="mt-6 flex flex-wrap gap-3">
      {/* Like button */}
      <button
        type="button"
        onClick={handleLike}
        disabled={busyAction === "like"}
        aria-label={liked ? "Unlike this article" : "Like this article"}
        className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-60 ${
          liked
            ? "border-[#e66b7a] bg-[#fff1f3] text-[#b4233a]"
            : "border-[#dde6d8] bg-white text-[#4a7030] hover:bg-[#f2f9ec]"
        }`}
      >
        {busyAction === "like" ? (
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
        ) : (
          <Heart size={17} fill={liked ? "currentColor" : "none"} />
        )}
        {liked ? "Liked" : "Like"}
      </button>

      {/* Favourite button */}
      <button
        type="button"
        onClick={handleFavourite}
        disabled={busyAction === "favourite"}
        aria-label={favourited ? "Remove from favourites" : "Add to favourites"}
        className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-60 ${
          favourited
            ? "border-[#5a9e2f] bg-[#edf8e3] text-[#315f1e]"
            : "border-[#dde6d8] bg-white text-[#4a7030] hover:bg-[#f2f9ec]"
        }`}
      >
        {busyAction === "favourite" ? (
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
        ) : (
          <Bookmark size={17} fill={favourited ? "currentColor" : "none"} />
        )}
        {favourited ? "Saved" : "Favourite"}
      </button>
    </div>
  );
}