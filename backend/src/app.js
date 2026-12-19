
import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";

import authRoutes from "./routes/authRoutes.js";
import orgRoutes from "./routes/orgRoutes.js";
import invitationRoutes from "./routes/invitationRoutes.js";
import memberRoutes from "./routes/memberRoutes.js";
import projectRoutes from "./routes/projectRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
import activityRoutes from "./routes/activityRoutes.js";

import connectDB from "./config/database.js";

const app = express();

// CORS Configuration
const allowedOrigins = [
  process.env.CLIENT_URL,
  "https://team-desk-saas-fbnd.vercel.app/",
  "http://localhost:5173",
  "http://localhost:3000",
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json());
app.use(cookieParser());

// Health endpoint
app.get("/api/health", async (req, res) => {
  try {
    await connectDB();

    res.json({
      success: true,
      message: "Server is running",
      database: "Connected",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Database connection failed",
    });
  }
});

// MongoDB connection middleware
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    console.error("Database connection error:", error);

    res.status(500).json({
      success: false,
      message: "Database connection failed",
    });
  }
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/orgs", orgRoutes);
app.use("/api", invitationRoutes);
app.use("/api", memberRoutes);
app.use("/api", projectRoutes);
app.use("/api", taskRoutes);
app.use("/api", activityRoutes);

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "TeamDesk API is running",
  });
});

export default app;
