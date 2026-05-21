const mongoose = require('mongoose');

const MONGODB_URI = "mongodb://akshaysharma6911_db_user:xqiszuupDxSswOYm@ac-mjskurw-shard-00-00.ohygwqq.mongodb.net:27017,ac-mjskurw-shard-00-01.ohygwqq.mongodb.net:27017,ac-mjskurw-shard-00-02.ohygwqq.mongodb.net:27017/?ssl=true&replicaSet=atlas-87nwrh-shard-0&authSource=admin&appName=Cluster0";

const bannerSchema = new mongoose.Schema(
    {
        title: String,
        description: String,
        image: String,
        link: String,
    },
    { timestamps: true }
);

const Banner = mongoose.models.Banner || mongoose.model('Banner', bannerSchema);

const banners = [
  {
    title: 'Tata Curvv EV - Premium Electric SUV',
    description: 'Experience the future of mobility with the all-new Tata Curvv EV.',
    image: '/banners/banner1.png',
    link: 'https://ev.tatamotors.com/curvv-ev'
  },
  {
    title: 'Ola S1 Pro - Move to the Future',
    description: 'India\'s best selling electric scooter with 195km range.',
    image: '/banners/banner2.png',
    link: 'https://www.olaelectric.com/s1-pro'
  },
  {
    title: 'EV Fast Charging Network',
    description: 'Expanding high-speed charging stations across the country.',
    image: '/banners/left-banner.png',
    link: '#'
  }
];

async function seed() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('Connected.');

    await Banner.deleteMany({});
    console.log('Cleared existing banners.');

    await Banner.insertMany(banners);
    console.log('Successfully seeded 3 banners with LOCAL paths.');

    await mongoose.connection.close();
    console.log('Done.');
  } catch (err) {
    console.error('Error:', err);
    process.exit(1);
  }
}

seed();
