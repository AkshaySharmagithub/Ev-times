import mongoose from "mongoose";
import slugify from "slugify";

const MONGODB_URI = "mongodb://akshaysharma6911_db_user:xqiszuupDxSswOYm@ac-mjskurw-shard-00-00.ohygwqq.mongodb.net:27017,ac-mjskurw-shard-00-01.ohygwqq.mongodb.net:27017,ac-mjskurw-shard-00-02.ohygwqq.mongodb.net:27017/?ssl=true&replicaSet=atlas-87nwrh-shard-0&authSource=admin&appName=Cluster0";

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

const stories = [
  {
    title: "LFP vs NMC: Why Indian OEMs are betting on iron-phosphate chemistry despite the range trade-off",
    excerpt: "Tata, MG, and BYD have all standardised on LFP for their Indian lineup. We break down the thermal, cost, and longevity reasons behind this shift.",
    author: "Rajan Verma",
    tag: "Battery Tech",
    imageUrl: "https://images.unsplash.com/photo-1669837554972-2bbdf19c08d1?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80",
    content: ["Range still dominates consumer marketing, but battery strategy inside India is increasingly moving toward durability, safety, and cost discipline."],
  },
  {
    title: "India's DC fast charger rollout is stalling - and the culprit is land, not money",
    excerpt: "Despite aggressive targets, DCFC deployment is running at 40% of planned pace. We investigated 6 months of tender data across 12 states.",
    author: "Ananya Singh",
    tag: "Charging Infra",
    imageUrl: "https://images.unsplash.com/photo-1593941707874-ef25b8b4a92b?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80",
    content: ["Capital is not the main bottleneck for fast charger growth anymore."],
  },
  {
    title: "Ather Rizta review: The family scooter that finally makes electric practical for Tier 2 cities",
    excerpt: "After 1,200km across Jaipur, Kota, and Ajmer - a real-world verdict on range anxiety, service access, and running costs.",
    author: "Kavya Nair",
    tag: "Two-Wheelers",
    imageUrl: "https://images.unsplash.com/photo-1558981806-ec527fa84c39?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80",
    content: ["The Rizta is less about performance theater and more about utility."],
  },
  {
    title: "March 2025 EV sales data: Tata dominates, Mahindra surges, Ola slips",
    excerpt: "Full breakdown of monthly registration data across categories - with segment-wise growth rates and market share shifts since Q4 2024.",
    author: "Data Desk",
    tag: "Market Data",
    imageUrl: "https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80",
    content: ["March registration data shows leadership remains stable at the top."],
  },
  {
    title: "PLI 2.0 for Advanced Chemistry Cells: What the revised targets mean for battery startups",
    excerpt: "The government's revised PLI scheme raises the performance bar for cell manufacturers. We speak to three startups navigating the new landscape.",
    author: "Kiran Bhat",
    tag: "Policy",
    imageUrl: "https://images.unsplash.com/photo-1620800688463-71a2a53bbbc5?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80",
    content: ["Battery startups welcomed the clarity in the revised PLI framework."],
  },
  {
    title: "Mahindra BE.07 first drive: Bold, brash, and the most range we've tested in India",
    excerpt: "At 683km ARAI, the BE.07 rewrites the range narrative. But it's the driving dynamics and software that truly set it apart from the Nexon EV.",
    author: "Meera Pillai",
    tag: "Passenger EVs",
    imageUrl: "https://images.unsplash.com/photo-1593941707882-a5bba14938cb?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80",
    content: ["Mahindra's latest EV does not feel like an incremental step."],
  },
  {
    title: "Delhi apartment charging rules are finally getting clearer for EV owners",
    excerpt: "RWAs and discoms are moving toward simpler home-charging approvals. Here's what residents can expect and where friction still remains.",
    author: "Ananya Singh",
    tag: "City Policy",
    imageUrl: "https://images.unsplash.com/photo-1659074092497-6a583e7161f3?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80",
    content: ["Home charging remains the biggest comfort factor for urban EV buyers."],
  },
  {
    title: "The used EV market is starting to build trust with battery health reports",
    excerpt: "Resale platforms and dealers are learning that battery transparency matters more than cosmetic refurbishment in second-hand EV sales.",
    author: "Data Desk",
    tag: "Used EVs",
    imageUrl: "https://images.unsplash.com/photo-1617704548623-340376564e68?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80",
    content: ["The used EV market has struggled with one major question from buyers."],
  },
  {
    title: "Battery recycling startups are moving from pilot mode to commercial scale",
    excerpt: "Recovery economics are improving as more EV and electronics waste becomes available. Startups are now chasing long-term supply contracts.",
    author: "Rajan Verma",
    tag: "Recycling",
    imageUrl: "https://images.unsplash.com/photo-1620800688649-0d359dc2cb2f?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80",
    content: ["Recycling has long been treated like a future problem for India's EV ecosystem."],
  },
];

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("Connected to DB");
    
    const dummyAuthorId = new mongoose.Types.ObjectId();
    const dummyCategoryId = new mongoose.Types.ObjectId();
    
    let added = 0;
    for (let item of stories) {
      const slug = slugify(item.title, { lower: true }) + "-" + Math.floor(Math.random()*1000);
      const existing = await News.findOne({ title: item.title });
      if (existing) continue;

      const n = new News({
        title: item.title,
        slug: slug,
        description: item.excerpt,
        content: item.content.join("\n\n"),
        category: [{ _id: dummyCategoryId, name: item.tag }],
        tags: [],
        image: item.imageUrl,
        author: { _id: dummyAuthorId, authorname: item.author },
        status: "published",
        publishedAt: new Date(Date.now() - Math.floor(Math.random() * 10000000000)),
      });
      await n.save();
      console.log("Saved:", item.title);
      added++;
    }
    
    console.log(`Done. Added ${added} news articles.`);
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

seed();
