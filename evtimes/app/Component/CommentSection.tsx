"use client";

import { useState, useEffect, useSyncExternalStore } from "react";
import { getSessionUser, subscribeToSessionChange } from "@/app/lib/mockAuth";

interface Comment {
  _id: string;
  user:
    | {
        _id?: string;
        name?: string;
        username?: string;
        fullName?: string;
      }
    | string
    | null;
  content: string;
  createdAt: string;
}

interface CommentSectionProps {
  initialComments: Comment[];
  newsId: string;
}

export default function CommentSection({
  initialComments,
  newsId,
}: CommentSectionProps) {
  const [comments, setComments] = useState<Comment[]>(initialComments || []);
  const [newComment, setNewComment] = useState("");
  const [user, setUser] = useState<{
    userId: string;
    name: string;
    role: string;
  } | null>(null);

  const [userLoading, setUserLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const mockSession = useSyncExternalStore(
    subscribeToSessionChange,
    getSessionUser,
    () => null
  );

  useEffect(() => {
    fetchUser();
  }, [newsId, mockSession]);

  const fetchUser = async () => {
    setUserLoading(true);

    try {
      const res = await fetch("/api/auth/me", {
        cache: "no-store",
        credentials: "include",
      });

      const data = await res.json();

      if (data?.user) {
        setUser({
          userId: data.user.userId || data.user._id || data.user.id || "",
          name:
            data.user.name ||
            data.user.username ||
            data.user.fullName ||
            "EVTimes User",
          role: data.user.role || "user",
        });
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setUserLoading(false);
    }
  };

  const getCommentUserName = (comment: Comment) => {
    if (typeof comment.user === "object" && comment.user !== null) {
      return (
        comment.user.name ||
        comment.user.username ||
        comment.user.fullName ||
        "Guest User"
      );
    }

    if (typeof comment.user === "string" && user?.userId === comment.user) {
      return user.name;
    }

    return "Guest User";
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!newComment.trim()) return;

    if (!newsId) {
      alert("Error: News ID is missing. Cannot post comment.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/comments/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          user: user?.userId || null,
          news: newsId,
          content: newComment.trim(),
          guestName: user?.name || "Guest User",
        }),
      });

      const data = await res.json();

      if (res.ok) {
        const newAddedComment: Comment = {
          _id: data?._id || data?.comment?._id || Date.now().toString(),
          content:
            data?.content || data?.comment?.content || newComment.trim(),
          createdAt:
            data?.createdAt ||
            data?.comment?.createdAt ||
            new Date().toISOString(),
          user: user
            ? {
                _id: user.userId,
                name: user.name,
                username: user.name,
                fullName: user.name,
              }
            : {
                _id: "",
                name: "Guest User",
                username: "Guest User",
                fullName: "Guest User",
              },
        };

        setComments((prev) => [newAddedComment, ...prev]);
        setNewComment("");
        setShowForm(false);
      } else {
        alert(data?.message || data?.error || "Failed to add comment");
      }
    } catch {
      alert("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!user) {
      alert("Only logged in users can delete comments.");
      return;
    }

    if (!confirm("Are you sure you want to delete this comment?")) return;

    try {
      const res = await fetch(`/api/comments/${commentId}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          userId: user.userId,
          role: user.role,
          newsId,
        }),
      });

      if (res.ok) {
        setComments((prev) => prev.filter((c) => c._id !== commentId));
      } else {
        const error = await res.json();
        alert(error.error || "Failed to delete comment");
      }
    } catch {
      alert("Something went wrong");
    }
  };

  const isMyComment = (comment: Comment): boolean => {
    if (!user) return false;

    if (typeof comment.user === "object" && comment.user !== null) {
      return comment.user._id === user.userId;
    }

    return comment.user === user.userId;
  };

  if (userLoading) {
    return (
      <div className="py-8 text-center">
        <p className="text-sm text-[#888880]">Loading...</p>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="mb-6 flex items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-[var(--blk)]">
          Comments ({comments.length})
        </h2>

        <button
          type="button"
          onClick={() => setShowForm((prev) => !prev)}
          className="rounded-lg bg-[var(--grn)] px-4 py-2 text-sm font-medium text-white hover:opacity-90"
        >
          {showForm ? "Cancel" : "Add Comment"}
        </button>
      </div>

      {showForm && (
        <div className="mb-8 rounded-2xl border border-[#dfe8d2] bg-[#fbfdf8] p-4">
          <form onSubmit={handleAddComment} className="space-y-3">
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Write a comment..."
              className="w-full rounded-xl border border-[#dfe8d2] bg-white p-4 text-[var(--txt2)] focus:outline-none focus:ring-2 focus:ring-[var(--grn)]"
              rows={3}
            />

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={loading || !newComment.trim()}
                className="rounded-lg bg-[var(--grn)] px-6 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50"
              >
                {loading ? "Posting..." : "Post Comment"}
              </button>
            </div>
          </form>
        </div>
      )}

      {comments.length > 0 ? (
        <div className="space-y-6">
          {comments.map((comment) => (
            <div
              key={comment._id}
              className="rounded-2xl border border-[#eef3e8] bg-white p-4"
            >
              <div className="mb-2 flex items-center justify-between gap-4">
                <div className="font-semibold text-[var(--blk)]">
                  {getCommentUserName(comment)}
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-xs text-[var(--txt3)]">
                    {comment.createdAt
                      ? new Date(comment.createdAt).toLocaleDateString(
                          "en-US",
                          {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          }
                        )
                      : ""}
                  </div>

                  {isMyComment(comment) && (
                    <button
                      type="button"
                      onClick={() => handleDeleteComment(comment._id)}
                      className="rounded-md bg-green-700 px-3 py-1 text-sm font-medium text-white transition hover:bg-green-800"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>

              <p className="text-[16px] text-[var(--txt2)]">
                {comment.content}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-[16px] text-[var(--txt2)]">No comments yet.</p>
      )}
    </div>
  );
}