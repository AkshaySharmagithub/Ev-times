"use client";

import { Bookmark, Heart, Search } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import Footer from "./Footer";
import Navbar from "./Navbar";

type NewsItem = {
  _id?: string;
  title?: string;
  slug?: string;
  description?: string;
  excerpt?: string;
  summary?: string;
  category?: string;
  tag?: string;
  image?: string;
  publishedAt?: string;
  createdAt?: string;
  newsId?: NewsItem;
};

type StoredUser = {
  id?: string;
  userId?: string;
  name?: string;
};

type Props = {
  mode: "likes" | "favourites";
};

function getUser() {
  try {
    return JSON.parse(window.localStorage.getItem("user") || "null") as StoredUser | null;
  } catch {
    return null;
  }
}

function normalizeItem(item: NewsItem) {
  return item.newsId || item;
}

function formatDate(raw?: string) {
  if (!raw) return "";
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getLocalItems(key: string) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as NewsItem[]) : [];
  } catch {
    return [];
  }
}

export default function NewsCollectionPage({ mode }: Props) {
  const [items, setItems] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [userName, setUserName] = useState("");

  const isFavouritePage = mode === "favourites";
  const Icon = isFavouritePage ? Bookmark : Heart;
  const title = isFavouritePage ? "Favourite News" : "Liked News";
  const subtitle = isFavouritePage
    ? "Aapke saved EV stories yahan milenge."
    : "Jo stories aapne like ki hain, woh yahan ek jagah milengi.";

  useEffect(() => {
    let ignore = false;

    async function loadItems() {
      const user = getUser();
      const userId = user?.id || user?.userId || "";

      if (!userId) {
        setLoading(false);
        return;
      }

      setUserName(user?.name || "");

      const localKey =
        mode === "favourites"
          ? `evtimes-favourite-news-${userId}`
          : `evtimes-liked-news-${userId}`;

      const localItems = getLocalItems(localKey);

      if (!ignore) {
        setItems(localItems);
      }

      try {
        if (mode === "favourites") {
          const response = await fetch(`/api/favourite/get/${userId}`, {
            cache: "no-store",
            credentials: "include",
          });
          if (response.ok) {
            const data = await response.json();
            const apiItems = Array.isArray(data)
              ? data.map(normalizeItem).filter(Boolean)
              : [];
            if (!ignore) {
              setItems(apiItems);
              window.localStorage.setItem(localKey, JSON.stringify(apiItems));
            }
          }
        } else {
          const response = await fetch("/api/engagement/likes", {
            cache: "no-store",
            credentials: "include",
          });
          if (response.ok) {
            const data = await response.json();
            const apiItems = Array.isArray(data)
              ? data.map(normalizeItem).filter(Boolean)
              : [];
            if (!ignore) {
              setItems(apiItems);
              window.localStorage.setItem(localKey, JSON.stringify(apiItems));
            }
          }
        }
      } catch {
        // Local list remains visible if API is unavailable.
      }

      if (!ignore) setLoading(false);
    }

    loadItems();

    return () => {
      ignore = true;
    };
  }, [mode]);

  const filteredItems = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return items;

    return items.filter((rawItem) => {
      const item = normalizeItem(rawItem);
      const text = `${item.title || ""} ${item.description || ""} ${item.category || ""}`.toLowerCase();
      return text.includes(needle);
    });
  }, [items, query]);

  return (
    <>
      <main className="min-h-screen bg-[var(--wh)] text-[var(--txt)]">
        <Navbar />

        <section className="border-b border-[var(--brd)] bg-white px-5 py-10 sm:px-8 md:px-12">
          <div className="mx-auto max-w-6xl">
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/likes"
                className={`rounded-full px-4 py-2 text-sm font-semibold ${
                  mode === "likes"
                    ? "bg-[var(--grn)] text-white"
                    : "border border-[var(--brd)] text-[var(--grn)] hover:bg-[var(--grn-xlight)]"
                }`}
              >
                Likes
              </Link>
              <Link
                href="/favourite"
                className={`rounded-full px-4 py-2 text-sm font-semibold ${
                  mode === "favourites"
                    ? "bg-[var(--grn)] text-white"
                    : "border border-[var(--brd)] text-[var(--grn)] hover:bg-[var(--grn-xlight)]"
                }`}
              >
                Favourites
              </Link>
            </div>
            <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#edf8e3] px-4 py-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[#4a7030]">
              <Icon size={15} fill="currentColor" />
              My Desk
            </div>
            <div className="mt-5 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <h1 className="font-['Instrument_Serif'] text-[40px] leading-tight text-[#111111] sm:text-[52px]">
                  {title}
                </h1>
                <p className="mt-3 max-w-2xl text-sm leading-7 text-[#55584f]">
                  {userName ? `${userName}, ${subtitle}` : subtitle}
                </p>
              </div>

              <label className="flex min-h-[46px] w-full max-w-sm items-center gap-2 rounded-full border border-[#dfe8d7] bg-[#f8fbf4] px-4">
                <Search size={17} className="text-[#78906b]" />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search saved news"
                  className="w-full bg-transparent text-sm outline-none placeholder:text-[#9aa391]"
                />
              </label>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-8 sm:px-8 md:px-12">
          {loading ? (
            <div className="rounded border border-[#e5eadf] bg-white p-6 text-sm text-[#55584f]">
              Loading your news...
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="rounded border border-[#e5eadf] bg-white p-8">
              <h2 className="text-xl font-semibold text-[#111111]">Abhi koi news nahi hai.</h2>
              <p className="mt-2 text-sm leading-6 text-[#55584f]">
                News article open karke {isFavouritePage ? "Favourite" : "Like"} button press karo.
              </p>
              <Link
                href="/"
                className="mt-5 inline-flex rounded bg-[#5a9e2f] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#4a8b24]"
              >
                Back to latest news
              </Link>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredItems.map((rawItem, index) => {
                const item = normalizeItem(rawItem);
                const href = item.slug ? `/news/${item.slug}` : "/";
                const meta = formatDate(item.publishedAt || item.createdAt);

                return (
                  <Link
                    key={item._id || item.slug || index}
                    href={href}
                    className="group overflow-hidden rounded border border-[#e1e8dc] bg-white transition hover:-translate-y-0.5 hover:border-[#b7d0aa] hover:shadow-[0_18px_36px_rgba(40,72,32,0.1)]"
                  >
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.title || "News image"}
                        className="h-44 w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-44 items-center justify-center bg-[#edf8e3] font-['Bebas_Neue'] text-6xl text-[#5a9e2f]">
                        EV
                      </div>
                    )}
                    <div className="p-5">
                      <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#5a9e2f]">
                        {item.category || item.tag || "EV News"}
                      </div>
                      <h2 className="mt-3 font-['Instrument_Serif'] text-[24px] leading-[1.22] text-[#111111] group-hover:text-[#4a7030]">
                        {item.title || "Untitled news"}
                      </h2>
                      <p className="mt-3 line-clamp-3 text-sm leading-6 text-[#5c6256]">
                        {item.description || item.excerpt || item.summary || "Read the full story on EVTimes."}
                      </p>
                      {meta && <p className="mt-4 text-xs text-[#8a9284]">{meta}</p>}
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      </main>
      <Footer />
    </>
  );
}
