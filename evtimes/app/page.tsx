"use client";

import Footer from "./Component/Footer";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  coverStoryArticle,
  homepageHeroCards as heroCards,
  homepageStories as stories,
} from "./lib/homepageArticles";
import { navLinks } from "./lib/deskLandingData";
import { mapCategoriesToNavLinks, sortNavLinks, type NavLinkItem } from "./lib/navUtils";
import { clearSessionUser, getSessionUser, subscribeToSessionChange } from "./lib/mockAuth";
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
  { brand: "Tata Motors", value: "18,240", change: "+12.4%", up: true, share: "41.2%", width: 82 },
  { brand: "Mahindra EV", value: "9,870", change: "+34.1%", up: true, share: "22.3%", width: 44 },
  { brand: "Ola Electric", value: "7,512", change: "-8.2%", up: false, share: "17.0%", width: 34 },
  { brand: "Ather Energy", value: "5,340", change: "+22.7%", up: true, share: "12.1%", width: 24 },
  { brand: "MG Motor", value: "3,210", change: "+5.8%", up: true, share: "7.3%", width: 15 },
];

type SessionUser = {
  name: string;
  email: string;
};
type ApiNewsItem = {
  slug?: string;
  title?: string;
  excerpt?: string;
  summary?: string;
  tag?: string;
  category?: string;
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

type SearchResult = {
  slug: string;
  title: string;
  excerpt?: string;
  summary?: string;
  tag?: string;
  category?: string;
};

function resolveAuthorName(author: unknown): string {
  if (typeof author === "string") return author.trim();
  if (author && typeof author === "object") {
    const a = author as Record<string, unknown>;
    return String(a.name || a.displayName || a.email || "").trim();
  }
  return "";
}

function resolveCategoryName(category: unknown): string {
  if (typeof category === "string") return category.trim();
  if (Array.isArray(category)) {
    return category.map(c => resolveCategoryName(c)).filter(Boolean).join(", ");
  }
  if (category && typeof category === "object") {
    const c = category as Record<string, unknown>;
    return String(c.name || c.title || "").trim();
  }
  return "";
}

function formatDate(raw: string): string {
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
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [newsletterState, setNewsletterState] = useState<"idle" | "error" | "subscribed">("idle");
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [apiNews, setApiNews] = useState<ApiNewsItem[]>([]);
  const [coverStory, setCoverStory] = useState<ApiNewsItem | null>(null);
  const [navigationLinks, setNavigationLinks] = useState<NavLinkItem[]>(navLinks);

  // ── Search state ──
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState(false);

  const newsletterRef = useRef<HTMLDivElement | null>(null);
  const accountMenuRef = useRef<HTMLDivElement | null>(null);
  const searchRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const sessionUser = useSyncExternalStore(
    subscribeToSessionChange,
    getSessionUser,
    () => null
  ) as SessionUser | null;

  useEffect(() => {
    let ignore = false;

    async function loadCategories() {
      try {
        const response = await fetch("/api/admin/Categories", { cache: "no-store" });
        const payload = await response.json();
        const categories = Array.isArray(payload?.data) ? payload.data : [];
        const links = mapCategoriesToNavLinks(categories);
        if (!ignore && links.length > 0) setNavigationLinks(sortNavLinks(links));
      } catch {
        if (!ignore) setNavigationLinks(navLinks);
      }
    }

    async function loadApiNews() {
      try {
        const res = await fetch("/api/news/getNews", { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        const news = Array.isArray(data?.news) ? data.news : [];
        if (!ignore) {
          setApiNews(news);
          if (news.length > 0) setCoverStory(news[0]);
        }
      } catch {
        if (!ignore) setApiNews([]);
      }
    }
    loadCategories();
    loadApiNews();
    return () => { ignore = true; };
  }, []);

  // close account menu on outside click
  useEffect(() => {
    if (!isAccountMenuOpen) return;
    const handler = (e: MouseEvent) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(e.target as Node))
        setIsAccountMenuOpen(false);
    };
    window.addEventListener("mousedown", handler);
    return () => window.removeEventListener("mousedown", handler);
  }, [isAccountMenuOpen]);

  // close search on outside click
  useEffect(() => {
    if (!isSearchOpen) return;
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node))
        closeSearch();
    };
    window.addEventListener("mousedown", handler);
    return () => window.removeEventListener("mousedown", handler);
  }, [isSearchOpen]);

  // close search on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isSearchOpen) closeSearch();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isSearchOpen]);

  // auto-focus input when search opens
  useEffect(() => {
    if (isSearchOpen) setTimeout(() => searchInputRef.current?.focus(), 80);
  }, [isSearchOpen]);

  const performSearch = useCallback(async (q: string) => {
    if (!q.trim() || q.trim().length < 2) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }
    setIsSearching(true);
    setSearchError(false);
    try {
      const res = await fetch(`/api/news/search?q=${encodeURIComponent(q.trim())}&limit=6`, { cache: "no-store" });
      if (!res.ok) throw new Error();
      const data = await res.json();
      const items = Array.isArray(data?.results) ? data.results
        : Array.isArray(data?.news) ? data.news
          : Array.isArray(data) ? data : [];
      setSearchResults(items);
    } catch {
      setSearchError(true);
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  }, []);

  const handleSearchInput = (val: string) => {
    setSearchQuery(val);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => performSearch(val), 400);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      closeSearch();
    }
  };

  const closeSearch = () => {
    setIsSearchOpen(false);
    setSearchQuery("");
    setSearchResults([]);
    setSearchError(false);
  };

  const handleSignOut = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch (err) {
      console.error("Logout error", err);
    }
    clearSessionUser();
    setIsAccountMenuOpen(false);
    setIsMobileNavOpen(false);
  };

  const getApiNews = (index: number, fallback: FallbackCard) => {
    const item = apiNews[index];
    const excerpt = item?.excerpt || item?.summary || fallback.excerpt;
    const tag = item?.tag || resolveCategoryName(item?.category) || fallback.tag;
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
    return { href: `/news/${slug}`, tag, title, excerpt, meta, large: fallback.large };
  };

  const coverStoryHref = coverStory?.slug
    ? `/news/${coverStory.slug}`
    : `/news/${coverStoryArticle.slug}`;

  return (
    <>
      <main className="min-h-screen overflow-x-hidden bg-[var(--wh)] text-[var(--txt)]">

        {/* ── NAV ── */}
        <nav className="sticky top-0 z-50 border-b border-[var(--brd)] bg-white/95 px-4 py-4 backdrop-blur md:px-12">
          <div className="flex items-center justify-between gap-3 sm:gap-6 md:grid md:grid-cols-[auto_1fr_auto] md:items-center">

            {/* Logo */}
            <Link href="/" className="font-['Bebas_Neue'] text-[28px] tracking-[0.06em] text-[var(--blk)] md:text-[30px]">
              EV<span className="text-[var(--grn)]">TIMES</span>
            </Link>

            {/* Desktop nav links */}
            <div className="hidden justify-center md:flex">
              <ul className="flex gap-8">
                {navigationLinks.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.05em] text-[var(--txt2)] hover:text-[var(--grn)]"
                    >
                      {item.icon ? (
                        <img
                          src={item.icon}
                          alt=""
                          className="h-5 w-5 rounded-full object-cover ring-1 ring-[var(--brd)]"
                        />
                      ) : null}
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Desktop right — Search + Account */}
            <div className="hidden justify-self-end md:block">
              <div className="flex items-center gap-3">

                {/* ── SEARCH ── */}
                <div ref={searchRef} className="relative">
                  {!isSearchOpen ? (
                    <button
                      type="button"
                      onClick={() => setIsSearchOpen(true)}
                      aria-label="Open search"
                      className="flex items-center justify-center rounded border border-[var(--brd)] p-2 text-[var(--txt2)] transition hover:border-[var(--grn)] hover:text-[var(--grn)]"
                    >
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
                      </svg>
                    </button>
                  ) : (
                    <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
                      <div className="relative">
                        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--txt3)]">
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
                          </svg>
                        </span>
                        <input
                          ref={searchInputRef}
                          type="text"
                          value={searchQuery}
                          onChange={(e) => handleSearchInput(e.target.value)}
                          placeholder="Search EV Times..."
                          className="w-[220px] rounded border border-[var(--grn)] bg-white py-2 pl-8 pr-3 text-sm text-[var(--blk)] outline-none placeholder:text-[var(--txt3)] focus:shadow-[0_0_0_3px_rgba(45,122,31,0.1)]"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={closeSearch}
                        aria-label="Close search"
                        className="flex items-center justify-center rounded border border-[var(--brd)] p-2 text-[var(--txt3)] transition hover:border-[var(--grn)] hover:text-[var(--grn)]"
                      >
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
                      </button>
                    </form>
                  )}

                  {/* Search dropdown */}
                  {isSearchOpen && searchQuery.trim().length >= 2 && (
                    <div className="absolute right-0 top-[calc(100%+8px)] w-[340px] rounded-xl border border-[var(--brd)] bg-white shadow-[0_16px_32px_rgba(39,80,10,0.13)]">
                      {isSearching && (
                        <div className="flex items-center gap-3 px-4 py-4 text-sm text-[var(--txt3)]">
                          <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-[var(--grn)] border-t-transparent" />
                          Searching...
                        </div>
                      )}
                      {!isSearching && searchError && (
                        <div className="px-4 py-4 text-sm text-[#b42318]">Something went wrong. Try again.</div>
                      )}
                      {!isSearching && !searchError && searchResults.length === 0 && (
                        <div className="px-4 py-4 text-sm text-[var(--txt3)]">
                          No results for &ldquo;<span className="font-medium text-[var(--blk)]">{searchQuery}</span>&rdquo;
                        </div>
                      )}
                      {!isSearching && !searchError && searchResults.length > 0 && (
                        <>
                          <div className="border-b border-[var(--brd)] px-4 py-2">
                            <span className="text-[10px] uppercase tracking-[0.1em] text-[var(--txt3)]">
                              {searchResults.length} result{searchResults.length !== 1 ? "s" : ""}
                            </span>
                          </div>
                          <ul className="max-h-[320px] overflow-y-auto">
                            {searchResults.slice(0, 6).map((item) => (
                              <li key={item.slug}>
                                <Link
                                  href={`/news/${item.slug}`}
                                  onClick={closeSearch}
                                  className="flex gap-3 px-4 py-3 transition hover:bg-[var(--grn-xlight)]"
                                >
                                  <span className="mt-0.5 shrink-0 text-[var(--grn)]">
                                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                      <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
                                    </svg>
                                  </span>
                                  <div className="min-w-0">
                                    {(item.tag || item.category) && (
                                      <div className="mb-0.5 text-[10px] uppercase tracking-[0.07em] text-[var(--grn)]">
                                        {item.tag || resolveCategoryName(item.category)}
                                      </div>
                                    )}
                                    <div className="truncate text-sm font-medium text-[var(--blk)]">{item.title}</div>
                                    {(item.excerpt || item.summary) && (
                                      <div className="mt-0.5 line-clamp-1 text-xs text-[var(--txt3)]">
                                        {item.excerpt || item.summary}
                                      </div>
                                    )}
                                  </div>
                                </Link>
                              </li>
                            ))}
                          </ul>
                          <div className="border-t border-[var(--brd)]">
                            <button
                              type="button"
                              onClick={() => { router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`); closeSearch(); }}
                              className="flex w-full items-center justify-between px-4 py-3 text-xs font-medium text-[var(--grn)] hover:bg-[var(--grn-xlight)]"
                            >
                              <span>See all results for &ldquo;{searchQuery}&rdquo;</span>
                              <span>→</span>
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </div>
                {/* ── END SEARCH ── */}

                {/* Account */}
                {sessionUser ? (
                  <div ref={accountMenuRef} className="relative">
                    <button
                      type="button"
                      onClick={() => setIsAccountMenuOpen((current) => !current)}
                      className="rounded bg-[var(--grn)] px-4 py-2 text-xs font-medium text-white hover:bg-[var(--grn-acc)]"
                    >
                      My Profile
                    </button>
                    {isAccountMenuOpen && (
                      <div className="absolute right-0 top-[calc(100%+10px)] w-[min(240px,calc(100vw-2rem))] rounded-xl border border-[var(--brd)] bg-white p-3 shadow-[0_18px_38px_rgba(39,80,10,0.16)]">
                        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--grn)]">Your account is saved</p>
                        <p className="mt-1 text-sm font-medium text-[var(--blk)]">{sessionUser.name}</p>
                        <p className="mt-0.5 text-xs text-[var(--txt3)]">{sessionUser.email}</p>
                        <div className="mt-3 space-y-1.5 border-t border-[var(--brd)] pt-3">
                          <Link href="/favourite" onClick={() => setIsAccountMenuOpen(false)} className="block rounded-lg px-3 py-2 text-sm text-[var(--txt2)] transition hover:bg-[var(--grn-xlight)] hover:text-[var(--grn-dark)]">My Favourites</Link>
                          <Link href="/likes" onClick={() => setIsAccountMenuOpen(false)} className="block rounded-lg px-3 py-2 text-sm text-[var(--txt2)] transition hover:bg-[var(--grn-xlight)] hover:text-[var(--grn-dark)]">Liked News</Link>
                          <Link href="/account" onClick={() => setIsAccountMenuOpen(false)} className="block rounded-lg px-3 py-2 text-sm text-[var(--txt2)] transition hover:bg-[var(--grn-xlight)] hover:text-[var(--grn-dark)]">My Account</Link>
                          <Link href="/settings" onClick={() => setIsAccountMenuOpen(false)} className="block rounded-lg px-3 py-2 text-sm text-[var(--txt2)] transition hover:bg-[var(--grn-xlight)] hover:text-[var(--grn-dark)]">Settings</Link>
                          <button type="button" onClick={handleSignOut} className="block w-full rounded-lg px-3 py-2 text-left text-sm text-[#b42318] transition hover:bg-[#fff1ef]">Sign out</button>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <>
                    <Link href="/login" className="rounded border border-[var(--brd-dark)] px-4 py-2 text-xs text-[var(--grn)] hover:bg-[var(--grn-xlight)]">Login</Link>
                    <Link href="/signup" className="rounded bg-[var(--grn)] px-5 py-2 text-xs text-white hover:bg-[var(--grn-acc)]">Signup</Link>
                  </>
                )}
              </div>
            </div>

            {/* Mobile menu button */}
            <button
              type="button"
              onClick={() => { setIsMobileNavOpen((c) => !c); setIsAccountMenuOpen(false); }}
              className="rounded border border-[var(--brd-dark)] px-3 py-1.5 text-xs font-medium uppercase tracking-[0.08em] text-[var(--grn)] md:hidden"
            >
              {isMobileNavOpen ? "Close" : "Menu"}
            </button>
          </div>

          {/* ── MOBILE NAV ── */}
          {isMobileNavOpen && (
            <div className="mt-4 space-y-4 border-t border-[var(--brd)] pt-4 md:hidden">

              {/* Mobile search */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (searchQuery.trim()) {
                    router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
                    setIsMobileNavOpen(false);
                    setSearchQuery("");
                  }
                }}
                className="relative"
              >
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--txt3)]">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                </span>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search EV Times..."
                  className="w-full rounded border border-[var(--brd-dark)] bg-white py-2.5 pl-9 pr-4 text-sm text-[var(--blk)] outline-none focus:border-[var(--grn)] placeholder:text-[var(--txt3)]"
                />
              </form>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {navigationLinks.map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={() => setIsMobileNavOpen(false)}
                    className="flex items-center gap-2 rounded-lg border border-[var(--brd)] bg-[var(--gry)] px-3 py-2 text-xs font-medium uppercase tracking-[0.05em] text-[var(--txt2)] hover:bg-[var(--grn-xlight)] hover:text-[var(--grn-dark)]"
                  >
                    {item.icon ? (
                      <img
                        src={item.icon}
                        alt=""
                        className="h-6 w-6 rounded-full object-cover ring-1 ring-[var(--brd)]"
                      />
                    ) : null}
                    {item.label}
                  </Link>
                ))}
              </div>

              {sessionUser ? (
                <div className="rounded-xl border border-[var(--brd)] bg-[var(--gry)] p-3">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--grn)]">Your account is saved</p>
                  <p className="mt-1 text-sm font-medium text-[var(--blk)]">{sessionUser.name}</p>
                  <p className="mt-0.5 text-xs text-[var(--txt3)]">{sessionUser.email}</p>
                  <div className="mt-3 grid grid-cols-1 gap-2">
                    <Link href="/favourite" onClick={() => setIsMobileNavOpen(false)} className="rounded-lg border border-[var(--brd)] bg-white px-3 py-2 text-sm text-[var(--txt2)] hover:bg-[var(--grn-xlight)] hover:text-[var(--grn-dark)]">My Favourites</Link>
                    <Link href="/likes" onClick={() => setIsMobileNavOpen(false)} className="rounded-lg border border-[var(--brd)] bg-white px-3 py-2 text-sm text-[var(--txt2)] hover:bg-[var(--grn-xlight)] hover:text-[var(--grn-dark)]">Liked News</Link>
                    <Link href="/account" onClick={() => setIsMobileNavOpen(false)} className="rounded-lg border border-[var(--brd)] bg-white px-3 py-2 text-sm text-[var(--txt2)] hover:bg-[var(--grn-xlight)] hover:text-[var(--grn-dark)]">My Account</Link>
                    <Link href="/settings" onClick={() => setIsMobileNavOpen(false)} className="rounded-lg border border-[var(--brd)] bg-white px-3 py-2 text-sm text-[var(--txt2)] hover:bg-[var(--grn-xlight)] hover:text-[var(--grn-dark)]">Settings</Link>
                    <button type="button" onClick={handleSignOut} className="rounded-lg border border-[#f4c7c3] bg-[#fff1ef] px-3 py-2 text-left text-sm text-[#b42318]">Sign out</button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-2 sm:flex-row">
                  <Link href="/login" onClick={() => setIsMobileNavOpen(false)} className="flex-1 rounded border border-[var(--brd-dark)] px-4 py-2 text-center text-xs text-[var(--grn)] hover:bg-[var(--grn-xlight)]">Login</Link>
                  <Link href="/signup" onClick={() => setIsMobileNavOpen(false)} className="flex-1 rounded bg-[var(--grn)] px-4 py-2 text-center text-xs text-white hover:bg-[var(--grn-acc)]">Signup</Link>
                </div>
              )}
            </div>
          )}
        </nav>

        {/* ── BREAKING BANNER ── */}
        <div className="flex flex-wrap items-center gap-3 border-b border-[var(--brd)] bg-[var(--grn-xlight)] px-5 py-3 text-sm md:px-12">
          <span className="rounded bg-[var(--grn)] px-3 py-1 text-[10px] uppercase tracking-[0.1em] text-white">Breaking</span>
          <span>
            Cabinet approves FAME III with Rs 12,000 crore outlay -{" "}
            <a href="#" className="font-medium text-[var(--grn)] hover:underline">read the full analysis -&gt;</a>
          </span>
        </div>

        {/* ── TICKER ── */}
        <div className="ticker-shell border-b border-[var(--brd-dark-green)] bg-[var(--blk)] text-white">
          <div className="flex items-center">
            <div className="shrink-0 bg-[var(--grn)] px-4 py-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-white md:px-5">
              News Flash
            </div>
            <div className="ticker-window min-w-0 flex-1 py-3 text-[11px] font-medium uppercase tracking-[0.08em] text-white/90">
              <div className="ticker-track whitespace-nowrap">
                {[0, 1].map((group) => (
                  <div key={group} aria-hidden={group === 1} className="ticker-group">
                    {tickerItems.map((item, index) => (
                      <span key={`${group}-${index}-${item}`} className="inline-flex items-center pr-12">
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

        {/* ── COVER STORY ── */}
        <section className="grid border-b border-[var(--brd)] lg:grid-cols-2">
          <Link
            href={coverStoryHref}
            className="group relative overflow-hidden border-b border-[var(--brd)] bg-white px-6 py-10 transition-colors hover:bg-[var(--grn-xlight)] lg:border-b-0 lg:border-r lg:px-12 lg:py-14"
          >
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_10%_90%,rgba(45,122,31,0.05)_0%,transparent_60%)]" />
            <div className="relative">
              <div className="inline-flex rounded border border-[var(--brd-dark)] bg-[var(--grn-xlight)] px-3 py-1 text-[11px] uppercase tracking-[0.08em] text-[var(--grn-acc)]">
                {coverStory?.tag || resolveCategoryName(coverStory?.category) || coverStoryArticle.tag}
              </div>
              <h1 className="mt-6 leading-[1.12] text-[var(--blk)] transition-colors group-hover:text-[var(--grn)] md:text-[35px]">
                {coverStory?.title ? (
                  coverStory.title
                ) : (
                  <>
                    India&apos;s EV charging grid —{" "}
                    <em className="text-[var(--grn)]">engineered for 50°C summers?</em>{" "}
                    What the heat crisis means for range, safety &amp; grid load
                  </>
                )}
              </h1>
              <p className="mt-8 max-w-2xl text-sm leading-7 text-[var(--txt2)]">
                {coverStory?.excerpt || coverStory?.summary || coverStoryArticle.excerpt}
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-3 text-xs text-[var(--txt3)]">
                <span className="font-medium text-[var(--blk)]">
                  {coverStory ? resolveAuthorName(coverStory.author) : coverStoryArticle.author}
                </span>
                <span className="h-1 w-1 rounded-full bg-[var(--grn-mid)]" />
                <span>{coverStory?.readTime || coverStory?.read_time || coverStoryArticle.readTime}</span>
                <span className="h-1 w-1 rounded-full bg-[var(--grn-mid)]" />
                <span>
                  {coverStory
                    ? formatDate(coverStory.publishedAt || coverStory.published_at || coverStory.createdAt || "")
                    : coverStoryArticle.publishedAt}
                </span>
              </div>
              <div className="mt-6 inline-block rounded border border-[var(--brd-dark)] px-6 py-3 text-sm text-[var(--grn)] transition group-hover:border-[var(--grn)] group-hover:bg-[var(--grn)] group-hover:text-white">
                Read Article →
              </div>
            </div>
          </Link>

          <Link
            href={coverStoryHref}
            className="group relative flex min-h-[240px] items-center justify-center overflow-hidden bg-[var(--grn-xlight)] transition-colors hover:bg-[rgba(45,122,31,0.12)]"
          >
            <div className="absolute inset-0 bg-[linear-gradient(to_right,transparent_39px,rgba(45,122,31,0.06)_40px),linear-gradient(to_bottom,transparent_39px,rgba(45,122,31,0.06)_40px)] bg-[size:40px_40px]" />
            <div className="relative z-10 font-['Bebas_Neue'] text-[96px] tracking-[-0.05em] text-transparent transition-all [-webkit-text-stroke:2px_rgba(45,122,31,0.25)] group-hover:[-webkit-text-stroke:2px_rgba(45,122,31,0.5)] sm:text-[120px] md:text-[160px]">
              EV
            </div>
            <div className="absolute bottom-4 right-4 rounded bg-[var(--grn)] px-4 py-2 text-[11px] uppercase tracking-[0.05em] text-white sm:bottom-6 sm:right-6">
              Cover Story
            </div>
          </Link>
        </section>

        {/* ── HERO CARDS ── */}
        <section className="grid border-b border-[var(--brd)] lg:grid-cols-[2fr_1fr_1fr]">
          {heroCards.map((item, index) => {
            const news = getApiNews(index, item);
            return (
              <Link
                key={item.slug}
                href={news.href}
                className="border-b border-[var(--brd)] px-6 py-8 transition hover:bg-[var(--grn-xlight)] last:border-b-0 lg:border-b-0 lg:border-r lg:last:border-r-0 md:px-9"
              >
                <div className="text-[10px] uppercase tracking-[0.08em] text-[var(--grn)]">{news.tag}</div>
                <h2 className={`mt-3 font-['Instrument_Serif'] text-[var(--blk)] ${news.large ? "text-[28px] leading-[1.2]" : "text-[20px] leading-[1.3]"}`}>
                  {news.title}
                </h2>
                <p className="mt-3 text-sm leading-6 text-[var(--txt2)]">{news.excerpt}</p>
                <p className="mt-3 text-xs text-[var(--txt3)]">{news.meta}</p>
              </Link>
            );
          })}
        </section>

        <div className="grid xl:grid-cols-[minmax(0,1fr)_360px]">
          {/* ── LATEST STORIES ── */}
          <section className="border-b border-[var(--brd)] xl:border-b-0 xl:border-r">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--brd)] px-6 py-5 md:px-12">
              <span className="text-[10px] uppercase tracking-[0.1em] text-[var(--txt2)]">Latest stories</span>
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
                  className="grid gap-5 border-b border-[var(--brd)] px-6 py-7 transition hover:bg-[var(--grn-xlight)] md:grid-cols-[minmax(0,1fr)_120px] md:px-12"
                >
                  <div>
                    <div className="text-[10px] uppercase tracking-[0.08em] text-[var(--grn)]">{news.tag}</div>
                    <h3 className="mt-2 font-['Instrument_Serif'] text-[22px] leading-[1.3] text-[var(--blk)]">{news.title}</h3>
                    <p className="mt-3 text-sm leading-6 text-[var(--txt2)]">{news.excerpt}</p>
                    <div className="mt-4 text-xs text-[var(--txt3)]">{news.meta}</div>
                  </div>
                  <div className="flex h-[80px] w-[96px] items-center justify-center rounded border border-[var(--brd)] bg-[var(--grn-xlight)] font-['Bebas_Neue'] text-4xl text-[var(--grn-dark)] sm:h-[90px] sm:w-[120px]">
                    {story.icon}
                  </div>
                </Link>
              );
            })}
          </section>

          {/* ── SIDEBAR ── */}
          <aside>
            {/* Trending */}
            <div ref={newsletterRef} className="border-b border-[var(--brd)] px-5 py-6">
              <h3 className="border-b border-[var(--brd)] pb-3 text-[10px] uppercase tracking-[0.12em] text-[var(--txt2)]">
                Trending this week
              </h3>
              <div className="mt-4 space-y-3">
                {[
                  ["Tata Curvv EV deliveries begin - 47,000 bookings pending", "12.4k reads - Passenger"],
                  ["V2G in India: Tata Power pilots bidirectional charging in Mumbai", "9.1k reads - Charging"],
                  ["Explained: What the new BIS standards mean for EV charger safety", "7.8k reads - Policy"],
                  ["Reliance's $2B battery gigafactory - progress report", "6.2k reads - Battery"],
                ].map((item, index) => {
                  const trendNews = apiNews[index + heroCards.length + stories.length];
                  const href = `/news/${trendNews?.slug || coverStoryArticle.slug}`;
                  const title = trendNews?.title || item[0];
                  const meta = trendNews?.category ? resolveCategoryName(trendNews.category) : item[1];
                  return (
                    <Link key={item[0]} href={href} className="flex gap-3 rounded p-2 hover:bg-[var(--grn-xlight)]">
                      <div className="w-8 font-['Bebas_Neue'] text-[32px] leading-none text-[var(--grn-light)]">
                        {String(index + 1).padStart(2, "0")}
                      </div>
                      <div>
                        <div className="font-['Instrument_Serif'] text-[15px] leading-[1.35] text-[var(--blk)]">{title}</div>
                        <div className="mt-1 text-xs text-[var(--txt3)]">{meta}</div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Newsletter */}
            <div className="border-b border-[var(--brd)] px-5 py-6">
              <div className="rounded-md border border-[var(--brd)] bg-[var(--grn-xlight)] p-5">
                <h3 className="font-['Instrument_Serif'] text-[22px] leading-[1.25] text-[var(--blk)]">
                  The EV brief, <em className="text-[var(--grn)]">every morning</em>
                </h3>
                <p className="mt-2 text-sm leading-6 text-[var(--txt2)]">
                  One sharp summary of what moved in the EV world. No noise, no ads. 3 minutes.
                </p>
                <input
                  type="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    if (newsletterState !== "idle") setNewsletterState("idle");
                  }}
                  placeholder="your@email.com"
                  disabled={newsletterState === "subscribed"}
                  className={`mt-4 w-full rounded border bg-white px-4 py-2.5 text-sm outline-none ${newsletterState === "error" ? "border-red-500" : "border-[var(--brd-dark)]"
                    }`}
                />
                <button
                  type="button"
                  onClick={() => setNewsletterState(email.includes("@") ? "subscribed" : "error")}
                  className="mt-3 w-full rounded bg-[var(--grn)] px-4 py-2.5 text-sm text-white hover:bg-[var(--grn-acc)]"
                >
                  {newsletterState === "subscribed" ? "You're subscribed!" : "Get the brief →"}
                </button>
              </div>
            </div>

            {/* State Desk */}
            <div className="border-b border-[var(--brd)] px-5 py-6">
              <h3 className="border-b border-[var(--brd)] pb-3 text-[10px] uppercase tracking-[0.12em] text-[var(--txt2)]">
                State Desk
              </h3>
              <div className="space-y-3 pt-4">
                {stateNews.map((item) => (
                  <Link
                    key={item.state}
                    href={`/state-news/${item.slug}`}
                    className="block rounded-2xl border border-[var(--brd)] bg-white p-4 transition hover:-translate-y-0.5 hover:border-[var(--brd-dark)] hover:bg-[var(--grn-xlight)] hover:shadow-[0_14px_28px_rgba(39,80,10,0.08)]"
                  >
                    <div className="text-[10px] uppercase tracking-[0.12em] text-[var(--grn)]">State News</div>
                    <div className="mt-2 font-['Instrument_Serif'] text-[22px] leading-[1.2] text-[var(--blk)]">{item.state}</div>
                    <div className="mt-2 text-xs text-[var(--txt3)]">{item.update}</div>
                  </Link>
                ))}
              </div>
            </div>

            {/* Editor's Picks */}
            <div className="border-b border-[var(--brd)] px-5 py-6">
              <h3 className="border-b border-[var(--brd)] pb-3 text-[10px] uppercase tracking-[0.12em] text-[var(--txt2)]">
                Editor&apos;s picks
              </h3>
              <div className="space-y-3 pt-4">
                {(
                  [
                    ["Global - Insight", "Why China's EV dominance is a warning for India's nascent industry", "Priya Mehta - 16 min read", "G"],
                    ["Technology - Deep Dive", "The BMS arms race: How Indian startups are building better battery management", "Rajan Verma - 13 min read", "T"],
                  ] as const
                ).map((item, index) => {
                  const pickNews = apiNews[index + heroCards.length + stories.length + 4];
                  const href = `/news/${pickNews?.slug || coverStoryArticle.slug}`;
                  const tag = pickNews?.tag || resolveCategoryName(pickNews?.category) || item[0];
                  const title = pickNews?.title || item[1];
                  const meta = pickNews?.author
                    ? `${resolveAuthorName(pickNews.author)}${pickNews.readTime ? ` - ${pickNews.readTime}` : ""}`
                    : item[2];
                  return (
                    <Link key={item[1]} href={href} className="block rounded p-2 hover:bg-[var(--grn-xlight)]">
                      <div className="mb-3 flex h-28 items-center justify-center rounded border border-[var(--brd)] bg-[var(--grn-xlight)] font-['Bebas_Neue'] text-5xl text-[var(--grn-dark)]">
                        {item[3]}
                      </div>
                      <div className="text-[10px] uppercase tracking-[0.07em] text-[var(--grn)]">{tag}</div>
                      <div className="mt-1 font-['Instrument_Serif'] text-[17px] leading-[1.3] text-[var(--blk)]">{title}</div>
                      <div className="mt-1 text-xs text-[var(--txt3)]">{meta}</div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </aside>
        </div>

        {/* ── SALES TRACKER ── */}
        <section className="border-b border-[var(--brd)]">
          <div className="grid border-b border-[var(--brd)] sm:grid-cols-2 lg:grid-cols-5">
            {sales.map((item) => (
              <div
                key={item.brand}
                className="border-b border-[var(--brd)] px-7 py-5 last:border-b-0 lg:border-b-0 lg:border-r lg:last:border-r-0"
              >
                <p className="text-xs uppercase tracking-[0.05em] text-[var(--txt2)]">{item.brand}</p>
                <p className="mt-2 font-['Bebas_Neue'] text-[34px] leading-none text-[var(--blk)]">{item.value}</p>
                <p className={`mt-1 text-xs ${item.up ? "text-[var(--grn)]" : "text-[#c0392b]"}`}>{item.change}</p>
              </div>
            ))}
          </div>
        </section>

      </main>

      <Footer />

      <style jsx global>{`
        .ticker-shell { position: relative; }
        .ticker-window {
          overflow: hidden;
          mask-image: linear-gradient(to right, transparent 0, black 5%, black 95%, transparent 100%);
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
          0%   { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </>
  );
}

export default Home;
