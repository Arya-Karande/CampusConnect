
const mongoose = require("mongoose");
require("dotenv").config();

async function connectDB() {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing from the .env file");
    }

    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB Connected Successfully!");

  } catch (error) {
    console.error("MongoDB Connection Error:", error.message);
    throw error;
  }
}

module.exports = { connectDB };
