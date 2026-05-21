import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://akshaysharma6911_db_user:xqiszuupDxSswOYm@ac-mjskurw-shard-00-00.ohygwqq.mongodb.net:27017,ac-mjskurw-shard-00-01.ohygwqq.mongodb.net:27017,ac-mjskurw-shard-00-02.ohygwqq.mongodb.net:27017/?ssl=true&replicaSet=atlas-87nwrh-shard-0&authSource=admin&appName=Cluster0";

const categorySchema = new mongoose.Schema(
  {
    name: {     
        type: String,
        required: true,
        unique: true,
        trim: true,
    },
    description: {  
        type: String,
        default: "",
    },
  },
  { timestamps: true }
);

const Category = mongoose.models.Category || mongoose.model("Category", categorySchema);

const newsSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      index: true,
    },
    slug: {
      type: String,
      unique: true,
    },
    description: {
      type: String,
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    category: [
      {
        _id: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Category",
          required: true,
        },
        name: {
          type: String,
          required: true,
        },
      },
    ],
    tags: [String],
    image: String,
    author: {
      _id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
      authorname: {
        type: String,
        required: true,
      }
    },
    status: {
      type: String,
      enum: ["draft", "published", "rejected"],
      default: "draft",
    },
    views: {
      type: Number,
      default: 0,
    },
    likecount: {
      type: Number,
      default: 0,
    },
    commentsCount: {
      type: Number,
      default: 0,
    },
    shares: {
      type: Number,
      default: 0,
    },
    publishedAt: Date,
  },
  { timestamps: true }
);

const News = mongoose.models.News || mongoose.model("News", newsSchema);

const categoryNews = {
  Vehicles: [
    "EV makers sharpen focus on affordable models as buyers weigh range and charging access",
    "Electric two-wheelers remain India's strongest volume driver in the EV market",
    "Automakers prepare new compact EV launches for city-focused customers",
    "Electric SUVs gain ground as families compare space, safety and running costs",
    "Entry-level electric cars draw interest as first-time EV buyers compare ownership costs",
    "Connected vehicle features become a stronger selling point in new EV launches",
  ],
  Charging: [
    "Highway charging networks expand as operators target major EV travel corridors",
    "Urban housing societies explore shared charging options for apartment residents",
    "Charger uptime becomes key concern as public EV infrastructure scales up",
    "Fleet operators seek faster depot charging to reduce vehicle downtime",
    "Retail chains look at EV charging as a new customer convenience service",
    "Payment and app reliability emerge as pain points for public charging users",
  ],
  Policy: [
    "State governments review EV incentives as adoption spreads beyond metro cities",
    "Battery safety norms put stronger compliance pressure on electric vehicle brands",
    "Subsidy debate shifts toward targeted support for priority EV segments",
    "Local sourcing rules influence how EV companies plan supply chains",
    "Urban transport plans put electric buses and charging depots in sharper focus",
    "EV registration processes come under review as states push digital approvals",
  ],
  "Battery Tech": [
    "LFP batteries stay central to cost-focused EV plans in India",
    "Thermal management improvements help EVs sustain fast-charging speeds",
    "Battery health data could become important for used electric vehicle sales",
    "Recycling firms look to recover value from retired EV battery packs",
    "Solid-state battery research keeps investor interest despite longer timelines",
    "Battery management software becomes key to improving EV range consistency",
  ],
  Startups: [
    "EV software startups draw attention as fleets seek better operating data",
    "Battery repair and diagnostics startups see rising demand from EV workshops",
    "Charging startups shift focus from station count to reliability and uptime",
    "Young EV brands face investor scrutiny over service reach and repeat demand",
    "Electric logistics startups expand pilots with retailers and delivery platforms",
    "Subscription models return as startups test flexible EV ownership plans",
  ],
  Market: [
    "India's EV market matures as buyers prioritise price, trust and service support",
    "Electric scooter sales remain key indicator of mass-market EV demand",
    "Fleet demand tests real-world economics of electric mobility",
    "Premium EV customers compare software, charging performance and warranty terms",
    "EV discounts rise as brands compete for year-end showroom traffic",
    "Used EV market begins to grow as early owners consider upgrades",
  ],
};

