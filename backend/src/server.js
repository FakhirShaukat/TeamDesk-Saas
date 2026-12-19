import "dotenv/config";

import app from "./app.js";
import connectDB from "./config/database.js";

const start = async (req, res) => {
  try {
    await connectDB();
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