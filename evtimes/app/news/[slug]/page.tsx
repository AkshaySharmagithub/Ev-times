import { notFound } from "next/navigation";

import {
  getHomepageArticleBySlug,
  homepageArticles,
} from "@/app/lib/homepageArticles";

import { connectDB } from "@/server/config/db";

import { getSingleNewsHandler } from "@/server/controller/news.controller/news.controller";
import { fetchAllComments } from "@/server/controller/comment.controller/comment.controller";

import CommentSection from "@/app/Component/CommentSection";
import NewsEngagementActions from "@/app/Component/NewsEngagementActions";
import Navbar from "@/app/Component/Navbar";
import Footer from "@/app/Component/Footer";
import SideBanner from "@/app/Component/SideBanner";
import {
  formatArticleDate,
  resolveAuthorName,
  resolveCategoryName,
  resolveReadTime,
} from "@/app/lib/articleUtils";

export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return homepageArticles.map((article) => ({
    slug: article.slug,
  }));
}

function getParagraphs(content: unknown) {
  if (Array.isArray(content)) {
    return content.filter(
      (item): item is string =>
        typeof item === "string" && item.trim().length > 0
    );
  }

  if (typeof content === "string") {
    return content
      .split(/\r?\n\r?\n|\r?\n/)
      .map((paragraph) => paragraph.trim())
      .filter(Boolean);
  }

  return [];
}

async function getApiArticle(slug: string) {
  try {
    await connectDB();
    const news = await getSingleNewsHandler(slug);
    return JSON.parse(JSON.stringify(news));
  } catch {
    return null;
  }
}

async function getArticleComments(newsId: string) {
  if (!newsId) return [];
  try {
    await connectDB();
    const commentsFetcher = fetchAllComments as unknown as (
      newsId: string
    ) => Promise<unknown>;
    const comments = await commentsFetcher(newsId);
    return JSON.parse(JSON.stringify(comments));
  } catch {
    return [];
  }
}

