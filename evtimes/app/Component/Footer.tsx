import Link from "next/link";
import { stateNews } from "../lib/stateNews";

const footerTopCategories = [
  ["Passenger EV News", "Two-Wheeler EV", "Commercial EV", "Battery Swapping", "Charging Infra"],
  ["Policy Updates", "FAME Scheme", "State Subsidy", "EV Startups", "Funding Deals"],
  ["Tech Reviews", "Range Tests", "Charging Guides", "Battery Tech", "Ownership Cost"],
];

const footerStateLinks = stateNews.map((item) => ({
  label: item.state,
  href: `/state-news/${item.slug}`,
}));

const footerTrendingNews = [
  [
    "Tata Curvv EV deliveries start in 12 cities",
    "Ola Gen-3 scooters claim better efficiency",
    "Ather expands service grid in Rajasthan",
    "MG Windsor EV crosses 10,000 bookings",
    "Mahindra BE.07 waiting period grows",
  ],
  [
    "BIS charger safety norms updated for public stations",
    "Delhi adds 550 curbside charging slots",
    "Bengaluru airport begins EV tug trial",
    "UP transport plans fresh e-bus routes",
    "Tamil Nadu suppliers secure export orders",
  ],
  [
    "LFP cell prices soften for third straight quarter",
    "Battery recycling startups raise fresh capital",
    "Fleets shift to subscription charging models",
    "Solar charging hubs pilot in Jaipur and Surat",
    "Highway fast chargers hit utilization peak",
  ],
  [
    "Vehicle-to-grid pilots start in Mumbai",
    "Tier-2 cities accelerate EV taxi adoption",
    "State DISCOMs announce new EV tariffs",
    "Used EV market gains confidence in metro hubs",
    "Public charging uptime improves to 97%",
  ],
];

const footerLatestStories = [
  [
    "After range anxiety drops, premium EV adoption picks up in NCR corridors",
    "How highway food plazas are becoming EV charging anchors",
    "Fleet leasing firms push residual value guarantees for electric SUVs",
    "A deep look at thermal management in Indian summer driving conditions",
  ],
  [
    "Why apartment charging approvals still slow down city EV growth",
    "Battery health reports may become standard in used EV resale market",
    "Inside the fast-charging economics of intercity bus operators",
    "How OTA updates are now deciding customer satisfaction scores",
  ],
  [
    "The real cost split of running EV delivery fleets in dense traffic zones",
    "State transport corporations test overnight depot charging schedules",
    "Insurance products for EV batteries are finally becoming practical",
    "Can micro-mobility EVs reduce inner-city logistics congestion?",
  ],
  [
    "Charging etiquette and station queue rules: what users want next",
    "How local component ecosystems are reducing EV assembly lead times",
    "Rooftop solar plus EV charging: early ROI from residential pilots",
    "Experts map what FAME III could mean for passenger EV pricing",
  ],
];

const footerExpressGroup = [
  ["EVTimes Hindi", "EVTimes Tamil", "EVTimes Marathi", "EV Market Weekly", "Charging Infra Desk"],
  ["Battery Intelligence", "Mobility Policy Lab", "Auto Tech Reviews", "Startup Radar", "Careers"],
];

const footerQuickLinks = [
  { label: "About", href: "#" },
  { label: "Privacy Policy", href: "/policy" },
  { label: "Advertise With Us", href: "#" },
  { label: "Brand Solutions", href: "#" },
  { label: "Contact", href: "#" },
  { label: "Signup", href: "/signup" },
  { label: "Terms of Use", href: "#" },
  { label: "CSR", href: "#" },
];

const footerSocialHandles = ["f", "x", "in", "ig"];

