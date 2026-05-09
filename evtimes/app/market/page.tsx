import Link from "next/link";

const leadStory = {
  eyebrow: "Market Desk",
  title: "India's EV market story is now being shaped by product fit, trust, and price discipline",
  summary:
    "The next phase of growth looks less like a hype cycle and more like a sorting of which brands, categories, and business models can scale sustainably.",
};

const spotlightStories = [
  {
    title: "Why the market is rewarding brands with consistency more than novelty",
    excerpt:
      "Reliable delivery, service follow-through, and clear positioning are building stronger momentum than splashy launches.",
    meta: "Demand View",
  },
  {
    title: "Two-wheelers continue to offer the clearest reading of mass EV adoption",
    excerpt:
      "Volume patterns in scooters still reveal more about broad EV demand than premium launches do.",
    meta: "Sales Watch",
  },
  {
    title: "Fleet demand remains one of the sharpest tests of EV economics",
    excerpt:
      "Commercial buyers continue exposing where ownership savings and uptime claims truly hold up.",
    meta: "Fleet Market",
  },
];

const latestMarketStories = [
  {
    category: "Sales Watch",
    title: "Demand is becoming more concentrated around brands with stronger service perception",
    excerpt:
      "Customers appear more willing to choose dependability over speculative feature advantages.",
    author: "Nitin Suri",
    meta: "5 min read",
    badge: "01",
  },
  {
    category: "Pricing",
    title: "Discounting pressure is forcing brands to rethink EV launch positioning",
    excerpt:
      "Sharper pricing strategy is becoming essential as competition builds across key segments.",
    author: "Ayesha Khan",
    meta: "4 min read",
    badge: "02",
  },
  {
    category: "Fleet Market",
    title: "Commercial EV adoption is revealing which ownership claims actually survive daily use",
    excerpt:
      "Fleet behaviour continues to provide one of the strongest reality checks for market narratives.",
    author: "Parth Modi",
    meta: "6 min read",
    badge: "03",
  },
  {
    category: "Brand Strategy",
    title: "Showroom confidence is increasingly tied to product mix and network support",
    excerpt:
      "Brands with clearer lineup strategy are seeing more stable sales conversations with buyers.",
    author: "Lavanya Iyer",
    meta: "5 min read",
    badge: "04",
  },
];

const editorNotes = [
  "Product fit is now separating steady sellers from short-lived spikes in attention.",
  "Price positioning and after-sales confidence are central to current demand momentum.",
  "Fleet and two-wheeler data still reveal the strongest signals in the wider EV market.",
];

export default function MarketPage() {
  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,#ffffff_0%,#f3f9eb_48%,#eef6e3_100%)] text-[var(--txt)]">
      <nav className="sticky top-0 z-50 border-b border-[var(--brd)] bg-white/95 px-4 py-4 backdrop-blur sm:px-6 md:px-12">
        <div className="flex w-full items-center justify-between gap-4">
          <Link
            href="/"
            className="font-['Bebas_Neue'] text-[28px] tracking-[0.06em] text-[var(--blk)]"
          >
            EV<span className="text-[var(--grn)]">TIMES</span>
          </Link>
          <Link href="/" className="text-[var(--grn)] transition hover:underline">
            Back to home
          </Link>
        </div>
      </nav>

      <section className="border-b border-[var(--brd)] px-4 py-10 sm:px-6 md:px-12 md:py-14">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.35fr)_360px] lg:items-end">
          <div>
            <p className="text-[11px] uppercase tracking-[0.16em] text-[var(--grn)]">
              {leadStory.eyebrow}
            </p>
            <h1 className="mt-4 max-w-4xl font-['Instrument_Serif'] text-[36px] font-normal leading-[1.02] text-[var(--blk)] sm:text-[48px] md:text-[62px]">
              {leadStory.title}
            </h1>
            <p className="mt-5 max-w-3xl text-base leading-8 text-[var(--txt2)] sm:text-lg">
              {leadStory.summary}
            </p>
          </div>
        </div>
      </section>

      <section className="border-b border-[var(--brd)] px-4 py-10 sm:px-6 md:px-12">
        <div className="mt-2 grid gap-8 lg:grid-cols-3">
          {spotlightStories.map((story, index) => (
            <article
              key={story.title}
              className="border-b border-[var(--brd)] pb-6 lg:border-b-0 lg:border-r lg:pr-6 last:lg:border-r-0"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-[10px] uppercase tracking-[0.14em] text-[var(--grn)]">
                  {story.meta}
                </span>
                <span className="font-['Bebas_Neue'] text-[28px] leading-none text-[var(--grn-light)]">
                  0{index + 1}
                </span>
              </div>
              <h3 className="mt-4 font-['Instrument_Serif'] text-[28px] leading-[1.08] text-[var(--blk)]">
                {story.title}
              </h3>
              <p className="mt-4 text-sm leading-7 text-[var(--txt2)]">{story.excerpt}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="px-4 py-10 sm:px-6 md:px-12 md:pb-14">
        <div className="grid gap-8 xl:grid-cols-[minmax(0,1.4fr)_340px]">
          <div>
            <div className="flex items-center justify-between gap-4 border-b border-[var(--brd)] pb-4">
              <h2 className="font-['Bebas_Neue'] text-[32px] tracking-[0.04em] text-[var(--blk)]">
                Latest From Market Desk
              </h2>
              <span className="text-[10px] uppercase tracking-[0.12em] text-[var(--txt3)]">
                Updated Daily
              </span>
            </div>

            <div className="mt-4 space-y-4">
              {latestMarketStories.map((story) => (
                <article
                  key={story.title}
                  className="grid gap-4 border-b border-[var(--brd)] py-5 sm:grid-cols-[72px_minmax(0,1fr)] sm:items-start"
                >
                  <div className="flex h-[72px] w-[72px] items-center justify-center font-['Bebas_Neue'] text-[34px] text-[var(--grn-light)]">
                    {story.badge}
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.14em] text-[var(--grn)]">
                      {story.category}
                    </p>
                    <h3 className="mt-2 font-['Instrument_Serif'] text-[28px] leading-[1.1] text-[var(--blk)]">
                      {story.title}
                    </h3>
                    <p className="mt-3 text-sm leading-7 text-[var(--txt2)]">
                      {story.excerpt}
                    </p>
                    <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-[var(--txt3)]">
                      <span className="font-medium text-[var(--blk)]">{story.author}</span>
                      <span className="h-1.5 w-1.5 rounded-full bg-[var(--grn-mid)]" />
                      <span>{story.meta}</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <aside className="space-y-5">
            <div className="border-l border-[var(--brd)] pl-5">
              <p className="text-[10px] uppercase tracking-[0.14em] text-[var(--grn)]">
                Editor&apos;s Notes
              </p>
              <div className="mt-4 space-y-3">
                {editorNotes.map((note) => (
                  <div
                    key={note}
                    className="border-b border-[var(--brd)] pb-3 text-sm leading-6 text-[var(--txt2)]"
                  >
                    {note}
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}