export default async function NewsArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const article =
    (await getApiArticle(slug)) || getHomepageArticleBySlug(slug);

  if (!article) notFound();

  const comments = article._id ? await getArticleComments(article._id) : [];

  const paragraphs = getParagraphs(article.content);
  const authorName = resolveAuthorName(article.author);
  const excerpt = article.description || article.excerpt;
  const categoryLabel =
    article.tag || resolveCategoryName(article.category) || "EV NEWS";
  const readTime = resolveReadTime(article);
  const publishedAt = article.publishedAt || article.createdAt;
  const formattedDate = formatArticleDate(publishedAt);
  const image = article.image || article.coverImage;
  const articleSlug = article.slug || slug;

  const initialParagraphs = paragraphs.slice(0, 4);
  const remainingParagraphs = paragraphs.slice(4);

  return (
    <div className="min-h-screen bg-[var(--wh)] text-[var(--txt)]">
      <Navbar />
      <SideBanner position="left" />
      <SideBanner position="right" />

      <main>
        <article>
          <header className="bg-white">
            <div className="mx-auto max-w-3xl px-5 py-12 sm:px-8 sm:py-16">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-[#edf8e3] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#4a7030]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#5a9e2f]" />
                {categoryLabel}
              </div>

              <h1 className="font-['Instrument_Serif',_'Georgia',_serif] text-[clamp(1.75rem,4vw,2.65rem)] font-bold leading-[1.18] tracking-[-0.02em] text-[var(--blk)]">
                {article.title}
              </h1>

              {excerpt && (
                <p className="mt-5 text-[19px] leading-[1.75] text-[#4a4a42] font-['Georgia',_serif]">
                  {excerpt}
                </p>
              )}

              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#f0f0ea] pt-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#5a9e2f] text-sm font-bold text-white">
                    {authorName.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-[14px] font-semibold text-[#111111]">
                      {authorName}
                    </p>
                    <div className="flex items-center gap-2 text-[13px] text-[#888880]">
                      {formattedDate && <span>{formattedDate}</span>}
                      {formattedDate && readTime && <span>·</span>}
                      {readTime && <span>{readTime}</span>}
                    </div>
                  </div>
                </div>

                <NewsEngagementActions
                  article={{
                    _id: article._id || "",
                    title: article.title,
                    slug: articleSlug,
                    description: excerpt,
                    category: categoryLabel,
                    image,
                    publishedAt,
                    createdAt: article.createdAt,
                  }}
                  // inline
                />
              </div>
            </div>
          </header>

          {image && (
            <div className="bg-white">
              <div className="mx-auto max-w-3xl px-5 pb-8 sm:px-8">
                <div className="relative overflow-hidden rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.09)]">
                  <img
                    src={image}
                    alt={article.title || "News cover"}
                    className="h-[220px] w-full object-cover transition duration-500 hover:scale-[1.02] sm:h-[280px] lg:h-[320px]"
                  />
                  <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-black/30 to-transparent" />
                </div>
                <p className="mt-3 text-center text-[12px] italic tracking-wide text-[#aaaaaa]">
                  {categoryLabel} — EVTimes
                </p>
              </div>
            </div>
          )}

          <div className="bg-white">
            <div className="mx-auto max-w-3xl px-5 py-12 sm:px-8">
              {paragraphs.length > 0 ? (
                <div className="space-y-6">
                  {initialParagraphs.map((para, idx) => (
                    <p
                      key={idx}
                      className="text-[18px] leading-[1.9] text-[#222220] font-['Georgia',_'Times_New_Roman',_serif] tracking-[0.003em]"
                      style={{ textAlign: "justify" }}
                    >
                      {para}
                    </p>
                  ))}

                  {remainingParagraphs.length > 0 && (
                    <>
                      <input type="checkbox" id="show-more" className="peer hidden" />
                      <div className="hidden space-y-6 peer-checked:block">
                        {remainingParagraphs.map((para, idx) => (
                          <p
                            key={idx}
                            className="text-[18px] leading-[1.9] text-[#222220] font-['Georgia',_'Times_New_Roman',_serif] tracking-[0.003em]"
                            style={{ textAlign: "justify" }}
                          >
                            {para}
                          </p>
                        ))}
                      </div>
                      <div className="flex justify-center pt-4">
                        <label
                          htmlFor="show-more"
                          className="cursor-pointer rounded-full border border-[#dfe8d7] bg-[#f5faef] px-6 py-3 text-sm font-semibold text-[#4a7030] transition-all duration-300 hover:scale-[1.02] hover:bg-[#ebf6e0] peer-checked:hidden"
                        >
                          Show More
                        </label>
                        <label
                          htmlFor="show-more"
                          className="hidden cursor-pointer rounded-full border border-[#e6dede] bg-[#faf6f6] px-6 py-3 text-sm font-semibold text-[#6d4d4d] transition-all duration-300 hover:scale-[1.02] hover:bg-[#f5eded] peer-checked:inline-flex"
                        >
                          Show Less
                        </label>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <p className="text-[17px] leading-[1.8] text-[#555550] italic">
                  Content is not available for this article.
                </p>
              )}
            </div>
          </div>
        </article>

        <section id="comments" className="bg-white py-14">
          <div className="mx-auto max-w-3xl px-5 sm:px-8">
            <input type="checkbox" id="show-comments" className="peer hidden" />
            <div className="flex justify-center pt-8">
              <label
                htmlFor="show-comments"
                className="peer-checked:hidden inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#dfe8d7] bg-[#f5faef] px-6 py-3 text-sm font-semibold text-[#4a7030] transition-all duration-300 hover:bg-[#ebf6e0]"
              >
                Read Comments
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M6 9L12 15L18 9"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </label>
              <label
                htmlFor="show-comments"
                className="hidden peer-checked:inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#e6dede] bg-[#faf6f6] px-6 py-3 text-sm font-semibold text-[#6d4d4d] transition-all duration-300 hover:bg-[#f5eded]"
              >
                Hide Comments
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M18 15L12 9L6 15"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </label>
            </div>
            <div className="hidden peer-checked:block pt-10">
              {article._id ? (
                <CommentSection
                  initialComments={comments}
                  newsId={article._id}
                />
              ) : null}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
