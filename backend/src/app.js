import express from "express";
import dotenv from "dotenv";
import authRouter from "./routes/auth.js";
import eventRouter from "./routes/event.js";
import bookingRouter from "./routes/bookings.js";
import cors from "cors";
import connectDB from "./config/db.js";

dotenv.config();

const app = express();

app.use(
  cors({
    origin: [process.env.FRONTEND_URL, "http://localhost:5173"].filter(Boolean),
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

app.use(express.json());

// Connect to MongoDB before processing API requests
let dbPromise;

app.use(async (req, res, next) => {
  try {
    if (!dbPromise) {
      dbPromise = connectDB();
    }

    await dbPromise;
    next();
  } catch (error) {
    dbPromise = null;
    res.status(500).json({
      success: false,
      message: "Database connection failed",
    });
  }
});
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to Sruti Event Ticket Booking API",
  });
});

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Event Ticket Booking API is running",
  });
});

app.use("/api/auth", authRouter);
app.use("/api/events", eventRouter);
app.use("/api/bookings", bookingRouter);

export default app;
