
import dotenv from "dotenv";
dotenv.config();

import app from "./app.js";
import connectDB from "./config/database.js";

let connectionPromise;

const start = async (req, res) => {
  try {
    if (!connectionPromise) {
      connectionPromise = connectDB().catch((error) => {
        connectionPromise = null;
        throw error;
      });
    }

    await connectionPromise;
    return app(req, res);
  } catch (error) {
    console.error("Backend error:", error);

    return res.status(500).json({
      success: false,
      message: "Database connection failed",
    });
  }
};

export default start;
