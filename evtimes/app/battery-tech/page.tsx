import Link from "next/link";

const leadStory = {
  eyebrow: "Battery Tech Desk",
  title: "Battery technology competition is moving from lab claims to durability and efficiency",
  summary:
    "The next major EV advantage may come less from dramatic chemistry headlines and more from cooling systems, lifecycle consistency, and better battery pack integration.",
  author: "Rajan Verma",
  readTime: "8 min read",
  publishedAt: "April 27, 2026",
};
const spotlightStories = [
  {
    title: "Why thermal management is quietly becoming a major EV selling point",
    excerpt:
      "Temperature control is shaping charging speed, battery health, and summer confidence more than many buyers realize.",
    meta: "Deep Dive",
  },
  {
    title: "LFP remains central to affordable EV strategy for mainstream brands",
    excerpt:
      "Its cost and supply advantages are keeping it firmly at the heart of mass-market planning.",
    meta: "Chemistry Watch",
  },
  {
    title: "Battery health reporting could become crucial to the used EV market",
    excerpt:
      "Pack condition transparency may soon shape resale trust in the same way service history does.",
    meta: "Ownership Tech",
  },
];

const latestBatteryStories = [
  {
    category: "Pack Design",
    title: "New pack layouts are helping brands recover more charging speed in hot conditions",
    excerpt:
      "Cooling improvements are starting to show up more clearly in repeat fast-charging performance.",
    author: "Devika Shah",
    meta: "5 min read",
    badge: "01",
  },
  {
    category: "Chemistry Watch",
    title: "Cell chemistry choices are increasingly tied to use-case rather than pure marketing",
    excerpt:
      "Companies are selecting battery setups based on pricing goals, usage cycles, and lifecycle needs.",
    author: "Harsh Vora",
    meta: "6 min read",
    badge: "02",
  },
  {
    category: "Recycling",
    title: "Battery recycling plans are moving from pitch decks to operating networks",
    excerpt:
      "Players are focusing more on volume capture, recovery efficiency, and compliance readiness.",
    author: "Ira Soman",
    meta: "4 min read",
    badge: "03",
  },
  {
    category: "Testing",
    title: "Summer durability testing is becoming a stronger benchmark for EV credibility",
    excerpt:
      "Heat resilience is now a more practical technology story than many acceleration claims.",
    author: "Nakul Jain",
    meta: "5 min read",
    badge: "04",
  },
];

const editorNotes = [
  "Thermal management is becoming one of the biggest real-world differentiators in EV performance.",
  "LFP cost trends continue to influence the direction of affordable EV product planning.",
  "Battery lifecycle and resale trust are getting more attention in everyday buyer conversations.",
];

export default function BatteryTechPage() {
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
            <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-[var(--txt3)]">
              <span className="font-medium text-[var(--blk)]">{leadStory.author}</span>
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--grn-mid)]" />
              <span>{leadStory.readTime}</span>
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--grn-mid)]" />
              <span>{leadStory.publishedAt}</span>
            </div>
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
                Latest From Battery Tech Desk
              </h2>
              <span className="text-[10px] uppercase tracking-[0.12em] text-[var(--txt3)]">
                Updated Daily
              </span>
            </div>

            <div className="mt-4 space-y-4">
              {latestBatteryStories.map((story) => (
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
