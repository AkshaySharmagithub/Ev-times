"use client";

import { Bookmark, Heart, Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import Footer from "./Footer";

type TextValue =
  | string
  | number
  | null
  | undefined
  | {
    _id?: string;
    id?: string;
    name?: string;
    title?: string;
    slug?: string;
  };

type NewsItem = {
  _id?: string;
  id?: string;
  title?: string;
  slug?: string;
  description?: string;
  excerpt?: string;
  summary?: string;
  content?: string;
  category?: TextValue | TextValue[];
  tag?: TextValue | TextValue[];
  tags?: TextValue[];
  image?: string;
  publishedAt?: string;
  createdAt?: string;
  newsId?: NewsItem;
};

type StoredUser = {
  id?: string;
  userId?: string;
  _id?: string;
  name?: string;
};

type Props = {
  mode: "likes" | "favourites";
};

function getUser(): StoredUser | null {
  if (typeof window === "undefined") return null;

  try {
    return JSON.parse(window.localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
}

function renderText(value: any, fallback = ""): string {
  if (value === null || value === undefined || value === "") return fallback;

  if (typeof value === "string") return value;
  if (typeof value === "number") return String(value);

  if (Array.isArray(value)) {
    const text = value
      .map((item) => renderText(item))
      .filter(Boolean)
      .join(", ");

    return text || fallback;
  }

  if (typeof value === "object") {
    return value.name || value.title || value.slug || fallback;
  }

  return fallback;
}

function normalizeItem(item: any): NewsItem | null {
  if (!item) return null;

  const resolved = item.newsId && typeof item.newsId === "object" ? item.newsId : item;

  if (!resolved?._id && !resolved?.id && !resolved?.slug && !resolved?.title) {
    return null;
  }

  return resolved;
}

function formatDate(raw?: string): string {
  if (!raw) return "";

  const date = new Date(raw);

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getLocalItems(key: string): NewsItem[] {
  if (typeof window === "undefined") return [];

  try {
    const raw = window.localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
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
      setLoading(true);

      const user = getUser();
      const userId = user?.id || user?.userId || user?._id || "";

      if (!userId) {
        if (!ignore) {
          setItems([]);
          setLoading(false);
        }
        return;
      }

      if (!ignore) {
        setUserName(user?.name || "");
      }

      const localKey =
        mode === "favourites"
          ? `evtimes-favourite-news-${userId}`
          : `evtimes-liked-news-${userId}`;

      const localItems = getLocalItems(localKey)
        .map(normalizeItem)
        .filter((item): item is NewsItem => item !== null);

      if (!ignore) {
        setItems(localItems);
      }

      if (mode === "favourites") {
        try {
          const response = await fetch(`/api/favourite/get/${userId}`, {
            cache: "no-store",
          });

          if (response.ok) {
            const data = await response.json();

            const rawArray = Array.isArray(data)
              ? data
              : Array.isArray(data?.data)
                ? data.data
                : Array.isArray(data?.favourites)
                  ? data.favourites
                  : [];

            const apiItems: NewsItem[] = rawArray
              .map(normalizeItem)
              .filter(Boolean) as NewsItem[];

            if (!ignore && apiItems.length > 0) {
              setItems(apiItems);
              window.localStorage.setItem(localKey, JSON.stringify(apiItems));
            }
          }
        } catch {
          // API fail ho toh local data show rahega
        }
      }

      if (!ignore) {
        setLoading(false);
      }
    }

    loadItems();

    return () => {
      ignore = true;
    };
  }, [mode]);

  const filteredItems = useMemo(() => {
    const needle = query.trim().toLowerCase();

    const safeItems = items
      .map(normalizeItem)
      .filter((item): item is NewsItem => item !== null);

    if (!needle) return safeItems;

    return safeItems.filter((item) => {
      const text = `
        ${renderText(item.title)}
        ${renderText(item.description)}
        ${renderText(item.excerpt)}
        ${renderText(item.summary)}
        ${renderText(item.category)}
        ${renderText(item.tag)}
        ${renderText(item.tags)}
      `.toLowerCase();

      return text.includes(needle);
    });
  }, [items, query]);

  return (
    <>
      <main className="min-h-screen bg-[#f7f8f3] text-[#111111]">
        <header className="sticky top-0 z-40 border-b border-[#e5eadf] bg-white/95 backdrop-blur">
          <div className="flex h-[68px] items-center justify-between px-5 sm:px-8 md:px-12">
            <Link
              href="/"
              className="font-['Bebas_Neue'] text-[32px] tracking-[0.08em]"
            >
              EV<span className="text-[#5a9e2f]">TIMES</span>
            </Link>

            <nav className="flex items-center gap-2">
              <Link
                href="/likes"
                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${mode === "likes"
                    ? "bg-[#111111] text-white"
                    : "text-[#4a7030] hover:bg-[#edf8e3]"
                  }`}
              >
                Likes
              </Link>

              <Link
                href="/favourite"
                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${mode === "favourites"
                    ? "bg-[#111111] text-white"
                    : "text-[#4a7030] hover:bg-[#edf8e3]"
                  }`}
              >
                Favourites
              </Link>
            </nav>
          </div>
        </header>

        <section className="border-b border-[#e5eadf] bg-white px-5 py-10 sm:px-8 md:px-12">
          <div className="mx-auto max-w-6xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#edf8e3] px-4 py-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[#4a7030]">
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
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search saved news"
                  className="w-full bg-transparent text-sm outline-none placeholder:text-[#9aa391]"
                />
              </label>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-8 sm:px-8 md:px-12">
          {loading ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="overflow-hidden rounded border border-[#e1e8dc] bg-white"
                >
                  <div className="h-44 animate-pulse bg-[#edf8e3]" />

                  <div className="space-y-3 p-5">
                    <div className="h-3 w-16 animate-pulse rounded bg-[#dfe8d7]" />
                    <div className="h-5 w-full animate-pulse rounded bg-[#dfe8d7]" />
                    <div className="h-5 w-3/4 animate-pulse rounded bg-[#dfe8d7]" />
                    <div className="h-4 w-full animate-pulse rounded bg-[#f0f4ec]" />
                    <div className="h-4 w-5/6 animate-pulse rounded bg-[#f0f4ec]" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="rounded border border-[#e5eadf] bg-white p-8">
              <h2 className="text-xl font-semibold text-[#111111]">
                Abhi koi news nahi hai.
              </h2>

              <p className="mt-2 text-sm leading-6 text-[#55584f]">
                News article open karke{" "}
                {isFavouritePage ? "Favourite" : "Like"} button press karo.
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
              {filteredItems.map((item, index) => {
                const href =
                  typeof item.slug === "string" && item.slug.trim()
                    ? `/news/${item.slug}`
                    : "/";

                const meta = formatDate(item.publishedAt || item.createdAt);

                const categoryText =
                  renderText(item.category) ||
                  renderText(item.tag) ||
                  renderText(item.tags) ||
                  "EV News";

                const titleText = renderText(item.title, "Untitled news");

                const descriptionText =
                  renderText(item.description) ||
                  renderText(item.excerpt) ||
                  renderText(item.summary) ||
                  "Read the full story on EVTimes.";

                const imageSrc =
                  typeof item.image === "string" && item.image.trim()
                    ? item.image
                    : "";

                return (
                  <Link
                    key={item._id || item.id || item.slug || index}
                    href={href}
                    className="group overflow-hidden rounded border border-[#e1e8dc] bg-white transition hover:-translate-y-0.5 hover:border-[#b7d0aa] hover:shadow-[0_18px_36px_rgba(40,72,32,0.1)]"
                  >
                    {imageSrc ? (
                      <div className="relative h-44 w-full overflow-hidden">
                        <Image
                          src={imageSrc}
                          alt={titleText}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          className="object-cover transition duration-300 group-hover:scale-[1.03]"
                          unoptimized={
                            imageSrc.startsWith("http") ||
                            imageSrc.startsWith("data:")
                          }
                        />
                      </div>
                    ) : (
                      <div className="flex h-44 items-center justify-center bg-[#edf8e3] font-['Bebas_Neue'] text-6xl text-[#5a9e2f]">
                        EV
                      </div>
                    )}

                    <div className="p-5">
                      <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#5a9e2f]">
                        {categoryText}
                      </div>

                      <h2 className="mt-3 font-['Instrument_Serif'] text-[24px] leading-[1.22] text-[#111111] group-hover:text-[#4a7030]">
                        {titleText}
                      </h2>

                      <p className="mt-3 line-clamp-3 text-sm leading-6 text-[#5c6256]">
                        {descriptionText}
                      </p>

                      {meta && (
                        <p className="mt-4 text-xs text-[#8a9284]">{meta}</p>
                      )}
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