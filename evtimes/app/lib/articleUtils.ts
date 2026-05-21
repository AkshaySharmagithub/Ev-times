export function resolveCategoryName(category: unknown): string {
  if (typeof category === "string") return category.trim();
  if (Array.isArray(category)) {
    return category.map((c) => resolveCategoryName(c)).filter(Boolean).join(" — ");
  }
  if (category && typeof category === "object") {
    const c = category as Record<string, unknown>;
    return String(c.name || c.title || "").trim();
  }
  return "";
}

function isObjectId(value: string) {
  return /^[a-f0-9]{24}$/i.test(value);
}

export function resolveAuthorName(author: unknown): string {
  if (typeof author === "string") {
    const value = author.trim();
    if (!value || isObjectId(value)) return "EVTimes Editorial";
    return value;
  }
  if (author && typeof author === "object") {
    const a = author as Record<string, unknown>;
    const value = String(
      a.authorname || a.name || a.displayName || a.email || ""
    ).trim();
    if (!value || isObjectId(value)) return "EVTimes Editorial";
    return value;
  }
  return "EVTimes Editorial";
}

export function formatArticleDate(raw: unknown): string {
  if (!raw) return "";
  const d = new Date(String(raw));
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function resolveReadTime(article: {
  readTime?: unknown;
  meta?: unknown;
}): string {
  if (typeof article.readTime === "string" && article.readTime.trim()) {
    return article.readTime.trim();
  }
  if (typeof article.meta === "string" && article.meta.trim()) {
    return article.meta.trim();
  }
  if (article.meta && typeof article.meta === "object") {
    const m = article.meta as Record<string, unknown>;
    const value = m.readTime || m.duration;
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return "";
}
