"use client";

import { useState, useEffect, useSyncExternalStore } from "react";
import { getSessionUser, subscribeToSessionChange } from "@/app/lib/mockAuth";

interface Comment {
  _id: string;
  user: {
    _id: string;
    name: string;
  } | null;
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
  const [comments, setComments] = useState<Comment[]>(initialComments);
  const [newComment, setNewComment] = useState("");
  const [user, setUser] = useState<{ userId: string; name: string; role: string } | null>(null);
  const [userLoading, setUserLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);

  // mockAuth session watch karo — signout turant detect hoga
  const mockSession = useSyncExternalStore(
    subscribeToSessionChange,
    getSessionUser,
    () => null
  );

  // Jab mockSession null ho jaaye (signout) → user turant null karo
  useEffect(() => {
    if (!mockSession) {
      setUser(null);
      setShowForm(false);
    }
  }, [mockSession]);

  // Component mount par real session check karo API se
  useEffect(() => {
    fetchUser();
  }, [newsId]);
  const fetchUser = async () => {
    setUserLoading(true);
    try {
      const res = await fetch("/api/auth/me");
      const data = await res.json();
      if (data.user) {
        setUser({
          userId: data.user.userId || data.user._id || data.user.id || "",
          name: data.user.name || data.user.username || "",
          role: data.user.role || "user",
        });
      } else {
        setUser(null);
      }
    } catch (error) {
      console.error("Failed to fetch user", error);
      setUser(null);
    } finally {
      setUserLoading(false);
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !newsId) {
      alert("Error: News ID is missing. Cannot post comment.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/comments/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user: user?.userId || null,
          news: newsId,
          content: newComment,
        }),
      });

      if (res.ok) {
        const addedComment = await res.json();
        const commentWithUser: Comment = {
          ...addedComment,
          user: user ? { _id: user.userId, name: user.name } : null,
        };
        setComments([commentWithUser, ...comments]);
        setNewComment("");
        setShowForm(false);
      } else {
        const error = await res.json();
        alert(error.message || error.error || "Failed to add comment");
      }
    } catch (error) {
      alert("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!confirm("Are you sure you want to delete this comment?")) return;
    try {
      const res = await fetch(`/api/comments/${commentId}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user?.userId || null,
          role: user?.role || "user",
          newsId: newsId,
        }),
      });

      if (res.ok) {
        setComments(comments.filter((c) => c._id !== commentId));
      } else {
        const error = await res.json();
        alert(error.error || "Failed to delete comment");
      }
    } catch (error) {
      alert("Something went wrong");
    }
  };

  // Sirf apna comment — userId match karo
  const isMyComment = (comment: Comment): boolean => {
    if (!user) return false;
    return comment.user?._id === user.userId;
  };

  // Loading state
  if (userLoading) {
    return (
      <div className="py-8 text-center">
        <p className="text-sm text-[#888880]">Loading...</p>
      </div>
    );
  }

  // Logged out hai — comments mat dikhao
  if (!user) {
    return (
      <div className="py-8 text-center">
        <p className="text-sm text-[#888880]">
          Comments dekhne ke liye{" "}
          <a
            href="/login"
            className="font-semibold text-[#4a7030] hover:underline"
          >
            login karein
          </a>
        </p>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl font-bold text-[var(--blk)]">
          Comments ({comments.length})
        </h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="rounded-lg bg-[var(--grn)] px-4 py-2 text-sm font-medium text-white hover:opacity-90"
        >
          {showForm ? "Cancel" : "Add Comment"}
        </button>
      </div>

      {/* Comment Form */}
      {showForm && (
        <div className="mb-8">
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

      {/* Comments List */}
      {comments.length > 0 ? (
        <div className="space-y-6">
          {comments.map((comment) => (
            <div key={comment._id} className="pb-5">
              <div className="mb-2 flex items-center justify-between">
                <div className="font-semibold text-[var(--blk)]">
                  {comment.user?.name || "Anonymous"}
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-xs text-[var(--txt3)]">
                    {new Date(comment.createdAt).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </div>
                  {/* Sirf apne comment par delete dikhega */}
                  {isMyComment(comment) && (
                    <button
                      onClick={() => handleDeleteComment(comment._id)}
                      className="rounded-md bg-green-700 px-3 py-1 text-sm font-medium text-white transition hover:bg-green-800"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
              <p className="text-[16px] text-[var(--txt2)]">{comment.content}</p>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-[16px] text-[var(--txt2)]">No comments yet.</p>
      )}
    </div>
  );
}