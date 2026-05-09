import Link from "next/link";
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

function getAuthorName(author: unknown) {
  if (typeof author === "string" && author.trim()) {
    return author;
  }

  if (author && typeof author === "object") {
    const value = author as { name?: string; email?: string };
    return value.name || value.email || "EVTimes";
  }

  return "EVTimes";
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
  const comments = await getArticleComments(article._id);

  const paragraphs = getParagraphs(article.content);

  const authorName = getAuthorName(article.author);

  const excerpt = article.description || article.excerpt;

  const readTime = article.readTime || article.meta;

  const publishedAt = article.publishedAt || article.createdAt;

  const image = article.image || article.coverImage;
  const initialParagraphs = paragraphs.slice(0, 4);
  const remainingParagraphs = paragraphs.slice(4);
  return (
    <main className="min-h-screen bg-[#f5f5f0] text-[#111111]">
      <header className="sticky top-0 z-50 border-b border-[#ecece5] bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[68px] w-full w-full items-center justify-between px-5 sm:px-8">
          <Link
            href="/"
            className="font-['Bebas_Neue'] text-[32px] tracking-[0.08em]"
          >
            EV<span className="text-[#5a9e2f]">TIMES</span>
          </Link>

          <Link
            href="/"
            className="group flex items-center gap-2 rounded-full border border-[#dde6d8] bg-white px-4 py-2 text-sm font-medium text-[#4a7030] shadow-sm transition-all duration-300 hover:bg-[#f2f9ec]"
          >
            <svg
              className="transition-transform duration-300 group-hover:-translate-x-1"
              width="15"
              height="15"
              viewBox="0 0 16 16"
              fill="none">
              <path
                d="M10 12L6 8l4-4"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round" />
            </svg>
            Back to Home
          </Link>
        </div>
      </header>
      <div className="bg-white">
        <div className="mx-auto max-w-4xl px-5 py-12 sm:px-8 sm:py-16">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-[#edf8e3] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#4a7030]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#5a9e2f]" />
            {article.tag || article.category || "EV NEWS"}
          </div>
          <h1 className="font-['Merriweather',_'Georgia',_serif] text-[36px] font-black leading-[1.22] tracking-[-0.01em] text-[#111111] sm:text-[20px] lg:text-[30px]">
            {article.title}
          </h1>
          {excerpt && (
            <p className="mt-5 text-[19px] leading-[1.75] text-[#4a4a42] font-['Georgia',_serif]">
              {excerpt}
            </p>
          )}
          <div className="mt-8 flex flex-wrap items-center gap-4 pt-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#5a9e2f] text-sm font-bold text-white">
                {authorName.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="text-[14px] font-semibold text-[#111111]">
                  {authorName}
                </p>
                <div className="flex items-center gap-2 text-[13px] text-[#888880]">
                  {publishedAt && (
                    <span>
                      {new Date(publishedAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </span>
                  )}
                  {publishedAt && readTime && <span>·</span>}
                  {readTime && <span>{readTime}</span>}
                </div>
              </div>
            </div>
          </div>
          {article._id && (
            <NewsEngagementActions
              article={{
                _id: article._id,
                title: article.title,
                slug: article.slug || slug,
                description: excerpt,
                category: article.category || article.tag,
                image,
                publishedAt,
                createdAt: article.createdAt,
              }}
            />
          )}
        </div>
      </div>
      {image && (
        <div className="bg-white">
          <div className="mx-auto max-w-3xl px-5 pb-8 sm:px-8">
            <div className="relative overflow-hidden rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.09)]">
              <img
                src={image}
                alt={article.title || "News cover"}
                className="h-[200px] w-full object-cover transition duration-500 hover:scale-[1.02] sm:h-[270px] lg:h-[240px]" />
              <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-black/30 to-transparent" />
            </div>
            <p className="mt-3 text-center text-[12px] italic tracking-wide text-[#aaaaaa]">
              {article.tag || article.category || "EV NEWS"} — EVTimes
            </p>
          </div>
        </div>
      )}
      <article className="bg-white">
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
                  <input
                    type="checkbox"
                    id="show-more"
                    className="peer hidden" />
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
                      className="cursor-pointer rounded-full border border-[#dfe8d7] bg-[#f5faef] px-6 py-3 text-sm font-semibold text-[#4a7030] transition-all duration-300 hover:scale-[1.02] hover:bg-[#ebf6e0] peer-checked:hidden">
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
      </article>
      <section
        id="comments"
        className="bg-white py-14">
        <div className="mx-auto max-w-3xl px-5 sm:px-8">
          <input
            type="checkbox"
            id="show-comments"
            className="peer hidden"/>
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
                  strokeLinejoin="round"/>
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
            <div className="mb-6 border-b border-[#f0f0ea] pb-5"></div>
            <CommentSection
              initialComments={comments}
              newsId={article._id}
            />
          </div>
        </div>
      </section>
    </main>
  );
}
