import mongoose from 'mongoose';
import Banner from '../model/BannerModel/banner.model.js';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../.env') });

const banners = [
  {
    title: 'Tata Curvv EV - The New Shape of Power',
    description: 'Experience the future of mobility with the all-new Tata Curvv EV.',
    image: 'https://images.unsplash.com/photo-1617788138017-80ad42243c2d?q=80&w=2070&auto=format&fit=crop',
    link: 'https://ev.tatamotors.com/curvv-ev'
  },
  {
    title: 'Ola S1 Pro - Best in Class Range',
    description: 'Move to the future with India\'s best selling electric scooter.',
    image: 'https://images.unsplash.com/photo-1620939511593-299312d5c642?q=80&w=1000&auto=format&fit=crop',
    link: 'https://www.olaelectric.com/s1-pro'
  },
  {
    title: 'Ather 450X - Smartly Electric',
    description: 'The quickest, smartest electric scooter on the road.',
    image: 'https://images.unsplash.com/photo-1595079676339-1534801ad6cf?q=80&w=1000&auto=format&fit=crop',
    link: 'https://www.atherenergy.com/450x'
  },
  {
    title: 'Tesla Model 3 - Global Innovation',
    description: 'Sustainable energy for everyone. Innovation at every turn.',
    image: 'https://images.unsplash.com/photo-1560958089-b8a1929cea89?q=80&w=1000&auto=format&fit=crop',
    link: 'https://www.tesla.com/model3'
  }
];

const seedBanners = async () => {
  try {
    const uri = process.env.MONGODB_URI;
    if (!uri) throw new Error('MONGODB_URI not found');

    await mongoose.connect(uri);
    console.log('Connected to MongoDB');

    await Banner.deleteMany({});
    console.log('Deleted existing banners');

    await Banner.insertMany(banners);
    console.log('Successfully seeded banners');

    await mongoose.connection.close();
  } catch (error) {
    console.error('Error seeding banners:', error);
    process.exit(1);
  }
};

seedBanners();
