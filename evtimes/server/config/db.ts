import mongoose from "mongoose";

const MONGODB_URI =
  process.env.MONGODB_URI ||
  "mongodb://akshaysharma6911_db_user:xqiszuupDxSswOYm@ac-mjskurw-shard-00-00.ohygwqq.mongodb.net:27017,ac-mjskurw-shard-00-01.ohygwqq.mongodb.net:27017,ac-mjskurw-shard-00-02.ohygwqq.mongodb.net:27017/evtimes?ssl=true&replicaSet=atlas-87nwrh-shard-0&authSource=admin";

export const connectDB = async () => {
  try {
    if (mongoose.connection.readyState >= 1) return;

    await mongoose.connect(MONGODB_URI);
    console.log("MongoDB connected");
  } catch (err) {
    console.error("MongoDB connection error:", err);
    throw err;
  }
};