export default function Footer() {
  return (
    <footer className="border-t border-[var(--brd)] bg-[linear-gradient(180deg,var(--grn-xlight)_0%,#f7fbf1_55%,#f0f7e7_100%)] text-[var(--txt)]">
      <div className="w-full px-5 py-8 sm:px-6 md:px-12">
        <section className="border-b border-[var(--brd)] pb-6">
          <h3 className="text-[14px] font-semibold uppercase tracking-[0.1em] text-[var(--grn-dark)]">
            Latest Stories
          </h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {footerLatestStories.map((column, columnIndex) => (
              <div key={`latest-${columnIndex}`} className="space-y-2">
                {column.map((item) => (
                  <a
                    key={item}
                    href="#"
                    className="group flex items-start text-[13px] leading-6 text-[var(--txt2)] transition hover:text-[var(--grn-dark)]"
                  >
                    <span className="mr-2 text-[var(--grn-mid)] transition group-hover:text-[var(--grn)]">
                      *
                    </span>
                    <span>{item}</span>
                  </a>
                ))}
              </div>
            ))}
          </div>
        </section>

        <section className="border-b border-[var(--brd)] py-6">
          <h3 className="text-[14px] font-semibold uppercase tracking-[0.1em] text-[var(--grn-dark)]">
            Trending News
          </h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {footerTrendingNews.map((column, columnIndex) => (
              <div key={`trending-${columnIndex}`} className="space-y-1.5">
                {column.map((item) => (
                  <a
                    key={item}
                    href="#"
                    className="group flex items-start text-[14px] text-[var(--txt2)] transition hover:text-[var(--grn-dark)]"
                  >
                    <span className="mr-2 text-[var(--grn-mid)] transition group-hover:text-[var(--grn)]">
                      *
                    </span>
                    <span>{item}</span>
                  </a>
                ))}
              </div>
            ))}
          </div>
        </section>

        <section className="grid gap-8 border-b border-[var(--brd)] py-7 lg:grid-cols-[1.1fr_1.5fr_0.8fr]">
          <div className="space-y-6">
            <div>
              <h3 className="text-[14px] font-semibold uppercase tracking-[0.1em] text-[var(--grn-dark)]">
                Follow Us
              </h3>
              <div className="mt-3 flex gap-2.5">
                {footerSocialHandles.map((item) => (
                  <a
                    key={item}
                    href="#"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--brd-dark)] bg-white text-[12px] font-semibold uppercase text-[var(--grn-dark)] transition hover:border-[var(--grn)] hover:bg-[var(--grn)] hover:text-white"
                  >
                    {item}
                  </a>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-[14px] font-semibold uppercase tracking-[0.1em] text-[var(--grn-dark)]">
                Download Apps
              </h3>
              <div className="mt-3 flex gap-3">
                <a
                  href="#"
                  className="rounded border border-[var(--brd-dark)] bg-white px-3 py-2 text-sm font-medium text-[var(--grn-dark)] transition hover:border-[var(--grn)] hover:bg-[var(--grn)] hover:text-white"
                >
                  Android
                </a>
                <a
                  href="#"
                  className="rounded border border-[var(--brd-dark)] bg-white px-3 py-2 text-sm font-medium text-[var(--grn-dark)] transition hover:border-[var(--grn)] hover:bg-[var(--grn)] hover:text-white"
                >
                  iOS
                </a>
              </div>
            </div>

            <div className="rounded border border-[var(--brd)] bg-[var(--gry)] p-3">
              <p className="text-[12px] uppercase tracking-[0.08em] text-[var(--grn)]">
                Trust Badge
              </p>
              <p className="mt-2 text-sm leading-6 text-[var(--txt2)]">
                EVTimes follows newsroom verification standards and publishes source-backed EV reporting.
              </p>
            </div>
          </div>

          <div>
            <h3 className="text-[14px] font-semibold uppercase tracking-[0.1em] text-[var(--grn-dark)]">
              Express Group
            </h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {footerExpressGroup.map((column, columnIndex) => (
                <div key={`group-${columnIndex}`} className="space-y-2">
                  {column.map((item) => (
                    <a
                      key={item}
                      href="#"
                      className="block text-[14px] text-[var(--txt2)] transition hover:text-[var(--grn-dark)]"
                    >
                      {item}
                    </a>
                  ))}
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-[14px] font-semibold uppercase tracking-[0.1em] text-[var(--grn-dark)]">
              Quick Links
            </h3>
            <div className="mt-4 space-y-2">
              {footerQuickLinks.map((item) =>
                item.href.startsWith("/") ? (
                  <Link
                    key={item.label}
                    href={item.href}
                    className="block text-[14px] text-[var(--txt2)] transition hover:text-[var(--grn-dark)]"
                  >
                    {item.label}
                  </Link>
                ) : (
                  <a
                    key={item.label}
                    href={item.href}
                    className="block text-[14px] text-[var(--txt2)] transition hover:text-[var(--grn-dark)]"
                  >
                    {item.label}
                  </a>
                )
              )}
            </div>
          </div>
        </section>

        <section className="border-b border-[var(--brd)] py-6">
          <h3 className="text-[14px] font-semibold uppercase tracking-[0.1em] text-[var(--grn-dark)]">
            Top Categories
          </h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {footerTopCategories.map((column, columnIndex) => (
              <div key={`category-${columnIndex}`} className="space-y-1.5">
                {column.map((item) => (
                  <a
                    key={item}
                    href="#"
                    className="group flex items-start text-[14px] text-[var(--txt2)] transition hover:text-[var(--grn-dark)]"
                  >
                    <span className="mr-2 text-[var(--grn-mid)] transition group-hover:text-[var(--grn)]">
                      *
                    </span>
                    <span>{item}</span>
                  </a>
                ))}
              </div>
            ))}

            <div className="space-y-1.5">
              <p className="pb-1 text-[13px] font-semibold uppercase tracking-[0.08em] text-[var(--grn)]">
                States
              </p>
              {footerStateLinks.map((state) => (
                <Link
                  key={state.label}
                  href={state.href}
                  className="group flex items-start text-[14px] text-[var(--txt2)] transition hover:text-[var(--grn-dark)]"
                >
                  <span className="mr-2 text-[var(--grn-mid)] transition group-hover:text-[var(--grn)]">
                    *
                  </span>
                  <span>{state.label}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <div className="flex flex-col gap-2 pt-4 text-[12px] text-[var(--txt3)] md:flex-row md:items-center md:justify-between">
          <p>Copyright &copy; 2026 The EVTimes Group. All rights reserved.</p>
          <p className="uppercase tracking-[0.08em] text-[var(--txt2)]">
            Powered by EVTimes Stack
          </p>
        </div>
      </div>
    </footer>
  );
}