const descriptions = {
  Vehicles: [
    "Automakers are widening their electric line-ups as customers compare real-world range, charger access and ownership costs before booking new models.",
    "Electric scooters and motorcycles continue to account for the largest share of EV sales, helped by lower running costs and daily commute use.",
    "Compact EVs are being positioned for city buyers who want easier parking, lower operating costs and practical range for regular office travel.",
    "Electric SUVs are gaining attention from family buyers who want cabin space, safety features and lower running costs in one package.",
    "Lower-priced electric cars are drawing attention from customers who want predictable monthly costs and simpler home charging.",
    "Connected features such as remote diagnostics, navigation and charging updates are becoming more visible in showroom conversations.",
  ],
  Charging: [
    "Operators are adding more fast chargers on busy routes as intercity EV travel becomes a bigger part of ownership decisions.",
    "Shared charging is emerging as a key urban issue as apartment residents look for reliable access without dedicated private parking.",
    "Drivers are increasingly judging public networks by charger uptime, payment reliability and whether stations work when they arrive.",
    "Fleet operators are asking for faster depot charging and simpler energy billing to keep commercial EVs on the road for longer hours.",
    "Mall, fuel-station and retail operators are exploring chargers as a way to increase dwell time and support EV-driving customers.",
    "Charging users say app failures, payment errors and unclear station status can affect trust as much as charger speed.",
  ],
  Policy: [
    "States are reviewing incentive structures as EV demand expands beyond early adopters in major metro cities.",
    "Battery safety compliance is becoming more important for manufacturers after tighter scrutiny of pack quality and thermal performance.",
    "Policy discussions are moving toward focused incentives for segments where subsidies can still influence adoption.",
    "Local sourcing requirements are changing how EV companies plan vendors, components and long-term manufacturing investments.",
    "City agencies are evaluating electric bus fleets, depot charging and route planning as public transport electrification gathers pace.",
    "Simpler online approvals for registration and permits could reduce friction for EV buyers, dealers and fleet operators.",
  ],
  "Battery Tech": [
    "LFP chemistry remains important for mass-market EVs because it helps manufacturers balance cost, durability and supply security.",
    "Improved cooling systems are helping newer EVs hold charging speeds more consistently during repeated fast-charging sessions.",
    "Battery health reports may become a major trust factor as more used electric cars enter the resale market.",
    "Recycling companies are exploring second-life and material recovery opportunities as early EV batteries approach retirement.",
    "Solid-state battery work continues to attract attention, although large-scale use in affordable EVs is still expected to take time.",
    "Battery management systems are playing a bigger role in range prediction, charging safety and long-term pack performance.",
  ],
  Startups: [
    "Fleet operators are creating demand for software tools that track charging, route efficiency, battery health and vehicle uptime.",
    "Battery diagnostics and repair startups are finding new opportunities as EV workshops handle more service cases.",
    "Charging startups are shifting their pitch from rapid expansion to reliability, utilization and better customer experience.",
    "Investors are looking more closely at repeat demand, service capability and cash discipline before backing young EV brands.",
    "Electric logistics startups are testing cleaner delivery operations with retailers that want lower running costs and emission reporting.",
    "Flexible subscription and leasing models are being tested again as startups look for ways to reduce upfront EV purchase barriers.",
  ],
  Market: [
    "India's EV market is entering a more mature phase as buyers compare price, service trust and product fit more carefully.",
    "Electric scooter sales continue to offer one of the clearest signals of mainstream demand across urban and semi-urban markets.",
    "Fleet operators are testing whether lower running costs can offset financing, charging and uptime challenges in daily operations.",
    "Premium EV customers are comparing connected features, warranty terms, fast-charging performance and brand support before purchase.",
    "Discounting has become more visible as brands try to improve showroom conversion while protecting long-term pricing discipline.",
    "Used EV listings are increasing gradually as early adopters look at newer models with better range, charging and software features.",
  ],
};

