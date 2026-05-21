import { connectDB } from "../server/config/db.js";
import dotenv from "dotenv";
dotenv.config({ path: "./server/.env" });

async function test() {
    console.log("Testing DB connection...");
    console.log("URI from process.env:", process.env.MONGODB_URI);
    try {
        await connectDB();
        console.log("Successfully connected in test script");
        process.exit(0);
    } catch (err) {
        console.error("Failed to connect in test script:", err);
        process.exit(1);
    }
}

test();
