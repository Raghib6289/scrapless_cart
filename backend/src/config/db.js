import mongoose from "mongoose";
import { env } from "./env.js";

/**
 * Connect to MongoDB using Mongoose and verify connection state.
 */
export async function connectDB() {
  try {
    const conn = await mongoose.connect(env.mongoUri);
    console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  }
}