const contentDetails = {
  Vehicles:
    "The vehicle market is moving from early excitement to practical comparison. Buyers are asking harder questions about battery warranty, after-sales support, usable range and charging behaviour on regular routes.\n\nManufacturers that can combine product reliability with clear pricing and stronger service networks are likely to gain an advantage as EV adoption spreads beyond early buyers.",
  Charging:
    "Charging infrastructure is becoming a decisive part of EV ownership. Network operators are being judged by uptime, location quality, payment experience and how quickly drivers can get back on the road.\n\nThe next phase of charging growth will depend less on headline station counts and more on whether stations are dependable across cities, highways, housing societies and commercial depots.",
  Policy:
    "Policy support remains important, but the focus is shifting from broad announcements to execution. Companies and customers are watching how quickly rules, approvals and incentives translate into on-ground benefits.\n\nClearer state-level processes, safety enforcement and domestic manufacturing support will shape how confidently the industry invests in the next stage of EV growth.",
  "Battery Tech":
    "Battery technology is increasingly being judged by durability, safety and performance consistency rather than chemistry claims alone. Pack design, cooling and battery management software are becoming central to product quality.\n\nAs EV volumes rise, battery health transparency, recycling and second-life use cases will become more important for buyers, manufacturers and service providers.",
  Startups:
    "EV startups are moving into a tougher funding environment where execution matters more than launch announcements. Investors are watching revenue quality, customer retention and the ability to support products after sale.\n\nThe strongest opportunities are emerging in software, charging operations, battery services and fleet tools where startups can solve specific operational problems.",
  Market:
    "The market is becoming more disciplined as consumers compare practical value instead of only headline specifications. Price positioning, financing, warranty cover and service confidence are shaping purchase decisions.\n\nSales momentum is likely to favour brands that can maintain trust, manage costs and offer products suited to daily Indian driving conditions.",
};

const images = {
  Vehicles: [
    "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1619767886558-efdc259cde1a?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1617704548623-340376564e68?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1560958089-b8a1929cea89?auto=format&fit=crop&w=1200&q=80",
  ],
  Charging: [
    "https://images.unsplash.com/photo-1593941707874-ef25b8b4a92b?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1612956872971-0881f0a45b66?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1698961460433-51462dcb8809?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1615906655593-ad0386982a0f?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1597074866923-dc0589150358?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1610647752706-3bb12232b3fd?auto=format&fit=crop&w=1200&q=80",
  ],
  Policy: [
    "https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1505664194779-8beaceb93744?auto=format&fit=crop&w=1200&q=80",
  ],
  "Battery Tech": [
    "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1581092921461-eab62e97a780?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1555664424-778a1e5e1b48?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1581092334651-ddf26d9a09d0?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1562408590-e32931084e23?auto=format&fit=crop&w=1200&q=80",
  ],
  Startups: [
    "https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1559136555-9303baea8ebd?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1556761175-4b46a572b786?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1200&q=80",
  ],
  Market: [
    "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1599658880436-c61792e70672?auto=format&fit=crop&w=1200&q=80",
  ],
};

function slugify(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function runSeeder() {
  try {
    console.log("Connecting to MongoDB...");
    await mongoose.connect(MONGODB_URI);
    console.log("Connected successfully.");

    for (const [categoryName, titles] of Object.entries(categoryNews)) {
      console.log(`Seeding category: ${categoryName}`);
      
      const category = await Category.findOneAndUpdate(
        { name: categoryName },
        { $set: { name: categoryName, description: `${categoryName} news` } },
        { new: true, upsert: true }
      );

      const categorySnapshot = {
        _id: category._id,
        name: category.name,
      };

      console.log(`Clearing existing EVTimes Editorial news in ${categoryName}...`);
      await News.deleteMany({
        "category.name": categoryName,
        "author.authorname": "EVTimes Editorial",
      });

      console.log(`Inserting ${titles.length} new items for ${categoryName}...`);
      for (let index = 0; index < titles.length; index++) {
        const title = titles[index];
        const description = descriptions[categoryName][index];
        const slug = slugify(title);

        await News.updateOne(
          { slug },
          {
            $set: {
              title,
              slug,
              description,
              content: `${description}\n\n${contentDetails[categoryName]}`,
              category: [categorySnapshot],
              tags: [categoryName, "EV News"],
              image: images[categoryName][index],
              author: {
                authorname: "EVTimes Editorial",
              },
              status: "published",
              publishedAt: new Date(Date.now() - index * 24 * 60 * 60 * 1000),
            },
          },
          { upsert: true }
        );
      }
      console.log(`Finished ${categoryName}.`);
    }

    console.log("All categories seeded successfully!");
    process.exit(0);
  } catch (err) {
    console.error("Seeding failed:", err);
    process.exit(1);
  }
}

runSeeder();
