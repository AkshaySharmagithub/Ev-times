"use client";

import Footer from "./Component/Footer";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  coverStoryArticle,
  homepageHeroCards as heroCards,
  homepageStories as stories,
} from "./lib/homepageArticles";
import { navLinks } from "./lib/deskLandingData";
import {
  clearSessionUser,
  getSessionUser,
  subscribeToSessionChange,
} from "./lib/mockAuth";
import { stateNews } from "./lib/stateNews";

const tickerItems = [
  "Tata Motors Q3 EV sales up 34% YoY",
  "FAME III policy announcement expected this quarter",
  "BYD Seal launched in India at Rs 41L",
  "Ola Electric files for IPO",
  "Ather 450X gets range update - now 146km",
  "India EV market crosses 1.5M units milestone",
  "Mahindra BE.07 bookings open at Rs 1,499",
  "Maruti Suzuki EV production starts at Manesar plant",
];

const sales = [
  { brand: "Tata Motors", value: "18,240", change: "+12.4%", up: true },
  { brand: "Mahindra EV", value: "9,870", change: "+34.1%", up: true },
  { brand: "Ola Electric", value: "7,512", change: "-8.2%", up: false },
  { brand: "Ather Energy", value: "5,340", change: "+22.7%", up: true },
  { brand: "MG Motor", value: "3,210", change: "+5.8%", up: true },
];

type SessionUser = {
  name: string;
  email: string;
};

type CategoryItem =
  | string
  | {
      _id?: string;
      name?: string;
      slug?: string;
    };

type ApiNewsItem = {
  slug?: string;
  title?: string;
  excerpt?: string;
  summary?: string;
  description?: string;
  tag?: string;
  category?: CategoryItem | CategoryItem[];
  author?: unknown;
  readTime?: string;
  read_time?: string;
  publishedAt?: string;
  published_at?: string;
  createdAt?: string;
  large?: boolean;
};

type FallbackCard = {
  slug: string;
  tag: string;
  title: string;
  excerpt: string;
  meta: string;
  large?: boolean;
  icon?: string;
};

function getCategoryName(category: ApiNewsItem["category"]): string {
  if (!category) return "";

  if (Array.isArray(category)) {
    return category
      .map((cat) => {
        if (typeof cat === "string") return cat;
        return cat?.name || cat?.slug || "";
      })
      .filter(Boolean)
      .join(", ");
  }

  if (typeof category === "object") {
    return category?.name || category?.slug || "";
  }

  return String(category);
}

function resolveAuthorName(author: unknown): string {
  if (typeof author === "string") return author.trim();

  if (author && typeof author === "object") {
    const a = author as Record<string, unknown>;

    return String(
      a.authorname || a.name || a.displayName || a.email || ""
    ).trim();
  }

  return "";
}

