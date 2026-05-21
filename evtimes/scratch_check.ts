import { connectDB } from "./server/config/db";
import News from "./server/model/NewsModel/news.model";

async function check() {
  await connectDB();
  console.log("Connected to database.");
  const allNews = await News.find({}).lean() as any[];
  console.log(`Total news in DB: ${allNews.length}`);
  
  const categories = new Set();
  allNews.forEach(item => {
    if (item.category) {
      if (Array.isArray(item.category)) {
        item.category.forEach(c => categories.add(c.name || JSON.stringify(c)));
      } else if (typeof item.category === "object") {
        categories.add(item.category.name || JSON.stringify(item.category));
      } else {
        categories.add(item.category);
      }
    }
  });
  console.log("Categories found in DB:", Array.from(categories));

  const marketNews = allNews.filter(item => {
    const cat = item.category;
    if (!cat) return false;
    const catStr = JSON.stringify(cat).toLowerCase();
    return catStr.includes("market");
  });
  console.log(`Market news count: ${marketNews.length}`);
  if (marketNews.length > 0) {
    console.log("First market news item:", JSON.stringify(marketNews[0], null, 2));
  }
  process.exit(0);
}

check().catch(err => {
  console.error(err);
  process.exit(1);
});
