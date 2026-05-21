import { navLinks, type NavLinkItem } from "./deskLandingData";

export type { NavLinkItem };

const ROUTES: Record<string, string> = {
  vehicle: "/vehicle",
  vehicles: "/vehicle",
  charging: "/charging",
  policy: "/policy",
  policies: "/policy",
  "battery tech": "/battery-tech",
  "battery-tech": "/battery-tech",
  startups: "/startups",
  startup: "/startups",
  market: "/market",
};

export function getCategoryHref(name: string) {
  const normalized = name.trim().toLowerCase();
  return ROUTES[normalized] || `/search?q=${encodeURIComponent(name)}`;
}

export function sortNavLinks(links: NavLinkItem[]) {
  const order = ["vehicles", "charging", "policy", "battery tech", "startups", "market"];

  return [...links].sort((a, b) => {
    const aIndex = order.indexOf(a.label.trim().toLowerCase());
    const bIndex = order.indexOf(b.label.trim().toLowerCase());
    if (aIndex === -1 && bIndex === -1) return a.label.localeCompare(b.label);
    if (aIndex === -1) return 1;
    if (bIndex === -1) return -1;
    return aIndex - bIndex;
  });
}

const fallbackIcons = Object.fromEntries(
  navLinks.map((link) => [link.label.trim().toLowerCase(), link.icon || ""])
);

export function mapCategoriesToNavLinks(
  categories: Array<{ name?: string; icon?: string }>
): NavLinkItem[] {
  return categories
    .map((category) => {
      const label = category.name?.trim();
      if (!label || label.toLowerCase() === "ev") return null;
      const key = label.toLowerCase();
      return {
        label,
        href: getCategoryHref(label),
        icon: category.icon || fallbackIcons[key] || "",
      };
    })
    .filter(Boolean) as NavLinkItem[];
}

export async function fetchCategoryNavLinks(): Promise<NavLinkItem[]> {
  try {
    const response = await fetch("/api/admin/Categories", { 
      cache: "no-store",
      headers: { "Content-Type": "application/json" }
    });
    
    if (!response.ok) {
      console.error("Categories API failed:", response.status);
      return navLinks;
    }
    
    const payload = await response.json();
    const categories = Array.isArray(payload?.data) ? payload.data : [];
    
    if (categories.length === 0) return navLinks;
    
    const links: NavLinkItem[] = categories
      .filter((cat: { name?: string }) => {
        const name = cat?.name?.trim();
        return name && name.toLowerCase() !== "ev";
      })
      .map((cat: { name: string; icon?: string }) => ({
        label: cat.name.trim(),
        href: getCategoryHref(cat.name.trim()),
        icon: cat.icon || "",
      }));

    return links.length > 0 ? sortNavLinks(links) : navLinks;
  } catch (err) {
    console.error("fetchCategoryNavLinks error:", err);
    return navLinks;
  }
}