import Footer from "@/app/Component/Footer";
import Navbar from "@/app/Component/Navbar";
import { connectDB } from "@/server/config/db";
import News from "@/server/model/NewsModel/news.model";
import Link from "next/link";

type SearchPageProps = {
  searchParams?: Promise<{ q?: string }> | { q?: string };
};

type NewsResult = {
  _id: string;
  slug?: string;
  title?: string;
  description?: string;
  category?: Array<{ name?: string }> | string;
  tags?: string[];
  image?: string;
  publishedAt?: string;
  createdAt?: string;
};

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function getCategoryLabel(category: NewsResult["category"]) {
  if (Array.isArray(category)) {
    return category.map((item) => item?.name).filter(Boolean).join(", ");
  }

  return category || "EV News";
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

async function getSearchResults(query: string) {
  if (query.trim().length < 2) return [];

  await connectDB();

  const regex = new RegExp(escapeRegex(query.trim()), "i");

  return await News.find({
    status: "published",
    $or: [
      { title: regex },
      { description: regex },
      { content: regex },
      { tags: regex },
      { "category.name": regex },
      { "author.authorname": regex },
    ],
  })
    .select("title slug description category tags image publishedAt createdAt")
    .sort({ publishedAt: -1, createdAt: -1 })
    .limit(50)
    .lean<NewsResult[]>();
}

 async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams;
  const query = params?.q?.trim() || "";
  const results = await getSearchResults(query);

  return (
    <>
      <main className="min-h-screen bg-[var(--wh)] text-[var(--txt)]">
        <Navbar />

        <section className="border-b border-[var(--brd)] bg-white px-5 py-10 sm:px-8 md:px-12">
          <div className="mx-auto max-w-6xl">
            <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#5a9e2f]">Search</div>
            <h1 className="mt-4 font-['Instrument_Serif'] text-[40px] leading-tight text-[#111111] sm:text-[54px]">
              {query ? `Results for "${query}"` : "Search EV Times"}
            </h1>
            <form action="/search" className="mt-6 flex max-w-2xl gap-2">
              <input
                type="search"
                name="q"
                defaultValue={query}
                placeholder="Search news, brands, policy, charging..."
                className="min-w-0 flex-1 rounded border border-[#dfe8d7] bg-[#f8fbf4] px-4 py-3 text-sm outline-none focus:border-[#5a9e2f]"
              />
              <button type="submit" className="rounded bg-[#5a9e2f] px-5 py-3 text-sm font-semibold text-white hover:bg-[#4a8b24]">
                Search
              </button>
            </form>
            <p className="mt-3 text-sm text-[#55584f]">
              {query ? `${results.length} result${results.length === 1 ? "" : "s"} found` : "Type anything to search published news."}
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-8 sm:px-8 md:px-12">
          {query && results.length === 0 ? (
            <div className="rounded border border-[#e5eadf] bg-white p-8">
              <h2 className="text-xl font-semibold text-[#111111]">No matching news found.</h2>
              <p className="mt-2 text-sm leading-6 text-[#55584f]">Try another keyword like Tata, battery, charging, policy, or market.</p>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {results.map((item) => {
                const href = item.slug ? `/news/${item.slug}` : "/";
                const meta = formatDate(item.publishedAt || item.createdAt);
                const category = getCategoryLabel(item.category);

                return (
                  <Link key={item._id} href={href} className="group overflow-hidden rounded border border-[#e1e8dc] bg-white transition hover:-translate-y-0.5 hover:border-[#b7d0aa] hover:shadow-[0_18px_36px_rgba(40,72,32,0.1)]">
                    {item.image ? (
                      <img src={item.image} alt={item.title || "News image"} className="h-44 w-full object-cover" />
                    ) : (
                      <div className="flex h-44 items-center justify-center bg-[#edf8e3] font-['Bebas_Neue'] text-6xl text-[#5a9e2f]">EV</div>
                    )}
                    <div className="p-5">
                      <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#5a9e2f]">{category}</div>
                      <h2 className="mt-3 font-['Instrument_Serif'] text-[24px] leading-[1.22] text-[#111111] group-hover:text-[#4a7030]">
                        {item.title || "Untitled news"}
                      </h2>
                      <p className="mt-3 line-clamp-3 text-sm leading-6 text-[#5c6256]">{item.description || "Read the full story on EVTimes."}</p>
                      {meta && <p className="mt-4 text-xs text-[#8a9284]">{meta}</p>}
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
export default SearchPage;
