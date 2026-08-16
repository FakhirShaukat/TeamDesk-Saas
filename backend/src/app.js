import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import authRoutes from "./routes/authRoutes.js";
import orgRoutes from './routes/orgRoutes.js'
import invitationRoutes from "./routes/invitationRoutes.js";
import memberRoutes from "./routes/memberRoutes.js";
import projectRoutes from "./routes/projectRoutes.js"
import taskRoutes from "./routes/taskRoutes.js"
import activityRoutes from "./routes/activityRoutes.js"

const app = express();

// CORS Configuration
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? process.env.CLIENT_URL 
    : ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json());
app.use(cookieParser());

app.use("/api/auth", authRoutes);
app.use("/api/orgs", orgRoutes)
app.use("/api", invitationRoutes);
app.use("/api", memberRoutes);
app.use("/api", projectRoutes)
app.use("/api", taskRoutes)
app.use("/api", activityRoutes)




app.get("/api/health", (req,res)=>{
    res.json({
        success:true,
        message:"Server is running"
    });
});


export default app;