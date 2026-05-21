"use client";

import Link from "next/link";
import { homepageArticles } from "@/app/lib/homepageArticles";

export default function RelatedNews({ currentSlug }: { currentSlug: string }) {
  // Get 4 articles excluding the current one
  const related = homepageArticles
    .filter((a) => a.slug !== currentSlug)
    .sort(() => Math.random() - 0.5)
    .slice(0, 4);

  return (
    <section className="border-t border-[#f0f0ea] bg-[#f9faf7] py-16">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mb-10 flex items-center justify-between">
          <h2 className="font-['Bebas_Neue'] text-[32px] tracking-[0.05em] text-[#111111]">
            More <span className="text-[#5a9e2f]">News</span> For You
          </h2>
          <Link 
            href="/" 
            className="text-xs font-bold uppercase tracking-widest text-[#5a9e2f] hover:underline"
          >
            View All →
          </Link>
        </div>
        
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {related.map((article) => (
            <Link
              key={article.slug}
              href={`/news/${article.slug}`}
              className="group flex flex-col"
            >
              <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-white shadow-sm transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-md">
                <div className="flex h-full items-center justify-center bg-[#f0f4eb] font-['Bebas_Neue'] text-5xl text-[#5a9e2f]/10">
                  EV
                </div>
                <div className="absolute top-3 left-3 rounded bg-white/90 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-[#5a9e2f] backdrop-blur-sm">
                  {article.tag.split(' - ')[0]}
                </div>
              </div>
              <h3 className="mt-4 font-['Merriweather',_serif] text-[17px] font-bold leading-[1.5] text-[#111111] transition-colors group-hover:text-[#5a9e2f]">
                {article.title}
              </h3>
              <div className="mt-3 flex items-center gap-2 text-[11px] font-medium text-[#888880]">
                <span>{article.author}</span>
                <span className="h-1 w-1 rounded-full bg-[#cbd5e1]" />
                <span>{article.readTime}</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
