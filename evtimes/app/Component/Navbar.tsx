"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore, useCallback } from "react";
import { usePathname, useRouter } from "next/navigation";
import { navLinks } from "../lib/deskLandingData";
import { fetchCategoryNavLinks } from "../lib/navUtils";
import { clearSessionUser, getSessionUser, subscribeToSessionChange } from "../lib/mockAuth";
import BackButton from "./BackButton";

type SessionUser = {
  name: string;
  email: string;
};

type SearchResult = {
  slug: string;
  title: string;
  excerpt?: string;
  summary?: string;
  tag?: string;
  category?: string;
};

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [navigationLinks, setNavigationLinks] = useState(navLinks);
  const showBackButton =
    pathname.startsWith("/news/") ||
    pathname === "/likes" ||
    pathname === "/favourite";

  // ── Search state ──
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState(false);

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
      const links = await fetchCategoryNavLinks();
      if (!ignore) {
        setNavigationLinks(links);
      }
    }

    loadCategories();

    return () => {
      ignore = true;
    };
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

  return (
    <nav className="sticky top-0 z-50 border-b border-[var(--brd)] bg-white/95 px-4 py-4 backdrop-blur md:px-12">
      <div className="flex items-center justify-between gap-3 sm:gap-6 md:grid md:grid-cols-[auto_1fr_auto] md:items-center">

        {/* Logo */}
        <div className="flex items-center gap-3">
          {showBackButton && (
            <BackButton
              iconOnly
              className="h-9 w-9 p-0"
            />
          )}
          <Link href="/" className="font-['Bebas_Neue'] text-[28px] tracking-[0.06em] text-[var(--blk)] md:text-[30px]">
            EV<span className="text-[var(--grn)]">TIMES</span>
          </Link>
        </div>

        {/* Desktop nav links */}
        <div className="hidden justify-center md:flex">
          <ul className="flex gap-8">
            {navigationLinks.map((item) => (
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
                                        {item.tag || item.category}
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
                className="rounded-lg border border-[var(--brd)] bg-[var(--gry)] px-3 py-2 text-xs font-medium uppercase tracking-[0.05em] text-[var(--txt2)] hover:bg-[var(--grn-xlight)] hover:text-[var(--grn-dark)]"
              >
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
  );
}
