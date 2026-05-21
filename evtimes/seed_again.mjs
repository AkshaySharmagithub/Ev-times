import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://akshaysharma6911_db_user:xqiszuupDxSswOYm@ac-mjskurw-shard-00-00.ohygwqq.mongodb.net:27017,ac-mjskurw-shard-00-01.ohygwqq.mongodb.net:27017,ac-mjskurw-shard-00-02.ohygwqq.mongodb.net:27017/?ssl=true&replicaSet=atlas-87nwrh-shard-0&authSource=admin&appName=Cluster0";

const newsSchema = new mongoose.Schema({
  title: String,
  slug: String,
  description: String,
  content: String,
  category: [{ _id: mongoose.Schema.Types.ObjectId, name: String }],
  tags: [String],
  image: String,
  author: { _id: mongoose.Schema.Types.ObjectId, authorname: String },
  status: { type: String, default: "published" },
  views: { type: Number, default: 0 },
  likecount: { type: Number, default: 0 },
  commentsCount: { type: Number, default: 0 },
  shares: { type: Number, default: 0 },
  publishedAt: Date,
}, { timestamps: true });

const News = mongoose.models.News || mongoose.model("News", newsSchema);

const moreStories = [
  {
    title: "India's EV Charging Infrastructure: Are we ready for 50°C summers?",
    description: "Thermal management is becoming the biggest challenge for public charging networks across North India.",
    slug: "india-ev-charging-summer-heat-50c",
  },
  {
    title: "Battery swapping vs fast charging: What makes sense for delivery fleets",
    description: "An analysis of downtime, capital expenditure, and battery life degradation for commercial operators.",
    slug: "battery-swapping-vs-fast-charging-fleets",
  },
  {
    title: "Tata Motors expands Tiago EV lineup with new long-range variant",
    description: "The new trim offers 315 km ARAI range and DC fast charging support, aiming directly at the mass market.",
    slug: "tata-tiago-ev-long-range-variant-launched",
  },
  {
    title: "Why hybrid car sales are suddenly catching up to pure EVs in India",
    description: "Range anxiety and charging queues are making strong hybrids an attractive middle ground for premium buyers.",
    slug: "hybrid-sales-catching-up-to-ev-india",
  },
  {
    title: "MG Motor India aims for 50% EV sales by next year",
    description: "With the Comet and ZS EV driving volumes, the automaker maps out an aggressive electric transition.",
    slug: "mg-motor-india-50-percent-ev-sales-target",
  },
  {
    title: "Electric vehicle insurance premiums remain stubbornly high",
    description: "Battery replacement costs and lack of repair expertise keep EV comprehensive insurance expensive.",
    slug: "ev-insurance-premiums-high-battery-costs",
  },
  {
    title: "Hyundai's upcoming localized EV platform to debut in 2025",
    description: "The Korean automaker plans a massive push with an affordable EV designed specifically for the Indian market.",
    slug: "hyundai-localized-ev-platform-india-2025",
  },
  {
    title: "Are public EV chargers actually working? We tested 50 stations in Delhi",
    description: "Uptime remains a serious concern. Our survey found 1 in 4 chargers were offline or broken.",
    slug: "delhi-public-ev-charger-uptime-survey",
  },
  {
    title: "FAME 3: Everything you need to know about the new subsidy scheme",
    description: "How the government plans to support electric mobility while reducing direct cash incentives.",
    slug: "fame-3-subsidy-scheme-explained-ev-india",
  }
];

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("Connected to MongoDB for seeding.");

    let count = 0;
    for (const item of moreStories) {
      const existing = await News.findOne({ title: item.title });
      if (!existing) {
        await News.create({
          ...item,
          status: "published",
          publishedAt: new Date(),
          category: [{ _id: new mongoose.Types.ObjectId(), name: "Industry News" }],
          author: { _id: new mongoose.Types.ObjectId(), authorname: "EV Times Staff" }
        });
        count++;
      }
    }
    console.log(`Added ${count} more news articles.`);
    process.exit(0);
  } catch (err) {
    console.error("Seeding failed:", err);
    process.exit(1);
  }
}
seed();
