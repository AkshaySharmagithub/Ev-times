import Image from "next/image";
import Link from "next/link";

import Footer from "@/app/Component/Footer";
import Navbar from "@/app/Component/Navbar";
import { connectDB } from "@/server/config/db";
import News from "@/server/model/NewsModel/news.model";

type CategoryNewsItem = {
  _id: string;
  title?: string;
  slug?: string;
  description?: string;
  category?: Array<{ name?: string }>;
  image?: string;
  author?: { authorname?: string };
  publishedAt?: string;
  createdAt?: string;
};

type CategoryNewsPageProps = {
  categoryName: string;
  title?: string;
  subtitle?: string;
};

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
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

function getCategoryLabel(item: CategoryNewsItem, fallback: string) {
  const label = item.category?.map((category) => category?.name).filter(Boolean).join(", ");
  return label || fallback;
}

async function getCategoryNews(categoryName: string) {
  await connectDB();

  const categoryRegex = new RegExp(`^${escapeRegex(categoryName)}$`, "i");

  return await News.find({
    status: "published",
    $or: [
      { "category.name": categoryRegex },
      { "category": categoryRegex }
    ]
  })
    .select("title slug description category image author publishedAt createdAt")
    .sort({ publishedAt: -1, createdAt: -1 })
    .limit(6)
    .lean<CategoryNewsItem[]>();
}

async function CategoryNewsPage({
  categoryName,
  title = `${categoryName} News`,
  subtitle = `Latest published EV stories from the ${categoryName} desk.`,
}: CategoryNewsPageProps) {
  const news = await getCategoryNews(categoryName);
  const leadStory = news[0];
  const latestStories = news.slice(leadStory ? 1 : 0);

  return (
    <>
      <main className="min-h-screen bg-[linear-gradient(180deg,#ffffff_0%,#f3f9eb_48%,#eef6e3_100%)] text-[var(--txt)]">
        <Navbar />

        <section className="border-b border-[var(--brd)] px-4 py-10 sm:px-6 md:px-12 md:py-14">
          <div className="mx-auto w-full max-w-[1600px]">
            {leadStory ? (
              <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr] xl:gap-12 items-center">
                {/* Left/First Column: Lead story image */}
                <Link
                  href={`/news/${leadStory.slug}`}
                  className="group relative block aspect-[16/10] w-full overflow-hidden rounded-[22px] border border-[var(--brd)] bg-[var(--grn-xlight)] shadow-sm hover:shadow-md transition-all duration-300"
                >
                  {leadStory.image ? (
                    <Image
                      src={leadStory.image}
                      alt={leadStory.title || "Lead story image"}
                      fill
                      unoptimized
                      priority
                      className="object-cover transition duration-75 group-hover:scale-[1.01]"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center font-['Bebas_Neue'] text-8xl text-[var(--grn)]">
                      EV
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </Link>

                {/* Right/Second Column: Text and CTA details */}
                <div>
                  <p className="text-[11px] uppercase tracking-[0.16em] text-[var(--grn)] font-semibold">
                    {categoryName} Desk
                  </p>
                  <h1 className="mt-4 font-['Instrument_Serif'] text-[36px] font-normal leading-[1.1] text-[var(--blk)] sm:text-[48px] md:text-[54px] lg:text-[58px]">
                    <Link
                      href={`/news/${leadStory.slug}`}
                      className="hover:text-[var(--grn)] transition-colors duration-200"
                    >
                      {leadStory.title}
                    </Link>
                  </h1>
                  <p className="mt-5 text-base leading-8 text-[var(--txt2)] sm:text-lg">
                    {leadStory.description}
                  </p>
                  <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-[var(--txt3)]">
                    {leadStory.author?.authorname && (
                      <span className="font-medium text-[var(--blk)]">
                        {leadStory.author.authorname}
                      </span>
                    )}
                    {leadStory.author?.authorname && (
                      <span className="h-1.5 w-1.5 rounded-full bg-[var(--grn-mid)]" />
                    )}
                    <span>{formatDate(leadStory.publishedAt || leadStory.createdAt)}</span>
                  </div>
                  <div className="mt-8">
                    <Link
                      href={`/news/${leadStory.slug}`}
                      className="inline-flex rounded bg-[var(--grn)] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[var(--grn-acc)] shadow-md hover:shadow-lg"
                    >
                      Read top story
                    </Link>
                  </div>
                </div>
              </div>
            ) : (
              <div className="max-w-4xl">
                <p className="text-[11px] uppercase tracking-[0.16em] text-[var(--grn)]">
                  {categoryName} Desk
                </p>
                <h1 className="mt-4 font-['Instrument_Serif'] text-[36px] font-normal leading-[1.02] text-[var(--blk)] sm:text-[48px] md:text-[62px]">
                  {title}
                </h1>
                <p className="mt-5 text-base leading-8 text-[var(--txt2)] sm:text-lg">
                  {subtitle}
                </p>
              </div>
            )}
          </div>
        </section>

        <section className="mx-auto w-full max-w-[1600px] px-4 py-10 sm:px-6 md:px-12 md:pb-14">
          <div className="flex items-center justify-between gap-4 border-b border-[var(--brd)] pb-4">
            <h2 className="font-['Bebas_Neue'] text-[32px] tracking-[0.04em] text-[var(--blk)]">
              Latest From {categoryName} Desk
            </h2>
            <span className="text-[10px] uppercase tracking-[0.12em] text-[var(--txt3)]">
              From Database
            </span>
          </div>

          {news.length === 0 ? (
            <div className="mt-6 rounded-[22px] border border-[var(--brd)] bg-white px-6 py-8">
              <h3 className="font-['Instrument_Serif'] text-[30px] text-[var(--blk)]">
                No published news found
              </h3>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-[var(--txt2)]">
                Add a published post with category &ldquo;{categoryName}&rdquo; from the dashboard, then it will appear here automatically.
              </p>
            </div>
          ) : (
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
              {latestStories.map((item) => {
                const href = item.slug ? `/news/${item.slug}` : "/";
                const date = formatDate(item.publishedAt || item.createdAt);

                return (
                  <Link
                    key={item._id}
                    href={href}
                    className="group overflow-hidden rounded-[22px] border border-[var(--brd)] bg-white transition hover:-translate-y-1 hover:shadow-[0_18px_36px_rgba(39,80,10,0.08)]"
                  >
                    <div className="relative h-48 bg-[var(--grn-xlight)]">
                      {item.image ? (
                        <Image
                          src={item.image}
                          alt={item.title || "News image"}
                          fill
                          unoptimized
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1536px) 33vw, 25vw"
                          className="object-cover transition group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center font-['Bebas_Neue'] text-6xl text-[var(--grn)]">
                          EV
                        </div>
                      )}
                    </div>
                    <div className="p-5">
                      <p className="text-[10px] uppercase tracking-[0.14em] text-[var(--grn)]">
                        {getCategoryLabel(item, categoryName)}
                      </p>
                      <h3 className="mt-3 font-['Instrument_Serif'] text-[28px] leading-[1.08] text-[var(--blk)] group-hover:text-[var(--grn)]">
                        {item.title || "Untitled news"}
                      </h3>
                      <p className="mt-4 line-clamp-3 text-sm leading-7 text-[var(--txt2)]">
                        {item.description || "Read the full story on EVTimes."}
                      </p>
                      {date && <p className="mt-4 text-xs text-[var(--txt3)]">{date}</p>}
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

export default CategoryNewsPage;