function formatDate(raw?: string): string {
  if (!raw) return "";

  const d = new Date(raw);
  if (isNaN(d.getTime())) return raw;

  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function Home() {
  const [email, setEmail] = useState("");
  const [newsletterState, setNewsletterState] = useState<
    "idle" | "error" | "subscribed"
  >("idle");
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [apiNews, setApiNews] = useState<ApiNewsItem[]>([]);
  const [coverStory, setCoverStory] = useState<ApiNewsItem | null>(null);

  const newsletterRef = useRef<HTMLDivElement | null>(null);
  const accountMenuRef = useRef<HTMLDivElement | null>(null);

  const sessionUser = useSyncExternalStore(
    subscribeToSessionChange,
    getSessionUser,
    () => null
  ) as SessionUser | null;

  useEffect(() => {
    let ignore = false;

    async function loadApiNews() {
      try {
        const res = await fetch("/api/news/getNews", { cache: "no-store" });
        if (!res.ok) return;

        const data = await res.json();
        const news = Array.isArray(data?.news) ? data.news : [];

        if (!ignore) {
          setApiNews(news);
          setCoverStory(news[0] || null);
        }
      } catch {
        if (!ignore) setApiNews([]);
      }
    }

    loadApiNews();

    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    if (!isAccountMenuOpen) return;

    const handleOutsideClick = (event: MouseEvent) => {
      if (!accountMenuRef.current) return;

      const clickTarget = event.target as Node | null;

      if (clickTarget && !accountMenuRef.current.contains(clickTarget)) {
        setIsAccountMenuOpen(false);
      }
    };

    window.addEventListener("mousedown", handleOutsideClick);

    return () => window.removeEventListener("mousedown", handleOutsideClick);
  }, [isAccountMenuOpen]);

  const handleSignOut = () => {
    clearSessionUser();
    setIsAccountMenuOpen(false);
    setIsMobileNavOpen(false);
  };

  const getApiNews = (index: number, fallback: FallbackCard) => {
    const item = apiNews[index];

    const excerpt =
      item?.excerpt || item?.summary || item?.description || fallback.excerpt;

    const tag = item?.tag || getCategoryName(item?.category) || fallback.tag;

    const title = item?.title || fallback.title;
    const slug = item?.slug || fallback.slug;

    let meta = fallback.meta;

    if (item) {
      const author = resolveAuthorName(item.author);
      const readTime = item.readTime || item.read_time || "";
      const rawDate = item.publishedAt || item.published_at || item.createdAt || "";
      const date = formatDate(rawDate);
      const parts = [author, readTime, date].filter(Boolean);

      if (parts.length > 0) meta = parts.join(" · ");
    }

    return {
      href: `/news/${slug}`,
      tag,
      title,
      excerpt,
      meta,
      large: fallback.large,
    };
  };

  const coverStoryHref = coverStory?.slug
    ? `/news/${coverStory.slug}`
    : `/news/${coverStoryArticle.slug}`;

  return (
    <>
      <main className="min-h-screen overflow-x-hidden bg-[var(--wh)] text-[var(--txt)]">
        <nav className="sticky top-0 z-50 border-b border-[var(--brd)] bg-white/95 px-4 py-4 backdrop-blur md:px-12">
          <div className="flex items-center justify-between gap-3 sm:gap-6 md:grid md:grid-cols-[auto_1fr_auto] md:items-center">
            <Link
              href="/"
              className="font-['Bebas_Neue'] text-[28px] tracking-[0.06em] text-[var(--blk)] md:text-[30px]"
            >
              EV<span className="text-[var(--grn)]">TIMES</span>
            </Link>

            <div className="hidden justify-center md:flex">
              <ul className="flex gap-8">
                {navLinks.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className="text-xs font-medium uppercase tracking-[0.05em] text-[var(--txt2)] hover:text-[var(--grn)]"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="hidden justify-self-end md:block">
              <div className="flex items-center gap-3">
                {sessionUser ? (
                  <div ref={accountMenuRef} className="relative">
                    <button
                      type="button"
                      onClick={() =>
                        setIsAccountMenuOpen((current) => !current)
                      }
                      className="rounded bg-[var(--grn)] px-4 py-2 text-xs font-medium text-white hover:bg-[var(--grn-acc)]"
                    >
                      My Profile
                    </button>

                    {isAccountMenuOpen && (
                      <div className="absolute right-0 top-[calc(100%+10px)] w-[min(240px,calc(100vw-2rem))] rounded-xl border border-[var(--brd)] bg-white p-3 shadow-[0_18px_38px_rgba(39,80,10,0.16)]">
                        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--grn)]">
                          Your account is saved
                        </p>
                        <p className="mt-1 text-sm font-medium text-[var(--blk)]">
                          {sessionUser.name}
                        </p>
                        <p className="mt-0.5 text-xs text-[var(--txt3)]">
                          {sessionUser.email}
                        </p>

                        <div className="mt-3 space-y-1.5 border-t border-[var(--brd)] pt-3">
                          <Link
                            href="/account"
                            onClick={() => setIsAccountMenuOpen(false)}
                            className="block rounded-lg px-3 py-2 text-sm text-[var(--txt2)] hover:bg-[var(--grn-xlight)] hover:text-[var(--grn-dark)]"
                          >
                            My Account
                          </Link>
                          <Link
                            href="/likes"
                            onClick={() => setIsAccountMenuOpen(false)}
                            className="block rounded-lg px-3 py-2 text-sm text-[var(--txt2)] hover:bg-[var(--grn-xlight)] hover:text-[var(--grn-dark)]"
                          >
                            Liked News
                          </Link>
                          <Link
                            href="/favourite"
                            onClick={() => setIsAccountMenuOpen(false)}
                            className="block rounded-lg px-3 py-2 text-sm text-[var(--txt2)] hover:bg-[var(--grn-xlight)] hover:text-[var(--grn-dark)]"
                          >
                            Favourite News
                          </Link>
                          <button
                            type="button"
                            onClick={handleSignOut}
                            className="block w-full rounded-lg px-3 py-2 text-left text-sm text-[#b42318] hover:bg-[#fff1ef]"
                          >
                            Sign out
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <>
                    <Link
                      href="/login"
                      className="rounded border border-[var(--brd-dark)] px-4 py-2 text-xs text-[var(--grn)] hover:bg-[var(--grn-xlight)]"
                    >
                      Login
                    </Link>
                    <Link
                      href="/signup"
                      className="rounded bg-[var(--grn)] px-5 py-2 text-xs text-white hover:bg-[var(--grn-acc)]"
                    >
                      Signup
                    </Link>
                  </>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setIsMobileNavOpen((current) => !current);
                setIsAccountMenuOpen(false);
              }}
              className="rounded border border-[var(--brd-dark)] px-3 py-1.5 text-xs font-medium uppercase tracking-[0.08em] text-[var(--grn)] md:hidden"
            >
              {isMobileNavOpen ? "Close" : "Menu"}
            </button>
          </div>

          {isMobileNavOpen && (
            <div className="mt-4 space-y-4 border-t border-[var(--brd)] pt-4 md:hidden">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {navLinks.map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={() => setIsMobileNavOpen(false)}
                    className="rounded-lg border border-[var(--brd)] bg-[var(--gry)] px-3 py-2 text-xs font-medium uppercase tracking-[0.05em] text-[var(--txt2)] hover:bg-[var(--grn-xlight)]"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>

              {sessionUser ? (
                <div className="rounded-xl border border-[var(--brd)] bg-[var(--gry)] p-3">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--grn)]">
                    Your account is saved
                  </p>
                  <p className="mt-1 text-sm font-medium text-[var(--blk)]">
                    {sessionUser.name}
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--txt3)]">
                    {sessionUser.email}
                  </p>
                  <div className="mt-3 grid grid-cols-1 gap-2">
                    <Link
                      href="/account"
                      onClick={() => setIsMobileNavOpen(false)}
                      className="rounded-lg border border-[var(--brd)] bg-white px-3 py-2 text-sm text-[var(--txt2)]"
                    >
                      My Account
                    </Link>
                    <Link
                      href="/likes"
                      onClick={() => setIsMobileNavOpen(false)}
                      className="rounded-lg border border-[var(--brd)] bg-white px-3 py-2 text-sm text-[var(--txt2)]"
                    >
                      Liked News
                    </Link>
                    <Link
                      href="/favourite"
                      onClick={() => setIsMobileNavOpen(false)}
                      className="rounded-lg border border-[var(--brd)] bg-white px-3 py-2 text-sm text-[var(--txt2)]"
                    >
                      Favourite News
                    </Link>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="rounded-lg border border-[#f4c7c3] bg-[#fff1ef] px-3 py-2 text-left text-sm text-[#b42318]"
                    >
                      Sign out
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-2 sm:flex-row">
                  <Link
                    href="/login"
                    onClick={() => setIsMobileNavOpen(false)}
                    className="flex-1 rounded border border-[var(--brd-dark)] px-4 py-2 text-center text-xs text-[var(--grn)]"
                  >
                    Login
                  </Link>
                  <Link
                    href="/signup"
                    onClick={() => setIsMobileNavOpen(false)}
                    className="flex-1 rounded bg-[var(--grn)] px-4 py-2 text-center text-xs text-white"
                  >
                    Signup
                  </Link>
                </div>
              )}
            </div>
          )}
        </nav>

        <div className="flex items-start gap-3 border-b border-[var(--brd)] bg-[var(--grn-xlight)] px-5 py-3 text-sm leading-6 md:items-center md:px-12">
          <span className="shrink-0 rounded bg-[var(--grn)] px-3 py-1 text-[10px] uppercase tracking-[0.1em] text-white">
            Breaking
          </span>
          <span className="min-w-0 flex-1">
            Cabinet approves FAME III with Rs 12,000 crore outlay -{" "}
            <a href="#" className="font-medium text-[var(--grn)] hover:underline">
              read the full analysis -&gt;
            </a>
          </span>
        </div>

        <div className="ticker-shell border-b border-[var(--brd-dark-green)] bg-[var(--blk)] text-white">
          <div className="flex items-center">
            <div className="shrink-0 bg-[var(--grn)] px-4 py-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-white md:px-5">
              News Flash
            </div>
            <div className="ticker-window min-w-0 flex-1 py-3 text-[11px] font-medium uppercase tracking-[0.08em] text-white/90">
              <div className="ticker-track whitespace-nowrap">
                {[0, 1].map((group) => (
                  <div
                    key={group}
                    aria-hidden={group === 1}
                    className="ticker-group"
                  >
                    {tickerItems.map((item, index) => (
                      <span
                        key={`${group}-${index}-${item}`}
                        className="inline-flex items-center pr-12"
                      >
                        <span className="mr-4 text-[var(--grn-mid)]">/</span>
                        {item}
                      </span>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <section className="grid border-b border-[var(--brd)] lg:grid-cols-2">
          <Link
            href={coverStoryHref}
            className="group relative overflow-hidden border-b border-[var(--brd)] bg-white px-6 py-10 hover:bg-[var(--grn-xlight)] lg:border-b-0 lg:border-r lg:px-12 lg:py-14"
          >
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_10%_90%,rgba(45,122,31,0.05)_0%,transparent_60%)]" />
            <div className="relative">
              <div className="inline-flex rounded border border-[var(--brd-dark)] bg-[var(--grn-xlight)] px-3 py-1 text-[11px] uppercase tracking-[0.08em] text-[var(--grn-acc)]">
                {coverStory?.tag ||
                  getCategoryName(coverStory?.category) ||
                  coverStoryArticle.tag}
              </div>

              <h1 className="mt-6 leading-[1.12] text-[var(--blk)] group-hover:text-[var(--grn)] md:text-[35px]">
                {coverStory?.title ? (
                  coverStory.title
                ) : (
                  <>
                    India&apos;s EV charging grid —{" "}
                    <em className="text-[var(--grn)]">
                      engineered for 50°C summers?
                    </em>{" "}
                    What the heat crisis means for range, safety &amp; grid load
                  </>
                )}
              </h1>

              <p className="mt-8 max-w-2xl text-sm leading-7 text-[var(--txt2)]">
                {coverStory?.excerpt ||
                  coverStory?.summary ||
                  coverStory?.description ||
                  coverStoryArticle.excerpt}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-3 text-xs text-[var(--txt3)]">
                <span className="font-medium text-[var(--blk)]">
                  {coverStory
                    ? resolveAuthorName(coverStory.author) || "Admin"
                    : coverStoryArticle.author}
                </span>
                <span className="h-1 w-1 rounded-full bg-[var(--grn-mid)]" />
                <span>
                  {coverStory?.readTime ||
                    coverStory?.read_time ||
                    coverStoryArticle.readTime}
                </span>
                <span className="h-1 w-1 rounded-full bg-[var(--grn-mid)]" />
                <span>
                  {coverStory
                    ? formatDate(
                        coverStory.publishedAt ||
                          coverStory.published_at ||
                          coverStory.createdAt ||
                          ""
                      )
                    : coverStoryArticle.publishedAt}
                </span>
              </div>

              <div className="mt-6 inline-block rounded border border-[var(--brd-dark)] px-6 py-3 text-sm text-[var(--grn)] group-hover:border-[var(--grn)] group-hover:bg-[var(--grn)] group-hover:text-white">
                Read Article →
              </div>
            </div>
          </Link>

          <Link
            href={coverStoryHref}
            className="group relative flex min-h-[240px] items-center justify-center overflow-hidden bg-[var(--grn-xlight)] hover:bg-[rgba(45,122,31,0.12)]"
          >
            <div className="absolute inset-0 bg-[linear-gradient(to_right,transparent_39px,rgba(45,122,31,0.06)_40px),linear-gradient(to_bottom,transparent_39px,rgba(45,122,31,0.06)_40px)] bg-[size:40px_40px]" />
            <div className="relative z-10 font-['Bebas_Neue'] text-[96px] tracking-[-0.05em] text-transparent [-webkit-text-stroke:2px_rgba(45,122,31,0.25)] group-hover:[-webkit-text-stroke:2px_rgba(45,122,31,0.5)] sm:text-[120px] md:text-[160px]">
              EV
            </div>
            <div className="absolute bottom-4 right-4 rounded bg-[var(--grn)] px-4 py-2 text-[11px] uppercase tracking-[0.05em] text-white sm:bottom-6 sm:right-6">
              Cover Story
            </div>
          </Link>
        </section>

        <section className="grid border-b border-[var(--brd)] lg:grid-cols-[2fr_1fr_1fr]">
          {heroCards.map((item, index) => {
            const news = getApiNews(index, item);

            return (
              <Link
                key={item.slug}
                href={news.href}
                className="border-b border-[var(--brd)] px-6 py-8 hover:bg-[var(--grn-xlight)] last:border-b-0 lg:border-b-0 lg:border-r lg:last:border-r-0 md:px-9"
              >
                <div className="text-[10px] uppercase tracking-[0.08em] text-[var(--grn)]">
                  {news.tag}
                </div>
                <h2
                  className={`mt-3 font-['Instrument_Serif'] text-[var(--blk)] ${
                    news.large
                      ? "text-[28px] leading-[1.2]"
                      : "text-[20px] leading-[1.3]"
                  }`}
                >
                  {news.title}
                </h2>
                <p className="mt-3 text-sm leading-6 text-[var(--txt2)]">
                  {news.excerpt}
                </p>
                <p className="mt-3 text-xs text-[var(--txt3)]">{news.meta}</p>
              </Link>
            );
          })}
        </section>

        <div className="grid xl:grid-cols-[minmax(0,1fr)_360px]">
          <section className="border-b border-[var(--brd)] xl:border-b-0 xl:border-r">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--brd)] px-6 py-5 md:px-12">
              <span className="text-[10px] uppercase tracking-[0.1em] text-[var(--txt2)]">
                Latest stories
              </span>
              <select className="rounded border border-[var(--brd)] bg-transparent px-3 py-1 text-[11px] text-[var(--txt2)]">
                <option>Most Recent</option>
                <option>Most Read</option>
                <option>Trending</option>
              </select>
            </div>

            {stories.map((story, index) => {
              const news = getApiNews(index + heroCards.length, story);

              return (
                <Link
                  key={story.slug}
                  href={news.href}
                  className="grid gap-5 border-b border-[var(--brd)] px-6 py-7 hover:bg-[var(--grn-xlight)] md:grid-cols-[minmax(0,1fr)_120px] md:px-12"
                >
                  <div>
                    <div className="text-[10px] uppercase tracking-[0.08em] text-[var(--grn)]">
                      {news.tag}
                    </div>
                    <h3 className="mt-2 font-['Instrument_Serif'] text-[22px] leading-[1.3] text-[var(--blk)]">
                      {news.title}
                    </h3>
                    <p className="mt-3 text-sm leading-6 text-[var(--txt2)]">
                      {news.excerpt}
                    </p>
                    <div className="mt-4 text-xs text-[var(--txt3)]">
                      {news.meta}
                    </div>
                  </div>

                  <div className="flex h-[80px] w-[96px] items-center justify-center rounded border border-[var(--brd)] bg-[var(--grn-xlight)] font-['Bebas_Neue'] text-4xl text-[var(--grn-dark)] sm:h-[90px] sm:w-[120px]">
                    {story.icon}
                  </div>
                </Link>
              );
            })}
          </section>

          <aside>
            <div
              ref={newsletterRef}
              className="border-b border-[var(--brd)] px-5 py-6"
            >
              <h3 className="border-b border-[var(--brd)] pb-3 text-[10px] uppercase tracking-[0.12em] text-[var(--txt2)]">
                Trending this week
              </h3>
              <div className="mt-4 space-y-3">
                {[
                  [
                    "Tata Curvv EV deliveries begin - 47,000 bookings pending",
                    "12.4k reads - Passenger",
                  ],
                  [
                    "V2G in India: Tata Power pilots bidirectional charging in Mumbai",
                    "9.1k reads - Charging",
                  ],
                  [
                    "Explained: What the new BIS standards mean for EV charger safety",
                    "7.8k reads - Policy",
                  ],
                  [
                    "Reliance's $2B battery gigafactory - progress report",
                    "6.2k reads - Battery",
                  ],
                ].map((item, index) => {
                  const trendNews =
                    apiNews[index + heroCards.length + stories.length];

                  const href = `/news/${
                    trendNews?.slug || coverStoryArticle.slug
                  }`;

                  const title = trendNews?.title || item[0];
                  const meta =
                    getCategoryName(trendNews?.category) || item[1];

                  return (
                    <Link
                      key={item[0]}
                      href={href}
                      className="flex gap-3 rounded p-2 hover:bg-[var(--grn-xlight)]"
                    >
                      <div className="w-8 font-['Bebas_Neue'] text-[32px] leading-none text-[var(--grn-light)]">
                        {String(index + 1).padStart(2, "0")}
                      </div>
                      <div>
                        <div className="font-['Instrument_Serif'] text-[15px] leading-[1.35] text-[var(--blk)]">
                          {title}
                        </div>
                        <div className="mt-1 text-xs text-[var(--txt3)]">
                          {meta}
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>

            <div className="border-b border-[var(--brd)] px-5 py-6">
              <div className="rounded-md border border-[var(--brd)] bg-[var(--grn-xlight)] p-5">
                <h3 className="font-['Instrument_Serif'] text-[22px] leading-[1.25] text-[var(--blk)]">
                  The EV brief,{" "}
                  <em className="text-[var(--grn)]">every morning</em>
                </h3>
                <p className="mt-2 text-sm leading-6 text-[var(--txt2)]">
                  One sharp summary of what moved in the EV world. No noise, no
                  ads. 3 minutes.
                </p>
                <input
                  type="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    if (newsletterState !== "idle")
                      setNewsletterState("idle");
                  }}
                  placeholder="your@email.com"
                  disabled={newsletterState === "subscribed"}
                  className={`mt-4 w-full rounded border bg-white px-4 py-2.5 text-sm outline-none ${
                    newsletterState === "error"
                      ? "border-red-500"
                      : "border-[var(--brd-dark)]"
                  }`}
                />
                <button
                  type="button"
                  onClick={() =>
                    setNewsletterState(
                      email.includes("@") ? "subscribed" : "error"
                    )
                  }
                  className="mt-3 w-full rounded bg-[var(--grn)] px-4 py-2.5 text-sm text-white hover:bg-[var(--grn-acc)]"
                >
                  {newsletterState === "subscribed"
                    ? "You're subscribed!"
                    : "Get the brief →"}
                </button>
              </div>
            </div>

            <div className="border-b border-[var(--brd)] px-5 py-6">
              <h3 className="border-b border-[var(--brd)] pb-3 text-[10px] uppercase tracking-[0.12em] text-[var(--txt2)]">
                State Desk
              </h3>
              <div className="space-y-3 pt-4">
                {stateNews.map((item) => (
                  <Link
                    key={item.state}
                    href={`/state-news/${item.slug}`}
                    className="block rounded-2xl border border-[var(--brd)] bg-white p-4 hover:bg-[var(--grn-xlight)]"
                  >
                    <div className="text-[10px] uppercase tracking-[0.12em] text-[var(--grn)]">
                      State News
                    </div>
                    <div className="mt-2 font-['Instrument_Serif'] text-[22px] leading-[1.2] text-[var(--blk)]">
                      {item.state}
                    </div>
                    <div className="mt-2 text-xs text-[var(--txt3)]">
                      {item.update}
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            <div className="border-b border-[var(--brd)] px-5 py-6">
              <h3 className="border-b border-[var(--brd)] pb-3 text-[10px] uppercase tracking-[0.12em] text-[var(--txt2)]">
                Editor&apos;s picks
              </h3>
              <div className="space-y-3 pt-4">
                {(
                  [
                    [
                      "Global - Insight",
                      "Why China's EV dominance is a warning for India's nascent industry",
                      "Priya Mehta - 16 min read",
                      "G",
                    ],
                    [
                      "Technology - Deep Dive",
                      "The BMS arms race: How Indian startups are building better battery management",
                      "Rajan Verma - 13 min read",
                      "T",
                    ],
                  ] as const
                ).map((item, index) => {
                  const pickNews =
                    apiNews[index + heroCards.length + stories.length + 4];

                  const href = `/news/${
                    pickNews?.slug || coverStoryArticle.slug
                  }`;

                  const tag =
                    pickNews?.tag ||
                    getCategoryName(pickNews?.category) ||
                    item[0];

                  const title = pickNews?.title || item[1];

                  const meta = pickNews?.author
                    ? `${resolveAuthorName(pickNews.author)}${
                        pickNews.readTime ? ` - ${pickNews.readTime}` : ""
                      }`
                    : item[2];

                  return (
                    <Link
                      key={item[1]}
                      href={href}
                      className="block rounded p-2 hover:bg-[var(--grn-xlight)]"
                    >
                      <div className="mb-3 flex h-28 items-center justify-center rounded border border-[var(--brd)] bg-[var(--grn-xlight)] font-['Bebas_Neue'] text-5xl text-[var(--grn-dark)]">
                        {item[3]}
                      </div>
                      <div className="text-[10px] uppercase tracking-[0.07em] text-[var(--grn)]">
                        {tag}
                      </div>
                      <div className="mt-1 font-['Instrument_Serif'] text-[17px] leading-[1.3] text-[var(--blk)]">
                        {title}
                      </div>
                      <div className="mt-1 text-xs text-[var(--txt3)]">
                        {meta}
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </aside>
        </div>

        <section className="border-b border-[var(--brd)]">
          <div className="grid border-b border-[var(--brd)] sm:grid-cols-2 lg:grid-cols-5">
            {sales.map((item) => (
              <div
                key={item.brand}
                className="border-b border-[var(--brd)] px-7 py-5 last:border-b-0 lg:border-b-0 lg:border-r lg:last:border-r-0"
              >
                <p className="text-xs uppercase tracking-[0.05em] text-[var(--txt2)]">
                  {item.brand}
                </p>
                <p className="mt-2 font-['Bebas_Neue'] text-[34px] leading-none text-[var(--blk)]">
                  {item.value}
                </p>
                <p
                  className={`mt-1 text-xs ${
                    item.up ? "text-[var(--grn)]" : "text-[#c0392b]"
                  }`}
                >
                  {item.change}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />

      <style jsx global>{`
        .ticker-shell {
          position: relative;
        }

        .ticker-window {
          overflow: hidden;
          mask-image: linear-gradient(
            to right,
            transparent 0,
            black 5%,
            black 95%,
            transparent 100%
          );
        }

        .ticker-track {
          display: flex;
          width: max-content;
          will-change: transform;
          animation: ticker 28s linear infinite;
        }

        .ticker-group {
          display: flex;
          flex-shrink: 0;
          align-items: center;
          padding-right: 1rem;
        }

        @keyframes ticker {
          0% {
            transform: translateX(0);
          }

          100% {
            transform: translateX(-50%);
          }
        }
      `}</style>
    </>
  );
}

export default Home;